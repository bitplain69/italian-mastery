import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {VoiceSession,type VoiceState} from "../lib/voice-session";
import type {VoiceRecognition} from "../lib/voice-tutor";

function setup() {
  const phases:VoiceState[]=[];
  const playback:((error?:string)=>void)[]=[];
  const microphone:VoiceRecognition[]=[];
  const send=vi.fn<(text:string,signal:AbortSignal,clearDraft:boolean)=>Promise<string>>(async ()=>"Ottimo, continua!");
  const session=new VoiceSession({
    state:s=>phases.push(s),caption:vi.fn(),
    recognize:()=>{
      const item:VoiceRecognition={lang:"it",interimResults:true,continuous:false,
        onresult:null,onerror:null,onend:null,start:vi.fn(),abort:vi.fn(),stop:vi.fn()};
      microphone.push(item);
      return item;
    },
    play:(_text,done)=>{playback.push(done);return vi.fn();},send,
  });
  return {session,phases,playback,microphone,send};
}

beforeEach(()=>vi.useFakeTimers({toFake:["setTimeout","clearTimeout","performance"]}));
afterEach(()=>vi.useRealTimers());

it("runs ten one-click half-duplex turns, replaces interim text and never double sends",async()=>{
  const {session,playback,microphone,send,phases}=setup();
  session.start("Ciao!");
  session.start("Duplicate");
  expect(playback).toHaveLength(1);
  expect(microphone).toHaveLength(0);
  for(let i=0;i<10;i++){
    playback[i]();
    await vi.advanceTimersByTimeAsync(180);
    const mic=microphone[i];
    const final={results:[{isFinal:true,0:{transcript:"Frase "+i}}]};
    mic.onresult?.({results:[{isFinal:false,0:{transcript:"Fras"}}]});
    mic.onresult?.(final);
    mic.onresult?.(final);
    mic.onend?.();
    mic.onend?.();
    await vi.advanceTimersByTimeAsync(4200);
    expect(send).toHaveBeenCalledTimes(i+1);
    expect(send.mock.calls[i][0]).toBe("Frase "+i);
    expect(microphone).toHaveLength(i+1);
    expect(phases.at(-1)?.phase).toBe("speaking");
  }
  session.end();
  playback[10]();
  await vi.advanceTimersByTimeAsync(5000);
  expect(microphone).toHaveLength(10);
});

it("ignores stale recognition callbacks after pause and recovers from denied permissions",async()=>{
  const {session,playback,microphone,send,phases}=setup();
  session.start("Ciao!");
  playback[0]();
  await vi.advanceTimersByTimeAsync(180);
  const stale=microphone[0].onend;
  session.pause();
  stale?.();
  expect(phases.at(-1)?.phase).toBe("paused");
  session.resume();
  microphone[1].onerror?.({error:"not-allowed"});
  microphone[1].onend?.();
  expect(phases.at(-1)?.phase).toBe("permission-denied");
  expect(send).not.toHaveBeenCalled();
});

it("aborts in-flight work and suppresses the eventual reply after ending",async()=>{
  const {session,playback,send,phases}=setup();
  session.setAutomatic(false);
  let release:(line:string)=>void=()=>{};
  send.mockImplementationOnce(()=>new Promise(resolve=>{release=resolve;}));
  session.start("Ciao!");
  playback[0]();
  session.submit("Ciao");
  session.end();
  expect(send.mock.calls[0][1].aborted).toBe(true);
  release("stale");
  await vi.advanceTimersByTimeAsync(0);
  expect(playback).toHaveLength(1);
  expect(phases.at(-1)?.phase).toBe("idle");
});

it("keeps interim-only results for manual review and reports quota errors without retries",async()=>{
  const {session,playback,microphone,send,phases}=setup();
  session.start("Ciao!");
  playback[0]();
  await vi.advanceTimersByTimeAsync(180);
  microphone[0].onresult?.({results:[{isFinal:false,0:{transcript:"Ciao"}}]});
  microphone[0].onend?.();
  expect(send).not.toHaveBeenCalled();
  send.mockRejectedValueOnce(Object.assign(Error("Quota"),{status:429}));
  session.submit("Ciao");
  await vi.advanceTimersByTimeAsync(5000);
  expect(phases.at(-1)?.phase).toBe("quota-limited");
  expect(send).toHaveBeenCalledTimes(1);
});

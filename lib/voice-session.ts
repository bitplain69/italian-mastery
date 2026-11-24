import {microphoneMessage, type VoiceRecognition} from "./voice-tutor";

export type VoicePhase = "idle" | "ready" | "speaking" | "listening" | "finalizing" | "thinking" | "paused" | "permission-denied" | "unsupported" | "recovering" | "quota-limited";
export interface VoiceState {phase: VoicePhase; notice: string}

interface VoicePorts {
  state: (value: VoiceState) => void;
  recognize: () => VoiceRecognition | undefined;
  play: (text: string, done: (error?: string) => void) => () => void;
  send: (text: string, signal: AbortSignal, clearDraft: boolean) => Promise<string>;
  caption: (text: string) => void;
  mark?: (name: string, duration: number) => void;
}

export class VoiceSession {
  private phase: VoicePhase = "idle";
  private generation = 0;
  private recognition?: VoiceRecognition;
  private stopPlayback?: () => void;
  private request?: AbortController;
  private timer?: ReturnType<typeof setTimeout>;
  private lastRequest = -Infinity;
  private auto = true;
  private muted = false;

  setAutomatic(value: boolean) { this.auto = value; }
  setMuted(value: boolean) { this.muted = value; }

  constructor(private port: VoicePorts) {}

  private move(phase: VoicePhase, notice = "") {
    this.phase = phase;
    this.port.state({phase, notice});
  }

  private cancel() {
    this.generation++;
    clearTimeout(this.timer);
    this.request?.abort();
    this.request = undefined;
    const recognition = this.recognition;
    this.recognition = undefined;
    if (recognition) {
      recognition.onend = recognition.onresult = recognition.onerror = null;
      recognition.abort();
    }
    this.stopPlayback?.();
    this.stopPlayback = undefined;
  }

  start(greeting: string) {
    if (this.phase !== "idle") return;
    this.speak(greeting);
  }

  pause() { this.cancel(); this.move("paused"); }
  end() { this.cancel(); this.move("idle"); }
  dispose() { this.cancel(); this.phase = "idle"; }
  resume() {
    if (!["ready","paused","recovering","unsupported","permission-denied","quota-limited"].includes(this.phase)) return;
    if (this.auto) this.listen();
    else this.move("ready");
  }

  replay(text: string) {
    if (this.phase === "idle" || this.phase === "thinking" || this.phase === "finalizing" || this.recognition) return;
    this.cancel();
    this.speak(text, this.phase === "paused" ? "paused" : "ready");
  }

  private speak(text: string, after: VoicePhase = "ready") {
    const generation = this.generation;
    const began = performance.now();
    const finish = (error?: string) => {
      if (generation !== this.generation || this.phase !== "speaking") return;
      clearTimeout(this.timer);
      const stop = this.stopPlayback;
      this.stopPlayback = undefined;
      if (error) {
        stop?.();
        this.move("recovering", error);
        return;
      }
      this.move(after);
      if (this.auto && after === "ready") {
        this.timer = setTimeout(() => {
          if (generation !== this.generation || this.phase !== "ready") return;
          this.port.mark?.("playback-to-listen-cycle", performance.now() - began);
          this.listen();
        }, this.muted ? 0 : 180);
      }
    };
    this.move("speaking");
    if (this.muted) {
      finish();
      return;
    }
    this.timer = setTimeout(() => finish("Italian playback timed out. Replay the reply or resume with the microphone."), 35000);
    try {
      this.stopPlayback = this.port.play(text, finish);
    } catch {
      finish("Italian playback could not start. Try replaying the reply.");
    }
  }

  stopListening() { this.recognition?.stop(); }

  listen() {
    if (this.recognition || this.request || !["ready","paused","recovering","unsupported","permission-denied","quota-limited"].includes(this.phase)) return;
    clearTimeout(this.timer);
    const generation = this.generation;
    try {
      const recognition = this.port.recognize();
      if (!recognition) {
        this.move("unsupported", "Italian transcription is unavailable in this browser. Type a reply or try Chrome.");
        return;
      }
      this.recognition = recognition;
      let finalText = "";
      let previewText = "";
      let finalAt = 0;
      const current = () => generation === this.generation && this.recognition === recognition;
      const finish = () => {
        if (!current()) return false;
        this.recognition = undefined;
        clearTimeout(this.timer);
        return true;
      };
      recognition.onresult = event => {
        if (!current()) return;
        const segments = Array.from(event.results);
        previewText = segments.map(result => result[0].transcript.trim()).filter(Boolean).join(" ").slice(0, 2000);
        const next = segments.filter(result => result.isFinal).map(result => result[0].transcript.trim()).filter(Boolean).join(" ").slice(0, 2000);
        if (next !== finalText) finalAt = performance.now();
        finalText = next;
        this.port.caption(previewText);
      };
      recognition.onend = () => {
        if (!finish()) return;
        if (this.auto && finalText) {
          this.port.caption(finalText);
          this.port.mark?.("final-to-send-queue", performance.now() - finalAt);
          this.submit(finalText, true, true);
        } else if (previewText) {
          this.move("ready", this.auto ? "Review the partial transcript and send it when ready." : "");
        } else {
          this.move("recovering", "No speech was detected. Resume listening or type a reply.");
        }
      };
      recognition.onerror = event => {
        if (!finish()) return;
        const denied = event.error === "not-allowed" || event.error === "service-not-allowed";
        this.move(denied ? "permission-denied" : "recovering", microphoneMessage(event.error));
      };
      this.move("listening");
      recognition.start();
      this.timer = setTimeout(() => {
        if (!current()) return;
        recognition.stop();
        if (!current()) return;
        this.timer = setTimeout(() => {
          if (!finish()) return;
          recognition.abort();
          this.move("recovering", "Transcription timed out. Resume or send any text you captured.");
        }, 3000);
      }, 45000);
    } catch {
      this.cancel();
      this.move("recovering", "The microphone could not start. Resume or type a reply.");
    }
  }

  submit(raw: string, clearDraft = true, fromRecognition = false) {
    const text = raw.trim();
    if (!text || this.recognition || (this.phase === "listening" && !fromRecognition) ||
      ["idle","thinking","speaking","finalizing"].includes(this.phase)) return;
    const generation = this.generation;
    const run = async () => {
      if (generation !== this.generation) return;
      const controller = new AbortController();
      this.request = controller;
      const started = performance.now();
      this.lastRequest = started;
      this.move("thinking");
      try {
        const reply = await this.port.send(text, controller.signal, clearDraft);
        if (generation !== this.generation) return;
        this.request = undefined;
        this.port.mark?.("request-to-reply", performance.now() - started);
        this.speak(reply);
      } catch (error) {
        if (generation !== this.generation) return;
        this.request = undefined;
        const message = error instanceof Error ? error.message : "The tutor is unavailable. Try again.";
        const status = error && typeof error === "object" && "status" in error ? error.status : 0;
        this.move(status === 429 ? "quota-limited" : "recovering", message);
      }
    };
    clearTimeout(this.timer);
    const cooldown = Math.max(0, 4200 - (performance.now() - this.lastRequest));
    if (cooldown) {
      this.move("finalizing", "Waiting for the tutor’s request limit.");
      this.timer = setTimeout(() => void run(), cooldown);
    } else void run();
  }
}

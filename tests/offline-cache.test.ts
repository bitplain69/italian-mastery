import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {describe,expect,it,vi} from 'vitest';

function loadWorker(){
  const handlers=new Map<string,(event:Record<string,unknown>)=>void>();
  const shell=new Response('<script src="/_next/static/app.js"></script>');
  const addAll=vi.fn<(assets:string[])=>Promise<void>>(async()=>{});
  const remove=vi.fn(async()=>true);
  const cache={addAll,put:vi.fn(async()=>{}),match:vi.fn(async()=>shell)};
  const caches={open:vi.fn(async()=>cache),match:vi.fn(async()=>shell),keys:vi.fn(async()=>['italian-study-2026-11-v3','unrelated-cache']),delete:remove};
  const self={location:{origin:'https://study.example.test'},clients:{claim:vi.fn(async()=>{})},
    skipWaiting:vi.fn(async()=>{}),addEventListener:(name:string,handler:(event:Record<string,unknown>)=>void)=>handlers.set(name,handler)};
  const fetch=vi.fn(async()=>{throw Error('Offline');});
  runInNewContext(readFileSync('public/sw.js','utf8'),{self,caches,fetch,Response,URL});
  return {handlers,cache,caches,self,fetch,shell};
}
describe('offline shell',()=>{
  it('preloads the built shell, Bengali fonts and shell references on install',async()=>{
    const w=loadWorker();
    const waitUntil=vi.fn();
    w.handlers.get('install')!({waitUntil});
    await waitUntil.mock.calls[0][0];
    expect(w.cache.addAll.mock.calls[0][0]).toEqual(expect.arrayContaining(['/','/fonts/NotoSansBengali-Regular.ttf']));
    expect(w.cache.addAll.mock.calls[1][0]).toEqual(['/_next/static/app.js']);
    expect(w.self.skipWaiting).toHaveBeenCalledOnce();
    w.handlers.get('activate')!({waitUntil});
    await waitUntil.mock.calls[1][0];
    expect(w.caches.delete.mock.calls).toEqual([['italian-study-2026-11-v3']]);
  });
  it('falls back to the navigation shell offline and bypasses private/API traffic',async()=>{
    const w=loadWorker();
    const respondWith=vi.fn();
    const request=(path:string,method='GET')=>({url:'https://study.example.test'+path,method,mode:'navigate',headers:new Headers()});
    w.handlers.get('fetch')!({request:request('/?day=7'),respondWith});
    expect(await respondWith.mock.calls[0][0]).toBe(w.shell);
    for(const path of ['/api/account','/api/tutor','/api/sync','/api/account/callback']){
      w.handlers.get('fetch')!({request:request(path),respondWith});
    }
    w.handlers.get('fetch')!({request:request('/','POST'),respondWith});
    expect(respondWith).toHaveBeenCalledOnce();
    expect(w.cache.put).not.toHaveBeenCalled();
  });
});

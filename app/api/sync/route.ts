import { ApiIssue, errorReply, json, readBody, requireSession, service } from "../../../lib/cloud";
import { isEvent, uuidPattern } from "../../../lib/event-format";
export const dynamic="force-dynamic";
const pageSize=200;
export async function POST(req:Request) {
  const cookies:string[]=[];
  try {
    const data=await readBody(req,1100000);
    const s=await requireSession(req,cookies);
    if (data.owner!==s.user.id) throw new ApiIssue(409,"Your signed-in account changed. Refresh the account before syncing.");
    if (!Array.isArray(data.events)||data.events.length>30||!data.events.every(isEvent)||
      (data.cursor!==undefined&&data.cursor!==null&&(typeof data.cursor!=="string"||!uuidPattern.test(data.cursor)))) throw new ApiIssue(400,"The sync batch contains invalid learning records.");
    if(data.events.length) {
      const rows=data.events.map(e=>({user_id:s.user.id,id:e.id,kind:e.kind,event_key:e.key,data:e.data,happened_at:e.at}));
      const insert=await service("/rest/v1/study_events?on_conflict=user_id,id",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify(rows)},s.jwt);
      if (!insert.ok) throw new ApiIssue(503,"Progress is queued on this device. Check that the study database migration was applied.");
    }
    const query=new URLSearchParams({select:"id,kind,event_key,data,happened_at",user_id:"eq."+s.user.id,order:"id.asc",limit:String(pageSize)});
    if (data.cursor) query.set("id","gt."+data.cursor);
    const pull=await service("/rest/v1/study_events?"+query,{},s.jwt);
    if (!pull.ok) throw new ApiIssue(503,"Could not download your progress. Your local queue is preserved.");
    const raw: {id:string;kind:string;event_key:string;data:Record<string,unknown>;happened_at:string}[]=await pull.json();
    const events=raw.map(row=>({id:row.id,kind:row.kind,key:row.event_key,data:row.data,at:new Date(row.happened_at).toISOString()}));
    if (!events.every(isEvent)) throw new ApiIssue(502,"The cloud returned an invalid study record.");
    return json({events,next:events.length===pageSize?events[events.length-1].id:null},200,cookies);
  } catch(e){return errorReply(e,cookies);}
}

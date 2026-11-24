import {before, after, test} from "node:test";
import assert from "node:assert/strict";
import {readFile, readdir} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";

const db = new PGlite();
const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";
const event = "11111111-2222-4333-8444-555555555555";

// Supply the auth schema interface that normally comes from Supabase itself.
// Only this in-memory database is touched. The schema under test is the shipped migration.
before(async () => {
  await db.exec(`
    create role authenticated;
    create role anon;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    grant usage on schema auth to authenticated, anon;
  `);
  await db.query("insert into auth.users values ($1), ($2)", [a,b]);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const file of (await readdir(dir)).filter(name => name.endsWith(".sql")).sort()) {
    await db.exec(await readFile(new URL(file, dir), "utf8"));
  }
});
after(async () => { await db.close(); });

async function asUser(user) {
  await db.exec("reset role; set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user]);
}
async function record(user) {
  return db.query(`insert into public.study_events(user_id,id,kind,event_key,happened_at,data)
    values ($1,$2,'review','ciao',now(),'{"correct":true}') on conflict (user_id,id) do nothing`,[user,event]);
}

test("the owner can read a saved event and retry the same insert without duplicating it", async()=>{
  await asUser(a);
  await record(a);
  await record(a);
  assert.equal((await db.query("select id from public.study_events")).rows.length, 1);
});

test("each learner sees only their events, including when identifiers happen to match", async()=>{
  await asUser(b);
  assert.equal((await db.query("select id from public.study_events")).rows.length, 0);
  await record(b);
  const result = await db.query("select user_id from public.study_events");
  assert.deepEqual(result.rows,[{user_id:b}]);
});

test("the database restricts inserting for a different account and changing saved history", async()=>{
  await asUser(a);
  await assert.rejects(record(b), error=>error.code==="42501");
  await assert.rejects(db.query("update public.study_events set kind='lesson'"), error=>error.code==="42501");
  await assert.rejects(db.query("delete from public.study_events"),error=>error.code==="42501");
});

test("anonymous visitors cannot read study history or reserve AI requests",async()=>{
  await db.exec("reset role; set role anon");
  await assert.rejects(db.query("select * from public.study_events"),error=>error.code==="42501");
  await assert.rejects(db.query("select public.reserve_tutor_request()"),error=>error.code==="42501");
});

test("AI quotas are reserved independently and immediate retries are declined",async()=>{
  const reserve=async()=>(await db.query("select public.reserve_tutor_request() as ok")).rows[0].ok;
  await asUser(a);
  assert.equal(await reserve(),true);
  assert.equal(await reserve(),false);
  await asUser(b);
  assert.equal(await reserve(),true);
  await assert.rejects(db.query("select * from public.tutor_usage"),error=>error.code==="42501");
});

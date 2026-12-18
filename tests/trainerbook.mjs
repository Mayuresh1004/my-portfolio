import {test} from "node:test";
import assert from "node:assert/strict";
import {defaults,draftSchema,submission,pageNumber} from "../src/components/trainerbook/model.ts";
import {verify} from "../src/components/trainerbook/verification.ts";

const draft={...defaults,message:" hello 🥰\nworld "};
test("normalize blank and Unicode names, preserve plain text",()=>{
  assert.equal(draftSchema.parse(draft).name,"Anonymous Trainer");
  assert.equal(draftSchema.parse({...draft,name:"  मयुरेश   李 "}).name,"मयुरेश 李");
  assert.equal(draftSchema.parse(draft).message,"hello 🥰\nworld");
  assert.ok(draftSchema.safeParse({...draft,name:"x".repeat(24),message:"x".repeat(280)}).success);
});
for(const patch of [{name:"x".repeat(25)},{name:"a\u202Eb"},{message:"  "},{message:"a\n\n\nb"},
  {message:"x".repeat(281)},{partner:99999},{avatar:"red"},{avatar:"../a"},{is_owner:true},
  {id:1},{is_hidden:false},{theme:"Purple"},{website:"spam"}]){
  test("reject "+JSON.stringify(patch).slice(0,40),()=>{
    assert.equal(submission.safeParse({...draft,website:"",request:crypto.randomUUID(),token:"token",...patch}).success,false);
  });
}
test("page numbers",()=>{
  for(const raw of [["2"],undefined,"-1","0","2.1","Infinity","90000000000"]) assert.equal(pageNumber(raw),1);
  assert.equal(pageNumber("2"),2);
});
test("verification fails closed on expired, mismatched and offline responses",async()=>{
  const ok={success:true,hostname:"mayulabs.dev",action:"trainerbook"};
  const check=send=>verify("test","secret",ok.hostname,send);
  for(const patch of [{success:false},{action:"other"},{hostname:"other"}])
    assert.equal(await check(async()=>Response.json({...ok,...patch})),false);
  assert.equal(await check(async()=>{throw Error()}),false);
  assert.equal(await check(async()=>Response.json(ok)),true);
});

import {trainerId,remaining,invite} from "../src/components/trainerbook/model.ts";
test("only genuine numbers receive padding",()=>{
  assert.equal(trainerId(null),"----");
  assert.equal(trainerId(2),"0002");
  assert.equal(trainerId(10000),"10000");
});
test("retry deadlines expire, round up and reject invalid local values",()=>{
  assert.equal(remaining(301000,1000),"5m 0s");
  assert.equal(remaining(1001,1000),"0m 1s");
  assert.equal(remaining(1000,1000),"");
  assert.equal(remaining(86400001,0),"");
  assert.equal(remaining(NaN,0),"");
});
test("only an owner alone on page one invites a visitor",()=>{
  const owner={owner:true};
  assert.ok(invite(1,[owner]));
  for(const rows of [[],[{}],[owner,{}]]) assert.ok(!invite(1,rows));
  assert.ok(!invite(2,[owner]));
});

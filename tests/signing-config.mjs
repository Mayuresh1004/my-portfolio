import {test} from "node:test";
import assert from "node:assert/strict";
import {signingConfig} from "../src/components/trainerbook/signing-config.ts";

const env={NODE_ENV:"production",SUPABASE_URL:"https://fixture.invalid",
  SUPABASE_SECRET_KEY:"fixture",TURNSTILE_HOSTNAME:"mayulabs.dev",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY:"fixture",TURNSTILE_SECRET_KEY:"fixture",
  TRAINERBOOK_IP_SOURCE:"nginx",TRAINERBOOK_RATE_LIMIT_SECRET:"x".repeat(32)};

test("signing needs database credentials, verification and trusted ingress",()=>{
  assert.equal(signingConfig(env).enabled,true);
  for(const key of Object.keys(env).filter(k=>k!=="NODE_ENV")){
    assert.equal(signingConfig({...env,[key]:" "}).enabled,false,key);
  }
  for(const invalid of [{SUPABASE_URL:"http://fixture.invalid"},{TRAINERBOOK_DAILY:"0"},
    {TRAINERBOOK_MINUTES:"1441"},{TURNSTILE_HOSTNAME:"https://mayulabs.dev"},
    {TURNSTILE_SECRET_KEY:"1x0000000000"},{NEXT_PUBLIC_TURNSTILE_SITE_KEY:"2x0000000000"}]){
    assert.equal(signingConfig({...env,...invalid}).enabled,false);
  }
});

test("local IP and mock data remain development only",()=>{
  const local={...env,TRAINERBOOK_IP_SOURCE:"local",TRAINERBOOK_MOCK:"true"};
  assert.equal(signingConfig(local).enabled,false);
  assert.equal(signingConfig({NODE_ENV:"development",TRAINERBOOK_MOCK:"true"}).mock,true);
  assert.equal(signingConfig({...env,NODE_ENV:"development",TRAINERBOOK_IP_SOURCE:"local"}).enabled,true);
});

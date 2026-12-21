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

import {clientIP} from "../src/components/trainerbook/signing-config.ts";

const production={...env,TRAINERBOOK_IP_SOURCE:"vercel",VERCEL:"1",VERCEL_ENV:"production"};
const visitor=(value,settings=production)=>clientIP(settings,new Headers({
  "x-vercel-forwarded-for":value,"x-real-ip":"192.0.2.2","x-forwarded-for":"192.0.2.3"
}));

test("direct Vercel ingress uses one canonical visitor address",()=>{
  assert.equal(signingConfig(production).enabled,true);
  assert.equal(visitor("192.0.2.1"),"192.0.2.1");
  assert.equal(visitor("2001:0DB8:0:0:0:0:0:1"),"2001:db8::1");
  assert.equal(visitor("::ffff:192.0.2.1"),"192.0.2.1");
  assert.equal(visitor("::ffff:c000:201"),"192.0.2.1");
});

test("missing or ambiguous ingress never falls back",()=>{
  assert.equal(clientIP(production,new Headers({"x-real-ip":"192.0.2.1"})),null);
  for(const ip of ["","bad","192.0.2.4:80","fe80::1%eth0","192.0.2.1, 192.0.2.2","[::1]"])
    assert.equal(visitor(ip),null);
});

test("platform and production flags must agree",()=>{
  for(const change of [{VERCEL:undefined},{VERCEL_ENV:undefined},{VERCEL_ENV:"preview"},
    {NODE_ENV:"development"},{TRAINERBOOK_IP_SOURCE:"unknown"},{TRAINERBOOK_IP_SOURCE:"nginx"}]){
    const settings={...production,...change};
    assert.equal(signingConfig(settings).enabled,false);
    assert.equal(visitor("192.0.2.1",settings),null);
  }
});

test("self-hosted IP handling remains isolated",()=>{
  assert.equal(visitor("192.0.2.1",env),"192.0.2.2");
  assert.equal(clientIP(env,new Headers({"x-real-ip":"192.0.2.1,192.0.2.2"})),null);
  const local={...env,TRAINERBOOK_IP_SOURCE:"local"};
  assert.equal(visitor("",local),null);
  assert.equal(visitor("",{...local,NODE_ENV:"development"}),"127.0.0.1");
});

export async function verify(token:string,secret:string,hostname:string,send=fetch){
  try {
    const response=await send("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
      method:"POST",body:new URLSearchParams({secret,response:token}),
      signal:AbortSignal.timeout(7000),cache:"no-store"
    });
    if(!response.ok) return false;
    const result=await response.json();
    // Official dummy secrets omit the action and always report example.com.
    if(process.env.NODE_ENV==="development"&&/^[123]x0{10}/.test(secret))
      return result.success===true&&result.hostname==="example.com";
    return result.success===true&&result.action==="trainerbook"&&(!hostname||result.hostname===hostname);
  } catch {return false;}
}

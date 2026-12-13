const ORIGIN = "https://week-save.luc951218.workers.dev";
const CALLBACK = ORIGIN + "/api/auth/callback";
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), x=>x.toString(16).padStart(2,"0")).join("");
const hash = async s => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
const cookie = (name,value,age) => name+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
const getCookie = (req,name) => (req.headers.get("Cookie")||"").split(";").map(s=>s.trim()).find(s=>s.startsWith(name+"="))?.slice(name.length+1)||"";
const headers = {"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
const json = (body,status=200) => Response.json(body,{status,headers});
function redirect(location,cookies=[]){const h=new Headers(headers);h.set("Location",location);for(const c of cookies)h.append("Set-Cookie",c);return new Response(null,{status:303,headers:h});}
async function schema(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS auth_sessions (token_hash TEXT PRIMARY KEY, subject TEXT NOT NULL, expires INTEGER NOT NULL)").run();
}
async function session(req,env){
  const token=getCookie(req,"__Host-week_session");
  if(!/^[a-f0-9]{64}$/.test(token))return null;
  await schema(env.DB);
  return env.DB.prepare("SELECT subject FROM auth_sessions WHERE token_hash=? AND expires>?").bind(await hash(token),Date.now()).first();
}
function loginPage(message=""){
  return new Response('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>週週記登入</title><style>body{font-family:system-ui;background:#f5f7fb;display:grid;place-items:center;min-height:90vh;margin:0}main{background:white;padding:32px;border-radius:20px;max-width:320px;text-align:center}a{display:block;background:#007aff;color:white;padding:14px;border-radius:12px;text-decoration:none}</style><main><h1>週週記</h1><p>請使用已授權的 Google 帳號登入</p><p>'+message+'</p><a href="/api/auth/login">使用 Google 登入</a></main></html>',{headers:{...headers,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"}});
}
export default {async fetch(req,env){
  const url=new URL(req.url),p=url.pathname;
  try{
    if(p==="/api/health"){await env.DB.prepare("SELECT 1").first();return json({ok:true,database:true});}
    if(p==="/api/auth/login" && req.method==="GET"){
      if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.ALLOWED_EMAIL)return json({error:"Login configuration missing"},503);
      const state=random(), verifier=random();
      const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier)));
      const challenge=btoa(String.fromCharCode(...digest)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
      const q=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID.trim(),redirect_uri:CALLBACK,response_type:"code",scope:"openid email",state,code_challenge:challenge,code_challenge_method:"S256",prompt:"select_account"});
      return redirect("https://accounts.google.com/o/oauth2/v2/auth?"+q,[cookie("__Host-week_state",state,600),cookie("__Host-week_pkce",verifier,600)]);
    }
    if(p==="/api/auth/callback" && req.method==="GET"){
      const state=getCookie(req,"__Host-week_state"),verifier=getCookie(req,"__Host-week_pkce"),code=url.searchParams.get("code");
      if(!state||!verifier||!code||state!==url.searchParams.get("state"))return loginPage("登入驗證失敗，請重新登入。");
      const t=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code,client_id:env.GOOGLE_CLIENT_ID.trim(),client_secret:env.GOOGLE_CLIENT_SECRET.trim(),redirect_uri:CALLBACK,grant_type:"authorization_code",code_verifier:verifier})});
      if(!t.ok){
        const failure=await t.json().catch(()=>({}));
        const known={invalid_client:"用戶端 ID 或密鑰不符（invalid_client）",invalid_grant:"授權碼已失效、已使用或重新導向設定不符（invalid_grant）",redirect_uri_mismatch:"重新導向 URI 不符（redirect_uri_mismatch）",unauthorized_client:"OAuth 用戶端未獲授權（unauthorized_client）",invalid_request:"授權請求格式錯誤（invalid_request）",deleted_client:"OAuth 用戶端已刪除（deleted_client）"};
        const reason=Object.prototype.hasOwnProperty.call(known,failure.error)?known[failure.error]:"Google 拒絕授權請求（HTTP "+t.status+"）";
        return loginPage(reason+"，請重新登入。");
      }
      const tokens=await t.json();
      const u=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers:{Authorization:"Bearer "+tokens.access_token}});
      if(!u.ok)return loginPage("無法驗證 Google 帳號。");
      const user=await u.json();
      if(user.email_verified!==true||!user.sub||!env.ALLOWED_EMAIL||String(user.email).toLowerCase()!==env.ALLOWED_EMAIL.trim().toLowerCase())return loginPage("此帳號未獲授權。");
      await schema(env.DB);
      const token=random(),age=86400*7;
      await env.DB.prepare("DELETE FROM auth_sessions WHERE expires<=?").bind(Date.now()).run();
      await env.DB.prepare("INSERT INTO auth_sessions VALUES (?,?,?)").bind(await hash(token),user.sub,Date.now()+age*1000).run();
      return redirect("/",[cookie("__Host-week_session",token,age),cookie("__Host-week_state","",0),cookie("__Host-week_pkce","",0)]);
    }
    if(p==="/api/auth/session"){return json({authenticated:!!await session(req,env)});}
    if(p==="/api/auth/logout"&&req.method==="POST"){
      if(req.headers.get("Origin")!==ORIGIN)return json({error:"Forbidden"},403);
      const token=getCookie(req,"__Host-week_session");if(token){await schema(env.DB);await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash=?").bind(await hash(token)).run();}
      return redirect("/",[cookie("__Host-week_session","",0)]);
    }
    if(p==="/api/data"){
      const owner=await session(req,env);
      if(!owner)return json({error:"Unauthorized"},401);
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diary_state (subject TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL)").run();
      if(req.method==="GET"){
        const row=await env.DB.prepare("SELECT revision,payload FROM diary_state WHERE subject=?").bind(owner.subject).first();
        return json(row?{revision:row.revision,data:JSON.parse(row.payload)}:{revision:0,data:null});
      }
      if(req.method!=="PUT")return json({error:"Method not allowed"},405);
      if(req.headers.get("Origin")!==ORIGIN)return json({error:"Forbidden"},403);
      const raw=await req.text();
      if(raw.length>500000)return json({error:"Data too large"},413);
      let body;try{body=JSON.parse(raw);}catch{return json({error:"Invalid JSON"},400);}
      const d=body?.data,rev=body?.revision;
      if(!Number.isSafeInteger(rev)||rev<0||!d||typeof d!=="object"||!["records","futureExpenses","savings","fixedExpenses"].every(k=>Array.isArray(d[k])&&d[k].every(x=>x&&typeof x==="object"&&/^[a-zA-Z0-9_-]{1,100}$/.test(String(x.id)))))return json({error:"Invalid data"},400);
      const payload=JSON.stringify(d);
      const result=rev===0?await env.DB.prepare("INSERT OR IGNORE INTO diary_state(subject,revision,payload) VALUES (?,1,?)").bind(owner.subject,payload).run():await env.DB.prepare("UPDATE diary_state SET revision=revision+1,payload=? WHERE subject=? AND revision=?").bind(payload,owner.subject,rev).run();
      if(result.meta.changes!==1)return json({error:"Conflict"},409);
      return json({revision:rev+1});
    }
    if(p==="/api"||p.startsWith("/api/"))return json({error:"Not available"},404);
    if(!await session(req,env))return loginPage();
    const result=await env.ASSETS.fetch(req);const h=new Headers(result.headers);h.set("Cache-Control","no-store");return new Response(result.body,{status:result.status,headers:h});
  }catch{return json({error:"Service unavailable"},503);}
}};

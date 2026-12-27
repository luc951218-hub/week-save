const APP_ICON_BASE64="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";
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
  return new Response('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>週週記</title><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=353"><link rel="icon" type="image/png" href="/apple-touch-icon.png?v=353"><meta name="apple-mobile-web-app-title" content="週週記"><meta name="application-name" content="週週記"><style>body{font-family:system-ui;background:#f5f7fb;display:grid;place-items:center;min-height:90vh;margin:0}main{background:white;padding:32px;border-radius:20px;max-width:320px;text-align:center}a{display:block;background:#007aff;color:white;padding:14px;border-radius:12px;text-decoration:none}</style><main><h1>週週記</h1><p>請使用已授權的 Google 帳號登入</p><p>'+message+'</p><a href="/api/auth/login">使用 Google 登入</a></main></html>',{headers:{...headers,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"}});
}
export default {async fetch(req,env){
  const url=new URL(req.url),p=url.pathname;
  try{
    if(p==="/apple-touch-icon.png"||p==="/favicon.ico"){if(!["GET","HEAD"].includes(req.method))return new Response(null,{status:405});return new Response(req.method==="HEAD"?null:Uint8Array.from(atob(APP_ICON_BASE64),c=>c.charCodeAt(0)),{headers:{"Content-Type":"image/png","Cache-Control":"public, max-age=3600","X-Content-Type-Options":"nosniff"}});}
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
    // Only release metadata is public; diary APIs and app assets still require a session.
    if(p==="/version.json"){if(!["GET","HEAD"].includes(req.method))return new Response(null,{status:405,headers});const result=await env.ASSETS.fetch(req);const h=new Headers(result.headers);h.set("Cache-Control","no-store");h.set("X-Content-Type-Options","nosniff");return new Response(result.body,{status:result.status,headers:h});}
    if(!await session(req,env))return loginPage();
    const result=await env.ASSETS.fetch(req);const h=new Headers(result.headers);h.set("Cache-Control","no-store");return new Response(result.body,{status:result.status,headers:h});
  }catch{return json({error:"Service unavailable"},503);}
}};

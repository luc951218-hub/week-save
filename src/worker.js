export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      try {
        if (!env.DB) throw new Error("Missing binding");
        await env.DB.prepare("SELECT 1").first();
        return Response.json({ok:true,database:true},{headers:{"Cache-Control":"no-store"}});
      } catch {
        return Response.json({ok:false},{status:503,headers:{"Cache-Control":"no-store"}});
      }
    }
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return new Response("Not available",{status:404,headers:{"Cache-Control":"no-store"}});
    return env.ASSETS.fetch(request);
  }
};

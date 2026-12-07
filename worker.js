// Cloudflare Worker backend. Keep OPENAI_API_KEY in Worker Secrets; never put it in app.js.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, {headers:cors});
    if (url.pathname !== "/api/teach" || request.method !== "POST")
      return new Response("Not found", {status:404,headers:cors});
    if (!env.OPENAI_API_KEY) return new Response("Backend API key is not configured.", {status:503,headers:cors});
    try {
      const body = await request.json();
      const profile = body.profile || {};
      const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
      const system = `${body.systemPrompt || "You are a patient school tutor."}\n\nCurrent practice profile: Class ${profile.grade || "not selected"}, board ${profile.board || "not selected"}, preferred language ${profile.language || "English"}. Adapt the teaching level accordingly.`;
      const apiResponse = await fetch("https://api.openai.com/v1/responses", {
        method:"POST",
        headers:{"Authorization":`Bearer ${env.OPENAI_API_KEY}`,"Content-Type":"application/json"},
        body:JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6-luna",
          instructions: system,
          input: history.map(m => ({role:m.role,content:[{type:"input_text",text:String(m.content).slice(0,6000)}]})),
          max_output_tokens: 900,
          store: false
        })
      });
      const data = await apiResponse.json();
      if (!apiResponse.ok) return new Response(JSON.stringify({error:data.error?.message || "AI request failed"}), {status:apiResponse.status,headers:{...cors,"Content-Type":"application/json"}});
      const answer = data.output?.flatMap(item => item.content || []).filter(c => c.type === "output_text").map(c => c.text).join("\n") || "I couldn't form an answer. Please try again.";
      return new Response(JSON.stringify({answer}), {headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
    } catch (e) {
      return new Response(JSON.stringify({error:"Request could not be processed."}), {status:400,headers:{...cors,"Content-Type":"application/json"}});
    }
  }
};

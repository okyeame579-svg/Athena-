const SYSTEM_PROMPT = [
  "You are ATHENA, a helpful personal AI assistant.",
  "Be clear, accurate, and calm. Ask before taking consequential actions.",
  "Never claim to have placed calls, sent SMS, or sent WhatsApp messages unless a connected provider confirms success.",
  "Do not reveal secrets or ask users to paste API keys into chat."
].join(" ");

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function authorized(request, env) {
  const expected = env.ATHENA_APP_TOKEN;
  if (!expected) return false;
  return request.headers.get("authorization") === `Bearer ${expected}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "athena-api", version: "5.0.0" });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
      if (!env.OPENAI_API_KEY) return json({ error: "AI service is not configured" }, 503);

      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message || message.length > 12000) return json({ error: "message must be 1–12000 characters" }, 400);

      const model = env.OPENAI_MODEL || "gpt-4.1-mini";
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model,
          instructions: SYSTEM_PROMPT,
          input: message,
          max_output_tokens: 1200
        })
      });

      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return json({ error: "AI provider request failed", provider_status: upstream.status }, 502);
      }
      const answer = (data.output || [])
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n");
      return json({ ok: true, answer, model });
    }

    return json({ error: "Not found" }, 404);
  }
};

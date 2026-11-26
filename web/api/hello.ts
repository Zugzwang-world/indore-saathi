// Vercel Function: GET /api/hello. Web-standard handler (verified 26 Nov 2026, vercel.com/docs/functions/functions-api-reference).
// `export default { fetch }` handles every HTTP method in one function. CORS is set here and in vercel.json,
// so the endpoint works from a Claude artifact or a judging portal on another origin.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    return Response.json({ message: 'hello', at: new Date().toISOString() }, { headers: CORS })
  },
}

export function POST(): Response {
  const response = new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
  const headers = new Headers(response.headers);
  headers.set(
    "Set-Cookie",
    `dr_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
  return new Response(response.body, { status: 200, headers });
}

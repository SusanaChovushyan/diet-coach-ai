export async function GET() {
  return Response.json(
    { data: { ok: true, service: "web", timestamp: new Date().toISOString() } },
    { status: 200 },
  );
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return new Response(
    "<!doctype html><html lang=\"en\"><head><title>Diagnostic HTML</title></head><body><h1>Diagnostic HTML rendered</h1></body></html>",
    {
      headers: { "content-type": "text/html; charset=utf-8" },
    },
  );
}

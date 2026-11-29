// /api/notes: listener notes, owned by P5. Stub returns an empty list so the route answers 200.
export async function onRequestGet() {
  return new Response(JSON.stringify({ notes: [] }), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

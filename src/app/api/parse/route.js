export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');
  if (!url) return Response.json({ error: 'No URL' }, { status: 400 });

  try {
    const Mercury = require('@postlight/parser');
    const result = await Mercury.parse(url);
    return Response.json(result);
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Failed to parse' }, { status: 500 });
  }
}
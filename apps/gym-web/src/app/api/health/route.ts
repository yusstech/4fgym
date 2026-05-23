export function GET() {
  return Response.json({
    status: 'ok',
    service: 'gym-web',
    time: new Date().toISOString(),
  });
}

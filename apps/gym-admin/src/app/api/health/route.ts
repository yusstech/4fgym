export function GET() {
  return Response.json({
    status: 'ok',
    service: 'gym-admin',
    time: new Date().toISOString(),
  });
}

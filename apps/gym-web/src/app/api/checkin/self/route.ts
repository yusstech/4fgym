import { auth } from '@/auth';
import { selfCheckIn } from '@/server/checkin/self-checkin';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ ok: false, code: 'unauthenticated', message: 'Sign in first.' }, { status: 401 });
  }

  let body: { token?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, code: 'bad_request', message: 'Invalid JSON.' }, { status: 400 });
  }

  const token = typeof body.token === 'string' ? body.token : '';
  if (!token) {
    return Response.json({ ok: false, code: 'bad_request', message: 'token is required.' }, { status: 400 });
  }

  const result = await selfCheckIn(session.user.id, token);
  return Response.json(result, { status: result.ok ? 200 : 400 });
}

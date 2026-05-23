'use server';

import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { auth } from '@/auth';
import { startCheckout } from '@/server/checkout/start';

export async function startCheckoutAction(formData: FormData) {
  const planId = String(formData.get('planId') ?? '');
  if (!planId) redirect('/plans');

  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    redirect(`/signup?intent=plan&planId=${encodeURIComponent(planId)}`);
  }

  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  const baseUrl = `${proto}://${host}`;

  const result = await startCheckout({
    userId: session.user.id,
    userEmail: session.user.email,
    planId,
    baseUrl,
  });

  if (!result.ok) {
    redirect(`/plans?error=${encodeURIComponent(result.code)}`);
  }

  redirect(result.authorizationUrl);
}

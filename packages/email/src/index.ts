import { Resend } from 'resend';
import { welcomeTemplate } from './templates/welcome';
import { paymentSuccessTemplate } from './templates/payment-success';

const FROM = process.env.EMAIL_FROM ?? '4FEXELLENCE <no-reply@4fexellence.local>';

function getClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

type SendResult = { ok: true; id: string } | { ok: false; error: string };

async function send(to: string, subject: string, html: string): Promise<SendResult> {
  const client = getClient();
  if (!client) {
    // In local dev without a Resend key, log to console so flows can be tested.
    console.info(`[email:dev] to=${to} subject="${subject}"\n${html}`);
    return { ok: true, id: 'dev-noop' };
  }
  const res = await client.emails.send({ from: FROM, to, subject, html });
  if (res.error) return { ok: false, error: res.error.message };
  return { ok: true, id: res.data?.id ?? '' };
}

export const email = {
  sendWelcome: (to: string, fullName: string, verifyUrl: string) =>
    send(to, 'Welcome to 4FEXELLENCE — verify your email', welcomeTemplate({ fullName, verifyUrl })),

  sendPaymentSuccess: (to: string, fullName: string, planName: string, expiresAt: Date) =>
    send(
      to,
      `Your ${planName} subscription is active`,
      paymentSuccessTemplate({ fullName, planName, expiresAt }),
    ),
};

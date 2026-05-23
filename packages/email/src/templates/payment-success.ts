export function paymentSuccessTemplate({
  fullName,
  planName,
  expiresAt,
}: {
  fullName: string;
  planName: string;
  expiresAt: Date;
}): string {
  const formatted = expiresAt.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return `
    <!doctype html>
    <html>
      <body style="font-family: -apple-system, system-ui, sans-serif; background: #f4f4f5; padding: 24px;">
        <div style="max-width: 560px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 12px;">
          <h1 style="font-size: 28px; margin: 0 0 16px; color: #18181b;">You're active, ${fullName}.</h1>
          <p style="color: #52525b; line-height: 1.5;">
            Your <strong>${planName}</strong> subscription is now live and runs until <strong>${formatted}</strong>.
          </p>
          <p style="color: #52525b; line-height: 1.5;">
            Open your member dashboard to grab your check-in QR code.
          </p>
        </div>
      </body>
    </html>
  `.trim();
}

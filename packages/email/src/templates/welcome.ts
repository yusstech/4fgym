export function welcomeTemplate({
  fullName,
  verifyUrl,
}: {
  fullName: string;
  verifyUrl: string;
}): string {
  return `
    <!doctype html>
    <html>
      <body style="font-family: -apple-system, system-ui, sans-serif; background: #f4f4f5; padding: 24px;">
        <div style="max-width: 560px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 12px;">
          <h1 style="font-size: 28px; margin: 0 0 16px; color: #18181b;">Welcome, ${fullName}.</h1>
          <p style="color: #52525b; line-height: 1.5;">
            Confirm your email to activate your account.
          </p>
          <p style="margin: 24px 0;">
            <a href="${verifyUrl}" style="display: inline-block; background: #a3e635; color: #09090b; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-weight: 600;">
              Verify email
            </a>
          </p>
          <p style="color: #71717a; font-size: 13px; line-height: 1.5;">
            This link expires in 24 hours. If you didn't sign up for 4FEXELLENCE, you can ignore this email.
          </p>
        </div>
      </body>
    </html>
  `.trim();
}

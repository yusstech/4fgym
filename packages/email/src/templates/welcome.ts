export function welcomeTemplate({ fullName }: { fullName: string }): string {
  return `
    <!doctype html>
    <html>
      <body style="font-family: -apple-system, system-ui, sans-serif; background: #f4f4f5; padding: 24px;">
        <div style="max-width: 560px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 12px;">
          <h1 style="font-size: 28px; margin: 0 0 16px; color: #18181b;">Welcome, ${fullName}.</h1>
          <p style="color: #52525b; line-height: 1.5;">
            You're in. Verify your email, pick a plan, and we'll see you at the gym.
          </p>
        </div>
      </body>
    </html>
  `.trim();
}

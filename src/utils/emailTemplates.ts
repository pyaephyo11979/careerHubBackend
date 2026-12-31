const BRAND_NAME = "CareerHub";
const APP_URL = process.env.APP_URL ?? "https://careerhub.app";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

interface EmailLayoutOptions {
  preheader: string;
  title: string;
  accent: string;
  content: string;
}

const renderLayout = ({
  preheader,
  title,
  accent,
  content,
}: EmailLayoutOptions) => `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${escapeHtml(title)}</title>
    <style>
      body { margin: 0; padding: 0; width: 100%; background-color: #f4f6fb; }
      img { border: 0; outline: none; text-decoration: none; }
      a { text-decoration: none; }
      @media (max-width: 600px) {
        .email-card { width: 100% !important; border-radius: 0 !important; }
        .email-padding { padding: 32px 24px !important; }
        .otp-code { letter-spacing: 8px !important; font-size: 30px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
    <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">
      ${escapeHtml(preheader)}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6fb;">
      <tr>
        <td align="center" style="padding:48px 16px;">
          <table role="presentation" class="email-card" width="560" cellpadding="0" cellspacing="0" border="0" style="width:560px;max-width:100%;background-color:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 12px 40px rgba(15,23,42,0.08);">
            <tr>
              <td style="height:6px;background-color:${accent};font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td class="email-padding" style="padding:40px 48px 8px 48px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td>
                      <span style="display:inline-block;width:40px;height:40px;line-height:40px;text-align:center;border-radius:12px;background-color:${accent};color:#ffffff;font-size:18px;font-weight:700;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">C</span>
                      <span style="display:inline-block;margin-left:12px;vertical-align:middle;font-size:18px;font-weight:700;letter-spacing:-0.2px;color:#0f172a;">${BRAND_NAME}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td class="email-padding" style="padding:24px 48px 8px 48px;">
                <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.3;font-weight:700;letter-spacing:-0.4px;color:#0f172a;">${title}</h1>
                ${content}
              </td>
            </tr>
            <tr>
              <td class="email-padding" style="padding:32px 48px 40px 48px;">
                <p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;">
                  This email was sent by ${BRAND_NAME}. If you didn't request it, you can safely ignore this message.
                </p>
                <p style="margin:12px 0 0 0;font-size:13px;line-height:1.6;color:#94a3b8;">
                  Need help? <a href="${APP_URL}" style="color:${accent};font-weight:500;">Visit ${BRAND_NAME}</a>
                </p>
              </td>
            </tr>
          </table>
          <p style="margin:24px 0 0 0;font-size:12px;line-height:1.5;color:#a1a8b8;">
            &copy; ${new Date().getFullYear()} ${BRAND_NAME}. All rights reserved.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

const renderOtpContent = (prompt: string, otp: string, accent: string) => `
  <p style="margin:0 0 24px 0;font-size:15px;line-height:1.7;color:#475569;">${prompt}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" style="padding:24px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;">
        <span class="otp-code" style="display:inline-block;font-size:36px;line-height:1.2;font-weight:700;letter-spacing:12px;color:${accent};font-family:'SF Mono',Menlo,Consolas,'Courier New',monospace;">${escapeHtml(otp)}</span>
      </td>
    </tr>
  </table>
  <p style="margin:24px 0 0 0;font-size:14px;line-height:1.7;color:#64748b;">
    This code expires in <strong style="color:#0f172a;">10 minutes</strong>. Never share it with anyone.
  </p>`;

export const sentOTPCodeTemplate = (otp: string) => {
  const accent = "#4f46e5";
  return renderLayout({
    preheader: `Your ${BRAND_NAME} verification code is ${otp}`,
    title: "Verify your email",
    accent,
    content: renderOtpContent(
      `Use the verification code below to confirm your ${BRAND_NAME} account.`,
      otp,
      accent,
    ),
  });
};

const renderResetLinkContent = (
  prompt: string,
  link: string,
  accent: string,
) => `
  <p style="margin:0 0 24px 0;font-size:15px;line-height:1.7;color:#475569;">${prompt}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" style="padding:8px 0;">
        <a href="${escapeHtml(link)}" style="display:inline-block;padding:16px 36px;border-radius:12px;background-color:${accent};color:#ffffff;font-size:16px;font-weight:600;letter-spacing:-0.1px;line-height:1.2;">Reset password</a>
      </td>
    </tr>
  </table>
  <p style="margin:24px 0 0 0;font-size:13px;line-height:1.7;color:#64748b;">
    Button not working? Paste this link into your browser:
  </p>
  <p style="margin:8px 0 0 0;font-size:13px;line-height:1.6;word-break:break-all;">
    <a href="${escapeHtml(link)}" style="color:${accent};font-weight:500;">${escapeHtml(link)}</a>
  </p>
  <p style="margin:24px 0 0 0;font-size:14px;line-height:1.7;color:#64748b;">
    This link expires in <strong style="color:#0f172a;">1 hour</strong> and can only be used once.
  </p>`;

export const resetPasswordTemplate = (token: string) => {
  const resetLink = `${APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  const accent = "#0f766e";
  return renderLayout({
    preheader: `Reset your ${BRAND_NAME} password using the secure link inside.`,
    title: "Reset your password",
    accent,
    content: renderResetLinkContent(
      `We received a request to reset your ${BRAND_NAME} password. Click the button below to choose a new password.`,
      resetLink,
      accent,
    ),
  });
};

export const jobApplicationApprovedTemplate = (jobTitle: string) => {
  const accent = "#059669";
  return renderLayout({
    preheader: `Your application for ${jobTitle} has been approved.`,
    title: "Job Application Approved",
    accent,
    content: `
        <p style="margin:0 0 24px 0;font-size:15px;line-height:1.7;color:#475569;">
          Congratulations! Your application for the position of <strong>${escapeHtml(jobTitle)}</strong> has been approved by the employer.
        </p>
        <p style="margin:0 0 24px 0;font-size:15px;line-height:1.7;color:#475569;">
          Please wait for further instructions from the employer regarding the next steps in the hiring process.
        </p>
        <p style="margin:0 0 24px 0;font-size:15px;line-height:1.7;color:#475569;">
          Check your application at <a href="${APP_URL}" style="color:${accent};font-weight:500;">${BRAND_NAME}</a> for updates.
        </p>
      `,
  });
};

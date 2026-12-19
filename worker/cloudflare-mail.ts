import { EMAIL_PORTRAIT } from "./email-portrait";

export const CLOUDFLARE_FROM = "hello@ramjanaliakash.com";

function escapeHtml(value: string) {
  return value.replace(/[&<>"\']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "\'": "&#39;" })[char]!);
}

function formNotificationHtml(body: string) {
  const rows = body.split("\\n").filter(Boolean).map((line) => {
    const separator = line.indexOf(":");
    if (separator < 1) return `<tr><td colspan="2" style="padding:10px 16px;color:#253027;white-space:pre-wrap">${escapeHtml(line)}</td></tr>`;
    const label = escapeHtml(line.slice(0, separator).trim());
    const value = escapeHtml(line.slice(separator + 1).trim());
    return `<tr><th scope="row" align="left" style="width:120px;padding:12px 16px;color:#637063;font-weight:600;vertical-align:top;border-top:1px solid #edf0e9">${label}</th><td style="padding:12px 16px;color:#172118;white-space:pre-wrap;overflow-wrap:anywhere;border-top:1px solid #edf0e9">${value}</td></tr>`;
  }).join("");
  return `<!doctype html><html><body style="margin:0;padding:28px 12px;background:#f5f7f2;font-family:Arial,sans-serif;color:#172118"><div style="max-width:600px;margin:auto"><div style="padding:0 4px 18px;font-size:12px;font-weight:700;letter-spacing:.12em;color:#5c7253">RAMJAN ALI AKASH · WEBSITE</div><div style="background:#fff;border:1px solid #e5e9df;border-radius:16px;overflow:hidden"><div style="padding:26px 26px 22px;background:#eff8ce"><div style="font-size:12px;font-weight:700;letter-spacing:.08em;color:#486339;text-transform:uppercase">New enquiry</div><h1 style="margin:8px 0 0;font-size:24px;line-height:1.3;color:#172118">Website form submission</h1></div><div style="padding:8px 10px 16px"><table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5">${rows}</table></div></div><p style="padding:0 4px;margin:16px 0;color:#667166;font-size:12px;line-height:1.5">Reply to this email to contact the visitor when an email address was provided.</p></div></body></html>`;
}

export async function sendCloudflareMail(
  email: SendEmail,
  mail: { to: string; subject: string; body: string; replyTo?: string; inReplyTo?: string; portrait?: boolean; formNotification?: boolean; attachments?: { filename: string; contentType: string; content: string }[] },
) {
  const cid = "ramjan-ali-akash";
  const messageId = mail.inReplyTo?.trim();
  const threadHeaders = messageId && /^<[^<>\s]+>$/u.test(messageId)
    ? { "In-Reply-To": messageId, References: messageId }
    : undefined;
  const html = mail.formNotification ? formNotificationHtml(mail.body) : mail.portrait ? [
    '<div style="font:15px/1.55 Arial,sans-serif;color:#202124">',
    ...mail.body.split(/\n\s*\n/).map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`),
    `<p><img src="cid:${cid}" width="64" height="64" alt="Ramjan Ali Akash" style="display:block;width:64px;height:64px;border-radius:50%"></p>`,
    "</div>",
  ].join("") : undefined;
  return email.send({
    from: { email: CLOUDFLARE_FROM, name: "Ramjan Ali Akash" },
    to: mail.to,
    subject: mail.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
    text: mail.body,
    replyTo: mail.replyTo,
    headers: threadHeaders,
    ...(html ? { html } : {}),
    ...((html || mail.attachments?.length) ? {
      attachments: [
        ...(mail.portrait ? [{
        disposition: "inline",
        filename: "ramjan-ali-akash.jpg",
        type: "image/jpeg",
        contentId: cid,
        content: EMAIL_PORTRAIT,
        }] : []),
        ...(mail.attachments ?? []).map((file) => ({ disposition: "attachment", filename: file.filename, type: file.contentType, content: file.content })),
      ],
    } : {}),
  });
}

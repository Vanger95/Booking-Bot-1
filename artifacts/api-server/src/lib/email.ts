import { Resend } from "resend";
import { logger } from "./logger";

// ─── Lazy client — only instantiated when a key is present ───────────────────

let resend: Resend | null = null;

function getClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!resend) resend = new Resend(key);
  return resend;
}

const FROM = process.env.EMAIL_FROM ?? "BooklyAI <noreply@booklyai.com>";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface BookingEmailData {
  customerName: string;
  customerEmail: string;
  serviceName: string;
  bookingDate: string; // YYYY-MM-DD
  startTime: string;  // HH:MM
  endTime: string;    // HH:MM
  businessName: string;
  businessEmail?: string | null;
  businessAddress?: string | null;
  notes?: string | null;
  bookingId: number;
}

// ─── Formatters ──────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function pad(n: number) {
  return String(n).padStart(6, "0");
}

// ─── HTML helpers ─────────────────────────────────────────────────────────────

const TEAL = "#00696e"; // primary color
const TEAL_LIGHT = "#e6f4f5";

function baseLayout(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1a1a1a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f8;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
        <!-- Header -->
        <tr>
          <td style="background:${TEAL};padding:28px 32px;text-align:center;">
            <span style="font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">BooklyAI</span>
          </td>
        </tr>
        <!-- Body -->
        <tr><td style="padding:32px;">${body}</td></tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:20px 32px;border-top:1px solid #e5e7eb;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">Powered by BooklyAI &mdash; Online booking for UK small businesses</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function detailRow(label: string, value: string): string {
  return `
  <tr>
    <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;">
      <span style="font-size:13px;color:#6b7280;">${label}</span>
    </td>
    <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;text-align:right;">
      <span style="font-size:13px;font-weight:600;color:#111827;">${value}</span>
    </td>
  </tr>`;
}

// ─── Template 1: Customer confirmation ───────────────────────────────────────

function buildCustomerEmail(d: BookingEmailData): { subject: string; html: string; text: string } {
  const subject = `Booking confirmed — ${d.serviceName} at ${d.businessName}`;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:${TEAL};">Your booking is confirmed</h1>
    <p style="margin:0 0 24px;font-size:15px;color:#374151;">
      Hi ${d.customerName}, you're all set at <strong>${d.businessName}</strong>. Here are your appointment details.
    </p>

    <div style="background:${TEAL_LIGHT};border-radius:10px;padding:20px 24px;margin-bottom:24px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        ${detailRow("Service", d.serviceName)}
        ${detailRow("Date", formatDate(d.bookingDate))}
        ${detailRow("Time", `${d.startTime} &ndash; ${d.endTime}`)}
        ${d.businessAddress ? detailRow("Location", d.businessAddress) : ""}
        ${detailRow("Reference", `#${pad(d.bookingId)}`)}
      </table>
    </div>

    ${d.notes ? `
    <div style="background:#f9fafb;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
      <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Your notes</p>
      <p style="margin:0;font-size:14px;color:#374151;">${d.notes}</p>
    </div>` : ""}

    <p style="margin:0 0 6px;font-size:14px;color:#374151;">
      Need to cancel or reschedule? Contact <strong>${d.businessName}</strong> directly${d.businessEmail ? ` at <a href="mailto:${d.businessEmail}" style="color:${TEAL};">${d.businessEmail}</a>` : ""}.
    </p>
  `;

  const text = `Booking confirmed — ${d.serviceName} at ${d.businessName}

Hi ${d.customerName},

Your appointment is confirmed. Here are the details:

Service: ${d.serviceName}
Date: ${formatDate(d.bookingDate)}
Time: ${d.startTime} - ${d.endTime}
${d.businessAddress ? `Location: ${d.businessAddress}\n` : ""}Reference: #${pad(d.bookingId)}
${d.notes ? `\nYour notes: ${d.notes}\n` : ""}
To cancel or reschedule, contact ${d.businessName}${d.businessEmail ? ` at ${d.businessEmail}` : ""}.

Powered by BooklyAI`;

  return { subject, html: baseLayout(subject, body), text };
}

// ─── Template 2: Business new booking notification ───────────────────────────

function buildBusinessEmail(d: BookingEmailData): { subject: string; html: string; text: string } {
  const subject = `New booking — ${d.customerName} for ${d.serviceName}`;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:${TEAL};">New booking received</h1>
    <p style="margin:0 0 24px;font-size:15px;color:#374151;">
      A new appointment has been booked for <strong>${d.businessName}</strong>.
    </p>

    <div style="background:${TEAL_LIGHT};border-radius:10px;padding:20px 24px;margin-bottom:24px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        ${detailRow("Customer", d.customerName)}
        ${detailRow("Email", `<a href="mailto:${d.customerEmail}" style="color:${TEAL};">${d.customerEmail}</a>`)}
        ${detailRow("Service", d.serviceName)}
        ${detailRow("Date", formatDate(d.bookingDate))}
        ${detailRow("Time", `${d.startTime} &ndash; ${d.endTime}`)}
        ${detailRow("Reference", `#${pad(d.bookingId)}`)}
      </table>
    </div>

    ${d.notes ? `
    <div style="background:#fff9e6;border:1px solid #fde68a;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
      <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#92400e;text-transform:uppercase;letter-spacing:0.5px;">Customer notes</p>
      <p style="margin:0;font-size:14px;color:#374151;">${d.notes}</p>
    </div>` : ""}

    <p style="margin:0;font-size:13px;color:#9ca3af;">
      Log in to your BooklyAI dashboard to view or manage this booking.
    </p>
  `;

  const text = `New booking received — ${d.businessName}

Customer: ${d.customerName}
Email: ${d.customerEmail}
Service: ${d.serviceName}
Date: ${formatDate(d.bookingDate)}
Time: ${d.startTime} - ${d.endTime}
Reference: #${pad(d.bookingId)}
${d.notes ? `\nCustomer notes: ${d.notes}\n` : ""}
Log in to your BooklyAI dashboard to manage this booking.

Powered by BooklyAI`;

  return { subject, html: baseLayout(subject, text), text };
}

// ─── Public send functions ────────────────────────────────────────────────────

export async function sendBookingConfirmationToCustomer(data: BookingEmailData): Promise<void> {
  const client = getClient();
  if (!client) {
    logger.warn("RESEND_API_KEY not set — skipping customer confirmation email");
    return;
  }

  try {
    const { subject, html, text } = buildCustomerEmail(data);
    await client.emails.send({
      from: FROM,
      to: data.customerEmail,
      subject,
      html,
      text,
    });
    logger.info({ bookingId: data.bookingId, to: data.customerEmail }, "Customer confirmation email sent");
  } catch (err) {
    logger.error({ err, bookingId: data.bookingId }, "Failed to send customer confirmation email");
  }
}

export async function sendNewBookingNotificationToBusiness(
  data: BookingEmailData,
  ownerEmail: string,
): Promise<void> {
  const client = getClient();
  if (!client) {
    logger.warn("RESEND_API_KEY not set — skipping business notification email");
    return;
  }

  try {
    const { subject, html, text } = buildBusinessEmail(data);
    await client.emails.send({
      from: FROM,
      to: ownerEmail,
      subject,
      html,
      text,
    });
    logger.info({ bookingId: data.bookingId, to: ownerEmail }, "Business notification email sent");
  } catch (err) {
    logger.error({ err, bookingId: data.bookingId }, "Failed to send business notification email");
  }
}

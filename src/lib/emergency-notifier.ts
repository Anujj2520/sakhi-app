import nodemailer from 'nodemailer';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { emergencyNotifications } from '../db/schema.ts';

export type NotificationDeliveryStatus = 'sent' | 'failed' | 'unconfigured' | 'simulated' | 'queued';

export interface NotificationDispatchSummary {
  total: number;
  sent: number;
  failed: number;
  unconfigured: number;
  simulated: number;
}

export interface EmergencyAlertPayload {
  incidentCode: string;
  userName: string;
  triggerSource: string;
  latitude: number | null;
  longitude: number | null;
  isTest: boolean;
  activatedAt?: Date;
}

function hasRealEnv(name: string): boolean {
  const val = process.env[name]?.trim() ?? '';
  if (!val) return false;
  if (/^(MY_|YOUR_|PASTE_|REPLACE_|CHANGE_ME)/i.test(val)) return false;
  return true;
}

export function isEmailGatewayConfigured(): boolean {
  const hasResend = hasRealEnv('RESEND_API_KEY');
  const hasSmtp = hasRealEnv('SMTP_HOST') && hasRealEnv('SMTP_USER') && hasRealEnv('SMTP_PASS');
  return hasResend || hasSmtp;
}

export function isSmsGatewayConfigured(): boolean {
  const hasTwilio =
    hasRealEnv('TWILIO_ACCOUNT_SID') &&
    hasRealEnv('TWILIO_AUTH_TOKEN') &&
    hasRealEnv('TWILIO_FROM_NUMBER');
  const hasMsg91 = hasRealEnv('MSG91_AUTH_KEY') && hasRealEnv('MSG91_TEMPLATE_ID');
  return hasTwilio || hasMsg91;
}

export function getNotificationGatewayStatus() {
  return {
    emailConfigured: isEmailGatewayConfigured(),
    emailProvider: hasRealEnv('RESEND_API_KEY')
      ? 'resend'
      : hasRealEnv('SMTP_HOST') && hasRealEnv('SMTP_USER') && hasRealEnv('SMTP_PASS')
        ? 'smtp'
        : null,
    smsConfigured: isSmsGatewayConfigured(),
    smsProvider:
      hasRealEnv('TWILIO_ACCOUNT_SID') &&
      hasRealEnv('TWILIO_AUTH_TOKEN') &&
      hasRealEnv('TWILIO_FROM_NUMBER')
        ? 'twilio'
        : hasRealEnv('MSG91_AUTH_KEY') && hasRealEnv('MSG91_TEMPLATE_ID')
          ? 'msg91'
          : null,
  };
}

function formatLocationText(lat: number | null, lng: number | null): {
  summary: string;
  mapsUrl: string | null;
} {
  if (typeof lat === 'number' && Number.isFinite(lat) && typeof lng === 'number' && Number.isFinite(lng)) {
    const coords = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    return {
      summary: coords,
      mapsUrl: `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`,
    };
  }
  return { summary: 'GPS coordinates unavailable', mapsUrl: null };
}

function escapeHtml(raw: string): string {
  return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function sendEmergencyEmail(params: {
  toEmail: string;
  recipientName: string;
  alert: EmergencyAlertPayload;
}): Promise<{ status: 'sent' | 'failed' | 'unconfigured'; detail: string }> {
  if (!isEmailGatewayConfigured()) {
    return {
      status: 'unconfigured',
      detail: 'Email gateway not configured (set RESEND_API_KEY or SMTP_* env vars).',
    };
  }

  const loc = formatLocationText(params.alert.latitude, params.alert.longitude);
  const label = params.alert.isTest ? '[TEST] SAKHI 2.0 Emergency Alert' : 'EMERGENCY SOS ALERT — SAKHI 2.0';
  const sourceLabel = params.alert.triggerSource.replace(/_/g, ' ');
  const timestamp = (params.alert.activatedAt ?? new Date()).toISOString();

  const textBody = [
    `${label}`,
    `Incident Code: ${params.alert.incidentCode}`,
    `Member: ${params.alert.userName}`,
    `Trigger Source: ${sourceLabel}`,
    `Time (UTC): ${timestamp}`,
    `Location: ${loc.summary}`,
    loc.mapsUrl ? `Map Link: ${loc.mapsUrl}` : 'Map Link: Unavailable (no GPS fix received)',
    '',
    params.alert.isTest
      ? 'This is a test drill from SAKHI 2.0. No action required.'
      : 'Please try to reach them immediately or contact local emergency services (112).',
  ].join('\n');

  const htmlBody = `
    <div style="background:#121316;color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;padding:28px 18px;">
      <div style="max-width:520px;margin:0 auto;background:#16181D;border:1px solid #DC2626;border-radius:12px;padding:24px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#EF4444;">${escapeHtml(label)}</div>
        <h1 style="margin:10px 0 12px;font-size:20px;color:#FFFFFF;">${escapeHtml(params.alert.userName)} triggered SOS</h1>
        <p style="margin:0 0 8px;font-size:13px;color:#C8CDD4;"><strong>Incident:</strong> ${escapeHtml(params.alert.incidentCode)}</p>
        <p style="margin:0 0 8px;font-size:13px;color:#C8CDD4;"><strong>Source:</strong> ${escapeHtml(sourceLabel)}</p>
        <p style="margin:0 0 8px;font-size:13px;color:#C8CDD4;"><strong>Location:</strong> ${escapeHtml(loc.summary)}</p>
        <p style="margin:0 0 18px;font-size:12px;color:#9AA1AD;"><strong>Time (UTC):</strong> ${escapeHtml(timestamp)}</p>
        ${
          loc.mapsUrl
            ? `<a href="${loc.mapsUrl}" style="display:inline-block;background:#DC2626;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;padding:10px 18px;border-radius:8px;">Open Live Location in Maps</a>`
            : `<p style="font-size:12px;color:#EF4444;">No GPS coordinates were received with this alert.</p>`
        }
        <p style="margin:20px 0 0;font-size:12px;color:#9AA1AD;">
          ${params.alert.isTest ? 'This was a test notification.' : 'If you cannot reach them, call emergency services (112) immediately.'}
        </p>
      </div>
    </div>
  `;

  try {
    const resendKey = process.env['RESEND_API_KEY']?.trim();
    if (resendKey) {
      const fromAddress = process.env['RESEND_FROM']?.trim() || 'SAKHI 2.0 <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [params.toEmail],
          subject: `${label} (${params.alert.incidentCode})`,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (!res.ok) {
        return { status: 'failed', detail: `Resend rejected request (HTTP ${res.status}).` };
      }
      return { status: 'sent', detail: `Delivered via Resend to ${params.toEmail}.` };
    }

    const smtpHost = process.env['SMTP_HOST']!.trim();
    const smtpUser = process.env['SMTP_USER']!.trim();
    const smtpPass = process.env['SMTP_PASS']!.trim();
    const smtpPort = Number(process.env['SMTP_PORT'] || '587');
    const smtpFrom = process.env['SMTP_FROM']?.trim() || `SAKHI 2.0 <${smtpUser}>`;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 587,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: smtpFrom,
      to: params.toEmail,
      subject: `${label} (${params.alert.incidentCode})`,
      text: textBody,
      html: htmlBody,
    });
    return { status: 'sent', detail: `Delivered via SMTP to ${params.toEmail}.` };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Network error';
    return { status: 'failed', detail: `Email delivery failed: ${msg.slice(0, 140)}` };
  }
}

export async function sendEmergencySms(params: {
  toPhone: string;
  alert: EmergencyAlertPayload;
}): Promise<{ status: 'sent' | 'failed' | 'unconfigured'; detail: string }> {
  if (!isSmsGatewayConfigured()) {
    return {
      status: 'unconfigured',
      detail: 'SMS gateway not configured (set TWILIO_* or MSG91_* env vars).',
    };
  }

  const loc = formatLocationText(params.alert.latitude, params.alert.longitude);
  const body = `${params.alert.isTest ? '[TEST] ' : ''}SAKHI 2.0 SOS (${params.alert.incidentCode}) from ${params.alert.userName}. ${
    loc.mapsUrl ? `Location: ${loc.mapsUrl}` : 'GPS unavailable.'
  }`;

  try {
    const twilioSid = process.env['TWILIO_ACCOUNT_SID']?.trim();
    const twilioToken = process.env['TWILIO_AUTH_TOKEN']?.trim();
    const twilioFrom = process.env['TWILIO_FROM_NUMBER']?.trim();
    if (twilioSid && twilioToken && twilioFrom) {
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const form = new URLSearchParams({
        From: twilioFrom,
        To: params.toPhone,
        Body: body,
      });
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      if (!res.ok) {
        return { status: 'failed', detail: `Twilio SMS failed (HTTP ${res.status}).` };
      }
      return { status: 'sent', detail: `Delivered via Twilio SMS to ${params.toPhone}.` };
    }

    const msg91Key = process.env['MSG91_AUTH_KEY']?.trim();
    const msg91TemplateId = process.env['MSG91_TEMPLATE_ID']?.trim();
    if (msg91Key && msg91TemplateId) {
      const cleanMobile = params.toPhone.replace(/[^\d]/g, '');
      const res = await fetch('https://control.msg91.com/api/v5/flow/', {
        method: 'POST',
        headers: {
          authkey: msg91Key,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          template_id: msg91TemplateId,
          short_url: '0',
          recipients: [
            {
              mobiles: cleanMobile,
              var1: params.alert.userName,
              var2: params.alert.incidentCode,
              var3: loc.mapsUrl ?? 'GPS unavailable',
            },
          ],
        }),
      });
      if (!res.ok) {
        return { status: 'failed', detail: `MSG91 SMS failed (HTTP ${res.status}).` };
      }
      return { status: 'sent', detail: `Delivered via MSG91 SMS to ${params.toPhone}.` };
    }

    return { status: 'unconfigured', detail: 'No SMS gateway credentials available.' };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Network error';
    return { status: 'failed', detail: `SMS delivery failed: ${msg.slice(0, 140)}` };
  }
}

export async function dispatchQueuedNotifications(params: {
  notifications: Array<{
    id: number;
    channel: string;
    recipientName: string;
    recipientTarget: string;
    isTest: boolean;
  }>;
  alert: EmergencyAlertPayload;
}): Promise<NotificationDispatchSummary> {
  const summary: NotificationDispatchSummary = {
    total: params.notifications.length,
    sent: 0,
    failed: 0,
    unconfigured: 0,
    simulated: 0,
  };

  for (const n of params.notifications) {
    let nextStatus: NotificationDeliveryStatus = 'unconfigured';
    let detail = '';

    if (params.alert.isTest && n.channel === 'sms' && !isSmsGatewayConfigured()) {
      nextStatus = 'simulated';
      detail = `[TEST] SMS simulated (SMS gateway not configured) for ${n.recipientName} (${n.recipientTarget}).`;
      summary.simulated += 1;
    } else if (params.alert.isTest && n.channel === 'email' && !isEmailGatewayConfigured()) {
      nextStatus = 'simulated';
      detail = `[TEST] Email simulated (email gateway not configured) for ${n.recipientName} (${n.recipientTarget}).`;
      summary.simulated += 1;
    } else if (n.channel === 'sms') {
      const result = await sendEmergencySms({ toPhone: n.recipientTarget, alert: params.alert });
      nextStatus = result.status;
      detail = result.detail;
      summary[result.status] += 1;
    } else if (n.channel === 'email') {
      const result = await sendEmergencyEmail({
        toEmail: n.recipientTarget,
        recipientName: n.recipientName,
        alert: params.alert,
      });
      nextStatus = result.status;
      detail = result.detail;
      summary[result.status] += 1;
    } else {
      nextStatus = 'unconfigured';
      detail = `Channel "${n.channel}" is not yet configured.`;
      summary.unconfigured += 1;
    }

    await db
      .update(emergencyNotifications)
      .set({
        deliveryStatus: nextStatus,
        payloadSummary: detail,
        sentAt: new Date(),
      })
      .where(eq(emergencyNotifications.id, n.id));
  }

  return summary;
}

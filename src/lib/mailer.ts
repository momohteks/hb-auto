import nodemailer from "nodemailer";
import { SiteSettings, Vehicle } from "./store";

export function createTransporter(settings: SiteSettings) {
  if (!settings.smtpHost || !settings.smtpUser || !settings.smtpPass) {
    return null;
  }
  return nodemailer.createTransport({
    host: settings.smtpHost,
    port: settings.smtpPort || 587,
    secure: settings.smtpSecure,
    auth: {
      user: settings.smtpUser,
      pass: settings.smtpPass,
    },
  });
}

export async function sendMailIfConfigured(
  settings: SiteSettings,
  options: { to: string; subject: string; html: string; text?: string }
) {
  const transporter = createTransporter(settings);
  if (!transporter) {
    console.log("[HB AUTO MAIL LOG - SMTP not configured]", options.to, options.subject);
    return { sent: false, reason: "SMTP non configuré" };
  }
  await transporter.sendMail({
    from: settings.smtpFrom || settings.smtpUser,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
  return { sent: true };
}

export async function sendNewVehicleAlert(
  settings: SiteSettings,
  vehicle: Vehicle,
  subscribers: { email: string; token: string }[],
  siteUrl: string
) {
  if (subscribers.length === 0) return { sentCount: 0 };
  let sentCount = 0;
  for (const sub of subscribers) {
    const unsubUrl = `${siteUrl}/api/subscribers/unsubscribe?token=${sub.token}`;
    const listingUrl = `${siteUrl}/vehicles/${vehicle.id}`;
    const res = await sendMailIfConfigured(settings, {
      to: sub.email,
      subject: `HB AUTO — Nouveau véhicule : ${vehicle.title}`,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;">
          <h2 style="color:#0F172A;">Nouveau véhicule chez HB AUTO</h2>
          <h3>${vehicle.title} (${vehicle.year})</h3>
          <p><strong>${vehicle.priceInclVat.toLocaleString("fr-FR")} € TTC</strong> / ${vehicle.priceExclVat.toLocaleString("fr-FR")} € HT</p>
          <p>${vehicle.mileage.toLocaleString("fr-FR")} km · ${vehicle.fuel} · ${vehicle.transmission}</p>
          <p style="margin:24px 0;">
            <a href="${listingUrl}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600;">Voir l'annonce</a>
          </p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;"/>
          <p style="font-size:12px;color:#64748B;">
            Vous recevez cet email car vous êtes abonné aux alertes HB AUTO.
            <a href="${unsubUrl}">Se désinscrire</a>
          </p>
        </div>
      `,
    });
    if (res.sent) sentCount++;
  }
  return { sentCount };
}

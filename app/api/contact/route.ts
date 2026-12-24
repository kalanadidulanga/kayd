import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

import { contactRequestSchema, isSpam } from "@/lib/contact";
import { ownerEmail, visitorEmail } from "@/lib/email";
import { profile } from "@/config/profile";

const WINDOW_MS = 10 * 60 * 1000;
const PER_WINDOW = 5;
// ponytail: per-instance memory, so a flood spread across serverless
// instances gets through; Turnstile is the real gate. Move this to a shared
// store (Vercel KV, Upstash) if spam still lands.
const recent = new Map<string, number[]>();

function rateLimited(ip: string, now = Date.now()): boolean {
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > PER_WINDOW;
}

async function passesTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Not set up: the other checks stand alone.
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  return data.success === true;
}

export async function POST(req: Request) {
  const parsed = contactRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }
  const form = parsed.data;

  // Answer bots as if it worked, so they have nothing to learn from.
  if (isSpam(form)) return NextResponse.json({ ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }
  if (!(await passesTurnstile(form.token, ip))) {
    return NextResponse.json({ error: "Please complete the check and send again." }, { status: 400 });
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !CONTACT_TO) {
    console.error("Contact form: SMTP env vars not configured");
    return NextResponse.json({ error: "Mail is not configured" }, { status: 500 });
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: 465,
    secure: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const message = { ...form, name: form.name.replace(/\s+/g, " ") };
  const owner = ownerEmail(message);
  try {
    await transporter.sendMail({
      from: { name: "KayD contact form", address: SMTP_USER },
      to: CONTACT_TO,
      // Reply in the mail app and it goes to the visitor.
      replyTo: { name: message.name, address: message.email },
      ...owner,
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json({ error: "Error sending email" }, { status: 500 });
  }

  // The visitor's copy is a courtesy: if it fails, the message still arrived.
  let copied = true;
  try {
    await transporter.sendMail({
      from: { name: profile.displayName, address: SMTP_USER },
      to: { name: message.name, address: message.email },
      replyTo: CONTACT_TO,
      ...visitorEmail(message),
    });
  } catch (error) {
    copied = false;
    console.error("Error sending the visitor's copy:", error);
  }
  return NextResponse.json({ ok: true, copied });
}

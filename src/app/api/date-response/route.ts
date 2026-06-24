import { db } from "@/db";
import { dateRequests } from "@/db/schema";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

// Only these location options are accepted from the frontend.
const ALLOWED_LOCATIONS = ["المعادي", "وسط البلد", "الكربة"] as const;

type AllowedLocation = (typeof ALLOWED_LOCATIONS)[number];

type RequestBody = {
  accepted?: boolean;
  location?: string;
};

function isAllowedLocation(value: string): value is AllowedLocation {
  return ALLOWED_LOCATIONS.includes(value as AllowedLocation);
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = process.env.SMTP_SECURE === "true";

  // If SMTP env vars are missing, we still save to DB and return emailSent=false.
  if (!host || !port || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port: Number(port),
    secure,
    auth: {
      user,
      pass,
    },
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RequestBody;

    if (body.accepted !== true || !body.location || !isAllowedLocation(body.location)) {
      return NextResponse.json(
        { error: "Invalid payload. Please choose a valid location." },
        { status: 400 },
      );
    }

    const inserted = await db
      .insert(dateRequests)
      .values({
        accepted: true,
        location: body.location,
        day: "Thursday",
        userAgent: req.headers.get("user-agent"),
      })
      .returning({
        id: dateRequests.id,
        createdAt: dateRequests.createdAt,
      });

    const record = inserted[0];

    const timestamp = record?.createdAt?.toISOString?.() ?? new Date().toISOString();

    const transporter = getTransporter();
    let emailSent = false;

    if (transporter) {
      const to = "mahmoudmohammedsaad72@gmail.com";
      const from = process.env.SMTP_FROM ?? process.env.SMTP_USER!;

      await transporter.sendMail({
        from,
        to,
        subject: "She clicked YES — It's a date! ❤️",
        text: [
          "Romantic date confirmation",
          "",
          "She clicked YES ✅",
          `Location: ${body.location}`,
          "Day: Thursday",
          `Timestamp: ${timestamp}`,
        ].join("\n"),
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
            <h2 style="margin-bottom: 8px;">It's a date! ❤️</h2>
            <p style="margin: 0 0 6px;"><strong>She clicked YES</strong> ✅</p>
            <p style="margin: 0 0 6px;"><strong>Location:</strong> ${body.location}</p>
            <p style="margin: 0 0 6px;"><strong>Day:</strong> Thursday</p>
            <p style="margin: 0;"><strong>Timestamp:</strong> ${timestamp}</p>
          </div>
        `,
      });

      emailSent = true;
    }

    return NextResponse.json({
      ok: true,
      emailSent,
      id: record?.id,
      timestamp,
    });
  } catch (error) {
    console.error("Failed to handle date response", error);
    return NextResponse.json({ error: "Failed to save response." }, { status: 500 });
  }
}

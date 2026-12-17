import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { Resend } from "resend";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export async function POST(request: NextRequest) {
  try {
    const payload: unknown = await request.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return NextResponse.json({ error: "Invalid booking payload." }, { status: 400 });
    }

    const envelope = payload as Record<string, unknown>;
    const triggerEvent = typeof envelope.triggerEvent === "string" ? envelope.triggerEvent : "";
    const booking = envelope.payload && typeof envelope.payload === "object" && !Array.isArray(envelope.payload)
      ? envelope.payload as Record<string, any>
      : envelope;

    if (triggerEvent && triggerEvent !== "BOOKING_CREATED") {
      return NextResponse.json({ received: true });
    }

    const attendeeName =
      booking.attendees?.[0]?.name ||
      booking.attendee?.name ||
      booking.responses?.name?.value ||
      booking.name ||
      "Unknown";

    const attendeeEmail =
      booking.attendees?.[0]?.email ||
      booking.attendee?.email ||
      booking.responses?.email?.value ||
      booking.email || "";

    const bookingUid = typeof booking.uid === "string" ? booking.uid.trim() : "";
    if (
      !booking.title || typeof booking.title !== "string" || booking.title.length > 200 ||
      !/^[a-zA-Z0-9_-]{8,200}$/.test(bookingUid) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendeeEmail)
    ) {
      return NextResponse.json({ error: "Invalid booking payload." }, { status: 400 });
    }

    const startTime = booking.startTime || booking.start || "";
    const endTime = booking.endTime || booking.end || "";
    const eventTitle = booking.title || booking.eventType?.title || "Consultation";

    const contactEmail = process.env.CONTACT_EMAIL;

    const resend = getResend();
    const sender = process.env.CONTACT_FROM_EMAIL;
    if (!resend || !sender || !contactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return NextResponse.json({ error: "Booking notifications are temporarily unavailable." }, { status: 503 });
    }
    const delivery = await resend.emails.send({
        from: sender,
        to: [contactEmail],
        replyTo: attendeeEmail,
        subject: `New Booking: ${eventTitle} — ${attendeeName}`,
        text: [
          `New consultation booked via Cal.com`,
          ``,
          `Event: ${eventTitle}`,
          `Name: ${attendeeName}`,
          `Email: ${attendeeEmail}`,
          `Start: ${startTime}`,
          `End: ${endTime}`,
        ].join("\n"),
      }, { idempotencyKey: `booking-${createHash("sha256").update(bookingUid).digest("hex")}` });
    if (delivery.error) return NextResponse.json({ error: "Booking notification delivery failed." }, { status: 502 });

    return NextResponse.json({ received: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Booking notification delivery failed." }, { status: 502 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, projectType, message } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }
    if (!projectType || typeof projectType !== "string") {
      return NextResponse.json(
        { error: "Please select a project type." },
        { status: 400 }
      );
    }
    if (!message || typeof message !== "string" || message.trim().length < 10) {
      return NextResponse.json(
        { error: "Message must be at least 10 characters." },
        { status: 400 }
      );
    }

    const contactEmail = process.env.CONTACT_EMAIL;

    const resend = getResend();
    const sender = process.env.CONTACT_FROM_EMAIL;
    if (!resend || !sender || !contactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return NextResponse.json({ error: "Contact delivery is temporarily unavailable. Please email us directly." }, { status: 503 });
    }
    {
      const delivery = await resend.emails.send({
        from: sender,
        to: [contactEmail],
        replyTo: email.trim(),
        subject: `New enquiry from ${name} — ${projectType}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Project Type: ${projectType}`,
          `Message:\n${message}`,
        ].join("\n\n"),
      });
      if (delivery.error) throw new Error("Contact delivery failed");
    }

    return NextResponse.json(
      {
        success: true,
        submissionId: crypto.randomUUID(),
        message:
          "Thanks for reaching out! We'll get back to you within 24 hours.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Something went wrong. Please try again or email us directly at contact@riverloom.in.",
      },
      { status: 500 }
    );
  }
}

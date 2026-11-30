import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import ejs from "ejs";
import path from "path";

export async function POST(req: Request) {
  try {
    // 1. Updated to match your frontend form schema
    const { name, email, phone, service, message } = await req.json();

    const sender = process.env.EMAIL_SENDER;
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: sender,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    const templatePath = path.join(
      process.cwd(),
      "static/email_template/contact_template.ejs"
    );

    // 2. Pass the correct variables to your EJS template
    const html = await ejs.renderFile(templatePath, {
      name,
      email,
      phone,
      service,
      message,
    });

    const mailOptions = {
      from: `"Cyberpeers" <${sender}>`, 
      to: sender,
      subject: `New Contact Form Submission from ${name}`,
      html,
    };

    const info = await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, info });
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}
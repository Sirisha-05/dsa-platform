import nodemailer from 'nodemailer';
const transporter = nodemailer.createTransport({ service:'gmail', auth:{ user:process.env.EMAIL_USER, pass:process.env.EMAIL_PASS } });
const ADMIN = process.env.ADMIN_EMAIL || 'kancherlasirisha555@gmail.com';
const URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const base = (body:string) => `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0d1117;color:#e6edf3;padding:32px;border-radius:12px;">${body}<p style="margin-top:32px;color:#484f58;font-size:13px;">— DSA Practice Platform</p></div>`;
export async function sendWelcomeEmail(to:string, name:string) {
  await transporter.sendMail({ from:`"DSA Practice" <${process.env.EMAIL_USER}>`, to, subject:'🎉 Welcome to DSA Practice Platform!', html: base(`<h1 style="color:#3fb950;">Welcome, ${name}! 👋</h1><p style="color:#8b949e;">Your account is created. Go to your dashboard and click <strong style="color:#e6edf3;">Request Access</strong> to start solving problems.</p><a href="${URL}/dashboard" style="display:inline-block;background:#238636;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin-top:16px;">Go to Dashboard →</a>`) });
}
export async function sendAccessRequestToAdmin(name:string, email:string, message:string) {
  await transporter.sendMail({ from:`"DSA Practice" <${process.env.EMAIL_USER}>`, to:ADMIN, subject:`🔔 Access Request from ${name}`, html: base(`<h2 style="color:#d29922;">New Access Request</h2><p><strong>${name}</strong> (${email}) wants access.</p>${message?`<p style="color:#8b949e;font-style:italic;">"${message}"</p>`:''}<a href="${URL}/admin" style="display:inline-block;background:#d29922;color:#0d1117;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin-top:16px;">Review in Admin Dashboard →</a>`) });
}
export async function sendAccessApprovedEmail(to:string, name:string) {
  await transporter.sendMail({ from:`"DSA Practice" <${process.env.EMAIL_USER}>`, to, subject:'✅ Your Access Has Been Approved!', html: base(`<h1 style="color:#3fb950;">Access Approved! 🎉</h1><p>Hi <strong>${name}</strong>, you can now access daily DSA problems. Day 1 starts today!</p><a href="${URL}/dashboard" style="display:inline-block;background:#238636;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin-top:16px;">Start Solving →</a>`) });
}
export async function sendAccessRejectedEmail(to:string, name:string) {
  await transporter.sendMail({ from:`"DSA Practice" <${process.env.EMAIL_USER}>`, to, subject:'❌ Access Request Update', html: base(`<h2 style="color:#f85149;">Access Declined</h2><p>Hi <strong>${name}</strong>, your request was declined. You may request again from your dashboard.</p>`) });
}

import { config } from "../config/config.js";

export class EmailService {
  async sendEmail({ to, subject, html }) {
    // Production note: connect Nodemailer/Resend here. In development we log the email content.
    console.log("\n--- MartMint Email ---");
    console.log("From:", config.SMTP_FROM);
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log(html);
    console.log("--- End Email ---\n");
    return true;
  }

  sendVerificationEmail(email, token) {
    const url = `${config.API_BASE_URL}/auth/verify-email?token=${token}`;
    return this.sendEmail({
      to: email,
      subject: "Verify your MartMint account",
      html: `<p>Verify your MartMint account:</p><p><a href="${url}">${url}</a></p>`,
    });
  }

  sendPasswordResetEmail(email, token) {
    const url = `${config.CLIENT_URL}/reset-password?token=${token}`;
    return this.sendEmail({
      to: email,
      subject: "Reset your MartMint password",
      html: `<p>Reset your password:</p><p><a href="${url}">${url}</a></p>`,
    });
  }

  sendInvitationEmail(email, token) {
    const url = `${config.CLIENT_URL}/set-password?token=${token}`;
    return this.sendEmail({
      to: email,
      subject: "You are invited to MartMint",
      html: `<p>You have been invited to MartMint. Set your password:</p><p><a href="${url}">${url}</a></p>`,
    });
  }
}

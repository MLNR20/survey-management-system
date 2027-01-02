import type { Email, EmailService } from "../../application/ports/email-service.js";

/** Stands in while no mail server is configured: prints each email instead of sending it. */
export class ConsoleEmailService implements EmailService {
  async send({ to, subject, text }: Email): Promise<void> {
    console.log(`[email not sent, SMTP_HOST is unset]\nTo: ${to}\nSubject: ${subject}\n\n${text}`);
  }
}

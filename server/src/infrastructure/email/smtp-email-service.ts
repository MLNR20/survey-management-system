import { createTransport } from "nodemailer";
import type { Email, EmailService } from "../../application/ports/email-service.js";

export interface SmtpOptions {
  host: string;
  port: number;
  /** Leave out for a server that takes mail without signing in. */
  user?: string;
  password?: string;
  from: string;
}

export class SmtpEmailService implements EmailService {
  private readonly transport;

  constructor(private readonly options: SmtpOptions) {
    const { host, port, user, password } = options;
    const secure = port === 465;
    this.transport = createTransport({
      host,
      port,
      secure,
      // Never send a password over an unencrypted connection.
      requireTLS: !secure && Boolean(user),
      auth: user ? { user, pass: password } : undefined,
    });
  }

  async send(email: Email): Promise<void> {
    await this.transport.sendMail({ from: this.options.from, ...email });
  }
}

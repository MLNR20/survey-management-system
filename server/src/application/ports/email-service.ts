export interface Email {
  to: string;
  subject: string;
  /** Plain text. */
  text: string;
}

export interface EmailService {
  send(email: Email): Promise<void>;
}

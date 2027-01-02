import type { UserRepository } from "../../domain/repositories/user-repository.js";
import type { EmailService } from "../ports/email-service.js";

/** Tells every active user that a survey was answered. The answers themselves are never emailed. */
export class NotifyNewResponse {
  constructor(
    private readonly users: UserRepository,
    private readonly emails: EmailService,
    /** Where the app is opened, e.g. "https://surveys.example.com". */
    private readonly appUrl: string,
  ) {}

  async execute(surveyTitle: string): Promise<void> {
    const recipients = await this.users.listActiveEmails();
    // One email each, so that nobody sees the other addresses.
    const results = await Promise.allSettled(
      recipients.map((to) =>
        this.emails.send({
          to,
          subject: `New response: ${surveyTitle}`,
          text: `"${surveyTitle}" has a new response.\n\nSign in to see the results: ${this.appUrl}\n`,
        }),
      ),
    );
    const failed = results.filter((result) => result.status === "rejected");
    if (failed.length > 0) {
      throw new AggregateError(
        failed.map((result) => result.reason),
        `${failed.length} of ${recipients.length} emails failed`,
      );
    }
  }
}

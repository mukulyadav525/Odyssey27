import { z } from "zod";
import { database } from "./db";

const newsletterInput = z.object({
  email: z.string().trim().max(254).email("Check the email address.").transform((email) => email.toLowerCase()),
});

export async function subscribeToNewsletter(input: unknown) {
  const { email } = newsletterInput.parse(input);
  await database().execute({
    sql: "INSERT INTO newsletter_subscribers (email, created_at_ms) VALUES (?, ?) ON CONFLICT(email) DO NOTHING",
    args: [email, Date.now()],
  });
}

export async function unsubscribeFromNewsletter(input: unknown) {
  const { email } = newsletterInput.parse(input);
  await database().execute({
    sql: "DELETE FROM newsletter_subscribers WHERE email = ?",
    args: [email],
  });
}

export async function newsletterRecipients() {
  const { rows } = await database().execute("SELECT email FROM newsletter_subscribers ORDER BY email");
  return { recipients: rows.map((row) => String(row.email)).join(", "), count: rows.length };
}

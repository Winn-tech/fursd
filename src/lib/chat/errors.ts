/** An error whose message is safe to show the customer, with its HTTP status. */
export class ChatError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

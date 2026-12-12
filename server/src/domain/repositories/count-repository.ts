/** Port: counts the records of one model, whichever model that is. */
export interface CountRepository {
  count(): Promise<number>;
}

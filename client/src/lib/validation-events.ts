/**
 * A tiny event bus for the API's "400 Invalid request" responses. The axios instance announces the
 * `issues` it received; whichever form is mounted listens and maps them onto its own fields, so no
 * submit handler has to catch and translate server validation errors by hand.
 */
const VALIDATION_ISSUES_EVENT = 'api:validation-issues'

/** Announces the `issues` list of a 400 response. */
export function emitValidationIssues(issues: unknown): void {
  window.dispatchEvent(new CustomEvent(VALIDATION_ISSUES_EVENT, { detail: issues }))
}

/** Calls `handler` with every announced `issues` list until the returned function is called. */
export function onValidationIssues(handler: (issues: unknown) => void): () => void {
  const listener = (event: Event) => handler((event as CustomEvent<unknown>).detail)
  window.addEventListener(VALIDATION_ISSUES_EVENT, listener)
  return () => window.removeEventListener(VALIDATION_ISSUES_EVENT, listener)
}

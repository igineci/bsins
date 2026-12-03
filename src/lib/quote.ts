/**
 * "Request a quote" for a specific service: the services tab announces the
 * chosen insurance type, the contact form preselects it.
 */
const EVENT = 'bsins:quote';

export function requestQuote(type: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: type }));
}

export function onQuoteRequest(handler: (type: string) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

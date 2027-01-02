// Robustly get the current pathname in a server component (Next 16 compatible)
import { headers } from 'next/headers';

async function getCurrentPathname(): Promise<string> {
  const h = await headers();

  const url = h.get('x-url');
  if (url && URL.canParse(url)) return new URL(url).pathname;

  const proto = h.get('x-forwarded-proto') ?? 'https';
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost';
  const forwardedUri = h.get('x-forwarded-uri');

  const forwardedUrl = `${proto}://${host}${forwardedUri}`;
  if (forwardedUri && URL.canParse(forwardedUrl)) return new URL(forwardedUrl).pathname;
  return '/';
}

export default getCurrentPathname;

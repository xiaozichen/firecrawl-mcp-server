/**
 * Shared types, constants, and utility functions used across the MCP server.
 */

export interface SessionData {
  firecrawlApiKey?: string;
  [key: string]: unknown;
}

export const DEFAULT_API_URL = 'https://api.firecrawl.dev';

export function asText(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export function removeEmptyTopLevel<T extends Record<string, any>>(
  obj: T
): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v == null) continue;
    if (typeof v === 'string' && v.trim() === '') continue;
    if (Array.isArray(v) && v.length === 0) continue;
    if (
      typeof v === 'object' &&
      !Array.isArray(v) &&
      Object.keys(v).length === 0
    )
      continue;
    // @ts-expect-error dynamic assignment
    out[k] = v;
  }
  return out;
}

export function resolveApiBaseUrl(): string {
  return (process.env.FIRECRAWL_API_URL || DEFAULT_API_URL).replace(/\/$/, '');
}

export function buildAuthHeaders(
  session?: SessionData
): Record<string, string> {
  const headers: Record<string, string> = {};
  const apiKey = session?.firecrawlApiKey ?? process.env.FIRECRAWL_API_KEY;
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  } else if (process.env.CLOUD_SERVICE === 'true') {
    throw new Error('Unauthorized: missing API key.');
  }
  return headers;
}

/**
 * Shared Zod schemas and transform helpers for scrape/parse options.
 */

import { z } from 'zod';

// --- Reusable sub-schemas ---

export const jsonOptionsSchema = z
  .object({
    prompt: z.string().optional(),
    schema: z.record(z.string(), z.any()).optional(),
  })
  .optional();

export const queryOptionsSchema = z
  .object({
    prompt: z.string().max(10000),
    mode: z.enum(['directQuote', 'freeform']).default('freeform'),
  })
  .optional();

export const screenshotOptionsSchema = z
  .object({
    fullPage: z.boolean().optional(),
    quality: z.number().optional(),
    viewport: z.object({ width: z.number(), height: z.number() }).optional(),
  })
  .optional();

export const parsersSchema = z.array(z.enum(['pdf'])).optional();

export const pdfOptionsSchema = z
  .object({
    maxPages: z.number().int().min(1).max(10000).optional(),
  })
  .optional();

/**
 * Content options shared between scrape and parse parameter schemas.
 */
export const commonContentOptionsSchema = z.object({
  jsonOptions: jsonOptionsSchema,
  queryOptions: queryOptionsSchema,
  parsers: parsersSchema,
  pdfOptions: pdfOptionsSchema,
  onlyMainContent: z.boolean().optional(),
  includeTags: z.array(z.string()).optional(),
  excludeTags: z.array(z.string()).optional(),
  removeBase64Images: z.boolean().optional(),
  skipTlsVerification: z.boolean().optional(),
  storeInCache: z.boolean().optional(),
  zeroDataRetention: z.boolean().optional(),
  maxAge: z.number().optional(),
});

// --- Transform helpers ---

export function buildFormatsArray(
  args: Record<string, unknown>
): Record<string, unknown>[] | undefined {
  const formats = args.formats as string[] | undefined;
  if (!formats || formats.length === 0) return undefined;

  const result: Record<string, unknown>[] = [];
  for (const fmt of formats) {
    if (fmt === 'json') {
      const jsonOpts = args.jsonOptions as Record<string, unknown> | undefined;
      result.push({ type: 'json', ...jsonOpts });
    } else if (fmt === 'query') {
      const queryOpts = args.queryOptions as Record<string, unknown> | undefined;
      result.push({ type: 'query', ...queryOpts });
    } else if (fmt === 'screenshot' && args.screenshotOptions) {
      const ssOpts = args.screenshotOptions as Record<string, unknown>;
      result.push({ type: 'screenshot', ...ssOpts });
    } else {
      result.push(fmt as unknown as Record<string, unknown>);
    }
  }
  return result;
}

export function buildParsersArray(
  args: Record<string, unknown>
): Record<string, unknown>[] | undefined {
  const parsers = args.parsers as string[] | undefined;
  if (!parsers || parsers.length === 0) return undefined;

  const result: Record<string, unknown>[] = [];
  for (const p of parsers) {
    if (p === 'pdf' && args.pdfOptions) {
      const pdfOpts = args.pdfOptions as Record<string, unknown>;
      result.push({ type: 'pdf', ...pdfOpts });
    } else {
      result.push(p as unknown as Record<string, unknown>);
    }
  }
  return result;
}

export function buildWebhook(
  args: Record<string, unknown>
): string | Record<string, unknown> | undefined {
  const webhook = args.webhook as string | undefined;
  if (!webhook) return undefined;
  const headers = args.webhookHeaders as Record<string, string> | undefined;
  if (headers && Object.keys(headers).length > 0) {
    return { url: webhook, headers };
  }
  return webhook;
}

export function transformScrapeParams(
  args: Record<string, unknown>
): Record<string, unknown> {
  const out = { ...args };

  const formats = buildFormatsArray(out);
  if (formats) out.formats = formats;

  const parsers = buildParsersArray(out);
  if (parsers) out.parsers = parsers;

  delete out.jsonOptions;
  delete out.queryOptions;
  delete out.screenshotOptions;
  delete out.pdfOptions;

  return out;
}

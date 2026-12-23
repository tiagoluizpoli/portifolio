import { defineMiddleware } from 'astro:middleware';
import { withSiteHeaders } from './site';

// Static files get "noindex" from the generated _headers file; this covers everything the Worker answers.
export const onRequest = defineMiddleware(async (_context, next) => withSiteHeaders(await next()));

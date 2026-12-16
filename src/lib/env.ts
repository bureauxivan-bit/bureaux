/** Vercel preview deployments share the production database and Telegram chat,
 *  so anything they would write (leads, analytics events) is dropped there:
 *  testing a branch must never land in the real leads inbox or the funnel. */
export const IS_PREVIEW = process.env.VERCEL_ENV === 'preview';

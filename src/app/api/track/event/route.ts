import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { IS_PREVIEW } from '@/lib/env';
import { POPUP_ANSWERS } from '@/lib/popup-answers';
import { rateLimit, clientIp } from '@/lib/rate-limit';

// Only known event names are stored, so a public beacon endpoint can't be
// used to flood the table with arbitrary strings.
const ALLOWED = new Set<string>([
  'cta_estimate', 'cta_consult', 'cta_projects', 'lead_submitted',
  'contact_open', 'contact_telegram', 'contact_instagram', 'contact_phone',
  'popup_shown', 'popup_start', 'popup_lead',
  ...POPUP_ANSWERS.map((a) => a.event as string),
  // /quiz ad landing: open → reach of each step → submitted
  'quiz_view', 'quiz_step_2', 'quiz_step_3', 'quiz_step_4', 'quiz_step_5',
  'quiz_step_6', 'quiz_step_7', 'quiz_lead',
  // quiz v2: budget step, price screen shown, "get exact proposal" clicked
  'quiz_budget', 'quiz_price_shown', 'quiz_cta_exact',
]);

export async function POST(req: NextRequest) {
  // Preview deployments share the production DB: keep their test traffic out of analytics.
  if (IS_PREVIEW) return Response.json({ ok: true });
  const ip = clientIp(req);
  const limited = rateLimit(`event:${ip}`, 40, 60_000);
  if (!limited.ok) return Response.json({ ok: true });

  let body: { name?: unknown; page?: unknown };
  try {
    body = JSON.parse(await req.text());
  } catch {
    return Response.json({ ok: true });
  }

  const name = String(body.name ?? '');
  if (!ALLOWED.has(name)) return Response.json({ ok: true });

  const page = typeof body.page === 'string' && body.page.startsWith('/')
    ? body.page.slice(0, 200)
    : null;

  // First-touch channel and last-touch ad campaign, stamped by middleware.
  const source = cookieValue(req, 'bx_src', 40);
  const campaign = cookieValue(req, 'bx_cmp', 200);

  try {
    await prisma.event.create({ data: { name, page, source, campaign } });
  } catch {
    // "campaign" column not migrated yet (prisma/migrations/event_campaign_manual.sql):
    // keep counting the event rather than losing it.
    await prisma.event.create({ data: { name, page, source } });
  }
  return Response.json({ ok: true });
}

function cookieValue(req: NextRequest, cookie: string, max: number): string | null {
  const raw = req.cookies.get(cookie)?.value;
  if (!raw) return null;
  try { return decodeURIComponent(raw).slice(0, max); } catch { return raw.slice(0, max); }
}

import { prisma } from '@/lib/prisma';
import { channelLabel, DIRECT } from '@/lib/source';
import { KYIV_OFFSET_MS } from '@/lib/stats';

// Analytics for the /quiz ad landing: landings → quiz opened → each step →
// submitted, overall and per channel / campaign / day, plus what happened to
// the resulting leads in the sales funnel.

/** Same prefix Quiz.tsx puts at the top of the lead message. */
export const QUIZ_LEAD_PREFIX = 'Квіз «Безкоштовний розрахунок»';

// Screen order of quiz v2 (Dec 2026). Budget and price screen are new; before
// that version they read 0, the other steps keep their event names.
export const QUIZ_STEPS = [
  'Тип нерухомості',
  'Послуга',
  'Площа',
  'Етап об’єкта',
  'Локація',
  'Бюджет',
  'Побажання',
  'Орієнтовна вартість',
  'Контакти',
];
const STEP_EVENTS = [
  'quiz_view', 'quiz_step_2', 'quiz_step_3', 'quiz_step_4', 'quiz_step_5',
  'quiz_budget', 'quiz_step_6', 'quiz_price_shown', 'quiz_step_7',
];

export type Period = 'today' | '7d' | '30d' | 'month' | 'all';
export const PERIODS: { key: Period; label: string }[] = [
  { key: 'today', label: 'Сьогодні' },
  { key: '7d', label: '7 днів' },
  { key: '30d', label: '30 днів' },
  { key: 'month', label: 'Цей місяць' },
  { key: 'all', label: 'Весь час' },
];

export function parsePeriod(v: unknown): Period {
  return PERIODS.some((p) => p.key === v) ? (v as Period) : '30d';
}

/** [start, end) in UTC for a period, with day boundaries at Kyiv midnight. */
export function periodRange(period: Period, now = new Date()): { start: Date; end: Date } {
  const end = now;
  const kyivNow = new Date(now.getTime() + KYIV_OFFSET_MS);
  const kyivMidnight = Date.UTC(kyivNow.getUTCFullYear(), kyivNow.getUTCMonth(), kyivNow.getUTCDate()) - KYIV_OFFSET_MS;
  const day = 86_400_000;
  switch (period) {
    case 'today': return { start: new Date(kyivMidnight), end };
    case '7d': return { start: new Date(kyivMidnight - 6 * day), end };
    case '30d': return { start: new Date(kyivMidnight - 29 * day), end };
    case 'month':
      return { start: new Date(Date.UTC(kyivNow.getUTCFullYear(), kyivNow.getUTCMonth(), 1) - KYIV_OFFSET_MS), end };
    case 'all': return { start: new Date(0), end };
  }
}

export type Row = { key: string; landings: number; views: number; leads: number };

export type QuizAnalytics = {
  landings: number;
  views: number;
  /** Reach of each step, index 0 = step 1 (= opened the quiz). */
  steps: number[];
  /** quiz_lead beacons — attributable to channel/campaign. */
  leadEvents: number;
  /** Quiz leads actually saved in the DB — the ground truth. */
  leads: number;
  byChannel: Row[];
  byCampaign: Row[];
  byDay: Row[];
  leadStatuses: Record<string, number>;
  /** False until prisma/migrations/event_campaign_manual.sql is applied. */
  hasCampaign: boolean;
};

const QUIZ_EVENTS = [...STEP_EVENTS, 'quiz_lead'];

type Ev = { name: string; source: string | null; campaign: string | null; createdAt: Date };

async function loadEvents(start: Date, end: Date): Promise<{ events: Ev[]; hasCampaign: boolean }> {
  const where = { name: { in: QUIZ_EVENTS }, createdAt: { gte: start, lt: end } };
  try {
    const events = await prisma.event.findMany({
      where,
      select: { name: true, source: true, campaign: true, createdAt: true },
    });
    return { events, hasCampaign: true };
  } catch {
    // Column not migrated yet — the rest of the report still works.
    const events = await prisma.event.findMany({
      where,
      select: { name: true, source: true, createdAt: true },
    });
    return { events: events.map((e) => ({ ...e, campaign: null })), hasCampaign: false };
  }
}

function kyivDay(d: Date): string {
  const k = new Date(d.getTime() + KYIV_OFFSET_MS);
  return k.toISOString().slice(0, 10);
}

function bump(map: Map<string, Row>, key: string, field: 'landings' | 'views' | 'leads') {
  const row = map.get(key) ?? { key, landings: 0, views: 0, leads: 0 };
  row[field] += 1;
  map.set(key, row);
}

export async function getQuizAnalytics(start: Date, end: Date): Promise<QuizAnalytics> {
  const [visits, { events, hasCampaign }, leadRows] = await Promise.all([
    // A Visit row is the first tracked page of a 30-min session (bots and
    // scrapers already filtered by middleware) — i.e. a landing on /quiz.
    prisma.visit.findMany({
      where: { createdAt: { gte: start, lt: end }, page: { startsWith: '/quiz' } },
      select: { referrer: true, utm: true, createdAt: true },
    }),
    loadEvents(start, end),
    prisma.lead.findMany({
      where: { createdAt: { gte: start, lt: end }, message: { startsWith: QUIZ_LEAD_PREFIX } },
      select: { status: true, createdAt: true },
    }),
  ]);

  const byChannel = new Map<string, Row>();
  const byCampaign = new Map<string, Row>();
  const byDay = new Map<string, Row>();

  for (const v of visits) {
    // Same buckets middleware uses for the bx_src cookie on events.
    bump(byChannel, channelLabel(v.referrer), 'landings');
    bump(byDay, kyivDay(v.createdAt), 'landings');
  }

  const count = (name: string) => events.filter((e) => e.name === name).length;
  for (const e of events) {
    if (e.name !== 'quiz_view' && e.name !== 'quiz_lead') continue;
    const field = e.name === 'quiz_view' ? 'views' : 'leads';
    bump(byChannel, e.source || DIRECT, field);
    if (hasCampaign) bump(byCampaign, e.campaign || 'Без кампанії', field);
    if (field === 'views') bump(byDay, kyivDay(e.createdAt), 'views');
  }

  // Day leads come from the DB, so the daily table matches the leads inbox.
  for (const l of leadRows) bump(byDay, kyivDay(l.createdAt), 'leads');

  const leadStatuses: Record<string, number> = {};
  for (const l of leadRows) leadStatuses[l.status] = (leadStatuses[l.status] ?? 0) + 1;

  const views = count('quiz_view');
  const sortRows = (m: Map<string, Row>) =>
    [...m.values()].sort((a, b) => b.leads - a.leads || b.views - a.views || b.landings - a.landings);

  return {
    landings: visits.length,
    views,
    steps: STEP_EVENTS.map((name) => count(name)),
    leadEvents: count('quiz_lead'),
    leads: leadRows.length,
    byChannel: sortRows(byChannel),
    byCampaign: sortRows(byCampaign),
    byDay: [...byDay.values()].sort((a, b) => b.key.localeCompare(a.key)),
    leadStatuses,
    hasCampaign,
  };
}

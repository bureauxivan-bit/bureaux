import { prisma } from '@/lib/prisma';
import { DIRECT } from '@/lib/source';
import { POPUP_ANSWERS } from '@/lib/popup-answers';

/** counts follows the order of POPUP_ANSWERS. */
export type PopupRow = { key: string; counts: number[]; total: number };

/** Who the visitors say they are, per acquisition channel and ad campaign. */
export async function getPopupAnswers(start: Date, end: Date): Promise<{
  total: PopupRow;
  byChannel: PopupRow[];
  byCampaign: PopupRow[];
}> {
  const groups = await prisma.event.groupBy({
    by: ['name', 'source', 'campaign'],
    where: {
      name: { in: POPUP_ANSWERS.map((a) => a.event) },
      createdAt: { gte: start, lt: end },
    },
    _count: true,
  });

  const empty = (key: string): PopupRow => ({ key, counts: POPUP_ANSWERS.map(() => 0), total: 0 });
  const total = empty('Усього');
  const channels = new Map<string, PopupRow>();
  const campaigns = new Map<string, PopupRow>();
  const rowOf = (map: Map<string, PopupRow>, key: string) => {
    const row = map.get(key) ?? empty(key);
    map.set(key, row);
    return row;
  };

  for (const g of groups) {
    const i = POPUP_ANSWERS.findIndex((a) => a.event === g.name);
    for (const row of [
      total,
      rowOf(channels, g.source || DIRECT),
      rowOf(campaigns, g.campaign || 'Без кампанії'),
    ]) {
      row.counts[i] += g._count;
      row.total += g._count;
    }
  }

  const sorted = (map: Map<string, PopupRow>) => [...map.values()].sort((a, b) => b.total - a.total);
  return { total, byChannel: sorted(channels), byCampaign: sorted(campaigns) };
}

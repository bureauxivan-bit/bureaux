import Link from 'next/link';
import { LEAD_STATUS_LABELS, FUNNEL_STAGES } from '@/lib/constants';
import { DIRECT } from '@/lib/source';
import {
  getQuizAnalytics, parsePeriod, periodRange, PERIODS, QUIZ_STEPS, type Row,
} from '@/lib/quiz-stats';
import { getPopupAnswers, type PopupRow } from '@/lib/popup-stats';
import { POPUP_ANSWERS } from '@/lib/popup-answers';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Квіз — аналітика' };

function pct(n: number, d: number): string {
  if (d <= 0) return '—';
  const v = (n / d) * 100;
  return `${v < 10 && v > 0 ? v.toFixed(1) : Math.round(v)}%`;
}

function fmtDay(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}.${m}`;
}

export default async function QuizAnalyticsPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const period = parsePeriod(searchParams.period);
  const { start, end } = periodRange(period);
  const [a, popup] = await Promise.all([getQuizAnalytics(start, end), getPopupAnswers(start, end)]);

  const base = a.steps[0];
  // Bars share one scale so drop-off between rows is read by length.
  const scale = Math.max(a.landings, base, 1);
  const funnel = [
    { label: 'Перехід на /quiz', value: a.landings, note: 'сесії, що почались зі сторінки квізу' },
    ...QUIZ_STEPS.map((label, i) => ({
      label: `${i + 1}. ${label}`,
      value: a.steps[i],
      note: i === 0 ? 'квіз завантажився й показав перше питання' : `дійшли до кроку ${i + 1}`,
    })),
    { label: 'Заявка надіслана', value: a.leads, note: 'заявки з квізу, збережені в базі' },
  ];

  const tiles = [
    { label: 'Переходи', value: String(a.landings) },
    { label: 'Відкрили квіз', value: String(base) },
    { label: 'Заявки', value: String(a.leads) },
    { label: 'Конверсія перехід → заявка', value: pct(a.leads, a.landings), accent: true },
    { label: 'Конверсія квіз → заявка', value: pct(a.leads, base), accent: true },
  ];

  // Leads that moved past "new" — whether quiz traffic turns into clients.
  const statusRows = [...FUNNEL_STAGES, 'postponed', 'lost', 'not_client']
    .map((s) => ({ s, n: a.leadStatuses[s] ?? 0 }))
    .filter((r) => r.n > 0);
  const advanced = FUNNEL_STAGES.slice(1).reduce((sum, s) => sum + (a.leadStatuses[s] ?? 0), 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display-xl text-2xl">Квіз — аналітика</h1>
          <p className="mt-1 text-sm text-paper/50">Рекламний лендинг /quiz: переходи → кроки → заявки</p>
        </div>
        <nav className="flex flex-wrap gap-1" aria-label="Період">
          {PERIODS.map((p) => (
            <Link
              key={p.key}
              href={`/admin/quiz?period=${p.key}`}
              aria-current={p.key === period ? 'page' : undefined}
              className={`border px-3 py-1.5 text-xs transition-colors ${
                p.key === period ? 'border-paper bg-paper/15' : 'border-paper/10 text-paper/60 hover:border-paper/30'
              }`}
            >
              {p.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {tiles.map((t) => (
          <div key={t.label} className={`border p-5 ${t.accent ? 'border-paper/40 bg-paper/10' : 'border-paper/10'}`}>
            <div className="display-xl text-3xl">{t.value}</div>
            <div className="mt-2 text-xs text-paper/60">{t.label}</div>
          </div>
        ))}
      </div>

      <Section title="Воронка по кроках">
        {base === 0 && a.landings === 0 ? (
          <Empty />
        ) : (
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs text-paper/40">
                <th className="py-2 pr-4 font-normal">Етап</th>
                <th className="w-[40%] py-2 pr-4 font-normal"><span className="sr-only">Шкала</span></th>
                <th className="py-2 pr-4 text-right font-normal">Кількість</th>
                <th className="py-2 pr-4 text-right font-normal">Від старту квізу</th>
                <th className="py-2 text-right font-normal">Відпали на кроці</th>
              </tr>
            </thead>
            <tbody>
              {funnel.map((r, i) => {
                // Drop vs the previous quiz step (not vs landings: the quiz can
                // also be reached mid-session, so landings ≠ strict upper bound).
                const prev = i >= 2 ? funnel[i - 1].value : null;
                const lost = prev !== null ? prev - r.value : null;
                return (
                  <tr key={r.label} className="border-t border-paper/10" title={`${r.label}: ${r.value} — ${r.note}`}>
                    <td className="py-2.5 pr-4 whitespace-nowrap">{r.label}</td>
                    <td className="py-2.5 pr-4">
                      <div className="h-3 w-full">
                        <div
                          className={`h-3 rounded-r ${i === funnel.length - 1 ? 'bg-paper' : 'bg-paper/45'}`}
                          style={{ width: `${Math.max((r.value / scale) * 100, r.value > 0 ? 1 : 0)}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">{r.value}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums text-paper/70">{i === 0 ? '' : pct(r.value, base)}</td>
                    <td className="py-2.5 text-right tabular-nums text-paper/70">
                      {lost !== null && prev ? `−${Math.max(lost, 0)} (${pct(Math.max(lost, 0), prev)})` : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Section>

      <Section title="За каналом (перше джерело візиту)">
        <BreakdownTable rows={a.byChannel} first="Канал" withLandings />
      </Section>

      <Section title="За рекламною кампанією (utm / Google Ads)">
        {a.hasCampaign ? (
          <BreakdownTable rows={a.byCampaign} first="Кампанія" />
        ) : (
          <p className="p-5 text-sm text-paper/50">
            З’явиться після застосування міграції <code>prisma/migrations/event_campaign_manual.sql</code>.
          </p>
        )}
      </Section>

      <Section title="По днях">
        <BreakdownTable rows={a.byDay} first="День" withLandings day />
      </Section>

      <Section title="Що сталося із заявками з квізу">
        {statusRows.length ? (
          <div className="p-5 text-sm">
            <div className="flex flex-wrap gap-2">
              {statusRows.map((r) => (
                <span key={r.s} className="bg-paper/10 px-3 py-1">
                  {LEAD_STATUS_LABELS[r.s] ?? r.s}: <b className="tabular-nums">{r.n}</b>
                </span>
              ))}
            </div>
            <p className="mt-3 text-paper/60">
              Пройшли далі «Новий»: {advanced} з {a.leads} ({pct(advanced, a.leads)})
            </p>
          </div>
        ) : (
          <Empty />
        )}
      </Section>

      <Section title="Поп-ап «Що вас привело до нас?»: відповіді за каналом">
        <PopupTable rows={popup.byChannel} total={popup.total} first="Канал" />
      </Section>

      <Section title="Поп-ап: відповіді за рекламною кампанією">
        <PopupTable rows={popup.byCampaign} total={popup.total} first="Кампанія" />
      </Section>

      <div className="mt-10 space-y-1.5 text-xs leading-relaxed text-paper/40">
        <p>
          <b>Перехід</b> — перша сторінка 30-хвилинної сесії була /quiz (боти й скрапери відсіяні).
          {' '}<b>Відкрили квіз</b> і кроки рахуються раз на вкладку браузера (до 08.12.2026
          перезавантаження сторінки рахувались повторно).
        </p>
        <p>
          <b>Заявки</b> у плитках, воронці й по днях — з бази (точно). У розбивці за каналом і кампанією —
          із браузерних подій ({a.leadEvents} за період), їх може бути трохи менше через блокувальники реклами.
        </p>
        <p>
          Канал переходу визначається за referrer, канал подій — за cookie першого візиту, тому кліки з
          Instagram/Facebook без referrer у колонці «Переходи» можуть потрапити в «{DIRECT}».
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mt-12 text-sm uppercase tracking-wider text-paper/50">{title}</h2>
      <div className="mt-4 overflow-x-auto border border-paper/10">{children}</div>
    </section>
  );
}

function Empty() {
  return <p className="p-5 text-sm text-paper/50">За цей період даних немає.</p>;
}

function BreakdownTable({
  rows, first, withLandings = false, day = false,
}: {
  rows: Row[];
  first: string;
  withLandings?: boolean;
  day?: boolean;
}) {
  if (!rows.length) return <Empty />;
  return (
    <table className="w-full min-w-[520px] text-sm">
      <thead>
        <tr className="text-left text-xs text-paper/40">
          <th className="px-5 py-2 font-normal">{first}</th>
          {withLandings && <th className="px-5 py-2 text-right font-normal">Переходи</th>}
          <th className="px-5 py-2 text-right font-normal">Відкрили квіз</th>
          <th className="px-5 py-2 text-right font-normal">Заявки</th>
          {withLandings && <th className="px-5 py-2 text-right font-normal">CR перехід</th>}
          <th className="px-5 py-2 text-right font-normal">CR квіз</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="border-t border-paper/10">
            <td className="max-w-[28rem] truncate px-5 py-2.5" title={r.key}>{day ? fmtDay(r.key) : r.key}</td>
            {withLandings && <td className="px-5 py-2.5 text-right tabular-nums">{r.landings}</td>}
            <td className="px-5 py-2.5 text-right tabular-nums">{r.views}</td>
            <td className="px-5 py-2.5 text-right tabular-nums">{r.leads}</td>
            {withLandings && <td className="px-5 py-2.5 text-right tabular-nums text-paper/70">{pct(r.leads, r.landings)}</td>}
            <td className="px-5 py-2.5 text-right tabular-nums text-paper/70">{pct(r.leads, r.views)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PopupTable({ rows, total, first }: { rows: PopupRow[]; total: PopupRow; first: string }) {
  if (!rows.length) return <Empty />;
  return (
    <table className="w-full min-w-[640px] text-sm">
      <thead>
        <tr className="text-left text-xs text-paper/40">
          <th className="px-5 py-2 font-normal">{first}</th>
          <th className="px-5 py-2 text-right font-normal">Відповідей</th>
          {POPUP_ANSWERS.map((x) => (
            <th key={x.key} className="px-5 py-2 text-right font-normal">{x.label}</th>
          ))}
          <th className="px-5 py-2 text-right font-normal">Частка «планують»</th>
        </tr>
      </thead>
      <tbody>
        {[...rows, total].map((r) => (
          <tr key={r.key} className="border-t border-paper/10">
            <td className="max-w-[28rem] truncate px-5 py-2.5" title={r.key}>{r.key}</td>
            <td className="px-5 py-2.5 text-right tabular-nums">{r.total}</td>
            {r.counts.map((n, i) => (
              <td key={POPUP_ANSWERS[i].key} className="px-5 py-2.5 text-right tabular-nums">{n}</td>
            ))}
            <td className="px-5 py-2.5 text-right tabular-nums text-paper/70">{pct(r.counts[0], r.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

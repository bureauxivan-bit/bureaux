// Indicative price range shown on the quiz before the contact step. Rates per
// m² in USD; the exact sum is in the proposal (КП) after a call.

// One rate per service, shown as "~$60 за м²": the total is area x rate, so
// the proposal after the call usually lands on the same number (Ivan, 16.12).
export const RATES = {
  design: 60,
  architecture: 40,
};
/** Author's supervision (turnkey, architecture + design), USD per month (Ivan, 16.12). */
export const SUPERVISION_MONTHLY = 800;
/** Architecture + design together. */
export const PACKAGE_DISCOUNT = 0.1;

export const AREA_BUCKETS: Record<string, [number | null, number | null]> = {
  'до 100 м²': [null, 100],
  '100–200 м²': [100, 200],
  '200–400 м²': [200, 400],
  '400+ м²': [400, null],
};

export const BUDGETS = [
  'до $3 000',
  '$3 000–6 000',
  '$6 000–10 000',
  'понад $10 000',
  'Ще не знаю',
];
/** Upper end of each budget option, null = no ceiling / unknown. */
const BUDGET_MAX: Record<string, number | null> = {
  'до $3 000': 3000,
  '$3 000–6 000': 6000,
  '$6 000–10 000': 10000,
  'понад $10 000': null,
  'Ще не знаю': null,
};

export type PriceLine = {
  label: string;
  /** Rate per m², e.g. "~$60 за м²". */
  rate: string;
  /** e.g. "~$9 000", "$6 000–12 000", "до $6 000", "$24 000+". */
  range: string;
  min: number | null;
  /** Monthly fee, not a project total: left out of the budget comparison. */
  monthly?: boolean;
};

const usd = (n: number) => `$${Math.round(n / 100) * 100}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

function areaRange(area: string): [number | null, number | null] | null {
  if (AREA_BUCKETS[area]) return AREA_BUCKETS[area];
  const n = Number(area.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? [n, n] : null;
}

// No "від" anywhere: people read it as "it will cost even more" (Ivan, 16.12).
function line(label: string, rate: number, [aMin, aMax]: [number | null, number | null]): PriceLine {
  const min = aMin != null ? aMin * rate : null;
  const max = aMax != null ? aMax * rate : null;
  const range =
    min != null && max != null ? (min === max ? `~${usd(min)}` : `${usd(min)}–${usd(max).slice(1)}`)
    : max != null ? `до ${usd(max)}`
    : `${usd(min ?? 0)}+`;
  return { label, rate: `~$${rate} за м²`, range, min };
}

const supervision: PriceLine = {
  label: 'Авторський супровід',
  rate: 'залежно від розміру і типу об’єкта',
  range: `~$${SUPERVISION_MONTHLY} / місяць`,
  min: null,
  monthly: true,
};

/** Service option for architecture and design together (house). */
export const PACKAGE_SERVICE = 'Архітектура + дизайн інтер’єру';

/** Lines to show for the chosen service and area. Empty when area is unknown. */
export function priceLines(service: string, area: string): PriceLine[] {
  const a = areaRange(area);
  if (!a) return [];
  const design = line('Дизайн-проєкт інтер’єру', RATES.design, a);
  const arch = line('Архітектурний проєкт', RATES.architecture, a);
  if (service === PACKAGE_SERVICE) return [arch, design, supervision];
  if (service.startsWith('Архітектурне')) return [arch];
  if (service.startsWith('Поки не')) return [design, arch];
  if (service.startsWith('Дизайн-проєкт та реалізація')) return [design, supervision];
  return [design];
}

/** The 10% note only makes sense when both architecture and design are shown. */
export function showsPackageDiscount(service: string): boolean {
  return service === PACKAGE_SERVICE || service.startsWith('Поки не');
}

/** True when the chosen budget's ceiling is below the lowest price shown. */
export function budgetBelowRange(budget: string, lines: PriceLine[], service = ''): boolean {
  const cap = BUDGET_MAX[budget];
  const totals = lines.filter((l) => !l.monthly);
  if (cap == null || !totals.length) return false;
  const mins = totals.map((l) => l.min ?? 0);
  // Package: both projects are bought, with the discount; otherwise the
  // cheapest line shown is the floor.
  const floor = service === PACKAGE_SERVICE
    ? mins.reduce((x, y) => x + y, 0) * (1 - PACKAGE_DISCOUNT)
    : Math.min(...mins);
  return floor > cap;
}

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { PhoneInput } from '@/components/PhoneInput';
import { trackEvent, trackEventOnce } from '@/lib/track';
import {
  BUDGETS, budgetBelowRange, priceLines, PACKAGE_DISCOUNT, PACKAGE_SERVICE, showsPackageDiscount,
} from '@/lib/quiz-price';

// Standalone ad landing quiz (/quiz). Answers are folded into the lead's
// message (Telegram alert, admin list) and the structured Lead columns
// (objectType, service, areaM2, location) — no schema change.
// v2 (Dec 2026): question on the first screen with photo cards, location as
// buttons, a budget step and an indicative price screen before contacts.

const PROPERTY = ['Будинок', 'Квартира', 'Комерція'];
const SERVICES: { label: string; hint: string }[] = [
  { label: 'Дизайн інтер’єру', hint: 'Планування, візуалізації, креслення і специфікація для ремонту' },
  { label: 'Архітектурне проєктування', hint: 'Планування, фасади і креслення будинку' },
  { label: PACKAGE_SERVICE, hint: 'Будинок від планування до інтер’єру, разом зі знижкою 10%' },
  { label: 'Дизайн-проєкт та реалізація під ключ', hint: 'Проєкт, комплектація і авторський нагляд' },
  { label: 'Поки не визначився(-лася), хочу обговорити можливості', hint: 'Підкажемо, з чого почати' },
];
const REGIONS = ['Київ', 'Київська обл.', 'Захід України', 'Інша область', 'За кордоном'];
const STAGES = [
  'Вже маю готову нерухомість',
  'Об’єкт на етапі будівництва',
  'Маю земельну ділянку, планую будівництво',
  'Зараз шукаю або обираю нерухомість',
  'Ремонт уже розпочався',
];
// Same floor as the site popup — the studio doesn't take small apartments.
const AREAS = ['до 100 м²', '100–200 м²', '200–400 м²', '400+ м²'];
const CONTACT = ['Telegram', 'Viber', 'Телефонний дзвінок'];

type Answers = {
  property: string;
  service: string;
  area: string;
  stage: string;
  region: string;
  city: string;
  budget: string;
  wishes: string;
  contact: string;
  name: string;
  phone: string;
  company: string; // honeypot
};

const EMPTY: Answers = {
  property: '', service: '', area: '', stage: '', region: '', city: '', budget: '', wishes: '',
  contact: '', name: '', phone: '', company: '',
};

// Screens in order. Index 7 is the price screen (not a question), 8 contacts.
const QUESTIONS = [
  'Який у вас тип нерухомості?',
  'Яка послуга вас цікавить?',
  'Яка площа об’єкта?',
  'На якому етапі зараз ваш об’єкт?',
  'Де знаходиться ваш об’єкт?',
  'Який бюджет ви плануєте на проєкт?',
  'Чи є у вас побажання або особливі вимоги до майбутнього проєкту?',
  'Орієнтовна вартість вашого проєкту',
  'Як ми можемо зручно з вами зв’язатися?',
];
const TOTAL = QUESTIONS.length;
const PRICE_STEP = 7;
const CONTACT_STEP = 8;
// Event fired on reaching each screen. Steps 2–7 keep their v1 meaning
// (service, area, stage, location, wishes, contacts) so December stays
// comparable; budget and the price screen get their own names.
const STEP_EVENT = [
  null, 'quiz_step_2', 'quiz_step_3', 'quiz_step_4', 'quiz_step_5',
  'quiz_budget', 'quiz_step_6', 'quiz_price_shown', 'quiz_step_7',
];

const locationText = (a: Answers) => [a.region, a.city.trim()].filter(Boolean).join(', ');

function buildMessage(a: Answers) {
  const lines = priceLines(a.service, a.area);
  return [
    'Квіз «Безкоштовний розрахунок»',
    `Тип: ${a.property}`,
    `Послуга: ${a.service}`,
    `Площа: ${AREAS.includes(a.area) ? a.area : `${a.area} м²`}`,
    `Етап: ${a.stage}`,
    `Локація: ${locationText(a)}`,
    `Бюджет: ${a.budget}`,
    ...lines.map((l) => `Показана вилка: ${l.label.toLowerCase()} ${l.range}`),
    a.wishes.trim() ? `Побажання: ${a.wishes.trim()}` : '',
    `Зв’язок: ${a.contact}`,
  ].filter(Boolean).join('\n');
}

/** PhoneInput emits "+<dial><national>". Ukraine: exactly 9 national digits;
 *  elsewhere require a plausible length (dial code + at least 7 digits). */
function isValidPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('380')) return digits.length === 12;
  return digits.length >= 9 && digits.length <= 15;
}

export type QuizCover = { url: string; caption: string };
/** Photo per property type for the first-question cards. */
export type QuizCards = Partial<Record<string, string>>;

export function Quiz({ cover, cards = {} }: { cover?: QuizCover | null; cards?: QuizCards }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [a, setA] = useState<Answers>(EMPTY);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [customArea, setCustomArea] = useState(false);
  // Once per tab session: reloads and back/forward don't inflate the funnel.
  useEffect(() => { trackEventOnce('quiz_view'); }, []);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setA((prev) => ({ ...prev, [k]: v }));
    setError('');
  };

  const go = (next: number) => {
    setDir(next > step ? 1 : -1);
    setError('');
    setStep(next);
    // Per-screen reach → drop-off funnel in /admin/quiz.
    const ev = STEP_EVENT[next];
    if (next > step && ev) trackEventOnce(ev);
    window.scrollTo({ top: 0 });
  };

  const pick = (k: 'property' | 'service' | 'stage' | 'budget' | 'contact', v: string) => {
    set(k, v);
    if (k !== 'contact') setTimeout(() => go(step + 1), 180);
  };

  const pickArea = (v: string) => {
    setCustomArea(false);
    set('area', v);
    setTimeout(() => go(step + 1), 180);
  };

  const openCustomArea = () => {
    setCustomArea(true);
    if (AREAS.includes(a.area)) set('area', '');
  };

  const nextFromArea = () => {
    const n = Number(a.area.replace(',', '.'));
    if (!a.area.trim() || !Number.isFinite(n) || n <= 0 || n > 100000) {
      setError('Вкажіть площу в м²');
      return;
    }
    go(step + 1);
  };

  const nextFromLocation = () => {
    if (!a.region) {
      setError('Оберіть, де знаходиться об’єкт');
      return;
    }
    go(step + 1);
  };

  const lines = priceLines(a.service, a.area);
  const lowBudget = budgetBelowRange(a.budget, lines, a.service);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!a.contact) return setError('Оберіть зручний спосіб зв’язку');
    if (a.name.trim().length < 2) return setError('Вкажіть ваше ім’я');
    if (!isValidPhone(a.phone)) return setError('Перевірте номер телефону');

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: a.name.trim(),
          phone: a.phone.replace(/[^\d+]/g, ''), // "+38067 123 45 67" → "+380671234567"
          type: 'ESTIMATE',
          message: buildMessage(a),
          objectType: a.property,
          service: a.service,
          // Exact only when typed in; a bucket stays in the message text.
          areaM2: AREAS.includes(a.area) ? undefined : Math.round(Number(a.area.replace(',', '.'))) || undefined,
          location: locationText(a),
          company: a.company,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Не вдалося надіслати. Спробуйте ще раз.');
      }
      try { localStorage.setItem('bx_lead_done', '1'); } catch {}
      trackEvent('quiz_lead');
      trackEvent('lead_submitted');
      const w = window as unknown as { fbq?: (...x: unknown[]) => void };
      w.fbq?.('track', 'Lead');
      router.push('/thank-you');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка. Спробуйте ще раз.');
      setSubmitting(false);
    }
  };

  const chip = (active: boolean) =>
    `w-full border px-5 py-4 text-left text-[15px] leading-snug transition-colors ${
      active ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink [@media(hover:hover)]:hover:border-ink/50'
    }`;
  const field =
    'w-full border border-ink/15 bg-transparent px-4 py-3.5 text-base text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-ink/50';
  const primary =
    'w-full bg-ink px-6 py-4 text-xs font-normal uppercase tracking-widest text-paper transition-opacity [@media(hover:hover)]:hover:opacity-85 disabled:opacity-60';

  const onEnter = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); fn(); }
  };

  return (
    <div className="bg-paper lg:grid lg:min-h-[100svh] lg:grid-cols-2">
      {cover && (
        <aside className="relative hidden lg:block">
          <div className="sticky top-0 h-[100svh] overflow-hidden bg-coal">
            <Image
              src={cover.url} alt={cover.caption} fill priority sizes="50vw"
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
            <p className="absolute bottom-8 left-10 text-xs uppercase tracking-[0.28em] text-paper/85">
              {cover.caption}
            </p>
          </div>
        </aside>
      )}
    <div className="flex min-h-[100svh] flex-col">
      <header className="mx-auto flex w-full max-w-xl items-center justify-between px-5 pt-6">
        <span className="font-display text-lg font-light tracking-tight">bureau X</span>
        <span className="text-xs tabular-nums text-muted">
          {step + 1} / {TOTAL}
        </span>
      </header>

      <div className="mx-auto mt-4 w-full max-w-xl px-5">
        <div className="h-0.5 w-full bg-ink/10">
          <motion.div
            className="h-full bg-ink"
            animate={{ width: `${((step + 1) / TOTAL) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-16 pt-8">
        {step === 0 && (
          <div className="mb-5 lg:mb-8">
            <h1 className="display-xl text-[28px] leading-[1.08] sm:text-[40px]">
              Дізнайтеся вартість проєкту за 1 хвилину
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted lg:mt-4">
              8 коротких питань. У кінці покажемо орієнтовну вартість вашого проєкту.
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
              <span>
                <span className="font-display text-base font-light text-ink">100+</span> проєктів
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-terra" aria-hidden="true" />
                Відповідаємо протягом години в робочий час
              </span>
            </p>
          </div>
        )}

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -24 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === CONTACT_STEP && (
              <p className="eyebrow mb-4">Контактна інформація</p>
            )}
            <h2 className="mb-5 text-xl font-normal leading-snug sm:mb-6 sm:text-2xl">
              {QUESTIONS[step]}
            </h2>

            {step === 0 && (
              <div className="grid grid-cols-3 gap-2.5">
                {PROPERTY.map((o) => {
                  const img = cards[o];
                  const active = a.property === o;
                  return (
                    <button
                      key={o} type="button" aria-pressed={active}
                      onClick={() => pick('property', o)}
                      className={`group overflow-hidden border text-left transition-colors ${
                        active ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink [@media(hover:hover)]:hover:border-ink/50'
                      }`}
                    >
                      <span className="relative block aspect-[3/4] w-full bg-coal">
                        {img && (
                          <Image
                            src={img} alt="" fill sizes="(min-width: 1024px) 180px, 33vw"
                            priority className="object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]"
                          />
                        )}
                      </span>
                      <span className="block px-3 py-3 text-[14px] sm:text-[15px]">{o}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-2.5">
                {SERVICES.map((o) => (
                  <button key={o.label} type="button" aria-pressed={a.service === o.label} className={chip(a.service === o.label)} onClick={() => pick('service', o.label)}>
                    <span className="block">{o.label}</span>
                    <span className={`mt-1 block text-[13px] ${a.service === o.label ? 'text-paper/70' : 'text-muted'}`}>{o.hint}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  {AREAS.map((o) => (
                    <button
                      key={o} type="button" aria-pressed={!customArea && a.area === o}
                      className={chip(!customArea && a.area === o)}
                      onClick={() => pickArea(o)}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                {!customArea ? (
                  <button type="button" className={chip(false)} onClick={openCustomArea}>
                    Вказати свою площу
                  </button>
                ) : (
                  <div className="space-y-2.5 pt-2">
                    <div className="relative">
                      <input
                        autoFocus
                        inputMode="decimal"
                        aria-label="Площа, м²"
                        className={`${field} pr-14`}
                        placeholder="Ваша площа, наприклад 120"
                        value={a.area}
                        onChange={(e) => set('area', e.target.value.replace(/[^\d.,]/g, '').slice(0, 7))}
                        onKeyDown={onEnter(nextFromArea)}
                      />
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">м²</span>
                    </div>
                    <button type="button" className={primary} onClick={nextFromArea}>Далі</button>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-2.5">
                {STAGES.map((o) => (
                  <button key={o} type="button" aria-pressed={a.stage === o} className={chip(a.stage === o)} onClick={() => pick('stage', o)}>
                    {o}
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  {REGIONS.map((o) => (
                    <button
                      key={o} type="button" aria-pressed={a.region === o}
                      className={`${chip(a.region === o)} ${o === REGIONS[REGIONS.length - 1] ? 'col-span-2' : ''}`}
                      onClick={() => set('region', o)}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                <input
                  className={field}
                  placeholder="Місто або село (необов’язково)"
                  aria-label="Місто або село"
                  autoComplete="address-level2"
                  value={a.city}
                  maxLength={80}
                  onChange={(e) => set('city', e.target.value)}
                  onKeyDown={onEnter(nextFromLocation)}
                />
                <button type="button" className={primary} onClick={nextFromLocation}>Далі</button>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-2.5">
                {BUDGETS.map((o) => (
                  <button key={o} type="button" aria-pressed={a.budget === o} className={chip(a.budget === o)} onClick={() => pick('budget', o)}>
                    {o}
                  </button>
                ))}
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <textarea
                  autoFocus
                  rows={5}
                  aria-label="Побажання до проєкту"
                  className={`${field} resize-none`}
                  placeholder="Стиль, кількість кімнат, терміни: усе, що важливо (необов’язково)"
                  value={a.wishes}
                  maxLength={1000}
                  onChange={(e) => set('wishes', e.target.value)}
                />
                <button type="button" className={primary} onClick={() => go(step + 1)}>
                  {a.wishes.trim() ? 'Далі' : 'Пропустити'}
                </button>
              </div>
            )}

            {step === PRICE_STEP && (
              <div className="space-y-5">
                {lines.length ? (
                  <div className="divide-y divide-line border border-ink/15">
                    {lines.map((l) => (
                      <div key={l.label} className="px-5 py-4">
                        <p className="text-sm text-muted">{l.label}</p>
                        <p className="mt-1 font-display text-[26px] font-light leading-tight text-ink sm:text-[30px]">{l.range}</p>
                        <p className="mt-1 text-[13px] text-muted">{l.rate}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="space-y-2 text-[14px] leading-relaxed text-muted">
                  {a.service.startsWith('Дизайн-проєкт та реалізація') && (
                    <p>Реалізація під ключ рахується окремо, після проєкту.</p>
                  )}
                  <p>Вартість залежить від загальної площі й коригується після уточнення деталей.</p>
                  {showsPackageDiscount(a.service) && (
                    <p>Якщо замовляєте архітектуру і дизайн разом: знижка {Math.round(PACKAGE_DISCOUNT * 100)}%.</p>
                  )}
                </div>
                {lowBudget && (
                  <p className="border-l-2 border-terra pl-4 text-[14px] leading-relaxed text-ink">
                    Ваш бюджет нижчий за орієнтовну вартість. Можемо запропонувати скорочений склад
                    проєкту, обговоримо це під час дзвінка.
                  </p>
                )}
                <button
                  type="button" className={primary}
                  onClick={() => { trackEvent('quiz_cta_exact'); go(CONTACT_STEP); }}
                >
                  Отримати точний прорахунок та консультацію
                </button>
              </div>
            )}

            {step === CONTACT_STEP && (
              <form onSubmit={submit} noValidate className="space-y-6">
                <div className="grid grid-cols-3 gap-2">
                  {CONTACT.map((o) => (
                    <button
                      key={o} type="button" aria-pressed={a.contact === o}
                      className={`${chip(a.contact === o)} flex min-h-[56px] items-center justify-center !px-2 !py-3 text-center !text-sm`}
                      onClick={() => pick('contact', o)}
                    >
                      {o}
                    </button>
                  ))}
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm text-muted">Як до вас звертатися?</span>
                  <input
                    className={field}
                    placeholder="Ваше ім’я"
                    autoComplete="name"
                    value={a.name}
                    maxLength={80}
                    onChange={(e) => set('name', e.target.value)}
                  />
                </label>

                <div>
                  <span className="mb-2 block text-sm text-muted">Ваш номер телефону</span>
                  <PhoneInput value={a.phone} onChange={(v) => set('phone', v)} />
                </div>

                {/* honeypot */}
                <input
                  tabIndex={-1} autoComplete="off" aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  value={a.company} onChange={(e) => set('company', e.target.value)}
                />

                {error && <p className="text-sm text-terra">{error}</p>}

                <div>
                  <button type="submit" disabled={submitting} className={primary}>
                    {submitting ? 'Надсилаємо…' : 'Надіслати заявку'}
                  </button>
                  <p className="mt-3 text-center text-[13px] text-ink/80">
                    Зв’яжемося протягом години в робочий час.
                  </p>
                </div>
                <p className="text-center text-[11px] leading-relaxed text-muted">
                  Натискаючи кнопку, ви погоджуєтеся з{' '}
                  <a href="/privacy" target="_blank" className="underline underline-offset-2">політикою конфіденційності</a>.
                </p>
              </form>
            )}

            {error && step !== CONTACT_STEP && <p className="mt-3 text-sm text-terra">{error}</p>}
          </motion.div>
        </AnimatePresence>

        {step > 0 && (
          <button
            type="button"
            onClick={() => go(step - 1)}
            className="mt-8 text-xs uppercase tracking-widest text-muted transition-colors hover:text-ink"
          >
            ← Назад
          </button>
        )}
      </main>
    </div>
    </div>
  );
}

import { unstable_setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import { seoAlternates } from '@/i18n/seo';
import { getSettings } from '@/lib/data';
import { PRIVACY_UPDATED, privacyCopy, type PrivacyBlock, type PrivacyCopy } from '@/lib/privacy';
import type { Settings } from '@/lib/types';

export const revalidate = 60; // contacts come from the admin settings

export function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Metadata {
  const c = privacyCopy(locale);
  return { title: c.title, description: c.description, alternates: seoAlternates('/privacy', locale) };
}

function BlockView({ block, copy, settings }: { block: PrivacyBlock; copy: PrivacyCopy; settings: Settings }) {
  switch (block.type) {
    case 'h3':
      return <h3 className="mt-8 text-base font-medium">{block.text}</h3>;
    case 'p':
      return <p className="mt-4 text-base leading-relaxed text-ink/80">{block.text}</p>;
    case 'ul':
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-ink/80">
          {block.items.map((it, i) => (
            <li key={i}>
              {it.term && <span className="font-medium text-ink">{it.term} </span>}
              {it.text}
            </li>
          ))}
        </ul>
      );
    case 'contacts':
      return (
        <address className="mt-4 space-y-1 text-base not-italic leading-relaxed text-ink/80">
          {settings.address && <p>{copy.labels.address}: {settings.address}</p>}
          {settings.email && (
            <p>
              {copy.labels.email}:{' '}
              <a href={`mailto:${settings.email}`} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{settings.email}</a>
            </p>
          )}
          {settings.phone && (
            <p>
              {copy.labels.phone}:{' '}
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{settings.phone}</a>
            </p>
          )}
        </address>
      );
  }
}

export default async function Privacy({ params: { locale } }: { params: { locale: string } }) {
  unstable_setRequestLocale(locale);
  const c = privacyCopy(locale);
  const settings = await getSettings();
  const updated = new Date(PRIVACY_UPDATED).toLocaleDateString(locale === 'en' ? 'en-GB' : 'uk-UA', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });

  return (
    <div className="container-wide pb-28 pt-36">
      <div className="max-w-2xl">
        <h1 className="display-xl text-[clamp(2rem,5vw,3.5rem)]">{c.title}</h1>
        <p className="mt-4 text-xs text-muted">
          {c.updated} <time dateTime={PRIVACY_UPDATED}>{updated}</time>
        </p>
        <p className="mt-8 text-lg leading-relaxed">{c.lede}</p>
        {c.sections.map((s) => (
          <section key={s.title}>
            <h2 className="display-xl mb-5 mt-14 text-[clamp(1.4rem,3vw,2.2rem)]">{s.title}</h2>
            {s.blocks.map((b, i) => <BlockView key={i} block={b} copy={c} settings={settings} />)}
          </section>
        ))}
      </div>
    </div>
  );
}

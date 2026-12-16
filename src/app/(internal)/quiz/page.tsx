import type { Metadata } from 'next';
import { Quiz, type QuizCards, type QuizCover } from '@/components/quiz/Quiz';
import { prisma } from '@/lib/prisma';
import { coverUrl } from '@/lib/data';

// Ad-only landing: noindex (inherited from the internal layout), no header or
// footer, so paid traffic has a single action — finish the quiz.
export const metadata: Metadata = {
  title: 'Вартість проєкту за 1 хвилину',
  description: 'Дайте відповідь на 8 коротких питань і дізнайтеся орієнтовну вартість проєкту.',
  robots: { index: false, follow: false },
};

// Re-read the showcase project hourly, so a new cover set in the admin shows up
// without a deploy; the page itself stays static between revalidations.
export const revalidate = 3600;

const SHOWCASE_SLUG = 'guniya';
// Used when the DB is unreachable (local dev, outage) — the cover at launch.
const FALLBACK: QuizCover = {
  url: 'https://mkeudzceootvexuntfqi.supabase.co/storage/v1/object/public/bureaux/projects/1781197846579-46fox4.webp',
  caption: 'GUNIA · 200 м² · bureau X',
};

async function showcaseCover(): Promise<QuizCover> {
  try {
    const p = await prisma.project.findUnique({
      where: { slug: SHOWCASE_SLUG },
      include: { images: { orderBy: { order: 'asc' } } },
    });
    const url = p && coverUrl(p);
    if (!p || !url) return FALLBACK;
    return {
      url,
      caption: [p.title, p.areaM2 ? `${p.areaM2} м²` : null, 'bureau X'].filter(Boolean).join(' · '),
    };
  } catch {
    return FALLBACK;
  }
}

// Photo on each first-question card: a portfolio project per property type.
// Change a slug here to swap the picture; a missing project leaves the card plain.
const CARD_SLUGS: Record<string, string> = {
  'Будинок': 'lebedivka',
  'Квартира': 'white-lines-pentkhaus-134',
  'Комерція': 'duzha',
};

async function cardImages(): Promise<QuizCards> {
  try {
    const projects = await prisma.project.findMany({
      where: { slug: { in: Object.values(CARD_SLUGS) } },
      include: { images: { orderBy: { order: 'asc' } } },
    });
    const out: QuizCards = {};
    for (const [label, slug] of Object.entries(CARD_SLUGS)) {
      const p = projects.find((x) => x.slug === slug);
      const url = p && coverUrl(p);
      if (url) out[label] = url;
    }
    return out;
  } catch {
    return {};
  }
}

export default async function QuizPage() {
  const [cover, cards] = await Promise.all([showcaseCover(), cardImages()]);
  return <Quiz cover={cover} cards={cards} />;
}

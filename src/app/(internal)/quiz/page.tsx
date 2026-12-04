import type { Metadata } from 'next';
import { Quiz, type QuizCover } from '@/components/quiz/Quiz';
import { prisma } from '@/lib/prisma';
import { coverUrl } from '@/lib/data';

// Ad-only landing: noindex (inherited from the internal layout), no header or
// footer, so paid traffic has a single action — finish the quiz.
export const metadata: Metadata = {
  title: 'Безкоштовний розрахунок проєкту',
  description: 'Дайте відповідь на кілька запитань — і отримайте індивідуальний розрахунок вартості проєкту.',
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

export default async function QuizPage() {
  return <Quiz cover={await showcaseCover()} />;
}

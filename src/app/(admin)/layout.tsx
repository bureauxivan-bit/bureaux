import type { Metadata } from 'next';
import { RootDocument } from '@/components/RootDocument';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bureaux.com.ua';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'bureau X',
    template: '%s · bureau X',
  },
  robots: { index: false, follow: false },
};

// The admin shows leads' names and phone numbers, so Google, Meta and Clarity
// must never run here. It has its own root layout on purpose: Next.js does a
// full page load when moving between root layouts, so scripts already running
// on a public page don't follow the user into the admin.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="uk" trackers={false}>{children}</RootDocument>;
}

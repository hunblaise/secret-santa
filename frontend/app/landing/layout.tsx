import type { Metadata } from 'next'

const title = 'How MySantaPairs Works | Secret Santa Draws'
const description = 'Learn how to add participants, set pairing rules and send Secret Santa assignments by email or share them yourself.'

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: true },
  alternates: { canonical: '/landing' },
  openGraph: {
    title,
    description,
    url: '/landing',
    type: 'website',
    siteName: 'MySantaPairs',
    images: ['/yeti-santa.png'],
  },
  twitter: { card: 'summary', title, description, images: ['/yeti-santa.png'] },
}

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

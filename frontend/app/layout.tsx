import './globals.css'
import './exchange.css'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/nunito-sans'
import { Toaster } from '@/components/ui/sonner'
import type { Metadata } from 'next'
import { siteUrl } from '@/lib/site'

export const viewport = { themeColor: '#deefef' }

const title = 'Free Secret Santa Generator with Exclusions | MySantaPairs'
const description = 'Draw Secret Santa names online for free. Exclude couples, set specific matches and email everyone their recipient. No signup required.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title,
    description,
    url: '/',
    siteName: 'MySantaPairs',
    images: [{ url: '/yeti-santa.png', width: 180, height: 180, alt: 'MySantaPairs yeti in a Santa hat' }],
    type: 'website',
  },
  twitter: { card: 'summary', title, description, images: ['/yeti-santa.png'] },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: '"Nunito Sans Variable", sans-serif' }}>
        <div className="min-h-screen bg-background">
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  )
}

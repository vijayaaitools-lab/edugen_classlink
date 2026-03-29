// ================================================================
//  FILE: app/layout.tsx
//  PURPOSE: Root layout — wraps every page with Navbar + Toaster
// ================================================================

import type { Metadata } from 'next'
import './globals.css'
import Navbar         from '@/components/Navbar'
import ToastProvider  from '@/components/ToastProvider'

export const metadata: Metadata = {
  title:       'EduGen ClassLink 🎓',
  description: 'Smart Learning Companion — No student falls behind.',
  keywords:    'education, CBSE, ICSE, absent students, lesson plans, learning',
  icons:       { icon: '/favicon.ico' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ fontFamily: "'Nunito', sans-serif", background: '#F0FDF9', minHeight: '100vh' }}>
        {/* ── Toast notifications ── */}
        <ToastProvider />

        {/* ── Top navigation bar ── */}
        <Navbar />

        {/* ── Page content ── */}
        <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px' }}>
          {children}
        </main>
      </body>
    </html>
  )
}

// ================================================================
//  FILE: components/Navbar.tsx
//  PURPOSE: Top navigation bar — shown on every page
// ================================================================

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_LINKS = [
  { href: '/',             label: '🏠 Dashboard'   },
  { href: '/add-lesson',   label: '➕ Add Lesson'  },
  { href: '/view-lessons', label: '📚 Lessons'     },
  { href: '/students',     label: '👩‍🎓 Students' },
  { href: '/search',       label: '🔍 AI Search'   },
]

export default function Navbar() {
  const pathname = usePathname()

  return (
    <nav
      style={{
        background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
        color: '#fff',
        padding: '0 16px',
        boxShadow: '0 2px 16px rgba(13,148,136,0.25)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: 960,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 58,
        }}
      >
        {/* ── Brand ── */}
        <Link href="/" style={{ textDecoration: 'none', color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 24 }}>🎓</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 900, lineHeight: 1 }}>EduGen</div>
              <div style={{ fontSize: 9, fontWeight: 600, opacity: 0.75, letterSpacing: 2, textTransform: 'uppercase' }}>
                ClassLink
              </div>
            </div>
          </div>
        </Link>

        {/* ── Nav Links ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {NAV_LINKS.map(link => {
            const isActive = pathname === link.href
            return (
              <Link key={link.href} href={link.href} style={{ textDecoration: 'none' }}>
                <div
                  style={{
                    padding: '7px 14px',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    color: isActive ? '#0F766E' : 'rgba(255,255,255,0.85)',
                    background: isActive ? '#fff' : 'transparent',
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => {
                    if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.15)'
                  }}
                  onMouseLeave={e => {
                    if (!isActive) e.currentTarget.style.background = 'transparent'
                  }}
                >
                  {link.label}
                </div>
              </Link>
            )
          })}

          {/* Teacher badge */}
          <div
            style={{
              marginLeft: 8,
              background: 'rgba(255,255,255,0.18)',
              borderRadius: 10,
              padding: '5px 12px',
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              style={{
                width: 24, height: 24, borderRadius: '50%',
                background: 'rgba(255,255,255,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 800,
              }}
            >
              A
            </div>
            <span style={{ display: 'none', whiteSpace: 'nowrap' }}>Ms. Ananya</span>
            👩‍🏫
          </div>
        </div>
      </div>
    </nav>
  )
}

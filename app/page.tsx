// ================================================================
//  FILE: app/page.tsx
//  PURPOSE: Home Page — shows Teacher Dashboard with today's stats
//           and quick action cards
// ================================================================

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp,
} from 'firebase/firestore'
import { db, type Lesson } from '@/lib/firebase'
import LessonCard from '@/components/LessonCard'

// ── Today's date string  e.g. "2025-01-27"
const todayStr = new Date().toISOString().split('T')[0]

// ── Quick stat card
function StatBox({
  emoji,
  value,
  label,
  color,
}: {
  emoji: string
  value: string | number
  label: string
  color: string
}) {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 16,
        padding: '18px 16px',
        border: `1.5px solid ${color}22`,
        boxShadow: `0 2px 12px ${color}10`,
        flex: '1 1 140px',
        minWidth: 130,
      }}
    >
      <div style={{ fontSize: 26 }}>{emoji}</div>
      <div style={{ fontSize: 28, fontWeight: 900, color, marginTop: 6 }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginTop: 2 }}>
        {label}
      </div>
    </div>
  )
}

export default function HomePage() {
  const [lessons,  setLessons]  = useState<Lesson[]>([])
  const [loading,  setLoading]  = useState(true)

  // ── Fetch today's lessons from Firestore
  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const q = query(
          collection(db, 'lessons'),
          where('date', '==', todayStr),
          where('status', '==', 'published'),
          orderBy('createdAt', 'desc')
        )
        const snap = await getDocs(q)
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() })) as Lesson[]
        setLessons(data)
      } catch (err) {
        // Firestore not configured yet → use mock data so UI still renders
        setLessons(MOCK_LESSONS)
        console.warn('Firestore not connected — using mock data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchLessons()
  }, [])

  return (
    <div className="fade-up">
      {/* ── Hero Header ── */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 55%, #14B8A6 100%)',
          borderRadius: 20,
          padding: '28px 24px',
          color: '#fff',
          marginBottom: 24,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative circle */}
        <div
          style={{
            position: 'absolute', right: -30, top: -30,
            width: 160, height: 160, borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.75, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 }}>
            Teacher Dashboard
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 900, margin: '0 0 4px' }}>
            Good Morning! 👋
          </h1>
          <p style={{ fontSize: 14, opacity: 0.8, margin: 0 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* ── Quick Stats ── */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
        <StatBox emoji="📖" value={lessons.length}  label="Published Today" color="#0D9488" />
        <StatBox emoji="✅" value={22}              label="Present Today"   color="#16A34A" />
        <StatBox emoji="🏠" value={6}               label="Absent Today"    color="#F97316" />
        <StatBox emoji="📈" value="78%"             label="Avg Progress"    color="#7C3AED" />
      </div>

      {/* ── Quick Actions ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
        <Link href="/add-lesson" style={{ textDecoration: 'none' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #0D9488, #14B8A6)',
              borderRadius: 16, padding: '20px 16px', color: '#fff',
              cursor: 'pointer', boxShadow: '0 4px 18px rgba(13,148,136,0.3)',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>➕</div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>Publish Lesson</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
              AI generates lesson plan instantly
            </div>
          </div>
        </Link>

        <Link href="/view-lessons" style={{ textDecoration: 'none' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #7C3AED, #9333EA)',
              borderRadius: 16, padding: '20px 16px', color: '#fff',
              cursor: 'pointer', boxShadow: '0 4px 18px rgba(124,58,237,0.3)',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>📚</div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>View All Lessons</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
              Browse, edit & manage lessons
            </div>
          </div>
        </Link>
      </div>

      {/* ── Today's Published Lessons ── */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>📅 Today&apos;s Lessons</h2>
          <Link
            href="/add-lesson"
            style={{
              background: '#F0FDF9', color: '#0D9488',
              border: '1.5px solid #CCFBF1', borderRadius: 10,
              padding: '7px 14px', fontSize: 13, fontWeight: 700,
              textDecoration: 'none', transition: 'background 0.15s',
            }}
          >
            + Add New
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div className="spin" style={{
              width: 36, height: 36, border: '3px solid #E0FDF4',
              borderTop: '3px solid #0D9488', borderRadius: '50%',
              margin: '0 auto 12px',
            }} />
            <p style={{ color: '#6B7280', fontSize: 14 }}>Loading lessons…</p>
          </div>
        ) : lessons.length === 0 ? (
          <div
            style={{
              textAlign: 'center', padding: '48px 24px',
              background: '#fff', borderRadius: 16,
              border: '1.5px solid #CCFBF1',
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#374151' }}>
              No lessons published yet today
            </div>
            <p style={{ fontSize: 13, color: '#6B7280', marginTop: 6 }}>
              Click <strong>&quot;+ Add New&quot;</strong> to publish your first lesson
            </p>
            <Link href="/add-lesson">
              <button className="btn-primary" style={{ marginTop: 16 }}>
                ✨ Publish First Lesson
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {lessons.map(lesson => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        )}
      </div>

      {/* ── Absent Students Alert ── */}
      <div
        style={{
          marginTop: 28, background: '#FFF7ED',
          border: '1.5px solid #FED7AA', borderRadius: 16,
          padding: '16px 18px',
        }}
      >
        <div style={{ fontWeight: 800, color: '#F97316', fontSize: 15, marginBottom: 10 }}>
          🏠 Absent Students — Content Sent Automatically
        </div>
        {ABSENT_STUDENTS.map(s => (
          <div
            key={s.name}
            style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 8,
            }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div
                style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: '#FED7AA', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#F97316',
                }}
              >
                {s.name.slice(0, 2).toUpperCase()}
              </div>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</span>
            </div>
            <span
              style={{
                background: '#FFEDD5', color: '#F97316', fontSize: 11,
                padding: '3px 10px', borderRadius: 99, fontWeight: 700,
              }}
            >
              Notified ✓
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Mock data (used when Firebase is not yet configured)
const MOCK_LESSONS: Lesson[] = [
  {
    id: '1',
    teacherId: 'demo',
    teacherName: 'Ms. Ananya',
    board: 'CBSE',
    grade: 5,
    subject: 'Mathematics',
    topic: 'Fractions – Adding Unlike Denominators',
    status: 'published',
    date: todayStr,
    accessCount: 12,
    createdAt: new Date().toISOString(),
    videoUrl: 'https://youtube.com/watch?v=example',
  },
  {
    id: '2',
    teacherId: 'demo',
    teacherName: 'Ms. Ananya',
    board: 'CBSE',
    grade: 5,
    subject: 'English',
    topic: 'Types of Nouns – Proper & Common',
    status: 'published',
    date: todayStr,
    accessCount: 8,
    createdAt: new Date().toISOString(),
  },
]

const ABSENT_STUDENTS = [
  { name: 'Priya Patel' },
  { name: 'Divya Joshi' },
  { name: 'Sneha Gupta' },
]

// ================================================================
//  FILE: app/view-lessons/page.tsx
//  PURPOSE: View all lessons — filter by subject, grade, status
//           Search by topic name
// ================================================================

'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from 'firebase/firestore'
import { db, type Lesson } from '@/lib/firebase'
import LessonCard from '@/components/LessonCard'
import toast from 'react-hot-toast'

// ── Subject color map
const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: '#2563EB',
  English:     '#7C3AED',
  Science:     '#16A34A',
  Hindi:       '#F97316',
  'Social Studies': '#EC4899',
  EVS:         '#0D9488',
  default:     '#0D9488',
}

const ALL_SUBJECTS = ['All', 'Mathematics', 'English', 'Science', 'Hindi', 'Social Studies', 'EVS']
const ALL_STATUSES = ['All', 'published', 'draft']

export default function ViewLessonsPage() {
  const [lessons,       setLessons]       = useState<Lesson[]>([])
  const [filtered,      setFiltered]      = useState<Lesson[]>([])
  const [loading,       setLoading]       = useState(true)
  const [searchText,    setSearchText]    = useState('')
  const [filterSubject, setFilterSubject] = useState('All')
  const [filterStatus,  setFilterStatus]  = useState('All')
  const [sortBy,        setSortBy]        = useState<'newest' | 'oldest'>('newest')

  // ── Fetch from Firestore
  const fetchLessons = useCallback(async () => {
    setLoading(true)
    try {
      const q = query(
        collection(db, 'lessons'),
        orderBy('createdAt', 'desc')
      )
      const snap = await getDocs(q)
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() })) as Lesson[]
      setLessons(data)
      setFiltered(data)
    } catch {
      setLessons(MOCK_LESSONS)
      setFiltered(MOCK_LESSONS)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchLessons() }, [fetchLessons])

  // ── Apply filters + search
  useEffect(() => {
    let result = [...lessons]

    if (searchText.trim()) {
      const q = searchText.toLowerCase()
      result = result.filter(
        l => l.topic.toLowerCase().includes(q) || l.subject.toLowerCase().includes(q)
      )
    }
    if (filterSubject !== 'All') result = result.filter(l => l.subject === filterSubject)
    if (filterStatus  !== 'All') result = result.filter(l => l.status  === filterStatus)

    result.sort((a, b) =>
      sortBy === 'newest'
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )

    setFiltered(result)
  }, [lessons, searchText, filterSubject, filterStatus, sortBy])

  // ── Delete lesson
  const handleDelete = async (id: string) => {
    if (!confirm('Delete this lesson? Students will lose access.')) return
    try {
      await deleteDoc(doc(db, 'lessons', id))
      toast.success('Lesson deleted')
      setLessons(prev => prev.filter(l => l.id !== id))
    } catch {
      toast.error('Could not delete — try again')
    }
  }

  // ── Toggle published / draft
  const handleToggleStatus = async (lesson: Lesson) => {
    const newStatus = lesson.status === 'published' ? 'draft' : 'published'
    try {
      await updateDoc(doc(db, 'lessons', lesson.id!), { status: newStatus })
      setLessons(prev => prev.map(l => l.id === lesson.id ? { ...l, status: newStatus } : l))
      toast.success(`Lesson ${newStatus === 'published' ? 'published ✓' : 'moved to draft'}`)
    } catch {
      toast.error('Update failed')
    }
  }

  // ── Stats
  const totalPublished = lessons.filter(l => l.status === 'published').length
  const totalDraft     = lessons.filter(l => l.status === 'draft').length
  const totalViews     = lessons.reduce((sum, l) => sum + (l.accessCount || 0), 0)

  return (
    <div className="fade-up">

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 4px' }}>📚 All Lessons</h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>
            {lessons.length} total · {totalPublished} published · {totalDraft} drafts
          </p>
        </div>
        <Link href="/add-lesson">
          <button className="btn-primary" style={{ padding: '10px 18px', fontSize: 13 }}>
            ➕ New Lesson
          </button>
        </Link>
      </div>

      {/* ── Stats Row ── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { emoji: '📖', val: lessons.length, label: 'Total',     color: '#0D9488' },
          { emoji: '✅', val: totalPublished, label: 'Published', color: '#16A34A' },
          { emoji: '📝', val: totalDraft,     label: 'Drafts',    color: '#F59E0B' },
          { emoji: '👁️', val: totalViews,    label: 'Views',     color: '#7C3AED' },
        ].map(s => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: 14, padding: '14px 18px',
            border: `1.5px solid ${s.color}20`, flex: '1 1 100px', minWidth: 100,
            boxShadow: `0 2px 8px ${s.color}10`,
          }}>
            <div style={{ fontSize: 22 }}>{s.emoji}</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Search ── */}
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>
          🔍
        </span>
        <input
          type="text"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          placeholder="Search by topic or subject…"
          className="edu-input"
          style={{ paddingLeft: 40 }}
        />
      </div>

      {/* ── Filters ── */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20, alignItems: 'center' }}>
        {/* Subject filter */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flex: 1 }}>
          {ALL_SUBJECTS.map(s => {
            const c = SUBJECT_COLORS[s] || SUBJECT_COLORS.default
            const active = filterSubject === s
            return (
              <button
                key={s}
                onClick={() => setFilterSubject(s)}
                style={{
                  background: active ? c : `${c}12`,
                  color: active ? '#fff' : c,
                  border: `1.5px solid ${c}30`,
                  borderRadius: 99, padding: '4px 12px',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s',
                }}
              >{s}</button>
            )
          })}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as 'newest' | 'oldest')}
          className="edu-input"
          style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* ── Status Filter ── */}
      <div style={{ display: 'flex', gap: 0, background: '#fff', borderRadius: 12, padding: 4, border: '1.5px solid #CCFBF1', marginBottom: 20, width: 'fit-content' }}>
        {ALL_STATUSES.map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            style={{
              background: filterStatus === s ? '#0D9488' : 'transparent',
              color: filterStatus === s ? '#fff' : '#6B7280',
              border: 'none', borderRadius: 9, padding: '6px 16px',
              fontSize: 12, fontWeight: 700, cursor: 'pointer',
              fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s',
              textTransform: s === 'All' ? 'none' : 'capitalize',
            }}
          >
            {s === 'published' ? '✅ Published' : s === 'draft' ? '📝 Draft' : 'All'}
          </button>
        ))}
      </div>

      {/* ── Lesson List ── */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <div className="spin" style={{
            width: 36, height: 36, border: '3px solid #E0FDF4',
            borderTop: '3px solid #0D9488', borderRadius: '50%', margin: '0 auto 12px',
          }} />
          <p style={{ color: '#6B7280' }}>Loading lessons…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px', background: '#fff', borderRadius: 16, border: '1.5px solid #CCFBF1' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>No lessons found</div>
          <p style={{ fontSize: 13, color: '#6B7280', marginTop: 6 }}>
            Try a different search or filter
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(lesson => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              showActions
              onDelete={() => lesson.id && handleDelete(lesson.id)}
              onToggleStatus={() => handleToggleStatus(lesson)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Mock fallback
const MOCK_LESSONS: Lesson[] = [
  {
    id: '1', teacherId: 'demo', teacherName: 'Ms. Ananya', board: 'CBSE', grade: 5,
    subject: 'Mathematics', topic: 'Fractions – Adding Unlike Denominators',
    status: 'published', date: '2025-01-27', accessCount: 12,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2', teacherId: 'demo', teacherName: 'Ms. Ananya', board: 'CBSE', grade: 5,
    subject: 'English', topic: 'Types of Nouns – Proper & Common',
    status: 'published', date: '2025-01-27', accessCount: 8,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '3', teacherId: 'demo', teacherName: 'Ms. Ananya', board: 'CBSE', grade: 5,
    subject: 'Science', topic: 'States of Matter – Solid, Liquid, Gas',
    status: 'draft', date: '2025-01-26', accessCount: 0,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '4', teacherId: 'demo', teacherName: 'Ms. Ananya', board: 'CBSE', grade: 5,
    subject: 'Hindi', topic: 'Sangya aur Sarvnam – परिभाषा और उदाहरण',
    status: 'published', date: '2025-01-25', accessCount: 5,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
]

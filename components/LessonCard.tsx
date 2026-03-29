// ================================================================
//  FILE: components/LessonCard.tsx
//  PURPOSE: Reusable card that displays one lesson
//           Used in: app/page.tsx, app/view-lessons/page.tsx
// ================================================================

'use client'

import { type Lesson } from '@/lib/firebase'

// Subject → color mapping
const SUBJECT_COLORS: Record<string, string> = {
  Mathematics:      '#2563EB',
  English:          '#7C3AED',
  Science:          '#16A34A',
  Hindi:            '#F97316',
  'Social Studies': '#EC4899',
  EVS:              '#0D9488',
  default:          '#0D9488',
}

interface LessonCardProps {
  lesson:           Lesson
  showActions?:     boolean
  onDelete?:        () => void
  onToggleStatus?:  () => void
}

export default function LessonCard({
  lesson,
  showActions  = false,
  onDelete,
  onToggleStatus,
}: LessonCardProps) {
  const subjectColor = SUBJECT_COLORS[lesson.subject] || SUBJECT_COLORS.default

  // Format date nicely: "2025-01-27" → "27 Jan 2025"
  const formattedDate = lesson.date
    ? new Date(lesson.date).toLocaleDateString('en-IN', {
        day:   'numeric',
        month: 'short',
        year:  'numeric',
      })
    : ''

  return (
    <div
      className="card"
      style={{
        border: `1.5px solid ${lesson.status === 'published' ? '#CCFBF1' : '#FDE68A'}`,
        transition: 'box-shadow 0.2s, transform 0.15s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'
        e.currentTarget.style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>

        {/* ── Left: content ── */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Tags row */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8, alignItems: 'center' }}>
            {/* Subject tag */}
            <span style={{
              background: `${subjectColor}14`, color: subjectColor,
              border: `1px solid ${subjectColor}28`,
              borderRadius: 99, padding: '2px 10px', fontSize: 11, fontWeight: 700,
              whiteSpace: 'nowrap',
            }}>
              {lesson.subject}
            </span>

            {/* Grade tag */}
            <span style={{
              background: '#F0FDF9', color: '#0D9488',
              border: '1px solid #CCFBF1',
              borderRadius: 99, padding: '2px 8px', fontSize: 11, fontWeight: 600,
            }}>
              Grade {lesson.grade}
            </span>

            {/* Board tag */}
            <span style={{
              background: '#F9FAFB', color: '#6B7280',
              border: '1px solid #E5E7EB',
              borderRadius: 99, padding: '2px 8px', fontSize: 10, fontWeight: 600,
            }}>
              {lesson.board}
            </span>

            {/* Status badge */}
            <span style={{
              background: lesson.status === 'published' ? '#DCFCE7' : '#FFFBEB',
              color:      lesson.status === 'published' ? '#16A34A' : '#F59E0B',
              borderRadius: 99, padding: '2px 8px', fontSize: 10, fontWeight: 700,
            }}>
              {lesson.status === 'published' ? '✓ Live' : '📝 Draft'}
            </span>
          </div>

          {/* Topic */}
          <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 6, color: '#134E4A' }}>
            {lesson.topic}
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 14, fontSize: 12, color: '#6B7280', flexWrap: 'wrap' }}>
            {formattedDate && <span>📅 {formattedDate}</span>}
            <span>👁️ {lesson.accessCount ?? 0} views</span>
            {lesson.videoUrl && <span>🎬 Video linked</span>}
            {lesson.aiContent && <span style={{ color: '#0D9488' }}>✨ AI content</span>}
          </div>

          {/* Teacher notes preview */}
          {lesson.description && (
            <p style={{
              fontSize: 12, color: '#6B7280', marginTop: 8, marginBottom: 0,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              maxWidth: 400,
            }}>
              📋 {lesson.description}
            </p>
          )}
        </div>

        {/* ── Right: actions ── */}
        {showActions && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
            <button
              onClick={onToggleStatus}
              style={{
                background: lesson.status === 'published' ? '#FFFBEB' : '#DCFCE7',
                color:      lesson.status === 'published' ? '#F59E0B' : '#16A34A',
                border: 'none', borderRadius: 8, padding: '5px 10px',
                fontSize: 11, fontWeight: 700, cursor: 'pointer',
                fontFamily: "'Nunito',sans-serif",
              }}
            >
              {lesson.status === 'published' ? '→ Draft' : '→ Publish'}
            </button>
            <button
              onClick={onDelete}
              style={{
                background: '#FEF2F2', color: '#EF4444',
                border: 'none', borderRadius: 8, padding: '5px 10px',
                fontSize: 11, fontWeight: 700, cursor: 'pointer',
                fontFamily: "'Nunito',sans-serif",
              }}
            >
              🗑️ Delete
            </button>
          </div>
        )}
      </div>

      {/* ── AI Content expandable preview ── */}
      {lesson.aiContent?.learning_objective && (
        <div
          style={{
            marginTop: 10, background: '#F0FDF9', borderRadius: 8,
            padding: '8px 12px', borderLeft: '3px solid #0D9488',
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 700, color: '#0D9488', marginBottom: 2 }}>
            🎯 LEARNING OBJECTIVE
          </div>
          <div style={{
            fontSize: 12, color: '#374151',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {lesson.aiContent.learning_objective}
          </div>
        </div>
      )}
    </div>
  )
}

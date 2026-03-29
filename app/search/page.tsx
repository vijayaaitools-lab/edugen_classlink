// ================================================================
//  FILE: app/search/page.tsx
//  PURPOSE: AI Topic Search — teacher types any topic, Claude
//           returns full teaching brief: concepts, activities, YouTube
// ================================================================

'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'

interface SearchResult {
  topic:              string
  grade_suggestion:   string
  board:              string
  lesson_summary:     string
  learning_objective: string
  key_concepts:       string[]
  activity_ideas:     string[]
  youtube_keywords:   string
  common_mistakes:    string[]
  assessment_ideas:   string[]
}

const QUICK_SEARCHES = [
  'Photosynthesis Grade 5',
  'Fractions CBSE Grade 4',
  'Types of Nouns Grade 3',
  'States of Matter Grade 6',
  'Addition and Subtraction Grade 1',
  'Water Cycle Grade 4',
]

export default function SearchPage() {
  const [query,   setQuery]   = useState('')
  const [result,  setResult]  = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSearch = async (q?: string) => {
    const searchQ = q ?? query
    if (!searchQ.trim()) { toast.error('Type something to search!'); return }
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQ }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setResult(data)
    } catch {
      toast.error('AI search failed. Check your API key.')
    }
    setLoading(false)
  }

  return (
    <div className="fade-up" style={{ maxWidth: 680, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 4px' }}>🔍 AI Topic Search</h1>
        <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>
          Search any topic — AI generates a complete teaching brief instantly
        </p>
      </div>

      {/* Search Box */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="e.g. Photosynthesis Grade 5, or Fractions CBSE…"
          className="edu-input"
          style={{ flex: 1, fontSize: 14, padding: '12px 16px' }}
        />
        <button
          onClick={() => handleSearch()}
          disabled={loading}
          className="btn-primary"
          style={{ padding: '12px 24px', whiteSpace: 'nowrap' }}
        >
          {loading ? '🤖 …' : '🔍 Search'}
        </button>
      </div>

      {/* Quick searches */}
      {!result && (
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', marginBottom: 8 }}>
            💡 Try these:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {QUICK_SEARCHES.map(q => (
              <button
                key={q}
                onClick={() => { setQuery(q); handleSearch(q) }}
                style={{
                  background: '#F0FDF9', color: '#0D9488',
                  border: '1.5px solid #CCFBF1', borderRadius: 99,
                  padding: '6px 14px', fontSize: 12, fontWeight: 700,
                  cursor: 'pointer', fontFamily: "'Nunito',sans-serif",
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#CCFBF1' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#F0FDF9' }}
              >{q}</button>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '56px 24px' }}>
          <div className="spin" style={{
            width: 44, height: 44, border: '4px solid #E0FDF4',
            borderTop: '4px solid #0D9488', borderRadius: '50%', margin: '0 auto 16px',
          }} />
          <div style={{ fontWeight: 800, fontSize: 16, color: '#0D9488' }}>🤖 AI is thinking…</div>
          <div style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>
            Generating your full teaching brief
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="fade-up">
          {/* Topic header */}
          <div style={{
            background: 'linear-gradient(135deg, #0F766E, #0D9488)',
            borderRadius: 16, padding: '20px 22px', color: '#fff', marginBottom: 16,
          }}>
            <div style={{ fontSize: 12, opacity: 0.75, fontWeight: 600, marginBottom: 4 }}>
              {result.board} · {result.grade_suggestion}
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>{result.topic}</div>
            <div style={{ fontSize: 14, opacity: 0.9, lineHeight: 1.6 }}>{result.lesson_summary}</div>
          </div>

          {/* Learning objective */}
          <div className="card" style={{ marginBottom: 12, borderLeft: '3px solid #0D9488' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#0D9488', marginBottom: 6 }}>
              🎯 LEARNING OBJECTIVE
            </div>
            <div style={{ fontSize: 14, color: '#374151', fontWeight: 600 }}>
              {result.learning_objective}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            {/* Key Concepts */}
            <div className="card">
              <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', marginBottom: 8 }}>
                📌 KEY CONCEPTS
              </div>
              {result.key_concepts?.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#374151', marginBottom: 6 }}>
                  <span style={{ color: '#2563EB', fontWeight: 800 }}>{i + 1}.</span> {c}
                </div>
              ))}
            </div>

            {/* Activity Ideas */}
            <div className="card">
              <div style={{ fontSize: 11, fontWeight: 700, color: '#7C3AED', marginBottom: 8 }}>
                🎨 ACTIVITY IDEAS
              </div>
              {result.activity_ideas?.map((a, i) => (
                <div key={i} style={{ fontSize: 13, color: '#374151', marginBottom: 6 }}>
                  🔹 {a}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            {/* Common Mistakes */}
            <div className="card" style={{ background: '#FFF7ED', border: '1.5px solid #FED7AA' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#F97316', marginBottom: 8 }}>
                ⚠️ COMMON STUDENT MISTAKES
              </div>
              {result.common_mistakes?.map((m, i) => (
                <div key={i} style={{ fontSize: 12, color: '#374151', marginBottom: 5 }}>
                  • {m}
                </div>
              ))}
            </div>

            {/* Assessment Ideas */}
            <div className="card" style={{ background: '#F0FDF4', border: '1.5px solid #BBF7D0' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', marginBottom: 8 }}>
                📝 ASSESSMENT IDEAS
              </div>
              {result.assessment_ideas?.map((a, i) => (
                <div key={i} style={{ fontSize: 12, color: '#374151', marginBottom: 5 }}>
                  • {a}
                </div>
              ))}
            </div>
          </div>

          {/* YouTube */}
          <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
            <div style={{ fontSize: 32 }}>📺</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 4 }}>
                YOUTUBE SEARCH SUGGESTION
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 6 }}>
                &quot;{result.youtube_keywords}&quot;
              </div>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(result.youtube_keywords)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: '#EF4444', color: '#fff',
                  borderRadius: 8, padding: '5px 12px',
                  fontSize: 12, fontWeight: 700, textDecoration: 'none',
                  display: 'inline-block',
                }}
              >
                🔴 Search on YouTube →
              </a>
            </div>
          </div>

          {/* Use This Button */}
          <a href={`/add-lesson?topic=${encodeURIComponent(result.topic)}`}>
            <button className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 15 }}>
              ✨ Use This Topic — Publish Lesson
            </button>
          </a>
          <button
            onClick={() => { setResult(null); setQuery('') }}
            style={{
              width: '100%', marginTop: 10, background: 'transparent', color: '#6B7280',
              border: '1.5px solid #E5E7EB', borderRadius: 12, padding: '10px',
              fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: "'Nunito',sans-serif",
            }}
          >
            🔍 Search Another Topic
          </button>
        </div>
      )}
    </div>
  )
}

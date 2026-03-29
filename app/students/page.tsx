// ================================================================
//  FILE: app/students/page.tsx
//  PURPOSE: Student List page — attendance tracking, progress,
//           filter by present/absent, search by name
// ================================================================

'use client'

import { useState, useEffect } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import toast from 'react-hot-toast'

interface Student {
  id:           string
  name:         string
  email:        string
  grade:        number
  board:        string
  presentToday: boolean
  lessonsViewed: number
  gamesPlayed:  number
  badges:       number
  progress:     number
}

type FilterType = 'all' | 'present' | 'absent'

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{ background: `${color}18`, borderRadius: 99, height: 7, overflow: 'hidden', flex: 1 }}>
      <div style={{
        width: `${value}%`, height: '100%',
        background: `linear-gradient(90deg, ${color}, ${color}cc)`,
        borderRadius: 99, transition: 'width 0.5s ease',
      }} />
    </div>
  )
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS)
  const [filter,   setFilter]   = useState<FilterType>('all')
  const [search,   setSearch]   = useState('')

  const present = students.filter(s => s.presentToday).length
  const absent  = students.length - present

  const toggleAttendance = (id: string) => {
    setStudents(prev =>
      prev.map(s => s.id === id ? { ...s, presentToday: !s.presentToday } : s)
    )
    toast.success('Attendance updated ✓')
  }

  const filtered = students
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    .filter(s =>
      filter === 'all' ? true :
      filter === 'present' ? s.presentToday : !s.presentToday
    )

  return (
    <div className="fade-up">

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 4px' }}>👩‍🎓 Student List</h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>
            {students.length} students · {present} present · {absent} absent today
          </p>
        </div>
        <button
          onClick={() => toast.success('Attendance report downloaded!')}
          style={{
            background: '#F0FDF9', color: '#0D9488', border: '1.5px solid #CCFBF1',
            borderRadius: 10, padding: '9px 16px', fontSize: 13, fontWeight: 700,
            cursor: 'pointer', fontFamily: "'Nunito',sans-serif",
          }}
        >
          📥 Export
        </button>
      </div>

      {/* Stat chips */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { label: `✅ ${present} Present`,       key: 'present', color: '#16A34A' },
          { label: `🏠 ${absent} Absent`,          key: 'absent',  color: '#F97316' },
          { label: `👥 All (${students.length})`, key: 'all',     color: '#0D9488' },
        ].map(chip => (
          <button
            key={chip.key}
            onClick={() => setFilter(chip.key as FilterType)}
            style={{
              background: filter === chip.key ? chip.color : `${chip.color}12`,
              color: filter === chip.key ? '#fff' : chip.color,
              border: `1.5px solid ${chip.color}30`, borderRadius: 99,
              padding: '6px 16px', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s',
            }}
          >{chip.label}</button>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search student name…"
          className="edu-input"
          style={{ paddingLeft: 40 }}
        />
      </div>

      {/* Student cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(s => {
          const color = s.presentToday ? '#0D9488' : '#F97316'
          return (
            <div
              key={s.id}
              className="card"
              style={{ border: `1.5px solid ${s.presentToday ? '#CCFBF1' : '#FED7AA'}` }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {/* Avatar */}
                <div style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: `${color}18`, border: `2px solid ${color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 15, fontWeight: 800, color, flexShrink: 0,
                }}>
                  {s.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: 14 }}>{s.name}</span>
                    <span style={{
                      background: s.presentToday ? '#DCFCE7' : '#FFEDD5',
                      color: s.presentToday ? '#16A34A' : '#F97316',
                      fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                    }}>
                      {s.presentToday ? 'Present' : 'Absent'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <ProgressBar value={s.progress} color={color} />
                    <span style={{ fontSize: 12, fontWeight: 800, color, flexShrink: 0 }}>
                      {s.progress}%
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 11, color: '#6B7280' }}>
                    <span>📖 {s.lessonsViewed} lessons</span>
                    <span>🎮 {s.gamesPlayed} games</span>
                    <span>🏅 {s.badges} badges</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flexShrink: 0 }}>
                  <button
                    onClick={() => toggleAttendance(s.id)}
                    style={{
                      background: s.presentToday ? '#FFEDD5' : '#DCFCE7',
                      color: s.presentToday ? '#F97316' : '#16A34A',
                      border: 'none', borderRadius: 8, padding: '5px 10px',
                      fontSize: 11, fontWeight: 700, cursor: 'pointer',
                      fontFamily: "'Nunito',sans-serif",
                    }}
                  >
                    {s.presentToday ? 'Mark Absent' : 'Mark Present'}
                  </button>
                  <button style={{
                    background: '#EEF2FF', color: '#7C3AED',
                    border: 'none', borderRadius: 8, padding: '5px 10px',
                    fontSize: 11, fontWeight: 700, cursor: 'pointer',
                    fontFamily: "'Nunito',sans-serif",
                  }}>
                    View Details
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 24px', background: '#fff', borderRadius: 16, border: '1.5px solid #CCFBF1' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>No students found</div>
        </div>
      )}
    </div>
  )
}

const MOCK_STUDENTS: Student[] = [
  { id:'1', name:'Aarav Sharma',  email:'aarav@school.com',  grade:5, board:'CBSE', presentToday:true,  lessonsViewed:3, gamesPlayed:5, badges:4, progress:72 },
  { id:'2', name:'Priya Patel',   email:'priya@school.com',  grade:5, board:'CBSE', presentToday:false, lessonsViewed:0, gamesPlayed:0, badges:2, progress:45 },
  { id:'3', name:'Rohan Mehta',   email:'rohan@school.com',  grade:5, board:'CBSE', presentToday:true,  lessonsViewed:3, gamesPlayed:8, badges:6, progress:88 },
  { id:'4', name:'Sneha Gupta',   email:'sneha@school.com',  grade:5, board:'CBSE', presentToday:false, lessonsViewed:2, gamesPlayed:3, badges:3, progress:61 },
  { id:'5', name:'Arjun Singh',   email:'arjun@school.com',  grade:5, board:'CBSE', presentToday:true,  lessonsViewed:3, gamesPlayed:4, badges:5, progress:79 },
  { id:'6', name:'Divya Joshi',   email:'divya@school.com',  grade:5, board:'CBSE', presentToday:false, lessonsViewed:1, gamesPlayed:2, badges:1, progress:33 },
  { id:'7', name:'Kavya Reddy',   email:'kavya@school.com',  grade:5, board:'CBSE', presentToday:true,  lessonsViewed:2, gamesPlayed:6, badges:4, progress:65 },
  { id:'8', name:'Ishaan Verma',  email:'ishaan@school.com', grade:5, board:'CBSE', presentToday:true,  lessonsViewed:3, gamesPlayed:3, badges:3, progress:58 },
  { id:'9', name:'Meera Nair',    email:'meera@school.com',  grade:5, board:'CBSE', presentToday:false, lessonsViewed:0, gamesPlayed:1, badges:1, progress:28 },
  { id:'10',name:'Vikram Rao',    email:'vikram@school.com', grade:5, board:'CBSE', presentToday:true,  lessonsViewed:3, gamesPlayed:7, badges:5, progress:82 },
]

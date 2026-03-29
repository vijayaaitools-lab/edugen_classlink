// ================================================================
//  FILE: lib/firebase.ts
//  PURPOSE: Initialize Firebase app + export db, auth, storage
//  HOW TO USE: import { db } from '@/lib/firebase'
// ================================================================

import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore }  from 'firebase/firestore'
import { getAuth }       from 'firebase/auth'
import { getStorage }    from 'firebase/storage'

// ── Firebase config (values come from .env.local)
const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

// ── Initialize (prevent duplicate apps in Next.js hot-reload)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

// ── Export services
export const db      = getFirestore(app)   // Firestore database
export const auth    = getAuth(app)        // Authentication
export const storage = getStorage(app)     // File storage

export default app

// ================================================================
//  FIRESTORE COLLECTION NAMES (use these constants everywhere)
// ================================================================
export const COLLECTIONS = {
  LESSONS:    'lessons',     // All lesson plans
  USERS:      'users',       // Teacher & student profiles
  ATTENDANCE: 'attendance',  // Daily attendance records
  GAMES:      'games',       // Game definitions
  SCORES:     'scores',      // Student game scores
  BADGES:     'badges',      // Badge definitions
  PROGRESS:   'progress',    // Student progress per subject
} as const

// ================================================================
//  TypeScript Types — used across the whole app
// ================================================================

export type Role = 'teacher' | 'student'

export type Board = 'CBSE' | 'ICSE' | 'IGCSE' | 'IB' | 'State Board'

export interface UserProfile {
  uid:         string
  name:        string
  email:       string
  role:        Role
  board:       Board
  grade:       number
  schoolName:  string
  subject?:    string       // For teachers
  photoURL?:   string
  createdAt:   string
}

export interface Lesson {
  id?:           string
  teacherId:     string
  teacherName:   string
  board:         Board
  grade:         number
  subject:       string
  topic:         string
  description?:  string
  videoUrl?:     string
  status:        'published' | 'draft'
  aiContent?:    AILessonContent
  date:          string        // 'YYYY-MM-DD'
  accessCount:   number
  createdAt:     string
}

export interface AILessonContent {
  learning_objective: string
  key_points:         string[]
  activity:           string
  homework:           string
  fun_fact:           string
}

export interface AttendanceRecord {
  id?:        string
  teacherId:  string
  studentId:  string
  date:       string
  present:    boolean
  grade:      number
  board:      Board
}

export interface GameScore {
  id?:        string
  studentId:  string
  gameId:     string
  gameName:   string
  score:      number
  total:      number
  xpEarned:   number
  playedAt:   string
}

export interface Badge {
  id:      string
  name:    string
  icon:    string
  desc:    string
  earnedAt?: string
}

// ================================================================
//  FILE: components/ToastProvider.tsx
//  PURPOSE: Renders react-hot-toast globally (used in layout.tsx)
// ================================================================

'use client'

import { Toaster } from 'react-hot-toast'

export default function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      gutter={8}
      toastOptions={{
        style: {
          fontFamily: "'Nunito', sans-serif",
          fontWeight: 700,
          borderRadius: 12,
          fontSize: 14,
          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        },
        success: {
          iconTheme: { primary: '#0D9488', secondary: '#fff' },
          style: { border: '1.5px solid #99F6E4' },
        },
        error: {
          iconTheme: { primary: '#F97316', secondary: '#fff' },
          style: { border: '1.5px solid #FED7AA' },
        },
        duration: 3000,
      }}
    />
  )
}

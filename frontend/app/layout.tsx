import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Explain It Simply - Document Simplifier & Video Explainer',
  description: 'Understand complex documents in simple language with AI-powered explanations and video guides',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}


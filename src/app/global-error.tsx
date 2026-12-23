'use client'

import * as Sentry from '@sentry/nextjs'
import NextError from 'next/error'
import { useEffect } from 'react'

import { reserveChunkReload } from '@/lib/chunkRecovery'

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    Sentry.captureException(error)
    try {
      if (reserveChunkReload(error, window.sessionStorage)) window.location.reload()
    } catch {
      // Storage may be disabled; the manual reload action remains available.
    }
  }, [error])

  return (
    <html lang="en">
      <body>
        {/* `NextError` is the default Next.js error page component. Its type
        definition requires a `statusCode` prop. However, since the App Router
        does not expose status codes for errors, we simply pass 0 to render a
        generic error message. */}
        <NextError statusCode={0} />
        <div style={{ textAlign: 'center', padding: 24 }}>
          <button type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      </body>
    </html>
  )
}

import { NextResponse } from 'next/server'

import { getRepoStars } from '@/services/repoStars'

export async function GET() {
  const stars = await getRepoStars()

  return NextResponse.json(
    { stars },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=86400',
      },
    }
  )
}

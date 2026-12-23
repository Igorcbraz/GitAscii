import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { APP_URL } from '@/constants'
import { EditorLayout } from '@/features/editor/components/EditorLayout'
import { API_ENDPOINTS } from '@/services/endpoints'
import { isValidGitHubUsername } from '@/utils/githubUsername'

// Profile editor HTML is determined by the route/query and can be cached at the edge.
// The interactive editor runs on the client, so rendering this shell dynamically
// only increases Function CPU for crawlers and repeated visitors.
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>
}): Promise<Metadata> {
  const { username } = await params
  const cleanUsername = username.trim()

  if (
    cleanUsername === 'index.html' ||
    cleanUsername === 'index.php' ||
    cleanUsername === 'index'
  ) {
    redirect('/')
  }

  if (!isValidGitHubUsername(cleanUsername)) {
    notFound()
  }

  const title = `@${cleanUsername} GitHub README Generator`
  const description = `Create and preview custom GitHub Profile README SVGs and ASCII art for @${cleanUsername}.`
  const url = `${APP_URL}/${cleanUsername}`

  return {
    title,
    description,
    keywords: [
      `${cleanUsername} GitHub profile`,
      `${cleanUsername} README generator`,
      `${cleanUsername} GitHub stats`,
      'GitHub Profile README generator',
      'ASCII art generator',
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | GitAscii`,
      description,
      url,
      siteName: 'GitAscii',
      type: 'profile',
      images: [
        {
          url: `${APP_URL}/${cleanUsername}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `@${cleanUsername}'s GitAscii GitHub Profile Card`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | GitAscii`,
      description,
      images: [`${APP_URL}/${cleanUsername}/opengraph-image`],
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export default async function DefaultEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>
  searchParams: Promise<{
    generate?: string
    profile?: string
    template?: string
    widget?: string
    source?: string
  }>
}) {
  const { username } = await params
  const cleanUsername = username.trim()

  if (
    cleanUsername === 'index.html' ||
    cleanUsername === 'index.php' ||
    cleanUsername === 'index'
  ) {
    redirect('/')
  }

  if (!isValidGitHubUsername(cleanUsername)) {
    notFound()
  }

  const { generate, profile, template, widget, source } = await searchParams
  if (typeof profile === 'string' && profile !== 'default' && /^[a-z\d_-]{1,50}$/i.test(profile)) {
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries({ generate, template, widget, source })) {
      if (typeof value === 'string') query.set(key, value)
    }
    redirect(`/${cleanUsername}/${profile}${query.size ? `?${query}` : ''}`)
  }

  const autoGenerate = generate === 'true'

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: APP_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Explore Profiles',
        item: `${APP_URL}/explore`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: `@${username}`,
        item: `${APP_URL}/${username}`,
      },
    ],
  }

  const profileLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `@${username}'s GitHub Profile README`,
    url: `${APP_URL}/${username}`,
    mainEntity: {
      '@type': 'Person',
      name: username,
      identifier: username,
      sameAs: API_ENDPOINTS.GITHUB.USER_PROFILE(username),
    },
  }

  const safeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(profileLd) }}
      />
      <EditorLayout
        key={username}
        username={username}
        profileSlug="default"
        autoGenerate={autoGenerate}
        template={template}
        widget={widget}
        source={source}
      />
    </>
  )
}

import * as Sentry from '@sentry/nextjs'
import { after, NextResponse } from 'next/server'

import { MIGRATION_TEMPLATES } from '@/constants'
import { fetchGitHubProfile } from '@/features/github/api/fetchProfile'
import { getDynamicRulesConfig } from '@/features/pro/server/dynamicRulesStore'
import { getProEntitlements } from '@/features/pro/server/entitlements'
import { assertProfileWriteAllowed, ProfileLimitError } from '@/features/pro/server/profileAccess'
import { getTelemetryStyle } from '@/lib/analytics/telemetryBadge'
import type { UserSession } from '@/lib/auth'
import { getInstallationTokenById, getInstallationTokenForUser } from '@/lib/githubApp'
import { bootstrapGitasciiBranch } from '@/lib/migration/branchBootstrap'
import { generateV2EmbedCode, updateReadmeContent } from '@/lib/migration/markdownGenerator'
import { generateWorkflowYaml } from '@/lib/migration/workflowGenerator'
import { saveProfileConfig } from '@/lib/profileStorage'
import { API_ENDPOINTS } from '@/services/endpoints'

export async function publishProfileRequest(request: Request, session: UserSession) {
  try {
    const { exportData, installation_id } = await request.json()
    const username = session.username
    let appToken = null

    const rawSlug = typeof exportData?.profileSlug === 'string' ? exportData.profileSlug : 'default'
    const profileSlug = /^[a-zA-Z0-9_-]{1,50}$/.test(rawSlug) ? rawSlug.toLowerCase() : 'default'
    const revision = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

    if (exportData) {
      try {
        await assertProfileWriteAllowed(username, profileSlug)
      } catch (error) {
        if (error instanceof ProfileLimitError) {
          return NextResponse.json({ error: error.message, code: 'profile_limit' }, { status: 403 })
        }
        throw error
      }
    }

    if (exportData && typeof exportData === 'object') {
      exportData.username = username
      exportData.profileSlug = profileSlug
      exportData.metadata = {
        ...exportData.metadata,
        revision,
        updatedAt: new Date().toISOString(),
      }
    }

    if (installation_id) {
      const { token, username: instUsername } = await getInstallationTokenById(installation_id)
      if (
        !token ||
        !instUsername ||
        instUsername.toLowerCase() !== session.username.toLowerCase()
      ) {
        return NextResponse.json(
          { error: 'Forbidden: Installation does not belong to the authenticated user' },
          { status: 403 }
        )
      }
      appToken = token
    } else {
      const { token, installUrl } = await getInstallationTokenForUser(username)
      if (!token) {
        if (session.email) {
          const email = session.email
          const name = session.name
          const runDisconnectedEmail = async () => {
            try {
              const { emailService } = await import('@/lib/email/service')
              await emailService.sendAppDisconnectedEmail({
                username: session.username,
                name,
                email,
                installUrl: installUrl || undefined,
                repoName: `${session.username}/${session.username}`,
              })
            } catch (err) {
              console.error('[Commit Route] Non-blocking app disconnected email error:', err)
            }
          }
          try {
            after(runDisconnectedEmail)
          } catch {
            void runDisconnectedEmail()
          }
        }

        if (installUrl) {
          return NextResponse.json({ error: 'not_installed', installUrl }, { status: 403 })
        }
        return NextResponse.json({ error: 'Failed to get installation token' }, { status: 500 })
      }
      appToken = token
    }

    const repoName = username
    const headers = {
      Authorization: `Bearer ${appToken}`,
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'GitAscii-App',
    }
    const jsonHeaders = {
      ...headers,
      'Content-Type': 'application/json',
    }
    const githubTimeout = () => AbortSignal.timeout(10_000)

    const authorName = session.name || session.username
    const authorEmail = session.email || `${session.username}@users.noreply.github.com`
    const coAuthorTrailer = `\n\nCo-authored-by: ${authorName} <${authorEmail}>`

    const repoRes = await fetch(API_ENDPOINTS.GITHUB.REPO_INFO(username, repoName), {
      headers,
      signal: githubTimeout(),
    })

    if (repoRes.status !== 200 && repoRes.status !== 404) {
      return NextResponse.json(
        { error: 'Failed to access repository', details: await repoRes.text() },
        { status: 500 }
      )
    }

    let defaultBranch = 'main'
    if (repoRes.status === 200) {
      const repoData = await repoRes.json()
      if (repoData?.default_branch) {
        defaultBranch = repoData.default_branch
      }
    }

    if (repoRes.status === 404) {
      const createRes = await fetch(API_ENDPOINTS.GITHUB.USER_REPOS, {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({
          name: repoName,
          description: 'My GitHub Profile Readme generated with GitAscii',
          auto_init: true,
        }),
        signal: githubTimeout(),
      })

      if (!createRes.ok) {
        const errorData = await createRes.text()
        if (createRes.status === 403) {
          return NextResponse.json(
            {
              error: 'repo_missing',
              message: `Please create the public repository ${username}/${repoName} on GitHub first, then retry publishing.`,
              createRepoUrl: `https://github.com/new?name=${encodeURIComponent(repoName)}`,
            },
            { status: 409 }
          )
        }
        return NextResponse.json(
          { error: 'Failed to create repository', details: errorData },
          { status: 500 }
        )
      }

      const createdRepo = await createRes.json().catch(() => null)
      if (createdRepo?.default_branch) {
        defaultBranch = createdRepo.default_branch
      }

      const REPO_CREATION_DELAY_MS = 1000
      await new Promise((resolve) => setTimeout(resolve, REPO_CREATION_DELAY_MS))
    }

    const [profileData, entitlements, dynamicRules] = await Promise.all([
      fetchGitHubProfile(username, { fresh: true }).catch((error) => {
        console.error('[Commit Route] Failed to fetch GitHub profile:', error)
        return null
      }),
      getProEntitlements(username).catch((error) => {
        console.error('[Commit Route] Failed to fetch Pro entitlements:', error)
        return null
      }),
      getDynamicRulesConfig(username).catch(() => null),
    ])

    const isPro = entitlements?.tier && entitlements.tier !== 'free'

    if (exportData && (!profileData || profileData.isDemo)) {
      return NextResponse.json(
        { error: 'Unable to fetch fresh GitHub profile data required for publication' },
        { status: 502 }
      )
    }

    if (exportData && profileData) {
      const bootstrapRes = await bootstrapGitasciiBranch(
        username,
        repoName,
        appToken,
        exportData,
        profileData
      )

      if (!bootstrapRes.success) {
        throw new Error(
          `Failed to publish the GitAscii branch: ${bootstrapRes.error || 'unknown error'}`
        )
      }
    }

    const readmeRes = await fetch(
      API_ENDPOINTS.GITHUB.REPO_CONTENTS(username, repoName, 'README.md'),
      { headers, signal: githubTimeout() }
    )

    let readmeSha = undefined
    let currentReadmeContent = ''

    if (readmeRes.status === 200) {
      const readmeData = await readmeRes.json()
      readmeSha = readmeData.sha
      currentReadmeContent = Buffer.from(readmeData.content, 'base64').toString('utf8')
    } else if (readmeRes.status !== 404) {
      throw new Error(`Failed to read README.md: HTTP ${readmeRes.status}`)
    }

    const v2EmbedCode = generateV2EmbedCode({
      username,
      profileSlug,
      includeBadge: Boolean(isPro),
      badgeStyle: getTelemetryStyle(currentReadmeContent, username, profileSlug),
      dynamic: Boolean(isPro && dynamicRules?.enabled && profileSlug === 'default'),
    })

    const updatedReadmeContent = updateReadmeContent(currentReadmeContent, v2EmbedCode, profileSlug)

    if (currentReadmeContent.trim() !== updatedReadmeContent.trim()) {
      const updateReadmeRes = await fetch(
        API_ENDPOINTS.GITHUB.REPO_CONTENTS(username, repoName, 'README.md'),
        {
          method: 'PUT',
          headers: jsonHeaders,
          body: JSON.stringify({
            message: `${MIGRATION_TEMPLATES.COMMITS.UPDATE_README}${coAuthorTrailer}`,
            content: Buffer.from(updatedReadmeContent, 'utf8').toString('base64'),
            sha: readmeSha,
          }),
          signal: githubTimeout(),
        }
      )

      if (!updateReadmeRes.ok) {
        throw new Error(`Failed to update README: ${await updateReadmeRes.text()}`)
      }
    }

    const workflowYaml = generateWorkflowYaml(username, exportData, {
      isPro: Boolean(isPro),
      forceSchedule: true,
    })

    const workflowRes = await fetch(
      API_ENDPOINTS.GITHUB.REPO_CONTENTS(username, repoName, '.github/workflows/gitascii.yml'),
      { headers }
    )

    let workflowSha = undefined
    let currentWorkflowContent = ''

    if (workflowRes.status === 200) {
      const workflowData = await workflowRes.json()
      workflowSha = workflowData.sha
      currentWorkflowContent = Buffer.from(workflowData.content, 'base64').toString('utf8')
    }

    if (currentWorkflowContent.trim() !== workflowYaml.trim()) {
      const updateWorkflowRes = await fetch(
        API_ENDPOINTS.GITHUB.REPO_CONTENTS(username, repoName, '.github/workflows/gitascii.yml'),
        {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            message: `${MIGRATION_TEMPLATES.COMMITS.CONFIGURE_WORKFLOW}${coAuthorTrailer}`,
            content: Buffer.from(workflowYaml, 'utf8').toString('base64'),
            sha: workflowSha,
          }),
        }
      )

      if (!updateWorkflowRes.ok) {
        throw new Error(`Failed to write workflow file: ${await updateWorkflowRes.text()}`)
      }
    }

    // Remove legacy files deletion logic to prevent data loss on unmigrated accounts

    try {
      const dispatchRes = await fetch(
        API_ENDPOINTS.GITHUB.WORKFLOW_DISPATCH(username, repoName, 'gitascii.yml'),
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            ref: defaultBranch,
          }),
        }
      )
      if (!dispatchRes.ok) {
        console.warn(
          `[Commit Route] Non-blocking dispatch warning: HTTP ${dispatchRes.status}: ${await dispatchRes.text()}`
        )
      }
    } catch (dispatchErr) {
      console.warn(
        `[Commit Route] Non-blocking dispatch warning: Failed to dispatch GitAscii workflow: ${dispatchErr instanceof Error ? dispatchErr.message : String(dispatchErr)}`
      )
    }

    if (exportData && typeof exportData === 'object') {
      try {
        await saveProfileConfig(exportData)
      } catch (saveErr) {
        console.error('Failed to cache profile configuration:', saveErr)
      }
    }

    if (session.email) {
      const email = session.email
      const name = session.name
      const widgetCount = Array.isArray(exportData?.widgets) ? exportData.widgets.length : undefined
      const runFirstExportEmail = async () => {
        try {
          const { emailService } = await import('@/lib/email/service')
          await emailService.sendFirstExportEmail({
            username: session.username,
            name,
            email,
            profileSlug,
            widgetCount,
          })
        } catch (err) {
          console.error('[Commit Route] Non-blocking first export email error:', err)
        }
      }
      try {
        after(runFirstExportEmail)
      } catch {
        void runFirstExportEmail()
      }
    }

    return NextResponse.json({
      success: true,
      revision,
      embedCode: v2EmbedCode,
    })
  } catch (error: unknown) {
    Sentry.captureException(error)
    const rawMessage = error instanceof Error ? error.message : 'Internal Server Error'
    const message = rawMessage.replace(/[\r\n]+/g, ' ')
    console.error(`Commit error: ${message}`)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

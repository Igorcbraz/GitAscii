import { describe, expect, it, vi } from 'vitest'

import { loadProfileConfig } from '@/lib/profileStorage'

import { getCachedProfileSvg } from './profileSvgCache'
import { generateProfileSvgResponse } from './profileSvgService'

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }))
vi.mock('@/features/github/api/fetchProfile', () => ({
  GitHubUserNotFoundError: class extends Error {},
  fetchGitHubProfile: async () => ({ user: { id: 1, login: 'octocat' } }),
}))
vi.mock('@/lib/profileStorage', () => ({
  loadProfileConfig: vi.fn(async () => ({ name: 'saved', widgets: [] })),
}))
vi.mock('@/engine/core/TemplateRenderer', () => ({
  TEMPLATE_PRESETS: { blank: {} },
  createConfiguration: () => ({ name: 'preset', widgets: [] }),
}))
vi.mock('@/features/editor/config/widgets', () => ({ WIDGET_CATALOG: [] }))
vi.mock('@/engine/core/SVGEngine', () => ({ renderSvg: (config: { name: string }) => config.name }))
vi.mock('@/engine/inliner/externalAssetInliner', () => ({
  processExternalAssets: async (svg: string) => ({ svg, hasErrors: false }),
}))
vi.mock('./profileSvgCache', () => ({
  invalidateSvgCache: vi.fn(),
  getCachedProfileSvg: vi.fn((_user, _key, generate) => generate()),
}))

function preview(query: string) {
  return generateProfileSvgResponse(new Request(`https://gitascii.com/api/octocat?${query}`), {
    username: 'octocat',
  })
}

describe('gallery SVG previews', () => {
  it('isolates preset previews from the saved profile and its cache entry', async () => {
    expect(await (await preview('preset=1&template=blank')).text()).toBe('preset')
    expect(loadProfileConfig).not.toHaveBeenCalled()
    expect(await (await preview('template=blank')).text()).toBe('saved')
    const calls = vi.mocked(getCachedProfileSvg).mock.calls
    expect(calls[0][1]).not.toEqual(calls[1][1])
  })

  it('rejects unknown presets before reading profile data', async () => {
    vi.clearAllMocks()
    expect((await preview('preset=1&template=missing')).status).toBe(400)
    expect(getCachedProfileSvg).not.toHaveBeenCalled()
    expect(loadProfileConfig).not.toHaveBeenCalled()
  })
})

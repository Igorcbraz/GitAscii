'use client'

import { History, Plus, RefreshCw, Sparkles, X } from 'lucide-react'
import React, { useCallback, useEffect, useState } from 'react'

import { useI18n } from '@/i18n'
import { API_ENDPOINTS } from '@/services/endpoints'

import type { ProfileVersionRecord, ProProfileRecord } from '../../types'
import { ConfirmDialog } from '../ConfirmDialog'
import { ProfileVersionItem } from './ProfileVersionItem'

interface ProfileVersionHistoryModalProps {
  profile: ProProfileRecord
  onClose: () => void
  onVersionRestored: (profile: ProProfileRecord) => void
}

export const ProfileVersionHistoryModal: React.FC<ProfileVersionHistoryModalProps> = ({
  profile,
  onClose,
  onVersionRestored,
}) => {
  const { t } = useI18n()
  const [versions, setVersions] = useState<ProfileVersionRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [_refreshing, setRefreshing] = useState(false)
  const [_selectedVersion, _setSelectedVersion] = useState<ProfileVersionRecord | null>(null)

  const [showCreateSnapshot, setShowCreateSnapshot] = useState(false)
  const [snapshotLabel, setSnapshotLabel] = useState('')
  const [snapshotDescription, setSnapshotDescription] = useState('')
  const [creatingSnapshot, setCreatingSnapshot] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [confirmRestore, setConfirmRestore] = useState<{
    isOpen: boolean
    version: ProfileVersionRecord | null
  }>({
    isOpen: false,
    version: null,
  })
  const [restoring, setRestoring] = useState(false)

  const [loadedPreviews, setLoadedPreviews] = useState<Record<string, boolean>>({})

  const fetchVersions = useCallback(async () => {
    try {
      setRefreshing(true)
      const res = await fetch(
        API_ENDPOINTS.PRO.PROFILE_VERSIONS(profile.slug) + '?_t=' + Date.now()
      )
      if (!res.ok) throw new Error(t('pro.versions.fetch_error', 'Failed to fetch version history'))
      const data = await res.json()
      setVersions(data.versions || [])
    } catch (err) {
      console.warn('Error fetching versions:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [profile.slug, t])

  useEffect(() => {
    void fetchVersions()
  }, [fetchVersions])

  const handleCreateSnapshot = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      setCreatingSnapshot(true)
      const res = await fetch(API_ENDPOINTS.PRO.PROFILE_VERSIONS(profile.slug), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: snapshotLabel.trim() || undefined,
          description: snapshotDescription.trim() || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || t('pro.versions.create_failed', 'Failed to create snapshot'))
      }

      setShowCreateSnapshot(false)
      setSnapshotLabel('')
      setSnapshotDescription('')
      await fetchVersions()
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : t('pro.versions.create_error', 'Error creating snapshot')
      )
    } finally {
      setCreatingSnapshot(false)
    }
  }

  const handleRestore = async () => {
    if (!confirmRestore.version) return

    try {
      setRestoring(true)
      const res = await fetch(
        API_ENDPOINTS.PRO.PROFILE_VERSION_RESTORE(profile.slug, confirmRestore.version.id),
        { method: 'POST' }
      )
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || t('pro.versions.restore_failed', 'Failed to restore version'))
      }

      onVersionRestored(data.profile)
      setConfirmRestore({ isOpen: false, version: null })
      await fetchVersions()
    } catch (err) {
      console.error('Failed to restore version:', err)
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in">
      <div className="w-full max-w-4xl max-h-[85vh] flex flex-col p-6 rounded-2xl bg-charcoal border border-white/10 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-signal-lime/10 text-signal-lime border border-signal-lime/20">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {t('pro.versions.modal_title', 'Version History: /{slug}', { slug: profile.slug })}
              </h3>
              <p className="text-eyebrow text-smoke">
                {t(
                  'pro.versions.modal_subtitle',
                  'Restore earlier configuration checkpoints and view change audit history.'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCreateSnapshot(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-black bg-signal-lime hover:bg-signal-lime-hover rounded-lg transition-all shadow-[0_0_12px_rgba(197,255,74,0.2)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('pro.versions.create_checkpoint', 'Create Checkpoint')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-smoke hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showCreateSnapshot && (
          <div className="p-4 rounded-xl bg-white/[0.03] border border-signal-lime/30 my-4 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-signal-lime" />
                {t('pro.versions.save_checkpoint_title', 'Save Manual Checkpoint')}
              </span>
              <button
                type="button"
                onClick={() => setShowCreateSnapshot(false)}
                className="text-smoke hover:text-white text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateSnapshot} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-smoke font-medium text-eyebrow">
                    {t('pro.versions.field_label', 'Checkpoint Label')}
                  </label>
                  <input
                    type="text"
                    placeholder={t(
                      'pro.versions.field_label_placeholder',
                      'e.g. Major UI Redesign'
                    )}
                    value={snapshotLabel}
                    onChange={(e) => setSnapshotLabel(e.target.value)}
                    className="w-full p-2 rounded-lg bg-white/[0.04] border border-white/10 text-white focus:border-signal-lime focus:outline-none text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-smoke font-medium text-eyebrow">
                    {t('pro.versions.field_notes', 'Changelog Notes')}
                  </label>
                  <input
                    type="text"
                    placeholder={t(
                      'pro.versions.field_notes_placeholder',
                      'e.g. Added snake game and trophies'
                    )}
                    value={snapshotDescription}
                    onChange={(e) => setSnapshotDescription(e.target.value)}
                    className="w-full p-2 rounded-lg bg-white/[0.04] border border-white/10 text-white focus:border-signal-lime focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreateSnapshot(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 text-xs"
                >
                  {t('pro.dialog.cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={creatingSnapshot}
                  className="px-3 py-1.5 rounded-lg bg-signal-lime text-black font-semibold text-xs hover:bg-signal-lime-hover cursor-pointer"
                >
                  {creatingSnapshot
                    ? t('pro.dialog.saving', 'Saving...')
                    : t('pro.versions.save_btn', 'Save Checkpoint')}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-4 space-y-2.5 pr-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-2">
              <RefreshCw className="w-5 h-5 text-signal-lime animate-spin" />
              <span className="text-xs text-smoke font-mono">
                {t('pro.versions.loading', 'Loading version checkpoints...')}
              </span>
            </div>
          ) : versions.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-white/[0.02] border border-dashed border-white/10 space-y-2">
              <History className="w-6 h-6 text-ash mx-auto" />
              <p className="text-xs font-semibold text-white">
                {t('pro.versions.no_versions', 'No Version Checkpoints Yet')}
              </p>
              <p className="text-eyebrow text-smoke max-w-sm mx-auto">
                {t(
                  'pro.versions.no_versions_desc',
                  'Version checkpoints are automatically created whenever you save profile edits or duplicate profiles.'
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {versions.map((ver, idx) => (
                <ProfileVersionItem
                  key={ver.id}
                  version={ver}
                  index={idx}
                  profile={profile}
                  isPreviewLoaded={!!loadedPreviews[ver.id]}
                  onLoadPreview={() => setLoadedPreviews((prev) => ({ ...prev, [ver.id]: true }))}
                  onRestore={() => setConfirmRestore({ isOpen: true, version: ver })}
                  translate={t}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10 shrink-0 text-xs">
          <span className="text-eyebrow font-mono text-ash">
            {t('pro.versions.total_checkpoints', '{count} version checkpoints stored', {
              count: String(versions.length),
            })}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-white/80 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all cursor-pointer"
          >
            {t('pro.common.close', 'Close')}
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmRestore.isOpen}
        title={t('pro.versions.confirm_restore_title', 'Restore Version Checkpoint')}
        description={
          confirmRestore.version ? (
            <p>
              {t(
                'pro.versions.confirm_restore_desc',
                'Are you sure you want to restore profile /{slug} to version v{ver} ({label})? Your current layout will be replaced, and a new restore checkpoint will be saved.',
                {
                  slug: profile.slug,
                  ver: String(confirmRestore.version.versionNumber),
                  label: confirmRestore.version.label || '',
                }
              )}
            </p>
          ) : (
            ''
          )
        }
        confirmLabel={t('pro.versions.restore_confirm_btn', 'Restore Checkpoint')}
        cancelLabel={t('pro.dialog.cancel', 'Cancel')}
        variant="warning"
        isLoading={restoring}
        onConfirm={handleRestore}
        onClose={() => setConfirmRestore({ isOpen: false, version: null })}
      />
    </div>
  )
}

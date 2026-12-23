'use client'

import { Eye, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'

import { useI18n } from '@/i18n'
import { API_ENDPOINTS } from '@/services/endpoints'
import { isValidGitHubUsername } from '@/utils/githubUsername'

export function useGalleryUsername() {
  const [input, setInput] = useState('')
  const [username, setUsername] = useState('')
  const [invalid, setInvalid] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputEdited = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch(API_ENDPOINTS.AUTH.SESSION, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const sessionUsername = data?.session?.username
        if (
          !inputEdited.current &&
          typeof sessionUsername === 'string' &&
          isValidGitHubUsername(sessionUsername)
        ) {
          setInput(sessionUsername)
          setUsername(sessionUsername)
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const selectUsername = () => {
    const handle = input.trim().replace(/^@/, '')
    if (!isValidGitHubUsername(handle)) {
      setInvalid(true)
      inputRef.current?.focus()
      return null
    }
    setUsername(handle)
    setInvalid(false)
    return handle
  }

  return {
    input,
    username,
    handle: isValidGitHubUsername(input.trim().replace(/^@/, ''))
      ? input.trim().replace(/^@/, '')
      : '',
    invalid,
    inputRef,
    selectUsername,
    setInput(value: string) {
      inputEdited.current = true
      setInput(value)
      setInvalid(false)
    },
  }
}

export function GalleryUsernameForm({
  account,
  title,
  editor,
}: {
  account: ReturnType<typeof useGalleryUsername>
  title: string
  editor?: { template: string } | { widget: string }
}) {
  const router = useRouter()
  const { t } = useI18n()
  const inputId = useId()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const username = account.selectUsername()
    if (username && editor) {
      const source = 'template' in editor ? 'templates_gallery' : 'widgets_gallery'
      const params = new URLSearchParams({ ...editor, source })
      router.push(`/${encodeURIComponent(username)}?${params}`)
    }
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border border-graphite bg-onyx p-6">
      <div>
        <h2 className="font-pt-serif font-light text-2xl text-chalk">{title}</h2>
        <p className="mt-1 text-note text-bone">
          {editor ? (
            <Link href="/" className="text-signal-lime underline underline-offset-4">
              GitHub README Generator
            </Link>
          ) : (
            t(
              'gallery.username_hint',
              'Choose a preview to see it with public data from this GitHub profile.'
            )
          )}
        </p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-1">
        <label htmlFor={inputId} className="text-label font-medium text-chalk">
          {t('gallery.username_label', 'GitHub username')}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={inputId}
            ref={account.inputRef}
            type="text"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            value={account.input}
            onChange={(event) => account.setInput(event.target.value)}
            placeholder={t('widget_showcase.username_placeholder', 'username')}
            aria-invalid={account.invalid || undefined}
            aria-describedby={account.invalid ? `${inputId}-error` : undefined}
            className="min-w-0 w-48 flex-1 border border-graphite bg-carbon px-3 py-2 font-jetbrains-mono text-note text-chalk focus:border-signal-lime focus:outline-none"
          />
          <button
            type="submit"
            className="bg-signal-lime px-4 py-2 text-label font-medium text-black hover:brightness-110"
          >
            {editor
              ? t('widget_detail.open_editor', 'Open in Visual Editor')
              : t('gallery.username_submit', 'Use username')}
          </button>
        </div>
        {account.invalid && (
          <p id={`${inputId}-error`} role="alert" className="text-note text-red-300">
            {t('errors.invalid_github_username', 'Please enter a valid GitHub username.')}
          </p>
        )}
      </form>
    </div>
  )
}

export function gallerySvgPath(
  username: string,
  selection: { template: string } | { widget: string }
) {
  const params = new URLSearchParams({ preset: '1' })
  if ('template' in selection) {
    params.set('template', selection.template)
  } else {
    params.set('template', 'blank')
    params.set('widgets', selection.widget)
  }
  return `/api/${encodeURIComponent(username)}?${params}`
}

export function GalleryPreview({
  name,
  url,
  onOpen,
  onClose,
  placeholder,
}: {
  name: string
  url?: string
  onOpen: () => void
  onClose: () => void
  placeholder?: ReactNode
}) {
  const { t } = useI18n()

  return (
    <div className="grid w-full gap-2">
      {url ? <GalleryPreviewImage key={url} url={url} name={name} /> : placeholder}
      <button
        type="button"
        onClick={url ? onClose : onOpen}
        aria-expanded={Boolean(url)}
        aria-label={
          url
            ? t('gallery.hide_named_preview', 'Hide preview of {name}', { name })
            : t('gallery.show_named_preview', 'Preview {name} with your GitHub data', { name })
        }
        className="inline-flex w-full items-center justify-center gap-2 border border-graphite bg-carbon px-3 py-2 text-label font-medium text-chalk hover:border-signal-lime hover:text-signal-lime"
      >
        {url ? <X size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
        {url
          ? t('gallery.hide_preview', 'Hide preview')
          : t('gallery.live_preview', 'Live preview')}
      </button>
    </div>
  )
}

function GalleryPreviewImage({ url, name }: { url: string; name: string }) {
  const { t } = useI18n()
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading')

  return (
    <div
      className="grid min-h-20 place-items-center overflow-hidden border border-graphite bg-void-black p-2"
      aria-busy={state === 'loading'}
    >
      {state === 'loading' && (
        <p role="status" className="text-note text-bone">
          {t('gallery.loading_preview', 'Loading preview…')}
        </p>
      )}
      {state === 'error' ? (
        <p role="status" className="text-center text-note text-bone">
          {t(
            'gallery.preview_error',
            'Could not load this preview. Check the GitHub username or try again.'
          )}
        </p>
      ) : (
        <Image
          src={url}
          alt={t('gallery.preview_alt', '{name} preview using public GitHub data', { name })}
          width={800}
          height={480}
          unoptimized
          loading="eager"
          className={state === 'loading' ? 'sr-only' : 'h-auto max-h-80 w-full object-contain'}
          onLoad={() => setState('success')}
          onError={() => setState('error')}
        />
      )}
    </div>
  )
}

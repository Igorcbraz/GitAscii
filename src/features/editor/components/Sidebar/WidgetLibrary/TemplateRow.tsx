import { Check, ExternalLink } from 'lucide-react'

import type { TemplatePreset } from '@/engine/core/TemplateRenderer'
import { useI18n } from '@/i18n'

import styles from './TemplateRow.module.css'

export function TemplateRow({
  template,
  active,
  apply,
  preview,
  leave,
}: {
  template: TemplatePreset
  active?: string
  apply: () => void
  preview: (rect: DOMRect) => void
  leave: () => void
}) {
  const { t } = useI18n()
  const { id, name, description, layout, colors, author, authorUrl, widgetCategory } = template
  const blocks = layout.filter((w) => w.visible !== false)
  const height = Math.max(180, ...blocks.map((w) => w.position.y + w.size.height))
  return (
    <div className={styles.entry} data-theme={widgetCategory} data-community={!!author}>
      <button
        className={styles.row}
        type="button"
        data-testid={`template-${id}`}
        aria-pressed={!!active}
        aria-describedby={`description-${id}`}
        onClick={apply}
        onMouseEnter={(e) => preview(e.currentTarget.getBoundingClientRect())}
        onMouseLeave={leave}
        onFocus={(e) => preview(e.currentTarget.getBoundingClientRect())}
        onBlur={leave}
      >
        <svg
          aria-hidden="true"
          width="34"
          height="26"
          viewBox={`0 0 800 ${height}`}
          preserveAspectRatio="none"
          style={{ background: colors.background }}
        >
          {blocks.map((w, i) => (
            <rect
              key={i}
              x={w.position.x + 12}
              y={w.position.y + 10}
              width={Math.max(8, w.size.width - 24)}
              height={Math.max(12, w.size.height - 20)}
              fill={i === 0 ? colors.accent : colors.text}
              opacity={i === 0 ? 1 : 0.62}
            />
          ))}
        </svg>
        <strong>{name}</strong>
        {active ? (
          <Check size={14} aria-label={active} />
        ) : author ? (
          <img
            width="18"
            height="18"
            alt={author}
            src={`https://github.com/${author}.png?size=36`}
          />
        ) : (
          <span aria-hidden="true" style={{ background: colors.accent }} />
        )}
      </button>
      <span className="sr-only" id={`description-${id}`}>
        {description}
      </span>
      {authorUrl && (
        <a
          href={authorUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={t('editor.sidebar.open_author_profile', 'Open {author} profile', {
            author: author || t('editor.sidebar.author', 'author'),
          })}
        >
          <ExternalLink size={13} />
        </a>
      )}
    </div>
  )
}

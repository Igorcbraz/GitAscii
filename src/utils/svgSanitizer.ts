function decodeXmlEntities(str: string): string {
  return str
    .replace(/&#x([0-9a-fA-F]+);?/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#([0-9]+);?/gi, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
}

const DANGEROUS_TAGS = [
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'applet',
  'base',
  'link',
  'meta',
  'handler',
  'listener',
  'img',
  'body',
  'html',
  'input',
  'button',
  'form',
  'details',
  'marquee',
  'video',
  'audio',
  'source',
  'template',
  'textarea',
  'noscript',
  'math',
]

function sanitizeTagAttributes(tag: string): string {
  const nameMatch = /^<([a-zA-Z][a-zA-Z0-9_:-]*)/.exec(tag)
  if (!nameMatch) return tag

  const fullTagName = nameMatch[1]
  const localTagName = fullTagName.includes(':')
    ? fullTagName.slice(fullTagName.indexOf(':') + 1).toLowerCase()
    : fullTagName.toLowerCase()

  const selfClosing = /\/\s*>$/.test(tag)
  const endIdx = selfClosing ? tag.lastIndexOf('/') : tag.length - 1
  const attrSource = tag.slice(nameMatch[0].length, endIdx)

  const out: string[] = []
  let i = 0
  const len = attrSource.length

  while (i < len) {
    // Skip whitespace and stray slashes between attributes
    while (i < len && /[\s/]/.test(attrSource[i])) i++
    if (i >= len) break

    const nameStart = i
    while (i < len && !/[\s"'<>/=]/.test(attrSource[i])) i++
    const attrName = attrSource.slice(nameStart, i)
    if (!attrName) {
      i++
      continue
    }

    while (i < len && /\s/.test(attrSource[i])) i++

    let hasValue = false
    let quote: '"' | "'" | '' = ''
    let rawValue = ''

    if (i < len && attrSource[i] === '=') {
      hasValue = true
      i++
      while (i < len && /\s/.test(attrSource[i])) i++
      if (i < len && (attrSource[i] === '"' || attrSource[i] === "'")) {
        quote = attrSource[i] as '"' | "'"
        i++
        const valStart = i
        while (i < len && attrSource[i] !== quote) i++
        rawValue = attrSource.slice(valStart, i)
        if (i < len && attrSource[i] === quote) i++
      } else {
        const valStart = i
        while (i < len && !/[\s>]/.test(attrSource[i])) i++
        rawValue = attrSource.slice(valStart, i)
      }
    }

    if (/^(?:[a-zA-Z0-9_-]+:)?on[a-zA-Z0-9_-]+$/i.test(attrName)) {
      continue
    }

    if (/^(?:[a-zA-Z0-9_-]+:)?(?:href|src|action|formaction)$/i.test(attrName)) {
      const normalizedStart = rawValue.trim().toLowerCase()
      if (normalizedStart.startsWith('data:image/')) {
        const allowedImageDataUri =
          localTagName === 'image'
            ? /^data:image\/(?:png|jpeg|jpg|gif|webp|svg\+xml)(?:;[a-z0-9._=-]+)*;base64,/i
            : /^data:image\/(?:png|jpeg|jpg|gif|webp)(?:;[a-z0-9._=-]+)*;base64,/i
        if (allowedImageDataUri.test(rawValue.trim().slice(0, 100))) {
          out.push(quote ? `${attrName}=${quote}${rawValue}${quote}` : `${attrName}="${rawValue}"`)
        } else {
          out.push('href="#"')
        }
        continue
      }

      const decoded = decodeXmlEntities(rawValue)
        .replace(/[\u0000-\u001F\u007F-\u009F\s]/g, '')
        .toLowerCase()
      if (/^(?:javascript:|vbscript:|data:|\/\/)/.test(decoded)) {
        out.push('href="#"')
        continue
      }
    }

    if (hasValue) {
      out.push(quote ? `${attrName}=${quote}${rawValue}${quote}` : `${attrName}=${rawValue}`)
    } else {
      out.push(attrName)
    }
  }

  const attrsJoined = out.length > 0 ? ' ' + out.join(' ') : ''
  return selfClosing ? `<${fullTagName}${attrsJoined} />` : `<${fullTagName}${attrsJoined}>`
}

export function sanitizeSvg(svgContent: string): string {
  if (!svgContent || typeof svgContent !== 'string') return ''

  let cleaned = svgContent.replace(/<\?xml[^?]*\?>/gi, '').replace(/<!DOCTYPE[^<>]*>/gi, '')

  for (let pass = 0; pass < 3; pass++) {
    const beforePass = cleaned

    // Strip arbitrary comments except internal GitAscii external-widget markers
    // so comment/style parser differentials cannot smuggle markup past attribute stripping.
    cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, (comment) => {
      if (
        comment.startsWith('<!-- EXTERNAL_WIDGET_JSON:') ||
        comment.startsWith('<!-- EXTERNAL_WIDGET_START:') ||
        comment === '<!-- EXTERNAL_WIDGET_END -->'
      ) {
        return comment
      }
      return ''
    })

    for (const tag of DANGEROUS_TAGS) {
      const tagRegex = new RegExp(
        `<(?:[a-zA-Z0-9_-]+:)?${tag}\\b[\\s\\S]*?<\\/(?:[a-zA-Z0-9_-]+:)?${tag}\\s*>|<(?:[a-zA-Z0-9_-]+:)?${tag}\\b[^>]*\\/?>`,
        'gi'
      )
      let prev = ''
      while (prev !== cleaned) {
        prev = cleaned
        cleaned = cleaned.replace(tagRegex, '')
      }
    }

    cleaned = cleaned.replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (_, cssContent: string) => {
      const safeCss = cssContent
        .replace(/<!--|-->/g, '')
        .replace(/<\//g, '')
        .replace(
          /@import\s+(?:url\(['"]?(?!https:\/\/fonts\.googleapis\.com\/)[^'")]*['"]?\)|'(?!https:\/\/fonts\.googleapis\.com\/)[^']*'|"(?!https:\/\/fonts\.googleapis\.com\/)[^"]*")[^;]*;?/gi,
          ''
        )
        .replace(/expression\s*\([^)]*\)/gi, '')
        .replace(/behavior\s*:\s*url\([^)]*\)/gi, '')
        .replace(/-moz-binding\s*:\s*url\([^)]*\)/gi, '')
        .replace(/javascript\s*:/gi, '')
        .replace(/vbscript\s*:/gi, '')
        .replace(/data\s*:\s*text\/html/gi, '')
      return `<style>${safeCss}</style>`
    })

    const smilRegex =
      /<(?:[a-zA-Z0-9_-]+:)?(?:animate|set|animatetransform|animatemotion)\b([^>]*)\/?>/gi
    cleaned = cleaned.replace(smilRegex, (match, attrs) => {
      const decodedAttrs = decodeXmlEntities(attrs)
        .replace(/[\u0000-\u001F\u007F-\u009F\s]/g, ' ')
        .toLowerCase()

      if (/attributename\s*=\s*["']?\s*on[a-z0-9_-]+/i.test(decodedAttrs)) {
        return ''
      }

      if (
        /(?:values|to|from|by)\s*=\s*["']?[\s\x00-\x1F]*(?:javascript:|vbscript:|data:)/i.test(
          decodedAttrs
        )
      ) {
        return ''
      }

      if (
        /(?:href|xlink:href)\s*=\s*["']?[\s\x00-\x1F]*(?:javascript:|vbscript:|data:)/i.test(
          decodedAttrs
        )
      ) {
        return ''
      }

      return match
    })

    cleaned = cleaned.replace(
      /<!--[\s\S]*?-->|<[a-zA-Z][^<>"']*(?:(?:"[^"]*"|'[^']*')[^<>"']*)*>/g,
      (tag) => {
        if (tag.startsWith('<!--')) return tag
        return sanitizeTagAttributes(tag)
      }
    )

    if (cleaned === beforePass) break
  }

  return cleaned
}

export function sanitizeSafeHref(url?: string | null, fallback = ''): string {
  if (!url || typeof url !== 'string') return fallback

  const trimmed = url.trim()
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\')) {
      return fallback
    }
    return trimmed
  }

  try {
    const parsed = new URL(trimmed)
    if (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    ) {
      return trimmed
    }
    if (
      parsed.protocol === 'data:' &&
      (trimmed.startsWith('data:image/png') ||
        trimmed.startsWith('data:image/jpeg') ||
        trimmed.startsWith('data:image/gif') ||
        trimmed.startsWith('data:image/webp') ||
        trimmed.startsWith('data:image/svg+xml'))
    ) {
      return trimmed
    }
  } catch {
    // Relative or invalid
  }

  return fallback
}

export function sanitizeColor(color?: string | null, fallback = '#ffffff'): string {
  if (!color || typeof color !== 'string') return fallback
  const trimmed = color.trim()

  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) {
    return trimmed
  }

  if (/^(?:rgb|rgba|hsl|hsla)\(\s*[0-9.%\s,/-]+\s*\)$/i.test(trimmed)) {
    return trimmed
  }

  if (/^[a-zA-Z]{3,20}$/.test(trimmed)) {
    return trimmed
  }

  return fallback
}

export function sanitizeId(id?: string | null, fallback = 'default'): string {
  if (!id || typeof id !== 'string') return fallback
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '')
  return cleaned || fallback
}

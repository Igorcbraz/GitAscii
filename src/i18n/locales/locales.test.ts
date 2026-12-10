import { describe, expect, it } from 'vitest'

import { type AppLocale, locales } from '.'

const translatedLocales = (Object.keys(locales) as AppLocale[]).filter((locale) => locale !== 'en')

const placeholders = (text: string) =>
  [...new Set([...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name))].sort().join()

// Only the selected locale is loaded in the browser, so a key missing from it
// does not fall back to English: it shows the component's inline default.
describe('locale dictionaries', () => {
  it.each(translatedLocales)('%s defines every English key', (locale) => {
    const missing = Object.keys(locales.en).filter((key) => !(key in locales[locale]))

    expect(missing).toEqual([])
  })

  it.each(translatedLocales)('%s has no extra keys missing from English', (locale) => {
    const extra = Object.keys(locales[locale]).filter((key) => !(key in locales.en))

    expect(extra).toEqual([])
  })

  it.each(translatedLocales)('%s keeps the English placeholders', (locale) => {
    const mismatched = Object.keys(locales.en).filter(
      (key) =>
        key in locales[locale] &&
        placeholders(locales[locale][key]) !== placeholders(locales.en[key])
    )

    expect(mismatched).toEqual([])
  })
})

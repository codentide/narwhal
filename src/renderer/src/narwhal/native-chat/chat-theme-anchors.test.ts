import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { CHAT_THEME_ANCHORS } from './chat-theme-anchors'

describe('chat theme anchors', () => {
  it.each(CHAT_THEME_ANCHORS)('$file contains $text', (anchor) => {
    const source = readFileSync(
      fileURLToPath(new URL(`../../${anchor.file}`, import.meta.url)),
      'utf8'
    )
    expect(source, anchor.why).toContain(anchor.text)
  })
})

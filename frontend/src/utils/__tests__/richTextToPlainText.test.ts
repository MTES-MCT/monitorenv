import { describe, expect, it } from '@jest/globals'

import { richTextToPlainText } from '../richTextToPlainText'

describe('richTextToPlainText', () => {
  it('should return undefined or empty values as is', () => {
    expect(richTextToPlainText(undefined)).toBeUndefined()
    expect(richTextToPlainText('')).toBe('')
  })

  it('should return legacy plain text as is', () => {
    expect(richTextToPlainText('Zone de mouillage')).toBe('Zone de mouillage')
  })

  it('should strip tags and separate blocks with a space', () => {
    expect(richTextToPlainText('<p>Zone <strong>interdite</strong></p><p>au mouillage</p>')).toBe(
      'Zone interdite au mouillage'
    )
    expect(richTextToPlainText('<p>Liste :</p><ul><li><p>un</p></li><li><p>deux</p></li></ul>')).toBe('Liste : un deux')
    expect(richTextToPlainText('<p>ligne 1<br>ligne 2</p>')).toBe('ligne 1 ligne 2')
  })

  it('should decode HTML entities', () => {
    expect(richTextToPlainText('<p>A &amp; B &lt; C</p>')).toBe('A & B < C')
  })

  it('should not keep script content', () => {
    expect(richTextToPlainText('<p>ok</p><img src="x" onerror="alert(1)">')).toBe('ok')
  })
})

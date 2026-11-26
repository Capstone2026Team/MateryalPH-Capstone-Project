import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const tokens = JSON.parse(await readFile(new URL('../tokens.json', import.meta.url), 'utf8'))
function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722
}
const pairs = [
  ['text-strong', 'surface-primary'], ['text-secondary', 'surface-primary'],
  ['text-strong', 'surface-canvas'], ['text-secondary', 'surface-canvas'],
  ['text-action', 'surface-primary'], ['text-action', 'brand-orange-100'],
  ['text-on-action', 'action-primary'], ['text-on-action', 'action-danger'], ['text-on-action', 'action-success'],
  ['text-on-accent', 'brand-orange-300'], ['text-on-accent', 'brand-orange-500'],
  ...['success', 'warning', 'error', 'info'].map(tone => [`status-${tone}-text`, `status-${tone}-surface`]),
  ['payment-online', 'payment-online-surface'], ['payment-physical', 'payment-physical-surface'],
]
for (const mode of ['light', 'dark']) {
  test(`${mode} text and status palettes meet WCAG AA`, () => {
    const palette = { ...tokens.color, ...(mode === 'dark' ? tokens.darkColor : {}) }
    for (const [foreground, background] of pairs) {
      const values = [luminance(palette[foreground]), luminance(palette[background])].sort((a, b) => b - a)
      const contrast = (values[0] + .05) / (values[1] + .05)
      assert.ok(contrast >= 4.5, `${foreground} on ${background}: ${contrast.toFixed(2)}:1`)
    }
  })
}

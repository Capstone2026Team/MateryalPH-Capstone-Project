import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repositoryRoot = resolve(packageRoot, '../..')
const tokens = JSON.parse(await readFile(resolve(packageRoot, 'tokens.json'), 'utf8'))
const generatedHeader = '/* @generated from tokens.json — do not edit directly. */'

const rootVariables = [
  ...Object.entries(tokens.color).map(([name, value]) => `  --mp-color-${name}: ${value};`),
  `  --mp-font-sans: ${tokens.font.sans};`,
  ...Object.entries(tokens.text).flatMap(([name, value]) => [
    `  --mp-text-${name}: ${value.size};`,
    `  --mp-leading-${name}: ${value.lineHeight};`,
    `  --mp-font-weight-${name}: ${value.weight};`,
  ]),
  ...Object.entries(tokens.radius).map(([name, value]) => `  --mp-radius-${name}: ${value};`),
  ...Object.entries(tokens.shadow).map(([name, value]) => `  --mp-shadow-${name}: ${value};`),
]

const themeVariables = [
  ...Object.keys(tokens.color).map((name) => `  --color-${name}: var(--mp-color-${name});`),
  '  --font-sans: var(--mp-font-sans);',
  ...Object.keys(tokens.text).flatMap((name) => [
    `  --text-${name}: var(--mp-text-${name});`,
    `  --text-${name}--line-height: var(--mp-leading-${name});`,
    `  --text-${name}--font-weight: var(--mp-font-weight-${name});`,
  ]),
  ...Object.keys(tokens.radius).map((name) => `  --radius-${name}: var(--mp-radius-${name});`),
  ...Object.keys(tokens.shadow).map((name) => `  --shadow-${name}: var(--mp-shadow-${name});`),
]

const darkVariables = Object.entries(tokens.darkColor).map(([name, value]) => `  --mp-color-${name}: ${value};`).join('\n')
const webCss = `${generatedHeader}\n:root {\n  color-scheme: light;\n${rootVariables.join('\n')}\n}\n\n:root[data-theme="dark"] {\n  color-scheme: dark;\n${darkVariables}\n}\n\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]):not([data-theme="dark"]) {\n    color-scheme: dark;\n${darkVariables}\n  }\n}\n\n@theme inline {\n${themeVariables.join('\n')}\n}\n`

const toDartName = (name) => name.replace(/-([a-z0-9])/g, (_, character) => character.toUpperCase())
const dartColors = Object.entries(tokens.color)
  .filter(([, value]) => /^#[0-9A-F]{6}$/i.test(value))
  .map(([name, value]) => `  static const int ${toDartName(name)} = 0xFF${value.slice(1).toUpperCase()};`)
const darkDartColors = Object.entries({ ...tokens.color, ...tokens.darkColor })
  .filter(([, value]) => /^#[0-9A-F]{6}$/i.test(value))
  .map(([name, value]) => `  static const int ${toDartName(name)} = 0xFF${value.slice(1).toUpperCase()};`)
const dartMap = (colors) => `  static const values = <String, int>{\n${Object.entries(colors).filter(([, value]) => /^#[0-9A-F]{6}$/i.test(value)).map(([name, value]) => `    '${name}': 0xFF${value.slice(1).toUpperCase()},`).join('\n')}\n  };`
const darkMapStyles = [
  { elementType: 'geometry', stylers: [{ color: tokens.darkColor['surface-canvas'] }] },
  { elementType: 'labels.text.fill', stylers: [{ color: tokens.darkColor['text-secondary'] }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: tokens.darkColor['surface-canvas'] }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: tokens.darkColor['surface-primary'] }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: tokens.darkColor['surface-raised'] }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: tokens.darkColor['map-water'] }] },
]
const mapStyleJson = JSON.stringify(darkMapStyles)
const dart = `// @generated from tokens.json — do not edit directly.\nabstract final class MateryalColorTokens {\n${dartColors.join('\n')}\n${dartMap(tokens.color)}\n}\n\nabstract final class MateryalDarkColorTokens {\n${darkDartColors.join('\n')}\n${dartMap({ ...tokens.color, ...tokens.darkColor })}\n}\n\nabstract final class MateryalMapStyles {\n  static const dark = '${mapStyleJson}';\n}\n`

const dartMotion = Object.entries(tokens.motion ?? {})
  .map(([name, value]) => `  /// ${value.use}\n  static const Duration ${toDartName(name)} = Duration(milliseconds: ${value.durationMs});`)
const motionDart = `// @generated from tokens.json — do not edit directly.\nabstract final class MateryalMotionTokens {\n${dartMotion.join('\n\n')}\n}\n`

const outputs = [
  [resolve(packageRoot, 'web.css'), webCss],
  [resolve(packageRoot, 'map-styles.ts'), `// @generated from tokens.json — do not edit directly.\nexport const darkMapStyles = ${JSON.stringify(darkMapStyles, null, 2)}\n`],
  [resolve(repositoryRoot, 'services/api/public/auth/tokens.css'), `${generatedHeader}\n:root {\n${rootVariables.join('\n')}\n}\n`],
  [resolve(repositoryRoot, 'apps/buyer-mobile/lib/design_system/generated/color_tokens.dart'), dart],
  [resolve(repositoryRoot, 'apps/buyer-mobile/lib/design_system/generated/motion_tokens.dart'), motionDart],
]
// Classic head script runs before the first paint, including on a cold page load.
const bootstrap = `/* @generated by design-tokens/scripts/generate.mjs */\n(() => { try { const portal = document.currentScript.dataset.portal; const prefix = 'materyalph:' + portal + ':'; const account = localStorage.getItem(prefix + 'theme-account'); const preference = localStorage.getItem(prefix + 'theme:' + (account || 'guest')); document.documentElement.dataset.theme = preference === 'light' || preference === 'dark' ? preference : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch { /* CSS follows the system when storage is unavailable. */ } })();\n`
for (const portal of ['admin-web', 'vendor-web']) outputs.push([resolve(repositoryRoot, `apps/${portal}/public/theme-init.js`), bootstrap])

if (process.argv.includes('--check')) {
  let drifted = false
  for (const [path, expected] of outputs) {
    const actual = await readFile(path, 'utf8').catch(() => '')
    if (actual !== expected) {
      console.error(`Generated token output is stale: ${path}`)
      drifted = true
    }
  }
  process.exitCode = drifted ? 1 : 0
} else {
  await Promise.all(outputs.map(async ([path, contents]) => {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, contents, 'utf8')
  }))
}

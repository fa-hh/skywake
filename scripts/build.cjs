'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')

const root = path.resolve(__dirname, '..')
const output = path.join(root, 'Skywake-7.html')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const readScripts = names => names.map(name => read(`src/${name}.js`)).join('\n')
// The classic scripts share one scope. Keep their evaluation order stable.
const rules = () => readScripts(['sky', 'cast', 'engine', 'tactics', 'initiative', 'classes', 'fair-combat', 'fair-rooms', 'voyage-six', 'enemy-sequences', 'voyage-seven', 'turn-plan', 'tempo', 'roles', 'early-loot'])

function build() {
  let css = ''
  let licenses = ''
  for (const [family, weights] of [['cinzel', [600, 800]], ['dm-sans', [500, 700]]]) {
    const dir = `vendor/fonts/${family}`
    for (const weight of weights) {
      const file = path.join(root, dir, `${family}-latin-${weight}-normal.woff2`)
      const data = fs.readFileSync(file, 'base64')
      css += `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${data}) format('woff2')}\n`
    }
    licenses += read(`${dir}/LICENSE`) + '\n'
  }
  for (const name of ['style', 'three', 'bridge', 'revision', 'tide', 'lookout', 'turn-plan', 'helm']) css += read(`src/${name}.css`) + '\n'
  // The atlas occurs only once, regardless of roster redraws. Preserve
  // its source content credentials and use CSS windows for each portrait.
  const sheet = fs.readFileSync(path.join(root, 'src/art/crew.jpeg'))
  css += `.crewPrint{background-image:url(data:image/jpeg;base64,${sheet.toString('base64')})}\n`
  licenses += 'Recruitment artwork · Skywake crew concept generated with Google Gemini Nano Banana 3.\n'
  const buildVersion = JSON.stringify(JSON.parse(read('package.json')).version)
  const views = readScripts(['board', 'actors', 'duel', 'company', 'formation', 'menagerie', 'signals', 'stage', 'tide-art', 'tide-story', 'panels', 'bridge', 'lookout', 'turn-plan-view', 'ui'])
  const { outputFiles } = require('esbuild').buildSync({
    absWorkingDir: root, entryPoints: ['src/deck/index.ts'], bundle: true,
    write: false, format: 'iife', globalName: 'Fleet', target: 'es2022',
    charset: 'ascii', minify: true, legalComments: 'inline'
  })
  const renderer = outputFiles[0].text
  if (/<\/script/i.test(renderer)) throw new Error('Unescaped script end')
  const script = rules() + '\n' + renderer + '\nconst buildVersion=' + buildVersion + '\n' + views
  licenses += '\nSkywake\n' + read('LICENSE') + '\nThree.js\n' + read('node_modules/three/LICENSE')
  // Syntax check the combined scope without executing browser code.
  new Function("'use strict';\n" + script)
  return Buffer.from(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b202e">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src data: blob:; base-uri 'none'; form-action 'none'">
<title>Skywake 7 · The Tidekeeper</title>
<!-- Embedded font and software licenses
${licenses.replaceAll('--','- -')}
-->
<style>${css}</style></head>
<body><div id="world" aria-hidden="true"></div><main id="app"><p>Unfurling the sky chart…</p><noscript>Enable JavaScript to play Skywake offline.</noscript></main>
<dialog id="dialog" aria-labelledby="modalTitle"></dialog>
<div id="toast" role="status"></div>
<input type="file" id="import" accept=".json,application/json" hidden>
<script>
'use strict';
${script}
</script></body></html>`)
}

if (require.main === module) {
  const args = process.argv.slice(2)
  if (args.length > 1 || (args.length && args[0] !== '--check')) {
    throw new Error('Usage: node scripts/build.cjs [--check]')
  }
  const bytes = build()
  if (args.length) {
    if (!fs.readFileSync(output).equals(bytes)) {
      throw new Error('HTML differs from source. Rebuild with node scripts/build.cjs')
    }
  } else {
    fs.writeFileSync(output, bytes)
  }
  console.log(createHash('sha256').update(bytes).digest('hex'), path.basename(output))
}

module.exports = { build, output, rules }

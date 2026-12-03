'use strict'
// iOS's embedded Node runs without a JIT, so it has no WebAssembly. Bundle libsodium.js the way
// the backend does and run X-Wing under `node --jitless`.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const crypto = path.resolve(__dirname, '../../../3rd-party/auth/packages/crypto')

/** The backend's resolve options and libsodium rules, from webpack.config.js. */
async function backendConfig() {
  const config = (await import('../webpack.config.js')).default({ mode: 'production' })
  const rules = config.module.rules.filter(rule => /platform[\\/]sodium-[a-z-]+\.cjs$/.test(String(rule.loader)))
  assert.equal(rules.length, 2)
  return { resolve: config.resolve, rules }
}

async function bundle({ resolve, rules }) {
  const webpack = require('webpack')
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'quiet-sodium-jitless-'))
  // An ES module, like @localfirst/crypto's own `import sodium from 'libsodium-wrappers-sumo'`.
  const entry = path.join(directory, 'entry.mjs')
  fs.writeFileSync(entry, "import sodium from 'libsodium-wrappers-sumo'\nexport default sodium\n")
  const compiler = webpack({
    mode: 'production',
    target: 'node',
    entry,
    output: { path: directory, filename: 'bundle.cjs', library: { type: 'commonjs2' } },
    resolve: { ...resolve, modules: [path.join(crypto, 'node_modules'), 'node_modules'] },
    module: { rules },
    optimization: { minimize: false },
  })
  const stats = await new Promise((done, fail) => compiler.run((error, result) => (error ? fail(error) : done(result))))
  await new Promise((done, fail) => compiler.close(error => (error ? fail(error) : done())))
  assert.equal(stats.hasErrors(), false, stats.toString({ all: false, errors: true }))
  return { directory, file: path.join(directory, 'bundle.cjs') }
}

const probe = `
  const assert = require('node:assert/strict')
  // The backend shuts down on any unhandled rejection.
  process.on('unhandledRejection', reason => { console.error('unhandled rejection: ' + reason); process.exitCode = 1 })
  console.log(typeof WebAssembly === 'undefined' ? 'asm.js' : 'webassembly')
  const sodium = require(process.argv[1]).default
  sodium.ready.then(() => {
    assert.equal(sodium.sodium_version_string(), '1.0.22')
    const { publicKey, privateKey } = sodium.crypto_kem_xwing_keypair()
    const { ciphertext, sharedSecret } = sodium.crypto_kem_xwing_enc(publicKey)
    assert.deepEqual(sodium.crypto_kem_xwing_dec(ciphertext, privateKey), sharedSecret)
    console.log('x-wing ok')
  }).catch(error => { console.error('ready failed: ' + error); process.exitCode = 1 })
`

async function run(config, flags = ['--jitless']) {
  const { directory, file } = await bundle(config)
  try {
    return spawnSync(process.execPath, [...flags, '-e', probe, file], { encoding: 'utf8' })
  } finally {
    fs.rmSync(directory, { recursive: true, force: true })
  }
}

test('the backend bundle runs X-Wing without WebAssembly, with nothing left rejected', async () => {
  const result = await run(await backendConfig())
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, 'asm.js\nx-wing ok\n')
  assert.equal(result.stderr, '')
})

test('the backend bundle still runs where WebAssembly exists', async () => {
  const result = await run(await backendConfig(), [])
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, 'webassembly\nx-wing ok\n')
  assert.equal(result.stderr, '')
})

test('without the alias, the ES module build does not start without WebAssembly', async () => {
  // If this starts passing, libsodium.js's ES module build gained an asm.js fallback and the
  // alias in webpack.config.js can go.
  const result = await run({ resolve: { extensions: ['.ts', '.js'] }, rules: [] })
  assert.notEqual(result.status, 0)
  assert.doesNotMatch(result.stdout, /x-wing ok/)
  assert.match(result.stderr, /WebAssembly/)
})

test('without the core loader, the failed WebAssembly attempt is an unhandled rejection', async () => {
  // If this starts passing, libsodium.js handles its own failed attempt and
  // platform/sodium-core-loader.cjs can go.
  const { resolve } = await backendConfig()
  const result = await run({ resolve, rules: [] })
  assert.match(result.stdout, /x-wing ok/)
  assert.match(result.stderr, /unhandled rejection: ReferenceError: WebAssembly is not defined/)
})

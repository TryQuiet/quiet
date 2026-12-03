'use strict'
// libsodium.js 0.8 tries WebAssembly first and falls back to asm.js if that fails. Without
// WebAssembly (iOS's Node runs jitless) the failed attempt also leaves a rejected promise that
// nothing handles, and the backend shuts down on an unhandled rejection. Emscripten's
// `instantiateWasm` hook replaces the attempt: it calls libsodium's own `onAbort`, which sends it
// to asm.js, and leaves nothing rejected. The asm.js module is built on a fresh object, so it
// never sees the hook.
module.exports = function (source) {
  return (
    "if (typeof WebAssembly === 'undefined') exports.instantiateWasm = function () { exports.onAbort('WebAssembly is unavailable') };\n" +
    source
  )
}

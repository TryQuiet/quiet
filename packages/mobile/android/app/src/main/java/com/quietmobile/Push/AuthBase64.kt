package com.quietmobile.Push

import java.util.Base64

/**
 * auth writes keys and signatures in URL-safe base64 without padding (RFC 4648 §5).
 * Decoding is as strict as libsodium's, which auth uses: no padding, only the URL-safe
 * alphabet, and unused bits must be zero, so each byte string has exactly one encoding.
 */
internal object AuthBase64 {
    private val encoder = Base64.getUrlEncoder().withoutPadding()
    private val decoder = Base64.getUrlDecoder()

    fun encode(bytes: ByteArray): String = encoder.encodeToString(bytes)

    fun decode(value: String): ByteArray? {
        val urlSafe = value.all { it in 'A'..'Z' || it in 'a'..'z' || it in '0'..'9' || it == '-' || it == '_' }
        if (!urlSafe || value.length % 4 == 1) return null
        val bytes = runCatching { decoder.decode(value) }.getOrNull() ?: return null
        // java.util.Base64 ignores unused bits; re-encoding refuses a string whose unused bits are set.
        return bytes.takeIf { encode(it) == value }
    }
}

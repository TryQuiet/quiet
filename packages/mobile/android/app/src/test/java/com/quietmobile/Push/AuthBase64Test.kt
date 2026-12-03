package com.quietmobile.Push

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Test
import java.security.KeyPairGenerator
import java.security.Signature

class AuthBase64Test {
    @Test
    fun `round-trips every length and matches auth's encoding`() {
        for (length in 0..69) {
            val bytes = ByteArray(length) { (it * 37 + 11).toByte() }
            val encoded = AuthBase64.encode(bytes)
            assertEquals(java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(bytes), encoded)
            assertArrayEquals(bytes, AuthBase64.decode(encoded))
        }
        // The fixture user key, written by auth (libsodium, URL-safe, no padding).
        assertEquals(32, AuthBase64.decode("Kay64UG8yvCyLhqU000LxzYeUm0L_hLIl5S8kyKWbdc")?.size)
    }

    @Test
    fun `refuses everything libsodium's strict decoder refuses`() {
        assertEquals("-_-_", AuthBase64.encode(byteArrayOf(-5, -1, -65)))
        for (malformed in listOf(
            "Kay64UG8yvCyLhqU000LxzYeUm0L_hLIl5S8kyKWbdc=", // padding
            "+/+/", // standard alphabet
            "Kay64UG8yvCyLhqU000LxzYeUm0L_hLIl5S8kyKWbdd", // unused bits set
            "AAAAA", // impossible length
            "AA AA", // whitespace
            "not-base64url!",
        )) {
            assertNull(malformed, AuthBase64.decode(malformed))
        }
        // The same key in base58 is not that key in base64url.
        assertEquals(33, AuthBase64.decode("3ogUn1GNXoASaRbxPNeVJnVv5rG4EPBtmQmX61jVorUe")?.size)
    }

    @Test
    fun `a message signature written in base58 is refused before the signature check`() {
        val keyPair = KeyPairGenerator.getInstance("Ed25519").generateKeyPair()
        val publicKey = keyPair.public.encoded.takeLast(32).toByteArray()
        val plaintext = byteArrayOf(0x81.toByte(), 0xa2.toByte(), 0x69, 0x64, 0xa1.toByte(), 0x31)
        val signature = Signature.getInstance("Ed25519").run {
            initSign(keyPair.private)
            update(MsgpackEncoder.withSignatureContext("lf/auth/team-message", plaintext))
            sign()
        }
        val message = mapOf(
            "id" to "message-id", "channelId" to "channel-id", "userId" to "alice-id", "teamId" to "team-id",
            "createdAt" to 1234L, "type" to 1, "message" to "authenticated body",
        )
        val envelope = mapOf("id" to "message-id", "channelId" to "channel-id", "teamId" to "team-id", "createdAt" to 1234L)
        val author = SignatureAuthor(type = "USER", name = "alice-id", generation = 0)
        var verified = 0
        val authenticate = { encoded: String ->
            authenticateNotificationMessage(
                envelope, message, plaintext, MessageSignature(encoded, author), "team-id",
                { AuthBase64.encode(publicKey) },
                { sig, payload, key ->
                    verified += 1
                    Signature.getInstance("Ed25519").run { initVerify(keyPair.public); update(payload); verify(sig) } &&
                        key.contentEquals(publicKey)
                },
            )
        }
        assertEquals("authenticated body", authenticate(AuthBase64.encode(signature))?.body)
        assertEquals(1, verified)
        val base58 = com.apicatalog.base.Base58.encode(signature)
        assertThrows(IllegalStateException::class.java) { authenticate(base58) }
        assertThrows(IllegalStateException::class.java) { authenticate(java.util.Base64.getEncoder().encodeToString(signature)) }
        assertEquals(1, verified)
    }
}

import { asymmetric, kem } from '@localfirst/crypto'
import { dmFixture } from './direct-message-test-utils'
import { EncryptionScopeType } from './types'

describe('CryptoService: USER-scope encryption', () => {
  let fixture: ReturnType<typeof dmFixture>
  beforeAll(() => {
    fixture = dmFixture()
  })

  it("boxes a payload to the recipient's X-Wing key, and only the recipient reads it", () => {
    const { admin, bob, carol, eve } = fixture
    const message = { text: 'for Carol only', n: 7 }
    const sealed = bob.crypto.encryptAndSign(message, { type: EncryptionScopeType.USER, name: carol.user.userId })

    expect(sealed.encrypted.scope).toEqual({
      type: EncryptionScopeType.USER,
      name: carol.user.userId,
      generation: carol.user.keys.generation,
    })
    // An X-Wing box carries a 1,120-byte KEM ciphertext.
    expect(sealed.encrypted.contents.length).toBeGreaterThan(1120)
    expect(
      kem.decryptBytes({ cipher: sealed.encrypted.contents, recipientSecretKey: carol.user.keys.encryption.secretKey })
    ).toEqual(message)

    const opened = carol.crypto.decryptAndVerify<typeof message>(structuredClone(sealed.encrypted), sealed.signature)
    expect(opened).toEqual({ contents: message, isValid: true })

    for (const outsider of [admin, eve, bob]) {
      expect(() =>
        outsider.crypto.decryptAndVerify(structuredClone(sealed.encrypted), sealed.signature)
      ).toThrow()
    }
  })

  it('still checks the signature: a payload relabelled to another author is refused', () => {
    const { bob, carol, eve } = fixture
    const sealed = bob.crypto.encryptAndSign('hello', { type: EncryptionScopeType.USER, name: carol.user.userId })
    const relabelled = { ...sealed.signature, author: eve.crypto.sign('hello').author }
    expect(() => carol.crypto.decryptAndVerify(structuredClone(sealed.encrypted), relabelled)).toThrow(
      "Couldn't verify signature on message"
    )
  })

  it('no longer makes X25519 boxes, which X-Wing keys cannot open', () => {
    const { bob, carol } = fixture
    const sealed = bob.crypto.encryptAndSign('hello', { type: EncryptionScopeType.USER, name: carol.user.userId })
    expect(() =>
      asymmetric.decryptBytes({
        cipher: sealed.encrypted.contents,
        senderPublicKey: bob.user.keys.encryption.publicKey,
        recipientSecretKey: carol.user.keys.encryption.secretKey,
      })
    ).toThrow()
  })
})

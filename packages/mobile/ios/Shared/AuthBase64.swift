import Foundation

/// auth writes keys and signatures in URL-safe base64 without padding (RFC 4648 §5).
/// Decoding is as strict as libsodium's, which auth uses: no padding, only the URL-safe
/// alphabet, and unused bits must be zero, so each byte string has exactly one encoding.
/// Shared between the main app and NSE targets.
enum AuthBase64 {
    static func encode(_ data: Data) -> String {
        data.base64EncodedString()
            .replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_")
            .replacingOccurrences(of: "=", with: "")
    }

    static func decode(_ string: String) -> Data? {
        let urlSafe = string.utf8.allSatisfy { byte in
            (0x41...0x5a).contains(byte) || (0x61...0x7a).contains(byte) || (0x30...0x39).contains(byte)
                || byte == 0x2d || byte == 0x5f
        }
        guard urlSafe, string.utf8.count % 4 != 1 else { return nil }
        var padded = string.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        padded += String(repeating: "=", count: (4 - padded.utf8.count % 4) % 4)
        // Foundation ignores unused bits; re-encoding refuses a string whose unused bits are set.
        guard let data = Data(base64Encoded: padded), encode(data) == string else { return nil }
        return data
    }
}

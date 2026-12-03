export const BITSWAP_PROTOCOL = '/quiet/ipfs/bitswap/1.2.0'
export const AUTH_STREAM_TIMEOUT_MS = 10_000
/**
 * Largest auth message a peer accepts. Admitting someone sends them the whole team graph in one
 * message. With X-Wing keys each member adds about 11 KB to it (about 4 KB before), so the 4 MB
 * default of it-length-prefixed would stop admissions at about 360 members. 16 MB fits about 1,400.
 */
export const MAX_AUTH_MESSAGE_BYTES = 16 * 1024 * 1024
export const WEBSOCKET_CIPHER_SUITE = 'TLS_AES_256_GCM_SHA384'

export const UNKNOWN_REMOTE_PEER = `The peer's device isn't listed on this team`
export const UNKNOWN_THIS_PEER = `Your device isn't listed on this team`

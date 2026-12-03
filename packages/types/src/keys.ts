import { Base64, KeyMetadata } from '@localfirst/crdx'

export interface StorableKey {
  keyName: string
  key: string | Base64
}

export interface KeysUpdatedEvent {
  keys: StorableKey[]
}

export interface DeviceCredentialsUpdatedEvent {
  deviceId: string
  teamId: string
  userId: string
  /** The device's 64-byte libsodium Ed25519 signing private key, in base64url as auth writes it */
  signingPrivateKey: string
}

export interface NseQssUrlUpdatedEvent {
  teamId: string
  qssUrl: string
  /** Self-certifying LFA identity of the QSS serving this team. */
  qssServerId: string
}

export interface NseSyncSeqUpdatedEvent {
  teamId: string
  lastSyncSeq: number
}

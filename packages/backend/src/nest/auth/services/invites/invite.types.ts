import {
  DeviceInvitationClaim,
  DeviceWithSecrets,
  FirstUseDeviceWithSecrets,
  InvitationClaim,
  LocalUserContext,
  MemberInvitationClaim,
  ProofOfInvitation,
} from '@localfirst/auth'
import { Base64 } from '@localfirst/crypto'

export type InvitationProofParameters = {
  seed: string
  claim: InvitationClaim
  identityNonce: Base64
  inviteeNonce: Base64
}

export type CreateMemberAdmissionParameters = {
  seed: string
  context: LocalUserContext
  identityNonce?: Base64
  inviteeNonce?: Base64
}

export type CreateDeviceAdmissionParameters = {
  seed: string
  device: DeviceWithSecrets | FirstUseDeviceWithSecrets
  identityNonce?: Base64
  inviteeNonce?: Base64
}

export type MemberAdmission = {
  proof: ProofOfInvitation
  claim: MemberInvitationClaim
  possessionProof: Base64
}

export type DeviceAdmission = {
  proof: ProofOfInvitation
  claim: DeviceInvitationClaim
  possessionProof: Base64
}

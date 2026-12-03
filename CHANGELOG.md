# Changelog

## [11.1.0]

### Breaking

* Use auth protocol 5: every user, device, role and server key set encrypts with X-Wing (ML-KEM-768 combined with X25519) instead of X25519 alone, so keys shared through the community graph and direct-message key boxes stay private even against a future quantum computer. Keys are named by key id, and keys, signatures and ids are written in base64url instead of base58, so team ids can contain `-` and `_`; invitation seeds stay base58. Desktop, mobile (including the Android and iOS notification code) and the storage service must all run this version, and communities made by earlier versions do not open [TryQuiet/auth#43](https://github.com/TryQuiet/auth/pull/43) [TryQuiet/quiet-storage-service#67](https://github.com/TryQuiet/quiet-storage-service/pull/67)
* Update libsodium.js to 0.8.4 (libsodium 1.0.22) on desktop, in the backend, and in the iOS native libsodium build

### Chores

* chore(security): update Tor to 0.4.9.14, built against OpenSSL 3.5.9, on desktop (Linux, macOS, Windows) and Android (arm64-v8a and x86_64), and the iOS `Tor.framework` pod to 409.14.1 (Tor 0.4.9.14, OpenSSL 3.6.5). See Tor's [0.4.9.13](https://forum.torproject.org/t/security-release-0-4-9-13/22178/1) and [0.4.9.14](https://forum.torproject.org/t/security-release-0-4-9-14/22241) security releases. Stop shipping the unused OpenSSL 1.1 libraries (and the AppImage `LD_PRELOAD` of one), and add `npm run check:tor-binaries`, which CI runs to fail the build on a stale Tor, an older OpenSSL, or a vendored OpenSSL 1.1 library

* Dependency security upgrade: `ws` to 8.21+ and `socket.io`, `socket.io-client` and `socket.io-parser` to 4.8.4 / 4.2.7+ in the backend, desktop and mobile apps, resolving [GHSA-96hv-2xvq-fx4p](https://github.com/websockets/ws/security/advisories/GHSA-96hv-2xvq-fx4p) (CVE-2026-48779), [CVE-2026-33151](https://github.com/socketio/socket.io/security/advisories/GHSA-677m-j7p3-52f9) and [CVE-2026-69185](https://github.com/advisories/GHSA-2m8v-j782-fhvr), and add a CI check (`npm run check:runtime-deps`) that fails if a vulnerable runtime copy returns [#3707](https://github.com/TryQuiet/quiet/issues/3707) [#3708](https://github.com/TryQuiet/quiet/issues/3708)
* chore(desktop): stop Authenticode-signing the Windows installer. The certificate it was signed with (Zbay LLC, DigiCert) expired in July 2023 and will not be renewed, so every installer since has carried a signature Windows reports as invalid. The `jsign` signing hook (`scripts/sign.js`), its `signtoolOptions` entry, and the certificate/password/alias secrets and download step in the release and Windows e2e workflows are removed. Fresh downloads now show SmartScreen's "unknown publisher" prompt as they effectively already did; installed apps update exactly as before, because their updater never checked the Authenticode signature

* chore(deps): upgrade Electron (and the e2e ChromeDriver) from 44.3.0 to 44.9.3 (Chromium 152.0.7977.167, Node 24.22.0), a dependency security update that picks up Electron's mitigation for the compromised eMudhra intermediate CA certificates ([GHSA-jr5w-w6x2-84p9](https://github.com/electron/electron/security/advisories/GHSA-jr5w-w6x2-84p9)). A test now fails if Electron drops below the patched release

* chore: add a root `.prettierignore` for image/SVG assets so prettier's typescript parser can never rewrite them (it broke an onboarding glyph)

* chore(desktop): clear `dist/` before packaging so a repeat local build no longer packs the previous AppImage/DMG into the new one (`linux.files` includes `dist/**`, which electron-builder also writes to).
* Declare `rimraf` in the desktop package, which every packaging script now runs to clear `dist/`, instead of relying on another dependency to hoist it

### Features

* Add participant-only direct messages on desktop and mobile, encrypted to each participant's account keys so community administrators cannot read them
* Open anyone's profile from a message, a member list or a direct-message header on desktop and mobile, and start or reopen a conversation with them from it

### Fixes

* fix(desktop): a private channel's header counts only its members, rather than everyone in the community; the header, the channel menu and the members panel (and mobile) now answer membership through one shared function in @quiet/common [#3691](https://github.com/TryQuiet/quiet/issues/3691)
* fix(desktop,mobile): every way of opening a direct message (the new-message composer, a profile's Message action, Community home's person rows) finds an existing conversation through one shared lookup keyed by user ids, which always includes you, de-duplicates and sorts before hashing. Desktop's composer also now finds a DM replicated before its member hash was stored, rather than opening a blank new one
* fix(desktop,mobile): onboarding screens no longer jump vertically as you move between them — every full-screen stage now reserves the same 60 bar zone and starts its content 24 below it, the inset eight of the nine Figma frames share. Get started kept no bar at all and centred its block; Join community hung its graphic flush; Choose username indented only one of its two variants
* fix(desktop): on Windows and Linux the sidebar no longer reserves the macOS window-control strip, so the community name sits in line with the channel header title
* Stop re-scanning and re-verifying a channel's whole message history every time a new message arrives, by indexing the messages already accepted and walking only the ancestry a replicated head brings in; the index is rebuilt when membership or keys change, and a notification no longer fires for a store that was closed or re-authorized while it was being prepared [#3536](https://github.com/TryQuiet/quiet/issues/3536) [#3539](https://github.com/TryQuiet/quiet/pull/3539)
* Show a private channel on a device that was still missing the channel's key when its metadata arrived, retrying about once a minute until the key lands, instead of waiting for unrelated community activity that may never happen [#3563](https://github.com/TryQuiet/quiet/issues/3563)
* Ask the local Tor daemon to generate onion identities on desktop and mobile, and start communities without waiting for Tor network publication; recover detached registrations after lost replies or control connections without an onion-address collision loop, and handle fragmented or interrupted local control authentication [#3580](https://github.com/TryQuiet/quiet/issues/3580) [#3594](https://github.com/TryQuiet/quiet/issues/3594)
* Show a member as online when any of their linked devices is connected, rather than only the one device presence used to be read from
* Keep the backend running when an attachment fails to upload, instead of tearing the node down and leaving the app talking to a dead backend
* Accept a direct-message descriptor naming a participant this device has not replicated yet, instead of losing that conversation permanently
* Show an error when a chosen profile photo is too large, and compress PNG profile photos as JPEG ones already were [#2953](https://github.com/TryQuiet/quiet/issues/2953)
* Offer Members or Add members in the channel menu according to whether you administer the channel, and resolve a public channel's membership as the whole community
* Open Add members from the community menu on desktop, where it has always lived; the sidebar column no longer carries an Add members row of its own
* Say "You already belong to a community" when an invitation is pasted, scanned or opened on a device that is already in one, on every entry point rather than only a cold-start deep link, and map the backend's own refusal of a second community to the same message
* Give the mobile appbar, send and attachment controls a full-size touch target, and stop the new-message block pushing the message field off screen
* Give the mobile Channels and Direct Messages `+` buttons a full-size touch target, and let a screen reader announce what each one does [#3595](https://github.com/TryQuiet/quiet/issues/3595)
* Give the mobile remove-attachment control a full-size touch target, and stop it hanging outside its parent where Android delivered no touch to it at all [#3595](https://github.com/TryQuiet/quiet/issues/3595)
* Build the desktop community menu from design rows in a single drawer, so choosing a tab goes deeper instead of sliding one panel out and another in
* Draw one title per desktop Settings panel, with Add members and Leave community no longer repeating the drawer bar's heading, and centre the invitation QR code and its copy as the design draws them
* Announce each desktop Settings panel by name to a screen reader, drawing the drawer bar's title as a heading and naming the panel dialog by it
* Match the desktop direct-message composer, channel header and message list to the designs, including recipient names that were invisible on the dark theme
* Keep a recipient selected while composing a new direct message on mobile, instead of clearing the selection as soon as it is made
* Make the whole recipient row tappable on mobile rather than only the checkbox and the name
* Copy the invitation link on Android 13 and later, where Copy link previously did nothing
* Hide the channel + button on mobile for members who are not permitted to create channels, matching desktop
* Keep the mobile message field clear of the keyboard, and stop a multiline field growing without bound
* Match the mobile and desktop message fields to the design library, including the missing borders and the desktop corner radius
* Match mobile direct-message recipient selection to the designs, including the field placeholder and an in-field clear button
* Run the brand purple to the top of the screen on mobile, including behind the status bar, using the same token as the rest of the app
* Move the desktop new-message close button to the far right of its header instead of against the title
* Match the mobile create-channel screen's copy to the design library
* Present desktop channel creation as a side panel rather than a centred modal, matching the designs
* Say that admins, not roles, have access to private channels, since roles do not exist yet
* Show recipients as pills on mobile while composing a direct message, each with the member's thumbnail and a control to remove it
* Draw desktop recipients as design pills rather than plain chips, with a thumbnail, a close control and the design's hover states
* Take back navigation from a channel's Permissions and Add members screens on mobile to the channel it was opened from, rather than home
* Round mobile buttons to the design library's radius and height, instead of the squarer box they had
* Paint the desktop side nav in the brand purple and mark the selected channel at the design's opacity
* List Members and Permissions as separate entries in the mobile channel menu, as the designs do, and draw Delete channel in red
* Use the design's placeholder in the desktop direct-message search
* Dismiss the desktop create-channel panel with a back arrow, as the designs do, rather than a cross
* Lay the desktop create-channel panel out to the designs: rows run full width with their own rule, and only the field and the button are inset
* Draw every desktop button, form field and toggle to the design library — button and field corners, field border and focus, hover and disabled states included
* Present adding members to a private channel as a side panel matching the designs, with the people picked shown as pills and confirmed with Done
* Drop the greyed-out "More options" row from Recover account on desktop and mobile, since it led nowhere and its glyph failed to load
* Write the onboarding paste-link heading in sentence case, *Paste a link to join*, on desktop and mobile
* Draw the digits of a message at the message's own size, rather than at emoji size, on mobile and desktop; a number, `#` or `*` is only emoji as part of a full keycap like 1️⃣
* Draw the mobile onboarding beta warning in the onboarding ink the designs use, rather than the lighter caption grey, matching desktop
* Let a released Mac build open the camera when you scan a QR code, by granting the signed app the camera entitlement its hardened runtime requires, and ask for the camera in Quiet's own words rather than Electron's placeholder ones
* Point a refused camera at the setting that would allow it when scanning a QR code on desktop, naming the macOS or Windows page, opening it, and asking the camera again when you come back, instead of only saying access was denied
* fix(desktop): harden how the desktop app verifies updates. Upgrade `electron-updater` 5.0.1 → 6.8.11, which fixes a Windows code-signature verification bypass (CVE-2024-39698). Windows installers and Linux AppImages must now carry a detached signature from Quiet's own release key (the public key ships in the app; CI signs each release and publishes `<file>.sig`), bound to the update's version and file name, so an update that was swapped or replayed is refused and no certificate authority is involved; downgrades and web installers are refused, an update cached by an earlier launch is never reused unverified, the updater stops entirely if these settings cannot be applied, and Windows and Linux release builds refuse to package without a signing key the app accepts

### Tests

* Make interrupted device-admission recovery tests independent of public Tor timing and local QSS servers, while retaining separate Tor device-link coverage [#3580](https://github.com/TryQuiet/quiet/issues/3580) [#3581](https://github.com/TryQuiet/quiet/issues/3581)

### Chores

* Run the backend unit tests in a recycled worker rather than one long-lived process, so the heap no longer climbs across the suites until it reaches the 4 GB ceiling and fails the job with "Ineffective mark-compacts near heap limit" [#3634](https://github.com/TryQuiet/quiet/issues/3634)
* Define the shared onboarding copy once in `@quiet/common`, so a heading or placeholder the desktop app, the mobile app, the stories and the end-to-end selectors all draw is a single edit rather than dozens of literals

## [11.0.1]

### Fixes

* Desktop apps now check for updates within their own major version. Production releases automatically select the update bucket from the app version.

### Notes

* Desktop users on 11.0.0 must manually install this release to receive future 11.x updates from the corrected feed.

## [11.0.0]

### Features

* Link devices to share context between multiple devices you own [#2610](https://github.com/TryQuiet/quiet/issues/2610)

### Breaking

* Start with new 11.x desktop and mobile data directories; existing 10.x communities and identities are not migrated

## [10.0.0]

### Features

* Enable administrators to create private channels on desktop and mobile without a feature flag

### Breaking

* Use protocol 4 with member, role, device and server removal and key rotation disabled, including making those operations inert when received from modified clients [#3471](https://github.com/TryQuiet/quiet/pull/3471)
* Start with new 10.x desktop and mobile data directories; existing 9.x communities and identities are not migrated

### Fixes

* Run six iOS signature and encryption operations through native libsodium in the Node 24 backend [#3536](https://github.com/TryQuiet/quiet/issues/3536)
* Restore the iOS Tor upgrade with Tor.framework 409.11.2 (Tor 0.4.9.11), current directory authorities and native leave/foreground/rejoin control regression coverage [#3237](https://github.com/TryQuiet/quiet/issues/3237)
* Trigger push notifications only for channel messages, while syncing channel metadata, profiles and notification tokens without alerts [#3546](https://github.com/TryQuiet/quiet/issues/3546)
* Suppress notifications for your own messages on Android when using background Tor or the foreground app, including channel-creation messages [#3547](https://github.com/TryQuiet/quiet/issues/3547)
* Send private-channel push notifications only to the registered devices of users in that channel, including queued messages retried after reconnecting; channel deletions sync without triggering push notifications [#3545](https://github.com/TryQuiet/quiet/issues/3545)
* Recover peer synchronization across reconnects and overlapping transports [#3480](https://github.com/TryQuiet/quiet/pull/3480)
* Prevent repeated community leave requests from acknowledging teardown early and deleting newly created community state [#3424](https://github.com/TryQuiet/quiet/issues/3424)
* Fix AppImage external links and desktop protocol registration when launcher library variables are present [#3453](https://github.com/TryQuiet/quiet/issues/3453)
* Recover from consumed QSS captcha grants and synchronize captcha renewal state [#3428](https://github.com/TryQuiet/quiet/issues/3428)
* Resume unsent mobile joins safely after a local backend connection is lost [#3426](https://github.com/TryQuiet/quiet/issues/3426)
* Recover mobile local backend connections and allow stalled QR invitations to be retried [#3427](https://github.com/TryQuiet/quiet/issues/3427)
* Keep delayed text and attachment sends bound to their originating channel and clear transient composer state on channel changes [#420](https://github.com/TryQuiet/quiet/issues/420) [#534](https://github.com/TryQuiet/quiet/issues/534)
* Allow authorized historical private-channel deletions to sync without blocking later channels [#3406](https://github.com/TryQuiet/quiet/issues/3406)

## [9.0.0]

### Features

* Add beta warning message to desktop when creating/joining a community [#3351](https://github.com/TryQuiet/quiet/issues/3351)
* Increase font size for emoji-only messages on mobile [#2422](https://github.com/TryQuiet/quiet/issues/2422)

### Breaking

* Update data directories for 9.x [#3379](https://github.com/TryQuiet/quiet/issues/3379)
* Tighten controls on channel metadata DB operations, move private channels to separate metadata DB [#3329](https://github.com/TryQuiet/quiet/issues/3329)
* Use chain permission checks to gate channel creation, deletion and membership [#3344](https://github.com/TryQuiet/quiet/issues/3344)
* Use randomly generated role names for private channels [#3354](https://github.com/TryQuiet/quiet/issues/3354)
* Tighten user profile store access control and validations [#3340](https://github.com/TryQuiet/quiet/issues/3340)

### Fixes

* Suppress per-message notifications on Android and iOS for users with unknown usernames, and for one's own messages [#3451](https://github.com/TryQuiet/quiet/issues/3451)
* iOS tor process lifecycle improvements solving crashes and improving performance [#3349](https://github.com/TryQuiet/quiet/issues/3349)
* Update LFA to remove flaky timestamp validator [#3365](https://github.com/TryQuiet/quiet/issues/3365)
* Improve image compression efficiency [#3364](https://github.com/TryQuiet/quiet/issues/3364)
* Fix tapable area in two places in the Appbar [#3372] (https://github.com/TryQuiet/quiet/issues/3372)
* Fix OrbitDB indexing to avoid overwriting previously indexed deletions with puts [#3393](https://github.com/TryQuiet/quiet/issues/3393)
* Fix validations of private channel deletions [#3392](https://github.com/TryQuiet/quiet/issues/3392)
* Pass channel ID to name mappings to mobile native storage and use in notifications [#3387](https://github.com/TryQuiet/quiet/issues/3387)
* Make usernames and profile photos tapable when adding members to private channel [#3371](https://github.com/TryQuiet/quiet/issues/3371)
* Update desktop Tor binaries to Tor 0.4.9.11 (Tor Browser 15.0.21) and fix the update script to extract LZMA-compressed macOS DMGs with 7-Zip instead of dmg2img
* Update Android libtor.so to Tor 0.4.9.11 (16KB page aligned, from Tor Browser 15.0.21) and re-enable Android in the Tor binary update script
* Fix the Android app crashing on every launch after the Tor 0.4.9.11 upgrade: the `--hash-password` call now passes an explicit `--DataDirectory` instead of falling back to the binary's compiled-in default (`/data/local/tmp`), which the app's uid cannot read [#3449](https://github.com/TryQuiet/quiet/issues/3449)
* Android push notifications now appear for a device that joined a community and then saw no further membership changes; previously every background push was silently dropped [#3446](https://github.com/TryQuiet/quiet/issues/3446)
* An invitee's admission is now saved to the sigchain by the admitting member device or storage service (QSS) before the invitee's acceptance is sent, so a crash or restart on the admitter can no longer leave the new member accepted on their side but absent from the admitter's chain [#3443](https://github.com/TryQuiet/quiet/issues/3443)
* Fix intermittent Android crash under memory pressure, where JavaScriptCore handed the allocator a heap pointer with a truncated tag while responding to a low-memory callback and the app was aborted [#3450](https://github.com/TryQuiet/quiet/issues/3450)

### Security

* Sigchain changes were not signed, so any community member could forge changes attributed to another member: promoting themselves to administrator, removing any member including the founder, or re-keying a private channel they were never admitted to so that they could read its future messages while locking out the real members. Every sigchain change and identity is now bound to the device key that signed it, and the community state handed to a new member is encrypted to that member and authenticated [#3444](https://github.com/TryQuiet/quiet/issues/3444)
* The storage service (QSS), which is designed as an untrusted relay, could add an identity it controlled to a community as a full member without any invitation and then read everything shared with members. Servers now hold a separate self-certifying identity that cannot act as a member, and membership changes must be signed by a registered member device [#3454](https://github.com/TryQuiet/quiet/issues/3454)
* A community member could register a device under another member's account, because nothing bound the author of a device addition to the account it named [#3455](https://github.com/TryQuiet/quiet/issues/3455)
* Anyone who observed an invitation proof, such as the member accepting it or the storage service relaying the handshake, could replay it to be admitted to the community. Admission now requires a signature from the joining device's own key over a single-use challenge [#3456](https://github.com/TryQuiet/quiet/issues/3456)
* Any community member could inject new team, role, or channel keys through unvalidated key deliveries, taking over a private channel and excluding its members. Unauthorized re-keys are now dropped [#3431](https://github.com/TryQuiet/quiet/issues/3431)
* An ordinary member could promote another member straight to administrator, because role grants were not administrator-gated. This fix shipped in 7.3.x, was reverted in 8.0.0, and is restored [#3457](https://github.com/TryQuiet/quiet/issues/3457)
* A member of a channel could post a message in that channel that all clients displayed as coming from a different member, without that member's key. Messages are now cryptographically verified against their author before they are stored, shown, or used for notifications [#3438](https://github.com/TryQuiet/quiet/issues/3438)
* An ordinary member could sign a shared-database entry with their own key while labelling it with an administrator's identity, and so pass administrator-only checks, for example to delete public channels or other members' profiles. Database entries are now bound to the device key that signed them [#3441](https://github.com/TryQuiet/quiet/issues/3441)
* An administrator could replace another member's account keys with keys the administrator controls and then sign messages, including direct messages, as that member. Only a member can now change their own keys [#3440](https://github.com/TryQuiet/quiet/issues/3440)
* An ordinary member could grant the basic `member` role to any user rather than only to themselves. This had no effect today because every member already holds that role, but it would have let a single member undo an administrator's removal of another member once removal ships. Non-admins can now only claim self-assignable roles for themselves [#3432](https://github.com/TryQuiet/quiet/issues/3432)
* An administrator could create a role named `__proto__`, which corrupted the role state of every peer that synced it and disabled the checks that reject malformed sigchain changes. Such names are now rejected and role lookups no longer touch object prototypes [#3437](https://github.com/TryQuiet/quiet/issues/3437)
* A community member could make background push notifications on iOS and Android show a forged sender or content, because iOS did not verify the message signature and Android did not check that the signer matched the claimed sender. Both platforms now verify the author before displaying a notification [#3435](https://github.com/TryQuiet/quiet/issues/3435)
* A community member could send arbitrary notification text to another member's iOS device, enabling lock-screen phishing, because every member's push token is replicated to the whole community and the storage service accepted caller-supplied title and body. Clients no longer send notification content, and the service derives routing from the signed token [#3439](https://github.com/TryQuiet/quiet/issues/3439)
* A malicious or compromised storage service (QSS) could have a device sign an unbound challenge with its device key, then replay that signature at a different storage service to impersonate the device there. Devices now sign only challenges bound to their own identity, team, and pinned server [#3436](https://github.com/TryQuiet/quiet/issues/3436)
* A community member could send a message whose attachment metadata pointed at a different message or channel, or referenced hosted media without encryption metadata. Attachment metadata is now strictly validated against the signed message [#3430](https://github.com/TryQuiet/quiet/issues/3430)
* Anyone who could reach a community's storage service (QSS), without authenticating, could crash it by sending a websocket event without an acknowledgement callback, interrupting sync and push delivery for every community on that instance. Malformed events are now rejected without crashing the service [#3442](https://github.com/TryQuiet/quiet/issues/3442)

## [8.0.0]

### Features

* Allow all users to create private channels [#3277](https://github.com/TryQuiet/quiet/issues/3277)
* Allow channel members to add members to private channels [#3300](https://github.com/TryQuiet/quiet/issues/3300)

### Fixes

* Don't send deletion message for private channels [#3273](https://github.com/TryQuiet/quiet/issues/3273)
* Ensure notification registration waits for auth handshake [#3289](https://github.com/TryQuiet/quiet/issues/3289)
* Fixed a race condition that can cause stale data to remain after leaving community [#3253](https://github.com/TryQuiet/quiet/issues/3253)
* Validate user ID on decrypted message matches the signature [#3334](https://github.com/TryQuiet/quiet/issues/3334)

### Chores

* Enable QSS on prod
* Add script for cleaning compiled/generated code directories

### Breaking

* Include team ID and createdAt in message encryption and validate on consume [#3304](https://github.com/TryQuiet/quiet/issues/3304)
* Require team ID on invite links, use team ID for all chain operations, and hash team name on sigchains [#3296](https://github.com/TryQuiet/quiet/issues/3296)
* Use randomly generated Base58 usernames on sigchain [#3321](https://github.com/TryQuiet/quiet/issues/3321)
* Update install directories for 8.x [#3338](https://github.com/TryQuiet/quiet/issues/3338)
* Update S3 bucket for 8.x release binaries [#3346](https://github.com/TryQuiet/quiet/issues/3346as)

## [7.3.0]

### Features

* Adds private channels with modifiable membership (no removals) to desktop [#3155](https://github.com/TryQuiet/quiet/issues/3155)
* Adds private channels with modifiable membership (no removals) to mobile [#3155](https://github.com/TryQuiet/quiet/issues/3155)
* Private channel creation and modification is limited to admins [#3256](https://github.com/TryQuiet/quiet/issues/3256)

### Fixes

* Fix: leaving a community now purges uploaded and downloaded files; if the leave is interrupted (process killed, OS-terminated, power loss), the purge is finished on the next app launch [#3225](https://github.com/TryQuiet/quiet/issues/3225)
* Fixed android not requesting permission for foreground push notifications [#3254](https://github.com/TryQuiet/quiet/issues/3254)
* Fixes race condition with android push notifications [#3255](https://github.com/TryQuiet/quiet/issues/3255)
* Mark IOS UI as needing compatibility updates to fix contrast problems on IOS 26 [#3266](https://github.com/TryQuiet/quiet/issues/3266)

## [7.2.0]

### Features

* Added background push notifications and background hibernation for android [#3156](https://github.com/TryQuiet/quiet/issues/3156)
* Extends the dev/alpha-only "Share logs" and "Share all data" actions to the "Starting backend" screen (mobile) [#3241](https://github.com/TryQuiet/quiet/pull/3241)

### Fixes

* Keep bottom drawers within their available container when the app window resizes or rotates. [#3013](https://github.com/TryQuiet/quiet/issues/3013)
* Keep image previews within the available window after rotating to landscape. [#3013](https://github.com/TryQuiet/quiet/issues/3013)
* The user profile tab at the bottom of the sidebar now has the correct opacity and layout, and the faint horizontal stripe that appeared on some platforms and window sizes is gone now. [#3184](https://github.com/TryQuiet/quiet/pull/3184)
* Improved tor lifecycle handling [#3233](https://github.com/TryQuiet/quiet/issues/3233)
* Fixed Android crash on leaving a community when `google-services.json` was missing from the build [#3238](https://github.com/TryQuiet/quiet/pull/3238)
* Fixed broken privacy policy link on the Terms of Service / Privacy Policy acceptance screen (desktop + mobile) [#3186](https://github.com/TryQuiet/quiet/pull/3186)
* Fixed Android build failure under product flavors where react-native-config didn't load the matching `.env` file [#3197](https://github.com/TryQuiet/quiet/pull/3197)

### Chores

* Refactored syncing data with QSS for modularity [#3235](https://github.com/TryQuiet/quiet/issues/3235)
* Upgraded Electron to v32 (desktop) [#3119](https://github.com/TryQuiet/quiet/pull/3119)

## [7.1.0]

### Features

* Adds ios push notification support [#3087](https://github.com/TryQuiet/quiet/issues/3087)
* Adds dev/alpha-only "Share logs" and "Share all data" actions on joining screen and menu (mobile) [#3213](https://github.com/TryQuiet/quiet/issues/3213)

### Chores

* Target Android 16 (API 36), preserve Android Back navigation, and handle modal safe areas while retaining the current React Native version. [#3013](https://github.com/TryQuiet/quiet/issues/3013)

## [7.0.1]

### Features

* Registers APNS token with push notifications service [#3080](https://github.com/TryQuiet/quiet/issues/3080)
* Adds push notification service [#3086](https://github.com/TryQuiet/quiet/issues/3086)

### Fixes

* Fixed bug around killing old tor process that results in an unhandled exception [#3135](https://github.com/TryQuiet/quiet/issues/3135)
* Adds new mac entitlement to fix arm64 crashes on arm64 binaries [#3180](https://github.com/TryQuiet/quiet/issues/3180)
* Fixed bug that caused a registration loop when QSS_ALLOWED is true but the endpoint is unset [#3140](https://github.com/TryQuiet/quiet/issues/3140)
* Fix delay between sign-in and historical log entry pull from QSS [#3127](https://github.com/TryQuiet/quiet/issues/3127)

### Chores

* Upgrades NodeJS to 20.20.1

## [7.0.0]

### Features

* Create an invite lockbox when using QSS [#3057](https://github.com/TryQuiet/quiet/issues/3057)
* Self-assign the member role when joining with QSS [#3058](https://github.com/TryQuiet/quiet/issues/3058)
* Use LFA-based identity in OrbitDB
* Requests iOS notification permissions when app launches [#3079](https://github.com/TryQuiet/quiet/issues/3079)
* Store LFA keys in IOS keychain for notifications [#3091](https://github.com/TryQuiet/quiet/issues/3091)
* Store user metadata in IOS native storage for notifications [#3091](https://github.com/TryQuiet/quiet/issues/3091)

## [6.6.2]

### Fixes

* Fixed crashes on GrapheneOS devices

## [6.6.0]

### Features

* Adds hcaptcha verification for protected QSS actions [#2908](https://github.com/TryQuiet/quiet/issues/2908)
* Messages can now be relayed using QSS [#2805](https://github.com/TryQuiet/quiet/issues/2805)
* Messages can be retrieved from QSS stores [#2806](https://github.com/TryQuiet/quiet/issues/2806)
* Profile photos are now uploaded via IPFS [#3048](https://github.com/TryQuiet/quiet/issues/3048)

### Fixes

* Fixed being unable to quit application during initial load [#3046](https://github.com/TryQuiet/quiet/issues/3046)
* Fixed trace logger toggles [#3045](https://github.com/TryQuiet/quiet/issues/3045)
* Handle AWS QSS endpoints in invite links [#3024](https://github.com/TryQuiet/quiet/issues/3024)

## [6.5.1]

### Chores

* Updgrade NodeJS on mobile to 18.20.4
* 16kb compliance changes on android

## [6.4.0]

### Features

* Add ability to adjust image/file auto-download size threshold [#3019](https://github.com/TryQuiet/quiet/pull/3019)

### Fixes

* DisableWebDrag added to links listed in an issue [#481] (https://github.com/TryQuiet/quiet/issues/481)
* Fixes dialing on join when using AWS QSS [#3025](https://github.com/TryQuiet/quiet/issues/3025)

### Chores

* Change autoupdater text [#2971](https://github.com/TryQuiet/quiet/issues/2971)
* Fixed issues with testing workflows [#3030](https://github.com/TryQuiet/quiet/issues/3030)
* Add MacOS arm64-specific build jobs to resolve slow UI startup on Apple Silicon [#3146](https://github.com/TryQuiet/quiet/issues/3146)

## [6.3.0]

### Features

* Adds support for syncing OrbitDB entries to QSS [#2803](https://github.com/TryQuiet/quiet/issues/2803)
* Persist SkinTone choices and use in emoji shortcodes [#2794](https://github.com/TryQuiet/quiet/issues/2794)
* Adds UI for assist server opt in [#2910](https://github.com/TryQuiet/quiet/issues/2910)
* Adds UI for terms of service [#2911](https://github.com/TryQuiet/quiet/issues/2911)

### Fixes

* Minor design fixes on the left side panel [#2948](https://github.com/TryQuiet/quiet/issues/2948)
* Warning modal background color is now reactive to theme selection [#2958](https://github.com/TryQuiet/quiet/issues/2958)
* Fixes crashes on QSS disconnects [#2803](https://github.com/TryQuiet/quiet/issues/2803)
* Users can now abort joining and creating communities halfway without issue [#3001](https://github.com/TryQuiet/quiet/issues/3001)

### Chores

* Update QSS flag to QSS_ALLOWED and reconfigure enabled setting/checking [#2912](https://github.com/TryQuiet/quiet/issues/2912)
* Update libraries to comply with 16kB page size for Android native code [#2905](https://github.com/TryQuiet/quiet/issues/2905)

## [6.2.0]

### Fixes

* Fix newline formatting in messages on mobile
* Fix issue with keyboard hiding message input on Android
* Fix issue with message send button not displaying correctly on mobile

### Chores

* Bump Android SDK to 35, NDK to 28.2.13676358, and Gradle plugin to 8.5.1 [see Google Play deadline](https://developer.android.com/google/play/requirements/target-sdk)

## [6.1.0]

### Fixes

* Leaving a community on android and then immediately creating/joining a new one no longer fails to reinitialize [#2940](https://github.com/TryQuiet/quiet/issues/2940)
* Abrupt closes properly clean up resources and save data [#2921](https://github.com/TryQuiet/quiet/issues/2921)
* User Profile photo size limits now more strictly enforced [#2892](https://github.com/TryQuiet/quiet/issues/2892)
* Fixed some race conditions with user profiles and message verification that could cause some messages to never display [#2847](https://github.com/TryQuiet/quiet/issues/2847)
* Fixed automatic updates on mac [#2965](https://github.com/TryQuiet/quiet/issues/2965)
* Fixed tor binary path detection on locally distributables [#2964](https://github.com/TryQuiet/quiet/issues/2964)
* Fixed channel metadata syncing [#2968](https://github.com/TryQuiet/quiet/issues/2968)

### Features

* Adds new debugging tools in development mode [#2956](https://github.com/TryQuiet/quiet/issues/2956)
* User profiles and their connection status now appear in the sidebar [#2920](https://github.com/TryQuiet/quiet/issues/2920)
* In development mode, a debug panel now exposes some state parameters to assist debugging [#2924](https://github.com/TryQuiet/quiet/issues/2924)

### Security

* More secure socketIOSecret sharing [#2931](https://github.com/TryQuiet/quiet/issues/2931)

## [6.0.1]

### Security

* Use libsodium for socketIOSecret comparison and migrate logic from common to backend [#2820](https://github.com/TryQuiet/quiet/issues/2820)
* Use libsodium for socketIOSecret generation in desktop and android [#2820](https://github.com/TryQuiet/quiet/issues/2820)
* Simplify/standardize socketIOSecret generation on IOS (no libsodium) [#2820](https://github.com/TryQuiet/quiet/issues/2820)

## [6.0.0]

### Features

* Adds a hook for Quiet Storage Service (QSS) to inject entries into OrbitDB [#2807](https://github.com/TryQuiet/quiet/issues/2807)
* Adds an event for when a local put occurs [#2802](https://github.com/TryQuiet/quiet/issues/2802)
* Adds support for QSS auth syncing [#2760](https://github.com/TryQuiet/quiet/issues/2760)

### Fixes

* Fixes race condition with initial user profile entry on joining [#2887](https://github.com/TryQuiet/quiet/issues/2887)
* Changing the text on the loading screen when the user creates a community [#2248] (https://github.com/TryQuiet/quiet/issues/2248)

### Breaking

* Adds key commitment scheme to address the "invisible salamanders" attack [#2711](https://github.com/TryQuiet/quiet/issues/2711)
* Adds team ID to encrypted OrbitDB entries

## [5.1.2]

### Chores

* Quiet Desktop now uses Tor 0.4.8.16
* The process for updating Tor on desktop is now mostly automated and part of our release checklist (thanks @bitmold!)
* Quiet Android now uses Tor 0.4.8.16 [#2861](https://github.com/TryQuiet/quiet/issues/2861)
* The process for updating Tor on Android is now also mostly automated and part of our release checklist
* Stops duplicating Tor binaries on MacOS (we were just duplicating the same Universal Binary for both x64 and arm64, which did not make sense.)

## [5.1.0]

### Chores

* Rename upload/uploaded terminology to attachment for clarity across codebase
* Updates Android instructions in `packages/mobile/README.md`

### Features

* Compresses images and user profile photos over 200KB, for faster downloads and less hogging of storage space. [#1018](https://github.com/TryQuiet/quiet/issues/1018)
* Attachments button on mobile shows photo library ([#1698](https://github.com/TryQuiet/quiet/issues/1698))
* Adds date dividers and a sticky date marker on mobile too, for better readability ([#505](https://github.com/TryQuiet/quiet/issues/505))

### Fixes

* Removes Sentry logger and the associated warning modal, since we aren't using it anymore. ([#2777](https://github.com/TryQuiet/quiet/issues/2777))


## [5.0.0]

### Features

* Users can now enter the channel view before Tor has fully initialized which means much less waiting time when opening the app. Actions will be queued to be sent when the connection is established. [#2837](https://github.com/TryQuiet/quiet/issues/2837)

### Fixes

* Resolved an issue where messages autocorrected by iOS were remaining unsent in the message input, after the uncorrected message was sent [#2858](https://github.com/TryQuiet/quiet/issues/2858)
* Resolved an issue with event handlers not attaching to the Team object when joining a community for the first time [#2845](https://github.com/TryQuiet/quiet/issues/2845)
* Resolved an issue with malformed libp2p addresses during redialing peers you had recently been connected to [#2842](https://github.com/TryQuiet/quiet/issues/2842)
* Fixed an issue with failing to reconnect to users who had dialed you and then disconnected [#2854](https://github.com/TryQuiet/quiet/issues/2854)
* Resolved an issue with logger duplication [#2853](https://github.com/TryQuiet/quiet/issues/2853)

### Fixes

* Adds a bunch of missing emoji codes [2824](https://github.com/TryQuiet/quiet/issues/2824)

## [5.0.0]

### Chores

* Disables bitcode creation and strips bitcode from Tor.framework for xcode 16 compatibility
* Targets iOS 18 SDK as required by Apple
* Disabled automatic desktop updates from v4.x to v5.x by changing the update bucket [#2832](https://github.com/TryQuiet/quiet/issues/2832)
* Specifies timezone in mobile snapshot tests
* Removed deprecated identity systems not based on LFA [#2762](https://github.com/TryQuiet/quiet/issues/2762)
* Updates storage location on desktop from "Quiet4" to "Quiet5" so users can run both at once
* Updates file storage locations on iOS and Android

## [4.1.0]

### New Features

* Adds sticky date markers to the chat view [#505](https://github.com/TryQuiet/quiet/issues/505)
* Adds meaningful text to date markers, like "Today", "Yesterday", "Friday", or "Nov 30, 1999" [#2745](https://github.com/TryQuiet/quiet/issues/2745)
* You can now type emoticons (<3) and emojicodes (:heart:) with tab completion and a handy dropdown. [#540](https://github.com/TryQuiet/quiet/issues/540) (thanks @agiledev24 for your initial work on this!)

### Fixes

* Fixes an issue where heart emojis were displaying all tiny, ASCII, and goth. Now our hearts are big and bright red, for vibes! [#510](https://github.com/TryQuiet/quiet/issues/510)
* Fixes back button navigation issues in user profile/edit screens [#2570](https://github.com/TryQuiet/quiet/issues/2570)
* Changes close button in settings to the back button ([#2792]https://github.com/TryQuiet/quiet/issues/2792)
* Changes the Leave Community modal to match the rest of the Settings ([2569]https://github.com/TryQuiet/quiet/issues/2569)
* Fixes an issue on Android where the app was not correctly displaying times in the local timezone [#2766](https://github.com/TryQuiet/quiet/issues/2766) (thanks for the bug report, anon!)

### Chores

* Improves speed, reliability, and documentation for Cypress tests

## [4.0.3]

### New features

* Adds a context menu in Quiet desktop for copying text ([#503](https://github.com/TryQuiet/quiet/issues/503)) and saving images ([#568](https://github.com/TryQuiet/quiet/issues/568)) Thanks @agiledev24!

### Fixes

* Fixes issue where the app may crash when trying to redial a peer that doesn't recognize your user as being in the sigchain ([#2770](https://github.com/TryQuiet/quiet/issues/2770))
* Fixes issue where the app may crash when hanging up on a peer we don't have in our sigchain ([#2770](https://github.com/TryQuiet/quiet/issues/2770))

### Chores

* Write app logs to rotating files ([#2771](https://github.com/TryQuiet/quiet/issues/2771))

## [4.0.0]

### New features

* Generating LFA-ready invite links when a sigchain is configured ([#2627](https://github.com/TryQuiet/quiet/issues/2627))
* Add local-first/auth powered libp2p authentication service ([#2629](https://github.com/TryQuiet/quiet/issues/2629))
* Adds admin-only screens when non-admins try to access add members screens ([#2729](https://github.com/TryQuiet/quiet/issues/2729))

### Chores

* Add `trace` level logs to `@quiet/logger` ([#2716](https://github.com/TryQuiet/quiet/issues/2716))
* Add slack notifications to release workflows ([#2722](https://github.com/TryQuiet/quiet/issues/2722))
* Refactor the `StorageService` and create `ChannelService`, `MessageService` and `ChannelStore` for handling channel-related persistence ([#2631](https://github.com/TryQuiet/quiet/issues/2631))

## [3.0.0]

### Chores

* Upgrade OrbitDB to 2.2.0, LibP2P to 1.9.4, replace ipfs-js with Helia ([#2624](https://github.com/TryQuiet/quiet/issues/2624))
* File upload improvements ([#2624](https://github.com/TryQuiet/quiet/issues/2624))
* Add Helia fork to quiet repo ([#2624](https://github.com/TryQuiet/quiet/issues/2624))
* Upgrade OrbitDB to 2.4.3, LibP2P to 2.X, Helia to 5.X ([#2624](https://github.com/TryQuiet/quiet/issues/2624))
* Add @chainsafe/libp2p-noise as a submodule to get rid of WASM ([#2624](https://github.com/TryQuiet/quiet/issues/2624))
* Update data directory to `Quiet3` ([#2672](https://github.com/TryQuiet/quiet/issues/2672))
* Update production release S3 bucket to `quiet.3.x` ([#2672](https://github.com/TryQuiet/quiet/issues/2672))

## [2.3.3]

### New features

* Adds basic sigchain functions ([#2625](https://github.com/TryQuiet/quiet/issues/2625))
* Instantiates signature chain when creating communities and reloading application ([#2626](https://github.com/TryQuiet/quiet/issues/2626))
* Added in LFA-ready invite links ([#2627](https://github.com/TryQuiet/quiet/issues/2627))

### Fixes

* Changed company name in app to "A Quiet LLC" ([#2642](https://github.com/TryQuiet/quiet/issues/2642))
* Fixed copyright statement in Electron app ([#2589](https://github.com/TryQuiet/quiet/issues/2589))
* Improved clickable link contrast ([#2593](https://github.com/TryQuiet/quiet/issues/2593))

## [2.3.2]

### Chores

* Moved some responsibilities of identity management to the backend ([#2602](https://github.com/TryQuiet/quiet/issues/2602))
* Added auth submodule in preparation for future encyrption work ([#2623](https://github.com/TryQuiet/quiet/issues/2623))

### Fixes

* Fixed memory leak associated with autoUpdater ([#2606](https://github.com/TryQuiet/quiet/issues/2606))
* Fixed visual regression tests ([#2645](https://github.com/TryQuiet/quiet/issues/2645))

## [2.3.1]

### Fixes

* The user profile area is now much easier to click on desktop, and has a nice hover effect matching the rest of the sidebar ([#2566](https://github.com/TryQuiet/quiet/issues/2566)) Thanks @okrayrum!
* Android app will now work correctly after suspending it (e.g. by swiping up in the app manager) ([#2587](https://github.com/TryQuiet/quiet/issues/2587))

## [2.3.0]

### New features

* Add dark mode to the desktop UI ([#1502](https://github.com/TryQuiet/quiet/issues/1502))
* Add support for new format of invitation link: `c=<cid>&t=<token>&s=<serverAddress>&i=<inviterAddress>` ([#2310](https://github.com/TryQuiet/quiet/issues/2310))
* Use server for downloading initial community metadata if v2 invitation link is detected ([#2295](https://github.com/TryQuiet/quiet/issues/2295))

### Refactorings

* Consolidate colors and align theme with MUI standards ([#2445](https://github.com/TryQuiet/quiet/issues/2445))
* Refactor some UI components to align with architecture goals ([2447](https://github.com/TryQuiet/quiet/issues/2447))

### Fixes

* Disable spellCheck/autoCorrect on non-spelling sensitive fields like usernames and channels ([#373](https://github.com/TryQuiet/quiet/issues/373))
* Fixes issue with reconnecting to peers on resume on iOS ([#2424](https://github.com/TryQuiet/quiet/issues/2424))
* Fixes references to 'invite code' to be 'invite link' in UI ([#2441](https://github.com/TryQuiet/quiet/issues/2441))
* Fixes issue with image messages not displaying/throwing errors on iOS ([#2526](https://github.com/TryQuiet/quiet/issues/2526))

### Chores

* Cleanup data directory at end of e2e tests
* Update mobile development README ([#2483](https://github.com/TryQuiet/quiet/issues/2483))
* Update github workflows for PR gating ([#2487](https://github.com/TryQuiet/quiet/issues/2487))
* Don't create duplicate CSRs when joining a community under certain circumstances ([#2321](https://github.com/TryQuiet/quiet/issues/2321))
* Add abstract base classes for stores ([#2407](https://github.com/TryQuiet/quiet/issues/2407))

## [2.2.0]

### New features

* Add utilities for emoji detection in messages and make all-emoji message larger font size ([#519](https://github.com/TryQuiet/quiet/issues/519))

### Refactorings

* Use ack for CREATE_NETWORK and simplify
* Move Community model to the backend

### Fixes

* Allow JPEG and GIF files as profile photos ([#2332](https://github.com/TryQuiet/quiet/issues/2332))
* Fix issues with recreating general channel when deleted while offline ([#2334](https://github.com/TryQuiet/quiet/issues/2334))
* Fix package.json license inconsistency
* Fixes issue with reconnecting to peers on resume on iOS ([#2424](https://github.com/TryQuiet/quiet/issues/2424))
* Reorder the closing of services, prevent sagas running multiple times and close backend server properly

## [2.1.2]

### Refactorings

* Rename and reorganize frontend/backend events API
* Rename message retrieval events/sagas and use ack feature
* Rename LOAD_MESSAGES event and incomingMessages reducer
* Use socket.io ack for CREATE_CHANNEL event
* Introduce socket.io acknowledgements

### Fixes

* Fixes channel name creation logic
* Remove duplicate introduction messages once again
* Prevent channel creation with names that start with special character, then a hyphen
* Choose random ports for Tor services (iOS)
* Use consistent identicons for messages and profile
* Add retry ability to tor-control and misc tor-control fixes

## Other

* Upgraded React-Native to 0.73.2

## [2.1.1]

### Fixes

* Make sure address of the inviting peer is in the invitation link
* Opening the mobile app with joining links has been corrected.

### Refactorings

* Remove unused backend events and state-manager event types

## [2.1.0]

### New features

* Added user profile feature.
* Updated old logo of Linux and Windows with rounded ones.

### Fixes

* Handle spaces in tor process path.
* Run tor process in shell.

### Refactorings

* Refactor registration service, replace promise waiting mechanism around certificate requests and help prevent duplicate username registration
* Removed SAVE_OWNER_CERTIFICATE event.
* Removed registrar reminders and rename LAUNCH_REGISTRAR.
* Removed unused SEND_USER_CERTIFICATE event.
* Removed unused SUBSCRIBE_FOR events.

## [2.0.1]

### Fixes

* Desktop UI console errors/warnings have been cleaned up.
* The channel context menu is now enabled for all users.
* A bug that impersonated the channel creation message due to the removal of the username has been fixed.
* Large file downloads are now slower but steadier.
* The username changing form has been fixed.
* Push notifications runtime permission is now requested on Android.
* Users joining a community will no longer receive multiple "welcome" messages.
* Users sharing the same nickname now have different profile images.

## [2.0.0]

### Breaking changes

* To let users join when the owner is offline we made changes that broke backwards compatibility, so you will need to create a new community and re-invite members. Need help migrating? [help@quiet.chat](mailto:help@quiet.chat)

### New features

* Users can join a community when its owner is offline. This was a big one!
* Desktop and mobile users can send markdown messages. (Thanks again @josephlacey!)
* Desktop users can now export chats to a text file. (Thanks @rajdip-b!)

### Improvements

* Prettier message loading indicator on mobile
* Better descriptions of the joining process
* Validation of community metadata and certificates
* A real iOS launch screen (so long, "Powered by React Native"!)
* A nice splash screen on mobile until the joining/creating screens are ready
* Clearer autoupdate language in the update modal, so users know that the app will update on restart

### Fixes

* Mobile apps should no longer crash on restart.
* Joining community no longer gets stuck on "initiating backend modules."
* Invalid peer addresses in peer list are now filtered out, and peer list is updated in localdb.
* Peers now dial new users without having to restart.
* Up/down arrows are now working properly inside channel input. (Thanks @josephlacey!)
* Long messages are no longer truncated in channelInput component.
* Users can change between "join community" and "create community" screens without errors about a missing required field.
* On iOS, there's more weird empty space between the input field and the soft keyboard.
* The UI for users already in a community joining a new community is no longer misleading, so users will not accidentally leave a community by opening a new invite link.
* Desktop settings now open the "invite" tab by default, as they were meant to.
* We now initialize electron-store after setting appData to prevent creating an empty "Quiet" data directory.

### Notes

* Quiet now labels duplicate unregistered usernames
* Quiet shows an full-screen warning for duplicate registered usernames, since these should never happen and indicate a potential compromise.
* For authenticating connections, Quiet now uses libp2p's [Pre-shared Key Based Private Networks](https://github.com/libp2p/specs/blob/master/pnet/Private-Networks-PSK-V1.md) instead of X.509 certificates so peers can connect before registering.

## [2.0.3-alpha.16]

* Fix: mobile app crashing on restart

* Refactor: backend, storage module - extracting OrbitDB as another provider, refactor of  CertificatesRequestsStore, CommunityMetadataStore, CertificatesStore as Nest providers, store tests adjustments,  file structure

## [2.0.3-alpha.15]

* Fix: construct all stores before initializing them - initializing community metadata store sets metadata in certificates store

* Fix: joining community stuck on "initiation backend modules"

* Add debug logs.

## [2.0.3-alpha.14]

* Add community metadata validation.

* Move community metadata to separate store.

## [2.0.3-alpha.13]

* Initialize electron-store after setting appData to prevent creating empty "Quiet" data directory

* Fixed UI for Update Modal

* Fixed username taken logic

* Add test-case in e2e multiple test for using username taken modal

## [2.0.3-alpha.12]

* Better descriptions of the joining process

* Update custom deps repositiries (upload-s3-action, ipfs-pubsub-peer-monitor)

* Add certificates validation.

* Move certificates to separate store.

* Move csrs to separate store.

* Fix saveUserCsr saga to trigger only if user csr is absent in user slice.

* Send an info message immediately after a user joins the community

* Feature: add functionality to export chat to text document in desktop version

## [2.0.3-alpha.6]

* Fix: filter out invalid peer addresses in peer list. Update peer list in localdb.

* Fix: dial new peers on CSRs replication

## [2.0.3-alpha.5]

* Fix network data proceeding when using custom protocol multiple times #1847

* Backward incompatible change: use pre shared key as connection protector in libp2p. Add libp2p psk to invitation link

* Removed code responsible for data translation from channel address to channel id from state manager transforms and storage service

## [2.0.3-alpha.1]

* Temporarily hiding leave community button from Possible impersonation attack

## [2.0.3-alpha.0]

* Filter CSRs - remove old csrs and replace with new for each pubkey

* Fixed mobile bugs - joining by QR code and not showing username taken screen for user who has unique name

* Use context menu for information about unregistered username instead screen

* Shorter dots-placeholder for invite link

* Display a shorter invite link on a mobile

* Removed registration attempts selector and corresponding usage.

* Revert adjusting bootstrap scripts for developing on Windows

* Channel input - replaced ContentEditable with textarea

* Fix - up/down arrows now work properly inside channel input (textarea)

## [2.0.1-alpha.2]

* UI layer for taken usernames for desktop and mobile

* Change nickname for taken username

* Map messages sent before changing username

* Update registrar service to match new registration flow.

* Add possible impersonation attack UI for desktop and mobile

* Fix truncated long messages in channelInput component

* Unblock mobile e2e tests

* Prettify loading component on Chat screen (mobile)

* Running Chromatic tests for forked PRs

* Added e2e test for user joining community when owner is offline. Improved e2e tests

* Bump github actions/* to versions using node16

* Project can now be bootstraped on Windows (powershell)

* Placeholder(...) for community name

* No unregistered/duplicated label for system messages

## [2.0.0-alpha.11]

* Customize Launch Screen on iOS

* Suspends certain websocket events until backend becomes fully operative (faster and dumber frontend).

* Replaced greying out inputs with splash screen on joining/creating screens.

* Fixes empty space between chat's input and a soft keyboard on iOS devices.

* Changed registration process - user connects to the libp2p network directly instead of using registrar. Invitation link format changed. User csr is now saved to database.

* Fixed android stucking on username registration screen introduced in previous alpha.

* Added creator username to initial channel message.

* Fixed bug with changing joining community/create community screens with required field.

* Fixed bug with displaying incorrect default settings tab.

* Replaced source of publicKey in sendMessage saga to CSR

* Labels for unregistered and duplicate usernames with modals

* Fixed LoadingPanel useEffect bug.

* Use csrs instead of certificates as a source of user data

* Integration state manager layer with UI layer(desktop and mobile)

* Clarify autoupdate language in update modal to let users know that the app will update on restart.

* C4 for Quiet architecture. Context and Container diagrams.

* Invite tab as default in settings

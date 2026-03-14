# DreamLog — Todo

## Done
- [x] PDS running (Docker locally, Kamal on VPS)
- [x] App View (Hono + SQLite, firehose + polling)
- [x] Lexicons: dream, like, comment, follow
- [x] Feed abstraction (recent, following, author feeds)
- [x] Real-time WebSocket (firehose → appview → client)
- [x] Expo app: auth, compose, feed, detail, profile, search, user lists
- [x] Infinite scroll
- [x] Optimistic updates (TanStack Query)
- [x] Image attachments (pick, camera, compress, upload)
- [x] Profile avatars (via app.bsky.actor.profile interop)
- [x] Follows / unfollows
- [x] Comments
- [x] Session persistence (AsyncStorage)
- [x] Swipeable feed tabs (Following / Everyone)
- [x] FAB compose button (hides on scroll)
- [x] Heart bounce animation on like
- [x] Deployed: PDS, App View, landing site (Kamal, Hetzner)
- [x] EAS Android APK build
- [x] Landing page at dreamlog.na47.io

## Bugs to fix
- [ ] Keyboard overlaps action bar in compose + comment input (works in Expo Go with resize mode but needs testing in native build — may need react-native-keyboard-controller)
- [ ] Handle resolution sometimes shows DID tail instead of handle on first load
- [ ] White flash on screen pop — freezeOnBlur should help, needs testing in native build

## v1 — Next
- [ ] Push notifications (expo-notifications + device tokens)
- [ ] Invite codes (PDS has this built in)
- [ ] Tags (user-chosen, on compose screen)
- [ ] Unlike (delete like record)
- [ ] Delete dream / comment
- [ ] Edit profile (display name)
- [ ] Proper app icon + splash screen
- [ ] TestFlight (need $99 Apple dev account)

## v2 — Fun
- [ ] LLM auto-classification of dreams
- [ ] More feeds (Fever Dreams, Nightmares, Trending)
- [ ] Trending tags
- [ ] Typing indicators on comments
- [ ] Floating heart animations (need native build for reanimated)
- [ ] Shared element transitions (dream card → detail)
- [ ] Polish UI / dark mode

## Infra
- VPS: 49.12.221.148 (Hetzner cax11, ARM, €4.51/mo)
- PDS: https://dl-pds.na47.io
- App View: https://dl-api.na47.io
- Site: https://dreamlog.na47.io
- Deploy: `kamal deploy -c deploy/deploy.{pds,appview,site}.yml`
- APK build: `cd apps/mobile && eas build --platform android --profile preview`

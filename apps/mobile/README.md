# Dreamlog Mobile — iOS Build Guide

## Prerequisites

- **macOS** with **Xcode** installed (including iOS SDKs)
- **Apple Developer account** (needed for signing)
- **Node.js** and **pnpm** installed
- **CocoaPods**: `brew install cocoapods`

## Setup

From the repo root:

```bash
pnpm install
```

## Generate the iOS project

```bash
cd apps/mobile
npx expo prebuild --platform ios
```

This creates the `ios/` directory.

## Configure signing

Open the Xcode workspace:

```bash
open ios/mobile.xcworkspace
```

In Xcode:
1. Select the **mobile** target
2. Go to **Signing & Capabilities**
3. Check **Automatically manage signing**
4. Select your **Team** (your Apple Developer account)
5. Update the **Bundle Identifier** if needed (currently `com.dreamlog.app`)

## Build & run

Either from the command line:

```bash
npx expo run:ios
```

Or build directly from Xcode using the play button.

## Build for distribution (IPA)

In Xcode:
1. Set the scheme to **Release** (`Product > Scheme > Edit Scheme > Run > Release`)
2. Select **Any iOS Device** as the destination
3. `Product > Archive`
4. In the Organizer, click **Distribute App** and follow the prompts

## Notes

- The app points to production backend by default (`dl-pds.na47.io` / `dl-api.na47.io`)
- To change backend URLs, edit the env values in `eas.json` or set `EXPO_PUBLIC_PDS_URL` / `EXPO_PUBLIC_APPVIEW_URL` before building

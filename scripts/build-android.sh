#!/bin/bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export JAVA_HOME=/opt/homebrew/opt/openjdk@17
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH
export EXPO_PUBLIC_PDS_URL=https://dl-pds.na47.io
export EXPO_PUBLIC_APPVIEW_URL=https://dl-api.na47.io

cd "$(dirname "$0")/../apps/mobile"

echo "Building Android release APK..."
cd android && ./gradlew app:assembleRelease -x lint -x test --configure-on-demand --build-cache -PreactNativeArchitectures=arm64-v8a

if [ $? -eq 0 ]; then
  APK="app/build/outputs/apk/release/app-release.apk"
  echo ""
  echo "✅ Build complete: $(pwd)/$APK"
  echo "   Size: $(du -h $APK | cut -f1)"
  echo ""
  echo "Install with: adb install -r $(pwd)/$APK"
else
  echo ""
  echo "❌ Build failed"
fi

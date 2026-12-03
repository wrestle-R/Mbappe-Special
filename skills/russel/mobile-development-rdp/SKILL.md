---
name: mobile-development-rdp
description: Use for Android app work in Kotlin, Java, Expo, or React Native, including APK and EAS builds, emulator or USB testing, and skipped or failed Android releases.
---

# Mobile development RDP

- Use for Android changes, APK/EAS builds, emulator/USB testing and release recovery.
- Read [device rules](references/devices.md) before reserving/opening a device and [release recovery](references/releases.md) before tagging, dispatching or retrying.
- Identify repository, variant, package and source SHA; inspect existing CI/config first. Reuse a matching CI artifact for installation/preview.
- Build every Android variant in GitHub Actions. Kotlin, Java and bare React Native use the runner's Gradle wrapper and toolchain with relevant tests and lint. Expo submits remote EAS from Actions.
- No laptop Gradle/Android Studio builds, expo run:android or eas build --local fallback. Fix cloud blockers and report unavailable prerequisites.
- Verify EAS project, APK profile, signing and authorized Actions access without exposing credentials. Use native development builds for custom modules.
- Reserve the one-emulator slot across projects; check ownership. Use T3's current device tools and an available authorized phone or wait, without taking another session.
- Install the exact CI APK and verify changed flows, permissions and background or widget behavior as applicable. For relevant releases, test an in-place upgrade from the previous compatible public APK. Standalone React Native must open without Metro.
- Use semantic release increments, increasing versionCode and clean app-name/version APK filenames aligned with metadata/tag. Debug builds are testing artifacts, not releases.
- Publish only when authorized. Preserve the intended tag/commit through recovery; get explicit approval for a replacement version/tag when app source must change.
- Verify required jobs and the signed APK on the actual release/update channel; a skipped publisher or green run alone is incomplete.
- Report commit, run/attempt, APK, device evidence and gaps; add tag, release and EAS build ID where applicable.

---
name: mobile-development-rdp
description: Build, test or recover Android releases for Kotlin, Java, React Native or Expo apps using APKs, Gradle, EAS, emulators or USB devices.
---

# Mobile Development RDP

Identify the repository, source commit, package and build variant. Follow the
project's CI, remote EAS or local build policy. Reuse an exact matching artifact
for installation or preview.

## Build the APK

- **Kotlin or Java.** Use the Gradle wrapper and pinned toolchain. Run the
  affected tests and lint.
- **Expo or React Native.** Check the EAS project, APK profile, signing and
  authorized CI access without printing credentials. Use a native development
  build for custom modules.

Report access or quota limits. Do not bypass a cloud-only policy.

## Test the installed build

Read the [device rules](references/devices.md) before reserving or opening an
emulator or USB device. Check capacity and ownership across projects. Use the
host's supported tools and a free, authorized device.

Install the exact APK. Exercise changed flows, permissions, background behavior
and widgets as applicable. Launch standalone React Native builds without Metro.
For release upgrades, install over the previous compatible public version and
check that user data survives.

## Publish or recover a release

Use `tagged-release` for the shared tag and publication checks.

Read [release recovery](references/releases.md) before tagging, dispatching or
retrying. Require publication authorization. Match the semantic version,
increasing `versionCode`, APK filename and tag. Keep debug artifacts for
testing.

Preserve the intended tag and commit during recovery. If app source must change,
get explicit approval for a replacement version and tag. Verify required jobs
and the signed APK on the actual update channel. A skipped publisher leaves the
release incomplete.

Report the commit, run and attempt, APK, device checks and gaps. Include the
tag, release link and EAS build ID when applicable.

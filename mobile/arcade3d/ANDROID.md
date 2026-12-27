# Orbit Arcade • Android 39

Play Games is exposed by launch.android.ts only. The native activity serves the bundled library and the requested Play Asset Delivery packs from a local HTTPS origin, with network requests denied. Game saves use that origin's DOM storage and are separate from account and study XP.

The nine game modules share orbitcore. Vessel Dive and Plasma Guard also share orbitengine. The standalone APK intentionally includes all packs. Use separate Gradle invocations for bundleRelease and assembleRelease, as in android-release.yml. Do not measure the Play install from the sideload APK.

The Play packs are checked in. From this directory, pack.py accepts a directory containing the reviewed single-page Arcade export (index.html with authored chapterCases), plus the 3d/ Godot export. Recheck the split modules after changing the arcade template. Run the compiler and tutorial tests on changes.

## Signing and distribution checks

- Keep the GMCK signing secrets and upload alias. No credentials are in this change. The reference artifact is release-1055, v38. Run python3 mobile/arcade3d/verify_bundle.py app-release.aab on the *new* artifact. Verify the APK with apksigner verify --print-certs and check the same upload certificate. Play re-signs installs with its separate app-signing key.
- Confirm versionCode 39 has not already been consumed on any Play track before submitting. Verify an upgrade over Play v38 on an internal testing track. A sideload cannot validate this.
- Measure the Play base download before playing. Download a single game. Confirm no other game pack is installed. Test airplane mode, network interruption and retry, then launch both flight games and confirm the shared runtime downloads only once. Check saved scores after process death. Test low-memory devices and at least one mid-range Android with WebGL 2.
- No Play upload, website deployment or database modification is part of this branch.

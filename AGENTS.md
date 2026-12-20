# Apologia Sancta Feed release instructions

Use this dedicated android-local branch of DocHarry22/apologiasancta-ui for the separate Android Feed edition. Keep website changes on their own branches. Do not merge the entire release branch into main. Do not add GitHub Actions.

For each requested Feed update, start with the latest android-local tip, retain the application ID, signing fingerprint, data keys, theme overrides and lesson order. Keep all six destinations working under all four themes. Increase versionCode and versionName, build locally with the private Feed signing key, run the full checks, then publish the versioned APK, signed latest.txt and latest.sig, tests and matching source together. See publish.sh. Review changed paths, verify the release SHA and branch tip, and provide the APK and stable installer links. Keep the previous release intact if verification fails. No secrets, study exports, file grants or private media in Git.

The original Watch 0.7.1 installation uses a different signer. Preserve its separate JSON import path. Do not tell existing Watch users to uninstall. State Android-device checks separately from simulated checks.

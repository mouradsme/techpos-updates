# techpos-updates

TechPOS updates: installers and update manifests read by installed copies ([release `updates`](https://github.com/mouradsme/techpos-updates/releases/tag/updates)).

## Releasing

Actions › **Release** › Run workflow: choose the app, the version increment and the mode.

- **test** builds and signs everything, and leaves the files in a draft release of the private source repository. Customers receive nothing. Delete the draft when you are done with it.
- **publish** also commits and tags the version in the private repository, then puts the update here. Installed programs offer it from then on.

If a build fails, its log is attached to the draft in the private repository: this repository's runs are public, so they show no build output.

## Secrets

In Settings › Environments › **release** (usable from `main` only):

| Secret | Value |
|---|---|
| `SOURCE_TOKEN` | a fine-grained token limited to the private source repository, with **Contents: Read and write** |
| `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | the existing update signing key and its password. A new key would be refused by every installed program. |
| `PME_CAISSE_ACTIVATION_API_KEY`, `PME_CAISSE_ACTIVATION_LICENSE_SECRET` | TechPOS Caisse only |
| `ANDROID_KEYSTORE`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | optional: without them there is no release APK |

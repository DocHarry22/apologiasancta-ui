#!/usr/bin/env bash
# Prepare an already built and checked release. Does not upload any secrets.
set -euo pipefail
cd "$(dirname "$0")"
BT="${BT:-${ANDROID_SDK_ROOT:?}/build-tools/36.0.0}"
keys="${APOLOGIA_KEY_DIR:-$HOME/.apologia-feed-signing}"
read -r code version < <(python3 - <<'PY'
from xml.etree import ElementTree
m=ElementTree.parse("AndroidManifest.xml").getroot()
print(*(m.get('{http://schemas.android.com/apk/res/android}version'+k) for k in ['Code','Name']))
PY
)
apk="ApologiaSancta-$version.apk"
"$BT/apksigner" verify --print-certs "$apk" |grep -Fx "Signer #1 certificate SHA-256 digest: $(cat signer.sha256)"
"$BT/aapt" dump badging "$apk" |grep -F "package: name='za.co.docheng.apologiasancta.feed' versionCode='$code' versionName='$version'"
printf '%s %s %s\n' "$code" "$version" "$(sha256sum "$apk"|cut -d' ' -f1)" > latest.txt
openssl dgst -sha256 -sign <(openssl pkcs12 -in "$keys/local.p12" -passin "file:$keys/pass" -nocerts -nodes) -out latest.sig latest.txt
openssl dgst -sha256 -verify <(sed -n '/^-----BEGIN PUBLIC KEY-----/,/^-----END PUBLIC KEY-----/p' install.sh) -signature latest.sig latest.txt

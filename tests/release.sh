#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
BT="${BT:-${ANDROID_SDK_ROOT:?}/build-tools/36.0.0}"
prior="${1:-ApologiaSancta-0.12.0.apk}"
read -r code ver digest < latest.txt
apk="ApologiaSancta-$ver.apk"
test "$(sha256sum "$apk"|cut -d' ' -f1)" = "$digest"
mkdir -p .build/test
for f in "$prior" "$apk";do
 "$BT/apksigner" verify --verbose --print-certs-pem "$f" > .build/cert.log
 grep -Fq 'Verified using v2 scheme (APK Signature Scheme v2): true' .build/cert.log
 grep -Fq 'Verified using v3 scheme (APK Signature Scheme v3): true' .build/cert.log
 grep -Fxq "Signer #1 certificate SHA-256 digest: $(cat signer.sha256)" .build/cert.log
 "$BT/aapt" dump badging "$f" > .build/report.log
 grep -Fq "package: name='za.co.docheng.apologiasancta.feed'" .build/report.log
 grep -Fq "launchable-activity: name='za.co.docheng.apologiasancta.local.MainActivity'" .build/report.log
 if [[ $f == "$prior" ]];then
   old=$(sed -n "s/^package: .*versionCode='\\([0-9]*\\)'.*/\\1/p" .build/report.log)
   sed -n '/^-----BEGIN CERTIFICATE-----/,/^-----END CERTIFICATE-----/p' .build/cert.log >.build/prior.pem
 else
   grep -Fq "versionCode='$code' versionName='$ver'" .build/report.log
 fi
done
echo "PASS Feed signing certificate, v2 + v3 verification, launcher, package and build $old → $code"
src=src/za/co/docheng/apologiasancta/local
java -m jdk.compiler/com.sun.tools.javac.Main -d .build/test "$src"/{VersionRule,Release,ReleaseClient}.java tests/ReleaseChecks.java
java -cp .build/test za.co.docheng.apologiasancta.local.ReleaseChecks .build/prior.pem "$old"
python3 - "$prior" "$apk" <<'PY'
import zipfile,sys
a,b=[zipfile.ZipFile(f) for f in sys.argv[1:]]
if 'assets/graph.js' in a.namelist(): assert a.read('assets/graph.js')==b.read('assets/graph.js')
for path in ['assets/quiz.js','assets/tower.js','assets/debate.js','assets/progress.js','assets/watch.js','assets/cases.js','assets/shorts.js','assets/feed.js']:
    assert a.read(path)==b.read(path),path
for apk in [a,b]:
    assert b'apologia.sancta.local.v1' in apk.read('assets/app.js')
    assert all(key in apk.read('classes.dex') for key in [b'formation',b'passed',b'mostPassed',b'watch_v1',b'https://appassets.androidplatform.net/index.html'])
print("PASS Unchanged study origin, profile, lesson ledger and Watch data keys. Static APK comparison only.")
PY

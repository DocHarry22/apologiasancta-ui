#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
SDK_ROOT="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Android/Sdk}}"
BT="${BT:-$SDK_ROOT/build-tools/36.0.0}"
APK="${1:-ApologiaSancta-0.13.0.apk}"
mkdir -p .build/test
"$BT/apksigner" verify --verbose --print-certs "$APK"
"$BT/zipalign" -c 4 "$APK"
"$BT/aapt" dump badging "$APK" |grep -E "^(package|sdkVersion|targetSdkVersion|launchable-activity|uses-permission):"
"$BT/dexdump" -a "$APK" > .build/dex.txt
test "$(grep -c 'VISIBILITY_RUNTIME Landroid/webkit/JavascriptInterface;' .build/dex.txt)" = "$(grep -c @JavascriptInterface src/za/co/docheng/apologiasancta/local/MainActivity.java)"
python3 - "$APK" <<'PY'
import zipfile,sys,re,hashlib
from pathlib import Path
apk=Path(sys.argv[1])
with zipfile.ZipFile(apk) as z:
    assert z.testzip() is None and 'classes.dex' in z.namelist()
    files=[f for f in Path('assets').rglob('*') if f.is_file()]
    for f in files: assert z.read(f.as_posix())==f.read_bytes(),f
    html=z.read('assets/index.html').decode()
    for ref in re.findall(r'(?:src|href)="([^"#]+)"',html):
        assert 'assets/'+ref in z.namelist()
    assert all(not n.endswith(('.py','.p12','.jks')) for n in z.namelist())
    print('PASS DEX bridge and all',len(files),'embedded assets match the source')
    print('APK SHA-256',hashlib.sha256(apk.read_bytes()).hexdigest())
PY
node tests/duel_bank.cjs >.build/Duel.java
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -d .build/test src/za/co/docheng/apologiasancta/local/{Bank,Game,Lan,Progress,VersionRule,MediaLink}.java .build/Duel.java tests/CompetitionChecks.java tests/Checks.java tests/UpgradeChecks.java tests/MediaChecks.java
java -cp .build/test za.co.docheng.apologiasancta.local.Checks
java -cp .build/test za.co.docheng.apologiasancta.local.CompetitionChecks
for script in assets/*.js;do node --check "$script";done
java -cp .build/test za.co.docheng.apologiasancta.local.UpgradeChecks
java -cp .build/test za.co.docheng.apologiasancta.local.MediaChecks
node tests/test.cjs
node tests/adviser.cjs "$APK"
if [[ ${JOURNEY_UI:-0} == 1 ]];then node tests/desk_ui.cjs "$APK" "${DESK_CAPTURE:-}";fi
if [[ ${JOURNEY_UI:-0} == 1 ]];then node tests/graph_ui.cjs "$APK" "${GRAPH_CAPTURE:-}";fi
if [[ ${JOURNEY_UI:-0} == 1 ]];then node tests/journey_ui.cjs;node tests/competition_ui.cjs;fi
node tests/feed.cjs
node tests/test_views.cjs
node tests/test_motion.cjs ${2:-}
python3 tests/check_media.py "$APK"
echo 'Tests run on a development machine. Android installation, hardware and physical Wi-Fi were not tested.'

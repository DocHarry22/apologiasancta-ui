#!/usr/bin/env bash
# Maintainer release command. Run in a dedicated android-local checkout with your own local Git auth.
set -euo pipefail
cd "$(dirname "$0")"
test "$(git branch --show-current)" = android-local || { echo 'Use android-local'; exit 1; }
case "$(git remote get-url --push origin)" in
 https://github.com/DocHarry22/apologiasancta-ui|https://github.com/DocHarry22/apologiasancta-ui.git|git@github.com:DocHarry22/apologiasancta-ui.git) ;;
 *) echo 'Unexpected remote'; exit 1;;
esac
git fetch origin android-local
test "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" || { echo 'Reconcile the remote before releasing'; exit 1; }
git diff --cached --quiet || { echo 'Commit or unstage existing staged work first'; exit 1; }
read -r old oldver _ < <(git show HEAD:latest.txt)
read -r code version < <(python3 - <<'PY'
from xml.etree import ElementTree
m=ElementTree.parse("AndroidManifest.xml").getroot()
print(*(m.get('{http://schemas.android.com/apk/res/android}version'+k) for k in ['Code','Name']))
PY
)
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && $code =~ ^[1-9][0-9]{0,8}$ && $version != "$oldver" ]] && ((code>old)) || { echo 'Increase the manifest version name and code.'; exit 1; }
apk="ApologiaSancta-$version.apk"
if git cat-file -e "HEAD:$apk" 2>/dev/null;then echo 'Use a new version';exit 1;fi
bash build.sh "$apk"
bash check.sh "$apk" --draw | tee CHECKS.txt
bash release.sh
bash tests/release.sh "ApologiaSancta-$oldver.apk" |tee -a CHECKS.txt
bash tests/installer.sh |tee -a CHECKS.txt
git add -u -- assets res src tests licenses media AndroidManifest.xml README.md AGENTS.md CHECKS.txt install.sh build.sh publish.sh check.sh release.sh latest.txt latest.sig
git add -- "$apk"
if git ls-files --others --exclude-standard assets res src tests licenses media | grep .;then
 echo 'Review new source files, add them explicitly and commit the reviewed release.';exit 1
fi
if git diff --cached --name-only |grep -Ei '(\.p12|\.pem|\.jks|\.keystore|\.key|(^|/)(pass|\.env))$';then exit 1;fi
git commit -m "Release Apologia Sancta Feed $version"
git push origin HEAD:refs/heads/android-local
test "$(git rev-parse HEAD)" = "$(git ls-remote origin refs/heads/android-local | cut -f1)"
echo "Published $apk"

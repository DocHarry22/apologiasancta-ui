#!/usr/bin/env bash
# Mock the network and Android Intent boundary only. Exercise real metadata and cryptographic checks.
set -euo pipefail
export FIXTURE="$PWD"
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
export PREFIX=$tmp HOME=$tmp/home PATH="$tmp/bin:$PATH"
mkdir -p "$tmp/bin"
cat > "$tmp/bin/curl" <<'EOF'
#!/usr/bin/env bash
set -eu
while [[ $1 != https://* ]];do shift;done
file="${1##*/}"
[[ $1 == https://raw.githubusercontent.com/DocHarry22/apologiasancta-ui/android-local/* && $2 == -o ]]
cp "$FIXTURE/$file" "$3"
if [[ $file == "${BAD:-}" ]];then printf 'changed' >> "$3";fi
EOF
cat > "$tmp/bin/termux-open" <<'EOF'
#!/usr/bin/env bash
set -eu
test "$2" = --content-type && test "$3" = application/vnd.android.package-archive
cmp "$4" "$FIXTURE/$(basename "$4")"
echo "$1" >> "$HOME/events"
EOF
chmod +x "$tmp"/bin/*
bash install.sh >/dev/null
test -x "$PREFIX/bin/sancta"
bash "$PREFIX/bin/sancta" --share >/dev/null
bash "$PREFIX/bin/sancta" --download >/dev/null
read -r code version hash < latest.txt
for f in latest.txt latest.sig "ApologiaSancta-$version.apk";do
 if BAD=$f bash install.sh >/dev/null 2>&1;then exit 1;fi
done
echo "$((code+1))" >"$HOME/.local/share/apologia-feed/last"
if bash install.sh >/dev/null 2>&1;then exit 1;fi
test "$(cat "$HOME/events")" = $'--view\n--send'
cmp "ApologiaSancta-$version.apk" "$HOME/.local/share/apologia-feed/ApologiaSancta-$version.apk"
echo 'PASS Installer bootstrap, saved command, share and download modes, rejection of altered manifest, signature, APK and older version. Network and Android intents simulated.'

#!/data/data/com.termux/files/usr/bin/bash
# Apologia Sancta Feed · verified Android installer / updater
set -euo pipefail
umask 077
base=https://raw.githubusercontent.com/DocHarry22/apologiasancta-ui/android-local
die(){ printf '%s\n' "$*" >&2; exit 1; }
: "${PREFIX:?Run inside Termux}"
case "${1:-}" in
 --share|--download|"") ;;
 --link) echo "https://github.com/DocHarry22/apologiasancta-ui/tree/android-local"; exit 0;;
 *) die 'Usage: sancta [--share | --download | --link]';;
esac
command -v curl >/dev/null || pkg install -y curl
command -v openssl >/dev/null || pkg install -y openssl-tool
command -v termux-open >/dev/null || pkg install -y termux-tools
home="$HOME/.local/share/apologia-feed"
mkdir -p "$home"
tmp=$(mktemp -d "$home/.grab.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
fetch(){ curl --proto '=https' --proto-redir '=https' --max-time 200 --retry 3 -fsSL "$base/$1" -o "$tmp/$2"; }
cat >"$tmp/key" <<'KEY'
-----BEGIN PUBLIC KEY-----
MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAkSUVZ2XMYfUGTIWWQf+B
B6pMgiE89vCgrfvi04aBGha8Gyff/WgVc9PtBYnAC3/yEBKJrg/rOAwlxjRjchfJ
MkNyJ6rrRYJV14+nCRYd3EjHxSwKfdkIfjt5/YCB6N3Z3bcMdq4p601UtKO1LUFK
IHzbtzOYElublOPjNGSkRUU29nQ0teC7UskDeBSbsB1/Y1sqQGNPbkT329aLBBPj
FJDLKtoWI4tlAQn4APOcobuj8ggaEk3oMrEX7PAjV/kL3KeQGb/FYuYLFyP5RCbx
7eC8WTj1qnNRn9FySX79LFuaWw+EIX6Qmaco/2IVMMZrPbgCDKT0ujfBBTH3fmwl
u7dhfqO2vBo9eOIb+9HGrk7tw2WHG9z4GPOje2ArmTYn5OebXFIPSDZw2BA/8WMm
Bq3gaSJm2f00XQ0OySb08bgfCc6uSAM7YDdCDen6lxgtvBL5b5tlprC+wLqezfxY
bt6GkXFD9d7gWxTrV6bHVNvzSxyzws0kOq31UB/QbTvHAgMBAAE=
-----END PUBLIC KEY-----
KEY
echo 'Looking up the current Apologia Sancta Feed release…'
fetch latest.txt manifest
fetch latest.sig sig
[[ $(wc -c <"$tmp/sig") -eq 384 ]] || die "Invalid release signature length."
openssl dgst -sha256 -verify "$tmp/key" -signature "$tmp/sig" "$tmp/manifest" >/dev/null || die 'Unable to verify this release. No changes made.'
read -r code version hash extra < "$tmp/manifest"
[[ $code =~ ^[1-9][0-9]{0,8}$ && $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && $hash =~ ^[0-9a-f]{64}$ && -z $extra ]] || die 'Invalid release manifest.'
last=0
if [[ -f $home/last ]];then read -r last <"$home/last";fi
[[ $last =~ ^[0-9]{1,9}$ ]] && ((code>=last)) || die 'A newer release was previously downloaded. Retry later.'
file=ApologiaSancta-$version.apk
echo "Downloading $file"
fetch "$file" incoming
printf '%s  %s\n' "$hash" "$tmp/incoming" | sha256sum -c - >/dev/null || die 'Download did not match the signed file. Retry later.'
mv -f -- "$tmp/incoming" "$home/$file"
printf '%s\n' "$code" > "$tmp/last"
mv -f -- "$tmp/last" "$home/last"
echo "Verified $home/$file"
self=${BASH_SOURCE[0]:-}
target="$PREFIX/bin/sancta"
if [[ -f $self && ! -e $target && ! -L $target ]];then
 install -m 700 "$self" "$target"
 echo 'Next time run sancta. To share, run sancta --share.'
fi
case "${1:-}" in
 --share) termux-open --send --content-type application/vnd.android.package-archive "$home/$file";;
 --download) ;;
 *) echo 'Keep the original Apologia Sancta installed. Confirm Install for Feed, or Update for a newer Feed version.'
 termux-open --view --content-type application/vnd.android.package-archive "$home/$file";;
esac

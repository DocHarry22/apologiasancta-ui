#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export LC_ALL=C.UTF-8
: "${ANDROID_SDK_ROOT:?}"
jar="${JAR:-$ANDROID_SDK_ROOT/platforms/android-36/android.jar}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/classes"
cp -R src res AndroidManifest.xml "$tmp"
node tests/duel_bank.cjs >"$tmp/src/za/co/docheng/apologiasancta/local/Duel.java"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath "${BT:-$ANDROID_SDK_ROOT/build-tools/36.0.0}/core-lambda-stubs.jar:$jar" -d "$tmp/classes" $(find "$tmp/src" -name '*.java')
for js in assets/*.js tests/*.cjs;do node --check "$js";done
echo 'PASS JavaScript syntax checked in assets and tests'
lint_tool(){
 if [[ -n ${LINT_CLASSPATH:-} ]];then
  java -Xmx800m -XX:ActiveProcessorCount=3 -cp "$LINT_CLASSPATH" com.android.tools.lint.Main "$@"
 else
  lint "$@"
 fi
}
cd "$tmp"
lint_tool --version
lint_tool --offline --exitcode --quiet --sdk-home "$ANDROID_SDK_ROOT" --sources src --resources res --classpath classes .

# Apologia Sancta Feed · Android

[Download the signed APK](https://raw.githubusercontent.com/DocHarry22/apologiasancta-ui/android-local/ApologiaSancta-0.11.0.apk) · [Current release record](latest.txt) · [Test results](CHECKS.txt)

## Stage 11 · Private competition

Choose **Quiz → Host a room → Match format**. Everyone uses the same trusted private Wi-Fi. Other players choose **Join quiz** and enter the host address and code. The host keeps Feed open. Use Feed 0.11.0 or later on both sides for new formats. Classic and clip quizzes keep their existing flow.

| Original roadmap item | Available in this build | Boundary |
| --- | --- | --- |
| Private rooms, cross-level competition and matchmaking | Title pairs sort 2–20 players by lesson title, preserving join order for ties. Adjacent players face each other, with a separate overall room board. Odd groups wait for another player. | This matches within one invitation room. Title is a local progress claim. There is no verified skill rating. |
| Timed challenges and daily tournaments | Daily cup draws one repeatable set per room tier and host UTC date at lobby creation or rematch. Each correct pick earns 100 points. The first valid submission locks. Ties share rank. | A private replayable cup has no public prize or one-entry guarantee. The 30-second deadline uses elapsed time. |
| One-on-one debate | Two people select replies to the same eight prompts in one of eight cases. Each correct decision earns 100. Reviews show the source and reasoning. | The [build step](tests/duel_bank.cjs) uses the existing simulator’s common model-answer path for fairness. Solo branching, scoring, clarity, charity and recall stay independent. No live text or voice chat. |
| Victory, seasons and achievements | Winners get a trophy animation subject to motion preferences. My season shows wins, best score and local badges for first win, five wins and a perfect round. | Up to 100 completed competition results per device in the current UTC month. Stored separately from study backups. No course credit or currency. |
| Ranked queue, public rooms, global standings and official tournaments | Deferred. No shared service, accounts, public room or remote participant was used. | Requires trusted identities, authoritative results, reviewed and published question revisions, audit records and moderation. The bundled cases remain practice drafts. |

The [room engine](src/za/co/docheng/apologiasancta/local/Game.java) owns the deck, deadline, points and seat assignments. A competition allows one seat per guest address. A host may remove a lobby player and block that address for this room. Join attempts and commands have separate limits. An interrupted join can retry with the same nickname and invitation while the app retains the pending request. After joining, the session ticket supports temporary interruptions on the original address. Ending the host process ends the room. Keep addresses and codes private. Traffic remains unencrypted and a modified peer can misreport progress. These controls are for trusted practice.

### Release checks

Stage 10 base [fbc8770](https://github.com/DocHarry22/apologiasancta-ui/commit/fbc877090194632970fce140c606258c33a499e0). The previous [release inventory](https://github.com/DocHarry22/apologiasancta-ui/blob/fbc877090194632970fce140c606258c33a499e0/STAGE10.sha256) applies at that revision only.

[Source inventory](SOURCE.sha256) · [Current hashes](STAGE11.sha256) · [Host checks](CHECKS.txt) · [Simulated upgrades](MIGRATION.txt) · [Native evidence and pending checks](EMULATOR11.txt)

Verify with `sha256sum -c SOURCE.sha256 && sha256sum -c STAGE11.sha256`. The source inventory covers the manifest, Java, assets, resources, licences, media sources, scripts and tests. The signing material stays outside this tree. The Android recovery pass stopped during the system control. No Stage 11 native installation or physical Wi-Fi pass is claimed.


## Stage 10 · Debate Simulator

Open **Quiz → Debate simulator**, choose an opponent and pick a case. You can also enter from a lesson, a saved case or the interactive tower. The same simulator handles a new conversation, a v0.9.0 conversation and a saved review.

| Practice position | Specific question | Starting point |
| --- | --- | --- |
| Protestant, using a Reformed confession | Peter, justification or intercession | [Westminster 25, 11 and 21](https://www.opc.org/wcf.html) |
| Muslim | What do the sources say about Jesus’ death? | [Qur’an 4:157–158](https://quran.com/4/157) and 1 Corinthians 15 |
| Atheist | Was belief in Christ’s divinity invented in 325? | [Ignatius, Ephesians 18](https://www.newadvent.org/fathers/0104.htm) |
| Jehovah’s Witness | Does John 17:3 exclude the Son? | John 17 and John 20, with the Witness reading linked in the case |
| Historical heresies | A reconstructed Arian argument about the Son | Colossians 1 and CCC 241–242 |
| Biblical sceptic | How does Jeremiah’s description apply to a modern decoration? | Jeremiah 10 and Luke 2 |

The examples are authored practice positions. A person may disagree with the example assigned to their group. Source notes, alternative replies and the reasoning behind each mark are available offline. Opening an original external document needs a connection.

### Assessment

The original exchange still earns up to 3 points. Select **Complete assessment** after the follow-up to add five choices. The scorecard gives up to 8 points across seven criteria. Argument strength earns one point for a responsive opening and one for selecting evidence that answers the actual branch question. Logical consistency earns one for the follow-up. Biblical accuracy, historical evidence, Catholic doctrinal accuracy, clarity and charity each earn one. Open any score row to see the supporting reason and source. The [charity check](https://www.vatican.va/content/catechism/en/part_three/section_two/chapter_two/article_8/iii_offenses_against_truth.html) asks you to give the other person a fair hearing. Writing a reply remains an ungraded, temporary rehearsal. Practice leaves lesson scores, titles and multiplayer results unchanged.

The device saves answer indices after each choice. The original best out of 3 stays separate. The first, strongest and eight most recent completed assessments are retained per case, with duplicates counted once. Reopen a case to reconstruct the exchange, inspect missed evidence and retry. A separate one-question recall exercise opens 24 hours after the first saved assessment, using the device clock. A JSON export includes these records and recall. Merging preserves an unfinished local exchange if both copies have work in progress.

### Interactive Home and debate practice

- Tap a tower gate to see the lesson, its requirements and any title or room it awards. Continue opens your actual next lesson. Revisit any passed gate without changing your record. Use the arrows or swipe up to explore higher levels, down to return. On short screens use the arrows so the page can scroll. Tap the numbers for the full list or **My level** to re-centre.
- Choose **Home → Debate** for the current topic, or **Quiz → Debate simulator** to choose among eight cases. Pick a reply, defend it with a source and handle the follow-up. The Peter case branches into the personal commission, confession of faith and succession. Compare the [historical testimony](https://www.newadvent.org/fathers/0103303.htm) with [Catholic teaching](https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_const_19641121_lumen-gentium_en.html) and [Westminster 25.6](https://www.opc.org/wcf.html).
- These are scripted offline study drafts. Reference summaries work offline. Opening original sources needs internet. Each case saves the current round and best completed result. Reopen from Saved, the case, Learn or Quiz. JSON backups include this progress. Debate practice never grants lesson credit. Pass both lesson questions to advance.
- The simulator follows the Quiz appearance. Home keeps its own appearance. To repeat the mobile simulation, install Playwright and run `CHROME=/path/to/chromium node tests/journey_ui.cjs`.

## Updating directly from Feed

Feed 0.8.1, 0.9.0 and 0.10.0 users can follow the steps below. For 0.8.0, install 0.11.0 from the link above or run `sancta`. Choose **Update** and leave the existing app installed. The earlier 0.7.1 Watch app uses separate storage and a different key. See the transfer instructions below if you still use Watch.

1. Tap the Home bell or palette, then **App updates → Check updates**. No folder selection or Termux setup is required.
2. When a newer signed version is available, save unfinished work and tap **Download & install**. Watch the progress bar or cancel. Checking contacts only the android-local GitHub release branch.
3. If prompted, allow installs from **Apologia Sancta Feed**, return and confirm **Update** in Android. If you leave during download, reopen App updates and choose **Install update**. After a restart, check again to find a verified cached file.
4. Use **Local APK folder** only if you want separate notifications for files already on the phone.

A release must have a valid signature from the installed Feed certificate and a higher Android version code. Feed checks the exact APK digest, application ID, version name, code and certificate before it gives Android a temporary read grant. It has no silent-install path. See [Android installation permissions](https://developer.android.com/reference/android/content/pm/PackageManager#canRequestPackageInstalls()).

## Watch and compete

Use **Watch → Open swipe feed**. Swipe up for another argument. Tap the picture to pause, seek with the slider or choose Unmute. The eight original 35-second videos are captioned and have instrumental music. Reduced motion starts videos paused and disables automatic advance.

- **Sources** opens the Catholic answer, the opposing position and the references. Select Full case for evidence and the argument map.
- **Practise** lets you type a response, compare it with a model answer, tackle the follow-up and take a two-question quiz.
- **Compete** opens a four-question mixed-level room for the clip topic. One host and at least one guest need the app on the same trusted private Wi-Fi network. Use a nickname. The host gives guests the displayed IPv4 address and room code. Guests choose **Quiz → Join quiz**. Room traffic uses unencrypted local TCP on port 28765. Correct answers score 100 points. Keep the host running. Matches do not award lesson credit.
- **Watch → Add media** accepts your Android files, direct HTTPS MP4, WebM, MP3 or M4A URLs and supported public YouTube, Instagram and TikTok links. Attach one of the eight study cases to enable its quiz. Added media opens on tap. Provider restrictions, codecs and network availability affect playback. Use Open original when embedding is restricted. Your list and notes stay local.

## Moving from Watch 0.7.1

**Keep the old app installed.** The earlier signing key was unavailable. Feed is a separate installation with its own signing key. Open the old app, choose **Palette → Profile and backup → Export**, then install Feed. In Feed choose **Palette → Profile and backup → Restore**, select your own JSON file, leave the lesson checkbox selected and tap **Merge backup**. Check the count and title on Home. Lower counts never reduce your progress. The export transfers study notes, study bookmarks, practice scores, appearance and the lesson count. Personal Watch lists, media, playback history and live rooms stay in the old app. Only import a backup you trust. The local lesson count is self-reported.

## Install or update from Termux

Paste this once. It uses only Termux storage and opens Android’s package installer. Approve the system install prompt for this app.

```bash
pkg install -y curl && curl -fsSL https://raw.githubusercontent.com/DocHarry22/apologiasancta-ui/android-local/install.sh -o "$HOME/sancta-install.sh" && bash "$HOME/sancta-install.sh"
```

After the first successful download, run `sancta` for the latest Feed APK. Run `sancta --share` for the Android share menu, `sancta --link` for this branch link, or `sancta --download` to keep a verified APK without launching the installer. The script leaves an existing unrelated executable named sancta untouched. In that case use `bash "$HOME/sancta-install.sh"`.

The installer verifies the signed release metadata with the embedded public key, checks the APK SHA-256 and refuses older releases than its last successful download. It never uninstalls apps or clears storage. The initial script is trusted via GitHub HTTPS. To verify that bootstrap independently, compare its SHA-256 against `24540502f40c025d0d0d3a5d16cb114aa8337dbb01c54556866aff00689659d5`. Android enforces the signing identity for [subsequent updates](https://developer.android.com/google/play/app-updates).

## Maintainers

Use this standalone **android-local** branch only for Feed. It does not share an application ID with the web project’s wrapper. Keep the branch separate from main. The supported package is `za.co.docheng.apologiasancta.feed`. The public signing fingerprint is in `signer.sha256`. Never put a signing key or password in Git.

Build locally using JDK 21, Android SDK platform and Build Tools 36, Python 3, Node.js 20+, FFmpeg, OpenSSL and `@napi-rs/canvas` for the optional Canvas tests. Export `ANDROID_SDK_ROOT` and set `APOLOGIA_KEY_DIR` to the private directory containing local.p12 and pass outside the repository. Run from the checkout root.

```bash
bash build.sh ApologiaSancta-0.11.0.apk
JOURNEY_UI=1 bash check.sh ApologiaSancta-0.11.0.apk --draw
bash release.sh
bash tests/release.sh ApologiaSancta-0.10.0.apk
bash tests/installer.sh
node tests/watch_ui.cjs
node tests/migration.cjs ApologiaSancta-0.10.0.apk ApologiaSancta-0.11.0.apk
```

The most recent release is identified by `latest.txt` and its detached signature. The current installer resolves that record each time. For subsequent releases increment both manifest version fields and update the README direct download and build example. Run `bash publish.sh` to build, verify, commit and push from an authenticated local checkout. It requires a matching remote branch tip and refuses a different signing key. Review any new untracked source before publishing. No background service, paid hosting or GitHub Actions is needed. New changes appear after a maintainer publishes a release.

`node media/render.cjs` regenerates the eight movies from the original illustrated assets, captions and score. The [source list](assets/cases.js) includes Scripture, Catechism, primary objections and historical material. See the [migration results](MIGRATION.txt). Reproduce with `node tests/migration.cjs /path/to/ApologiaSancta-0.7.1.apk ApologiaSancta-0.11.0.apk`.

**Test limits** — Development tests cover the APK signature, packaged videos, rendering logic, storage migration and local game engine. The separate browser layout test requires Chromium and Playwright. Update downloads used simulated transport with the real signed APK. Physical installation, Android permission dialogs, actual Android gestures and playback, live embeds, real Termux prompts and two-phone Wi-Fi were not verified.

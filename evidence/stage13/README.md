# Stage 13 · Research desk

Development review · 21 December 2026 · Feed 0.13.0 (15)

[Signed review APK](../../ApologiaSancta-0.13.0.apk) · [SHA-256 manifest](../../STAGE13.sha256) · [Build record](BUILD.txt) · [Host checks](../../CHECKS.txt) · [Migration](../../MIGRATION.txt) · [Native gates](../../EMULATOR13.txt)

The parent is [Stage 12, build 14](https://github.com/DocHarry22/apologiasancta-ui/commit/c30833c490d0c34001ee08d9c4bbc0054095cc9d). Its Git tree was a428eb88298e374ffd10076f432e6611de9f14f2. Its APK and source manifests were checked before editing. The review package remains za.co.docheng.apologiasancta.feed. See [signer fingerprint](../../signer.sha256). Stable android-local remains [build 13](https://github.com/DocHarry22/apologiasancta-ui/commit/d21530e2abaffb87cdd55b1a612951af4da22ba6). Installing a review consumes a higher version code, so an older stable build cannot serve as its next in-place update.

## How to use it

In Research, tap **Ask** or select **Research this objection** under a node. Try “Compare interpretations of John 17:3”. Open the matched case, expand a reference and follow **View in graph**. The Graph link in the header returns to the starting node. For a different case try “Is salvation by works?” or check “CCC 1998”. A reference outside the catalogue, such as “CCC 9999”, should give no match.

| Roadmap item | Implementation and scope |
| --- | --- |
| Research objections | The [local adapter](../../assets/adviser.js) ranks the eight existing paths with BM25, topic cues and intent rules. It asks for clarification on uncertain matches. It can miss a paraphrase or retrieve a related question. Check the displayed case title. |
| Evidence-backed responses | Answers assemble the graph's editorial text and linked evidence. Intent determines which section opens first. Catholic doctrine, a Catholic reading, other groups' positions, practice objections, historical witnesses and limits are labelled separately. The source of an objection need not endorse the rebuttal. |
| Lesson and quiz drafts | Each case yields a seven-part lesson and two questions matching a source to a summary. Expand the answer for the source. Drafts stay outside the curriculum, scores and competitions. |
| Reference verification | Exact titles and supported verse or Catechism ranges resolve only inside the pinned graph. Unknown explicit locators stop the lookup. Mixed passages without a common case are flagged. This checks catalogue membership and connections. Quotation accuracy, truth and live availability require human review. |
| Editorial queue | The [desk](../../assets/desk.js) stores one entry per case and draft kind. Open an entry and scroll to the end to mark it checked, request revision, reopen or remove it. The queue regenerates the full draft from its case. An individual check has no publication authority. |
| Daily reports | **Today** compiles event counts for up to 30 active local dates and shows the current backlog. A match counts a case selection, including direct opens. Blocked and empty inputs are excluded. Reports are generated on device without background searches or email. |

## Evidence and isolation

The [case bank](../../assets/cases.js) and [graph](../../assets/graph.js) are unchanged. The [Stage 12 source review](../stage12/SOURCES.md) and [inventory](../../tests/graph-sources.json) cover 45 entries pointing to 40 HTTPS destinations. This pass compared them offline. No fresh HTTP checks or automatic browsing. The graph has 117 nodes and 391 directed relationships. Its serialized snapshot is checked against SHA-256 758760efffee974772ddc7a85e0fc0fa09ca3113dc07ef8963375e2b8a17f899 before research starts. A changed edition needs review and a new pin. The hash detects drift under trusted app code.

This is extractive research assistance. It uses no generative model, new service, paid inference or account. The adapter accepts the packaged graph and plain text. It returns known IDs and fixed sections. It has no tool execution or network capability. Input screening adds another layer. It cannot substitute for isolation. No question is interpolated into markup, stored by Feed or sent to a provider. External originals are still available by explicit action in the existing graph.

The separate local key as.research.desk.v1 holds the edition, topic IDs, draft types, statuses, local dates and counters. Queued topics reveal study interests to anyone with device access. The queue and counts stay outside existing profile exports. Incompatible records are left untouched and a storage failure makes desk changes temporary. Existing progress, competitions and notes use their existing paths.

## Verification

- [Engine tests](../../tests/adviser.cjs) load the APK in a restricted VM. They check 112 sections and 378 reference associations including repeated ones, 16 quiz keys, exact titles, range errors, altered evidence, ambiguous matches, unsupported input and injection probes.
- [Desk tests](../../tests/desk_ui.cjs) use APK assets in host Chromium with a simulated bridge and off-origin routing blocked. Synthetic private values probe disclosure, writes and network calls. Checks cover keyboard disclosure, control names, 44 px minimum dimensions, reload, review states, corrupted storage, quota failures and a modified graph.
- [Regression](../../CHECKS.txt) covers byte comparison of packaged assets, graph navigation, eight lessons, tower, debate, Watch, private loopback matches, update identity, corrupted downloads and the simulated installer. [Migration](../../MIGRATION.txt) uses scripts from signed APKs and synthetic data. There were 2,025 simulated upgrade scenarios and 324 backup merges. Native storage, installer and Wi-Fi remain open.
- [Baseline lint](BASELINE-LINT.txt) flagged two API level calls in a helper and the legacy Back override. The API 33 dispatcher now sits directly under its version guard. Only the API 26–32 fallback carries a GestureBackNavigation suppression. Both paths use the same existing handler. [Android lint](../../LINT13.txt) reports 0 errors and 20 warnings covering resource lookup, WebView JavaScript, text localization, unused resources, icon shape and data extraction rules. Verify gestures on Android.
- Direct host tools included OpenJDK 21, Android API 36 and Build Tools 36, lint 8.13.2, Node 24.24.0, Chromium 148 and Playwright 1.62.1. See [local commands](../../README.md#stage-13-review-checks). No Actions run, outside participants or stable release.

## Host screenshots

Captured at 412 × 915 CSS pixels from the signed review's embedded UI. Larger-text checks ran in each theme at 320 × 640, 360 × 780, 412 × 915, 768 × 1024 and 915 × 412. These images show Chromium with synthetic state. No native interaction is implied.

| Galaxy · Ask | Galaxy · Compare views |
| --- | --- |
| ![Question and graph suggestions](galaxy.png) | ![Attributed views on John 17](compare.png) |
| **Manuscript · Answer** | **Galaxy · Evidence** |
| ![Catholic response](manuscript.png) | ![Expanded source summary](citation.png) |
| **Tower · Lesson** | **Arena · Quiz** |
| ![Lesson learning goal](tower.png) | ![Quiz draft with key](arena.png) |
| **Editorial queue** | **Daily report** |
| ![Three review states](queue.png) | ![On-device counters](report.png) |

# Apologia Graph · Stage 12 review

**Feed 0.12.0 · Android build 14 · Review only**

The [Stage 11 base](https://github.com/DocHarry22/apologiasancta-ui/commit/d21530e2abaffb87cdd55b1a612951af4da22ba6) is Feed 0.11.0, build 13. This development branch contains a separate review build and signed test metadata. The app’s update channel still reads android-local. No stable update was published for this review. If you install build 14, the updater will require a later higher build code to upgrade again.

[Review APK](../../ApologiaSancta-0.12.0.apk) · [Hashes](../../STAGE12.sha256) · [Checks](../../CHECKS.txt) · [Migration](../../MIGRATION.txt) · [Source register](SOURCES.md) · [Android checks](../../EMULATOR12.txt)

## Walkthrough

1. Open Research. Use the book button to choose one of eight topics or an entry in the historical timeline. Search for a person, doctrine, question or a single verse such as John 20:28.
2. Choose a node to centre it. Page through the links below the map or switch to List. In 2D drag to pan, in 3D drag to rotate. Pinch or use the zoom controls. Arrow keys also move the graph. The centre button resets the camera. Escape exits full screen.
3. Choose a step number for the full study path. The adjacent button follows the next step. A topic leads through claim, objection, Catholic reply, counterargument, qualification, reasoning check, historical context and comparison.
4. Use Evidence for offline notes and external originals. Use Links for the direction, rationale, attribution and source of a connection. A document can appear in more than one path. Follow a related topic, open the full case or practise the same debate.
5. Use **+** to save the exact node and topic in a named collection. The bookmark still saves the entire case. Open Saved to revisit or remove individual entries. The study export includes the graph selection, mode and up to 24 named collections. Import merges same-name collections and suppresses duplicate entries. A merge exceeding the collection limit is rejected.

## Evidence from the packaged assets

The following 412 × 915 captures come from Chromium loading the extracted signed APK assets. A simulated Android bridge handled the test profile. They cannot establish Android WebView behaviour. The collection name with angle brackets is intentional input for an escaping check.

| Galaxy · argument map | Manuscript · historical context |
|---|---|
| ![Galaxy graph](galaxy.png) | ![Manuscript history](manuscript.png) |

| Sacred Tower · reasoning check | Arena · text navigation |
|---|---|
| ![Tower reasoning check](tower.png) | ![Arena list](arena.png) |

[Timeline](timeline.png) · [Source](source.png) · [Relationship inspector](relationship.png) · [Compare views](compare.png) · [Collection](saved.png)

## Data and boundaries

The existing [Research map](../../assets/research.js) consumes a [local graph](../../assets/graph.js) built from the same eight lesson cases. Its 117 nodes comprise eight topics, 64 argument and study nodes and 45 citation entries. There are 391 directed relationships, including citation links. Graph source metadata distinguishes Scripture, councils, Church Fathers, Catholic teaching, historical testimony and other traditions’ own texts. Historical dates identify witnesses and decisions. Where a first origin cannot be established, the guide gives documented context. Objections and counterarguments are practice paraphrases. Reasoning checks test inferences without attributing a fallacy to a whole community. All editorial links remain study drafts.

The packaged tests cover graph integrity, identifiers, keyboard and touch controls, list navigation, text enlargement at 320 px, all four appearances, collection persistence and HTML escaping. The [URL register](SOURCES.md) was reviewed separately against public texts. The browser test checks the rendered links against that inventory without following them. Android assistive technology, colour perception and hardware interactions require separate testing. No new account, service, hosted graph or public room is involved.

See [the direct test commands](../../README.md#stage-12-review-checks) and the [graph harness](../../tests/graph_ui.cjs).

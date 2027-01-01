# Contribute a Home preset

For chat templates follow [Workshop responses](responses/README.md#verification-and-compatibility) instead. Do not edit Home catalogs.

**English** · [Русский](translations/CONTRIBUTING.ru.md) · [Neron Workshop](README.md)

Copy an example from [presets](presets/) into `presets/<id>.json`. Keep published IDs intact. Run `node catalog-v2.mjs` once after editing the sources. Include the generated [index and pages](catalog/v2/) in the same PR. Leave `catalog.json` unchanged for older phones. If another submission lands first, regenerate from the updated `main` with your source changes, not your old generated pages.

Use fictional data. Do not submit personal notes, chat history, credentials, logs, user profiles, screenshots containing personal information or assets you do not have permission to distribute.

## Where files belong

Put reusable layer templates in [widgets](widgets/), example layouts in [scenes](scenes/) and built-in character descriptions in [mascots](mascots/). Use plain JSON. A scene references templates by ID; the phone catalog must contain the expanded layers, **not** references. The tests compare every example against its catalog entry. New catalog-only proposals remain valid while reviewers decide which examples to feature.

## Catalog v2

Each source contains a single expanded preset (up to 3900 UTF-8 bytes when compact). The generator preserves published order, appends new IDs, increments `revision` and writes up to eight presets per page (32 KiB). Home reads the index and requested pages from one commit. The total is no longer limited to one page.

- **Preset IDs:** Start with a lowercase ASCII letter. Use up to 23 more lowercase ASCII letters, digits or underscores. The `local_` prefix is reserved for personal copies.
- **Preset fields:** Provide a nonblank `title` of up to 40 characters, a `sky` (`twilight`, `night`, `rose` or `aurora`) and a `layers` object with 1–12 widgets.
- **Layer IDs and field names:** Start with an ASCII letter, then use ASCII letters, digits, hyphens or underscores, up to 32 characters in total. Do not use `constructor` or `prototype` as identifiers.

### Layers

Each layer has either `text` (up to 500 characters, not blank) or `sport` (`ball` or `hoop`), never both. Each preset can have at most one ball and one hoop.

| Field | Default | Rule |
| --- | --- | --- |
| `x`, `y` | `0`, `0` | Nonnegative offsets from the top-left corner of the safe area. |
| `w`, `h` | `60`, `16` | Width ≥ 8 and height ≥ 5. Keep `x + w` and `y + h` at or below 100. |
| `z` | `0` | Stacking order from −100 to 100. |

Use whole percentages of the safe area for position and size. Use an integer for `z`.

- **Live text:** In `text`, write a placeholder such as `{level}` and set `sources` to `{"level":"battery"}`. The phone supplies the value. Map up to eight fields to `time`, `clock`, `date`, `battery`, `charging`, `online` or `weatherC`.
- **State and actions:** The only allowed initial `state` is `{"stars":0}`. Do not reuse a state field as a source. Supported `action` values are `none` and `play`.
- **Interactions:** `interactions` may list up to 12 targets. Each must be another layer in the same scene or `@mascot`.

Do not include scripts, HTML, launch links, system dialogs, instructions for a model or requests to control devices.

## Test and submit

1. From the repository root, run `node --test catalog.test.mjs` with Node.js 22 or later. No dependencies are required.
2. Open a copy of the scenario on a compatible phone. Try every widget, end the scenario and check that the original desktop is unchanged. Report any checks you could not run.
3. Open a pull request describing the scenario, how to test it, who created it and the terms for using the materials. Automated validation does not replace human review.

If the format cannot express your idea, [search existing issues](https://github.com/mvsews/neron-workshop/issues) before [requesting a capability](https://github.com/mvsews/neron-workshop/issues/new?template=capability-gap.yml). Use a fictional example. Do not report security vulnerabilities in public issues.

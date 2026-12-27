# Contribute a Home preset

**English** · [Русский](translations/CONTRIBUTING.ru.md) · [Neron Workshop](README.md)

Start with a preset in [catalog.json](catalog.json). Add a new key under `presets`, keep existing IDs intact and increase `revision` above the value on `main`. If a published preset needs a fix, correct it and increase `revision` again. Never roll the number back.

Use fictional data. Do not submit personal notes, chat history, credentials, logs, user profiles, screenshots containing personal information or assets you do not have permission to distribute.

## Where files belong

Put reusable layer templates in [widgets](widgets/), example layouts in [scenes](scenes/) and built-in character descriptions in [mascots](mascots/). Use plain JSON. A scene references templates by ID; the phone catalog must contain the expanded layers, **not** references. The tests compare every example against its catalog entry. New catalog-only proposals remain valid while reviewers decide which examples to feature.

## Format 1

The catalog is a UTF-8 JSON file of at most 32 KiB. Set `format` to `1` and `revision` to an integer from 1 to 999999999. The catalog holds 1–16 presets.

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

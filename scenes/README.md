# Scenes

| Scene | What it combines |
| --- | --- |
| [Basketball](basketball.json) | A ball, a hoop and a pass to [the active mascot](../mascots/) |
| [Star hunt](stargazer.json) | Three independent counters |
| [Night desk](dashboard.json) | Date, time and battery level |
| [Training partner](training.json) | A clock and a rep counter |

The file name is the preset ID. Each layer names a [widget](../widgets/) by ID, not a path or URL. Place it with `x`, `y`, `w`, `h` and optional `z`. Interaction targets are other layer IDs in the same scene or `@mascot`.

These are authoring examples. Expand each `widget` into the fields from its template in [presets](../presets/). Never put file references in the phone catalog. Run `node catalog-v2.mjs` and then `node --test catalog.test.mjs` at the repository root to check that the examples and [pages](../catalog/v2/) agree.

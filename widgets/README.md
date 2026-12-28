# Widgets

Each file describes one reusable Home layer. A [scene](../scenes/) supplies its position, size, stacking order and interaction targets. For example, [Night desk](../scenes/dashboard.json) and [Training partner](../scenes/training.json) place the same [clock](clock.json) in different positions.

| Kind | Templates |
| --- | --- |
| Live information | [Clock](clock.json) · [Date](date.json) · [Battery](battery.json) |
| Tap counters | [Reps](reps.json) · [Blue star](star_blue.json) · [Gold star](star_gold.json) · [Nova](star_nova.json) |
| Basketball | [Ball](ball.json) · [Hoop](hoop.json) |

Use a source name, never a device reading. Counters start at zero. No code, URLs, personal notes or remote data feeds. See [catalog v2](../CONTRIBUTING.md#catalog-v2).

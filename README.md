# Neron Workshop

**English** · [Русский](translations/ru.md) · [Español](translations/es.md) · [Português (Brasil)](translations/pt-BR.md) · [Français](translations/fr.md) · [Deutsch](translations/de.md) · [简体中文](translations/zh-CN.md) · [日本語](translations/ja.md)

Turn your Neron Home screen into a basketball court, hunt for stars with your mascot, or set up a workout counter. Each preset opens a temporary copy of a desktop with its own background and widgets. End the scenario and you’re back on your original desktop, just as you left it.

## Browse the Workshop

| Collection | What you’ll find |
| --- | --- |
| [Widgets](widgets/) | Reusable clocks, counters, indicators and basketball equipment |
| [Scenes](scenes/) | Complete layouts that combine widgets and define how they interact |
| [Mascots](mascots/) | Neron’s profile and examples of how a scene can interact with the active character |

Home reads only the reviewed [catalog](catalog.json). It does not run files from these folders.

## Try a preset

On a compatible NeronOS phone, open **Home → Menu → Preset library**. The four built-in presets work offline.

| Preset | ID | Try this |
| --- | --- | --- |
| Basketball | `basketball` | Take a shot or pass the ball to your mascot. |
| Star hunt | `stargazer` | Tap different stars and watch their counters change. |
| Night desk | `dashboard` | Check the date, time and battery level at a glance. |
| Training partner | `training` | Tap the plus sign after each rep. |

To keep your setup, reopen the library **while the scenario is running** and save a copy. It includes the current widget state and stays on your phone. Choose **End scenario** to return to your desktop. A manual update check fetches only [catalog.json](catalog.json) from `main` via the GitHub API. It never uploads your scene.

## Share a preset

1. Start with an example in [the catalog](catalog.json). Add a new ID under `presets`, bump `revision` and use fictional data rather than exporting a personal scene.
2. Run `node --test catalog.test.mjs` from the repository root (Node.js 22+, no dependencies). Try each widget, then end the scenario and check that your original desktop is unchanged.
3. Open a pull request with testing steps, author credits and terms of use. Presets enter the catalog after review and merge. See the [contribution guide](CONTRIBUTING.md).

Missing a feature? [Search issues](https://github.com/mvsews/neron-workshop/issues) first, then [request a capability](https://github.com/mvsews/neron-workshop/issues/new?template=capability-gap.yml). Describe your goal, what’s missing and how to verify the result. **Issues are public.** Keep personal data, secrets and vulnerability reports out of them.

## Agents and assets

Format 1 supports text widgets, a ball and a hoop. Presets cannot run code or inherit agent permissions. See the [neron-agent protocol](AGENT.md). Publication on users’ behalf is not automatic.

Mascot models, executable widgets and licensed MVSE assets are outside format 1. A public repository does not grant permission to reuse third-party assets.

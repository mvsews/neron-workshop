# Coordinated themes · Home, awake lock screen and AOD

Use `router_guide(topic="widgets", theme="list")`, then request one ID as `theme`. This is a read-only plan, not an installer. [index.json](index.json) is the format 1 source; use one reviewed revision for all surfaces. Never execute downloaded code. New recipes need review and a matching agent snapshot. Never publish a personal desktop, device state or backup.

| ID | Home | Awake / ambient |
| --- | --- | --- |
| twilight | Date above, battery below | Centered violet clock, time only at night |
| aurora | Temperature and battery side by side | Mint and blue, weather and task progress when available while charging |
| midnight | Date at lower right | Monochrome, right aligned, minimal at night |
| rose | Decorative date and charge | Warm clock, mascot by day and next alarm at night |

Home keeps the global clock and mascot. Weather and alarms depend on existing data; do not enable location or set alarms. Compact Keyguard may show just the clock. The three profiles on each surface are independent, not interchangeable.

1. Confirm the requested scope. Explain that a full theme creates and selects a persistent desktop and replaces **six complete profile layouts**. Activation selects `auto` separately. Never infer permission to replace profiles from a request to browse or change one widget.
2. Before writing, check all required tools on the same unlocked Full phone. Read `nos_home_scene_get` (page `nos_home_scene_slice` if sliced), `nos_lockscreen_get` and `nos_aod_get`. Require available customization and readable original profiles and selections. If unsupported, offer a draft or separately agreed Home only. Stop for a temporary scenario, eight desktops, conflicting built-ins or an occupied ID. Reuse only a verified identical desktop via `nos_home_scene_switch`; otherwise agree on a free ID and change every matching desk reference. Keep previous active ID and profile state private for recovery. If sharing is forbidden, confirm `nos_home_presets` with `action=private, desk=home, value=""` before editing or stop.
3. `nos_home_scene_create` selects the new ID. `nos_home_scene_patch` takes `desk` and stringified `{sky}`; each `nos_home_layer_add` takes `desk`, layer ID and stringified layer. Check success and active ID after each write, then read back. Never reset, delete, or change global elements.
4. Skip unchanged profiles. Send each `nos_lockscreen_layout` or `nos_aod_layout` separately with `{profile, rows}`. Wait for the owner’s phone confirmation and check the corresponding `nos_lockscreen_status` or `nos_aod_status` with `request_id` until inner `data.status=done`; verify by reading again. Only for requested activation, use the matching `_profile` with `profile=auto` and the same checks. Do not change power, schedules or authentication.
5. Not atomic. Stop on rejection, conflicting edits or uncertain results. Report verified and pending surfaces separately. Never retry blindly. To restore on request, switch to the prior desktop and reapply only changed profiles and prior selections with the same checks, after checking for intervening changes. One undo cannot revert a theme. Only the host may propose eligible anonymous components; this does not publish a whole theme.

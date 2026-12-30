# Workshop responses · v1

**English** · [Русский](README.ru.md) · [Workshop](../README.md) · [Examples](examples.json)

Ask Neron to compare the storage and weight of two devices or show disk usage as bars. With a compatible agent, Open WebUI shows a self-contained HTML report. NeronOS Client 255 for dev11 introduces native cards: up to 3 rows in the assistant bubble, 8 in chat and all rows in the expanded view. Scroll wide tables horizontally. Reading aloud uses the summary. No WebView, device action, system update or public upload is needed to read a card. Both a compatible server and a compatible client are required; publishing this repository alone does not deploy either.

## Native response contract

`html_render` keeps the `:::neron-html` reference. Optional `workshop: 1` in its JSON advertises a native snapshot. Match `chat_id` to the open chat and validate the artifact UUID. Never follow URLs from the message. Authenticated clients request `GET /api/neron/v1/me/chats/{chat_id}/html-artifacts/{id}/workshop` on their configured origin. The response is JSON:

```json
{"type":"workshop_response","version":1,"title":"Storage","presentation":"auto","template":"bars","columns":["Disk","Used (%)"],"rows":[["System",72],["Archive",null]],"percent":true}
```

`type`, `version`, `title` (1–160 characters), `presentation`, `template`, `columns` and `rows` are required. The last three and optional `percent` follow [the v1 schema](v1.mjs). Treat all strings as plain text. No actions. `auto` lets the client choose compact (bubble), standard (chat) or expanded (on request). Unsupported or unavailable snapshots fall back to the summary or title. Keep a short spoken summary outside the reference. Never read the reference aloud.

## Authoring

For Neron agents with `html_preview.workshop` in Open WebUI. No phone, Home permissions or online catalog fetch. [Examples](examples.json) are fictional. [Source and tool schema](v1.mjs).

| Template | When to use | Rows |
| --- | --- | --- |
| `table` | Exact lookups | Text, numbers or null |
| `comparison` | Features across options | Feature label, then one cell per option |
| `bars` | Compare amounts in the same unit | Label and nonnegative number or null; zero baseline |

Pass one example as `workshop`, not as a JSON string. Use 2–8 headers with units, 1–100 equal-width rows, at most 300 characters per cell. For shares, use `percent:true` and percentage points on a fixed 0–100 scale. Missing is `null`, not zero. For time series, signed values or custom interactions use the regular HTML route instead. Keep simple answers in prose.

```json
{"title":"Занято на дисках","workshop":{"template":"bars","columns":["Диск","Занято (%)"],"rows":[["Система",72],["Архив",38],["Внешний",null]],"percent":true}}
```

Use `workshop` instead of `html`, `path`, `screenshot_groups` or `echarts`. Inspect the PNG and errors from `html_preview`. Fix and preview again if needed. Call `html_render` with only the returned `preview_id`, then include its exact block once after the summary. Do not invent IDs. Without Workshop support use a plain table or the standard HTML workflow. Never submit chat data to the public repository.

## Verification and compatibility

Test a table, a comparison and a bar chart containing both zero and a missing value. Confirm the same report opens from chat history. Labels are text, not markup. The server verifies the stored snapshot before returning it. If offline, signed out, denied access, or the snapshot has changed, keep the summary and do not retry with another account. Do not log credentials or report contents. Older HTML-only reports do not gain native cards retroactively.

To contribute, submit a PR with the renderer, schema, synthetic example and tests. Run `node --test responses.test.mjs` at the repository root. Check narrow and wide views in both themes. No external assets, scripts, raw markup from data or network access. Publishing a PR does not install code: the server bundles a reviewed snapshot. Keep v1 inputs compatible.

Do not regenerate the Home catalogs. New templates also need explicit support in consuming clients. Breaking changes require a new contract version and continued fallback for v1. Submit changes by reviewed PR, not the automatic Home preset publisher.

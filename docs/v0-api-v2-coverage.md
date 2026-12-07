# v0 Platform API v2 — integration coverage

**Target branch:** `staging/v0-sdk-integration`  
**Implementation commit:** `3cef2fd4ee51ca8ddd5c07f2b518b61ae5124f70`  
**Contract source:** [v0 SDK OpenAPI 2.0.0](https://github.com/vercel/v0-sdk/blob/main/packages/v0-sdk/openapi.json)  
**API base:** `https://api.v0.dev/v2`  
**Status:** inventory and migration plan only; no claim of full integration.

> Platform API v2 is documented by v0 as beta and subject to breaking changes. Pin the OpenAPI contract used for each implementation and re-run contract checks when it changes.

## Current repository state

- The application currently depends on AI SDK `5.0.0-beta.25`, `@ai-sdk/react` `2.0.0-beta.25`, Zod 3, Next.js 15.5.29 and React 19. The Groq provider pin was corrected from a non-existent `1.0.0-beta.6` to the published AI SDK 5 line `2.0.0-beta.6` so CI can resolve a fresh lockfile.
- `lib/v0.server.ts` now uses the official `v0@4.0.3` SDK with explicit server-side `V0_API_KEY` authentication.
- SDK-backed routes now cover chat creation, streaming messages, stream resume, and chat source files:
  - `POST /api/v0/chats` — create a chat.
  - `POST /api/v0/chats/{chatId}/messages` — stream a message through `messages.sendStream`.
  - `POST /api/v0/chats/{chatId}/resume` — resume through `chats.resume`.
  - `GET/PATCH /api/v0/chats/{chatId}/files` — read and update source files.
- The browser workspace still uses `@ai-sdk/react` and the app's `/api/chat` route. It does not yet call the v0 proxy routes. Generated-file API routes exist, but UI wiring is blocked until an application-user session and chat-ownership authorization model exists; exposing the shared proxy token in browser code is not acceptable. Preview proxy/UI integration is also pending an isolated preview-only origin and per-user authorization.
- The proxy currently uses a shared `V0_PROXY_TOKEN`. This authenticates a caller to the proxy, but is not a per-user authorization or chat-ownership model. Do not treat chat metadata as an access-control boundary.

## OpenAPI operation inventory

The checked-in upstream OpenAPI document reports 63 operations across 9 tags. The operation IDs and paths below are the contract inventory; each remains **not wired** unless listed in the current-state section above.

### Chats — 25 operations

| Method | Path | Operation ID |
|---|---|---|
| POST | `/chats` | `chats.create` |
| GET | `/chats` | `chats.list` |
| POST | `/chats/from-files` | `chats.createFromFiles` |
| POST | `/chats/from-zip` | `chats.createFromZip` |
| POST | `/chats/from-repo` | `chats.createFromRepo` |
| POST | `/chats/from-template` | `chats.createFromTemplate` |
| POST | `/chats/from-vercel-project` | `chats.createFromVercelProject` |
| POST | `/chats/from-vercel-project/async` | `chats.createFromVercelProjectWithMessageAsync` |
| POST | `/chats/stream` | `chats.createStream` |
| POST | `/chats/async` | `chats.createAsync` |
| GET | `/chats/{chatId}/artifacts/{artifactId}` | `chats.downloadArtifact` |
| POST | `/chats/{chatId}/template/sync` | `chats.syncTemplate` |
| GET | `/chats/{chatId}` | `chats.get` |
| PATCH | `/chats/{chatId}` | `chats.update` |
| DELETE | `/chats/{chatId}` | `chats.delete` |
| GET | `/chats/{chatId}/preview` | `chats.getPreview` |
| GET | `/chats/{chatId}/files` | `chats.getFiles` |
| PATCH | `/chats/{chatId}/files` | `chats.updateFiles` |
| GET | `/chats/{chatId}/files/download` | `chats.downloadFiles` |
| GET | `/chats/{chatId}/connect/status` | `chats.getConnectStatus` |
| POST | `/chats/{chatId}/restore-message` | `chats.restoreMessage` |
| POST | `/chats/{chatId}/duplicate` | `chats.duplicate` |
| POST | `/chats/{chatId}/deploy` | `chats.deploy` |
| POST | `/chats/{chatId}/vercel-project` | `chats.createVercelProject` |
| POST | `/chats/{chatId}/resume` | `chats.resume` |

### Messages — 9 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/chats/{chatId}/messages` | `messages.list` |
| POST | `/chats/{chatId}/messages` | `messages.send` |
| GET | `/chats/{chatId}/messages/{messageId}` | `messages.get` |
| POST | `/chats/{chatId}/messages/stream` | `messages.sendStream` |
| POST | `/chats/{chatId}/messages/async` | `messages.sendAsync` |
| POST | `/chats/{chatId}/messages/resolve` | `messages.resolve` |
| POST | `/chats/{chatId}/messages/resolve/stream` | `messages.resolveStream` |
| POST | `/chats/{chatId}/messages/resolve/async` | `messages.resolveAsync` |
| POST | `/chats/{chatId}/messages/{messageId}/stop` | `messages.stop` |

### Security Checks — 2 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/chats/{chatId}/security-checks/{checkId}` | `securityChecks.get` |
| POST | `/security-checks/` | `securityChecks.create` |

### Design Systems — 3 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/design-systems` | `designSystems.list` |
| POST | `/design-systems/import` | `designSystems.import` |
| DELETE | `/design-systems/{skillName}` | `designSystems.delete` |

### MCP Servers — 5 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/mcp-servers` | `mcpServers.list` |
| POST | `/mcp-servers` | `mcpServers.create` |
| GET | `/mcp-servers/{mcpServerId}` | `mcpServers.get` |
| PATCH | `/mcp-servers/{mcpServerId}` | `mcpServers.update` |
| DELETE | `/mcp-servers/{mcpServerId}` | `mcpServers.delete` |

### Pool Credit Limits — 7 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/pool-credit-limits/default` | `poolCreditLimits.getDefault` |
| PUT | `/pool-credit-limits/default` | `poolCreditLimits.setDefault` |
| GET | `/pool-credit-limits/members` | `poolCreditLimits.members.list` |
| PATCH | `/pool-credit-limits/members` | `poolCreditLimits.members.update` |
| GET | `/pool-credit-limits/members/{userId}` | `poolCreditLimits.members.get` |
| PUT | `/pool-credit-limits/members/{userId}` | `poolCreditLimits.members.set` |
| DELETE | `/pool-credit-limits/members/{userId}` | `poolCreditLimits.members.reset` |

### Settings — 4 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/settings/preview-hosts` | `settings.getPreviewHosts` |
| PUT | `/settings/preview-hosts` | `settings.setPreviewHosts` |
| PATCH | `/settings/preview-hosts` | `settings.appendPreviewHosts` |
| DELETE | `/settings/preview-hosts` | `settings.deletePreviewHosts` |

### Usage — 3 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/usage/summary` | `usage.getSummary` |
| GET | `/usage/events` | `usage.listEvents` |
| GET | `/usage/activity` | `usage.getActivity` |

### Webhooks — 5 operations

| Method | Path | Operation ID |
|---|---|---|
| GET | `/hooks` | `webhooks.list` |
| POST | `/hooks` | `webhooks.create` |
| GET | `/hooks/{hookId}` | `webhooks.get` |
| PATCH | `/hooks/{hookId}` | `webhooks.update` |
| DELETE | `/hooks/{hookId}` | `webhooks.delete` |

## Legacy v1 concepts

- **Projects:** deprecated as the organizing layer. Use chat metadata for grouping; it is not an authorization boundary.
- **Versions:** no v2 versions resource. Treat the chat as the workspace and messages as its history; use restore-message where the v2 contract supports it.
- **Integrations:** no standalone v2 integrations CRUD group. Inspect agent-action parts and use `messages.resolve`; actual Vercel project integration setup uses the Vercel API.
- **Deployments:** v2 exposes chat deployment and Vercel-project creation. Deployment history, logs, and lifecycle management belong to the Vercel Deployments API.
- **User, billing, rate-limit, and report APIs:** no corresponding top-level operation group is present in this v2 OpenAPI contract. Do not invent endpoints or silently map these to unrelated operations.

## SDK integration plan

1. Keep all v0 API credentials server-side. The official `v0@4.0.3` SDK is now pinned in `package.json`; the OpenNext validation workflow regenerates `pnpm-lock.yaml` on staging and commits it only after successful build/size checks.
2. The handwritten chat transport has been replaced by typed SDK calls for create, stream, resume, and files while preserving the app-owned proxy boundary and bearer-token validation.
3. Remaining OpenAPI v2 resource handlers are not yet implemented; this commit is the SDK core and Chat/Files foundation, not full 63-operation coverage.
4. UI wiring requires app-user sessions and per-chat ownership checks. The shared proxy token must never be shipped to the browser.
5. Preview integration requires an isolated preview-only origin on a different registrable domain, a safe browser session on that origin, and trusted-host configuration. Do not iframe generated code from the main app origin.
6. Add response schemas and contract tests for pagination, error mapping, SSE snapshots/deltas/final events, cancellation/resume, and chat ownership.
7. Keep deploy and Vercel-project creation operations unavailable. No deployment action is exposed by this implementation.

## Verification status at audit time

- `pnpm install --frozen-lockfile`: **passed** on GitHub Actions for the audited commit.
- Next.js compilation: **passed**, then build failed during ESLint because `components/chat-client.tsx:82` contains an unescaped apostrophe (`react/no-unescaped-entities`). This is a presentation-only lint fix.
- The OpenNext validation workflow also failed in its validation job at the same lint rule; TypeScript checking completed before lint.
- No local Codespaces run was available during this audit. No v0 API integration tests or live authenticated API calls were run.
- No Preview/Production deployment was performed.

## References

- [Platform API v2 migration guide](https://v0.app/docs/api/v2/guides/migrating-from-v1-to-v2)
- [Platform API v2 streaming reference](https://v0.app/docs/api/v2/reference/messages/send-message-streaming)
- [Preview proxy guide](https://v0.app/docs/api/v2/guides/accessing-previews)
- [Official v0 TypeScript SDK](https://github.com/vercel/v0-sdk)

# v0 Platform API v2 — integration coverage

**Target branch:** `staging/v0-sdk-integration`  
**Audited commit:** `fbe285a04fdf5712d608b1a405b861cf440e6eba`  
**Contract source:** [v0 SDK OpenAPI 2.0.0](https://github.com/vercel/v0-sdk/blob/main/packages/v0-sdk/openapi.json)  
**API base:** `https://api.v0.dev/v2`  
**Status:** inventory and migration plan only; no claim of full integration.

> Platform API v2 is documented by v0 as beta and subject to breaking changes. Pin the OpenAPI contract used for each implementation and re-run contract checks when it changes.

## Current repository state

- The application currently depends on AI SDK `5.0.0-beta.25`, `@ai-sdk/react` `2.0.0-beta.25`, Zod 3, Next.js 15.5.29 and React 19.
- `lib/v0.server.ts` is a handwritten fetch wrapper for `https://api.v0.dev/v2`; it is not using the official `v0` SDK package.
- Existing server routes cover three v2 operations at the transport level:
  - `POST /chats` — create a chat.
  - `POST /chats/{chatId}/messages/stream` — stream a message.
  - `POST /chats/{chatId}/resume` — resume a chat stream.
- The browser workspace currently uses `@ai-sdk/react` and the app's `/api/chat` route. It does not yet call the v0 proxy routes. Preview and generated-file browsing are explicitly marked as not connected.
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

1. Keep all v0 API credentials server-side. Use the official `v0` SDK package from `vercel/v0-sdk`; never import the authenticated client into a browser bundle.
2. First add the SDK only after dependency installation can regenerate and validate `pnpm-lock.yaml`. Do not hand-edit lockfile entries.
3. Replace the handwritten transport incrementally with typed SDK calls while preserving the app-owned proxy boundary and request validation.
4. Add typed server handlers by resource group. Start with chats/messages, then files/preview, followed by MCP servers/hooks, design systems/security checks, settings/usage/credit limits.
5. Add response schemas and contract tests for request validation, pagination, error status mapping, SSE snapshots/deltas/final events, cancellation/resume, and chat ownership.
6. Connect the UI to the app-owned v0 routes only after authentication/authorization is defined. Preview must use the server-side preview-token proxy flow; never expose the v0 API key or preview token to the browser.
7. Keep deployment actions disabled in the UI and API integration tests unless separately approved; v2 chat deployment triggers a Vercel deployment.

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

# Publishing the CloudSketch AI VS Code extension

Everything here is ready except one thing only you can do: create a publisher ID and put it in `package.json`.

## 0. Try it first (2 minutes)

1. In VS Code: Extensions view → `…` menu → **Install from VSIX…** → pick `cloudsketch-ai-0.1.0.vsix`.
2. Run **CloudSketch AI: Set API Token** and paste a `csk_…` token.
3. Open Copilot Chat → **Agent** mode → tools picker: CloudSketch AI's 4 tools should be listed.
4. Ask: "Draw a C4 container diagram of a React app, Node API and Postgres." You should get Mermaid code and an edit link.

(The test copy carries a placeholder publisher. That's fine for a local install.)

## 1. Add the folder to the repo

Put this whole folder in the cloudsketch-mcp repo as `vscode-extension/` (leave out `node_modules/`, `out/` and the `.vsix`; `.gitignore` already does that).

```
cd cloudsketch-mcp
cp -r /path/to/vscode-extension ./vscode-extension
git add vscode-extension
git commit -m "Day N: Feature 1 Add VS Code extension for the MCP server"
git push
```

- N is today's calendar-day number in your Day count; if you already made Feature commits today, use the next Feature number.
- The root `package.json` has a `files` list, so the npm package stays the same size; the extension folder isn't published to npm.
- When you change the server later, run `npm run sync-server` inside `vscode-extension/`. It copies `../server.mjs` and `../lib.mjs` into `vscode-extension/server/`. Then bump the extension's version and `CHANGELOG.md`.

(A separate repo works too: then run `npm run sync-server -- /path/to/cloudsketch-mcp` and change `repository` and `bugs` in `package.json`.)

## 2. Create a Marketplace publisher

1. Go to https://marketplace.visualstudio.com/manage and sign in with a Microsoft account (use the one for webadmin@cloudsketchai.com if you have it).
2. **Create publisher**. Pick an ID, for example `cloudsketchai`. It's permanent and appears in the extension's address.
3. Open `vscode-extension/package.json` and replace `REPLACE-WITH-PUBLISHER-ID` with that ID. Commit it:
   `git commit -am "Day N: Fix 1 Set Marketplace publisher ID"`

## 3. Create a publishing token

1. Go to https://dev.azure.com, sign in with the same Microsoft account, and create an organization if asked (any name).
2. User settings (top right) → **Personal access tokens** → **New Token**.
3. Organization: **All accessible organizations**. Scopes: **Custom defined** → **Marketplace** → tick **Manage**. Pick an expiry date.
4. Copy the token. Keep it out of the repo.

## 4. Publish to the VS Code Marketplace

```
cd vscode-extension
npm ci
npm test                      # starts the bundled server and checks its tools
npx vsce login <publisher-id> # paste the token from step 3
npx vsce publish
```

`vsce publish` compiles, packages and uploads. The listing appears within a few minutes at
`https://marketplace.visualstudio.com/items?itemName=<publisher-id>.cloudsketch-ai`.
People find it by searching the Extensions view for "architecture diagram", "C4", "ERD", "Mermaid" or "CloudSketch".

Later releases: bump `version` in `package.json`, add a line to `CHANGELOG.md`, then `npx vsce publish` (or `npx vsce publish patch` to bump and publish in one go).

Optional, later: verify the domain cloudsketchai.com on the publisher page so the listing gets the blue "verified" tick.

## 5. Publish to Open VSX (Cursor, Windsurf, VSCodium)

Cursor and other VS Code forks install from Open VSX, not the Microsoft Marketplace.

1. Sign in at https://open-vsx.org with GitHub.
2. Link an Eclipse account and accept the Open VSX publisher agreement when it asks (on your profile page).
3. Profile → **Access Tokens** → generate one.
4. Create the namespace once, with the same ID as your Marketplace publisher, then publish:

```
cd vscode-extension
npx ovsx create-namespace <publisher-id> -p <open-vsx-token>
npx vsce package
npx ovsx publish cloudsketch-ai-<version>.vsix -p <open-vsx-token>
```

Cursor and other forks may not load MCP servers that an extension registers (not confirmed for Cursor yet). If the tools don't appear there, users add the server through `~/.cursor/mcp.json` as the main README shows. The Open VSX listing still helps people find CloudSketch.

## What's inside

| Path | What it is |
|---|---|
| `src/extension.ts` | Registers the MCP server with VS Code, stores the token in secure storage, adds the commands |
| `server/` | Unchanged copy of `server.mjs` and `lib.mjs` from cloudsketch-mcp 0.1.0 |
| `scripts/sync-server.mjs` | Copies the server in from the repo root |
| `scripts/smoke-test.mjs` | `npm test`: starts the bundled server and checks `initialize`, `tools/list` and the no-token answer |
| `images/icon.png` | 256×256 icon. Swap in your logo at the same size if you prefer (keep the file name) |
| `README.md` | The Marketplace listing page |

The token is never written to settings. Discovery stays non-interactive, as VS Code's MCP guide asks: the token comes from the **Set API Token** command or the one-time welcome message after install.


# CloudSketch AI: Architecture Diagram Generator

Generate accuracy-tested architecture, database and process diagrams from **GitHub Copilot Chat** in VS Code. Describe your system in plain English and get Mermaid code back, plus a link that opens the diagram in the [CloudSketch AI](https://cloudsketchai.com) editor, where you can restyle it and export it to PowerPoint, Word, PNG, SVG, PDF or draw.io.

This extension adds the CloudSketch AI MCP server to VS Code for you. There's no JSON to edit and nothing else to install.

## Get started

1. Install the extension.
2. Get a free API token: sign in at [cloudsketchai.com](https://cloudsketchai.com/auth), open **Account → API tokens** and create one. It's shown once, so copy it. A free account comes with 20 credits to start, then 10 a month.
3. In VS Code, run **CloudSketch AI: Set API Token** from the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and paste the token. It's kept in VS Code's secure storage, never in your settings files.
4. Open Copilot Chat, switch to **Agent** mode, and check that the CloudSketch AI tools are ticked in the tools picker.

## Try asking

> Draw a C4 container diagram of our order service: React app, Node API, Postgres, Redis cache and Stripe.

> Make an ERD for a clinic booking system with doctors, patients, slots and payments.

> Show a sequence diagram of a user logging in with OAuth through Auth0, for managers.

> Draw an AWS deployment diagram for this repo's services.

> Open this Mermaid diagram in CloudSketch AI so I can export it to PowerPoint.

## Tools

| Tool | What it does | Credits |
|---|---|---|
| `generate_diagram` | Takes a description, a diagram type and an audience, and returns Mermaid code plus an edit link. | 1 (2 for C4, mind maps and technical sequence diagrams) |
| `open_in_cloudsketch` | Turns any Mermaid code into a link that opens it in the editor. The diagram travels inside the link and is not uploaded. | none |
| `check_credits` | Shows your plan and the credits left today and this month. | none |
| `list_diagram_types` | Lists the 18 types and what each is for. | none |

18 diagram types: C4 (context, container, component), cloud deployment, network, ERD, class, sequence, state, data flow (DFD), flowchart, swimlane, use case, user journey, quadrant, mind map, Sankey, data chart, gitgraph and Gantt.

The audience can be `technical` (the default), `managers` (plain words) or `investors`.

Without a token, `open_in_cloudsketch` and `list_diagram_types` still work.

How is it tested? Every diagram type is tested on fresh prompts, and the method and results are public: [cloudsketchai.com/benchmark](https://cloudsketchai.com/benchmark).

## Commands

| Command | What it does |
|---|---|
| CloudSketch AI: Set API Token | Saves or replaces your token |
| CloudSketch AI: Clear API Token | Removes the token from VS Code |
| CloudSketch AI: Get an API Token | Opens cloudsketchai.com to create one |

## Settings

| Setting | Default | Meaning |
|---|---|---|
| `cloudsketch.serverSource` | `bundled` | `bundled` runs the server included in this extension with VS Code's own Node.js. `npx` runs the latest `cloudsketch-mcp` from npm instead and needs Node.js 18+. |

## Requirements

- VS Code 1.101 or newer
- GitHub Copilot Chat with agent mode (or any other chat in VS Code that uses MCP tools)

If you already added `cloudsketch-mcp` to a `.vscode/mcp.json` file by hand, you can remove that entry, or you'll see the tools twice.

## Other editors and assistants

The same server works in Claude Desktop, Claude Code, Cursor and Windsurf. See [cloudsketch-mcp on GitHub](https://github.com/cloudsketchai/cloudsketch-mcp).

## Privacy

- Your description is sent to cloudsketchai.com to generate the diagram, the same as typing it on the website.
- `open_in_cloudsketch` sends nothing: it only builds a link.
- Your token stays in VS Code's secure storage and is only passed to the CloudSketch AI server process that VS Code starts.
- See the [privacy policy](https://cloudsketchai.com/privacy-policy).

## Support

support@cloudsketchai.com · [cloudsketchai.com](https://cloudsketchai.com) · [Report an issue](https://github.com/cloudsketchai/cloudsketch-mcp/issues)

MIT licensed.


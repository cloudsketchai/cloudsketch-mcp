# Changelog

## 0.1.1

- Bundles cloudsketch-mcp 0.1.1: a C4 diagram's "Open and edit" link now opens it as C4 in CloudSketch AI, not as a process flowchart.

## 0.1.0

- First release.
- Adds the CloudSketch AI MCP server (cloudsketch-mcp 0.1.0) to Copilot Chat agent mode, with no manual configuration.
- API token stored in VS Code's secure storage, with commands to set, clear and get one.
- Runs the bundled server with VS Code's own Node.js by default, or the npm package with `cloudsketch.serverSource: "npx"`.


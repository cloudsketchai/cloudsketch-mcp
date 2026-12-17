import * as vscode from 'vscode';

/** Must match contributes.mcpServerDefinitionProviders[].id in package.json. */
const PROVIDER_ID = 'cloudsketch-ai';
const SECRET_KEY = 'cloudsketch.apiToken';
const WELCOMED_KEY = 'cloudsketch.welcomed';
const TOKEN_PAGE = 'https://cloudsketchai.com/auth';

export function activate(context: vscode.ExtensionContext): void {
  const changed = new vscode.EventEmitter<void>();
  const version: string = context.extension.packageJSON.version ?? '0.0.0';

  // Discovery stays non-interactive: it only reads the stored token.
  // The token is set through an explicit command (or the first-run prompt).
  const provider: vscode.McpServerDefinitionProvider<vscode.McpStdioServerDefinition> = {
    onDidChangeMcpServerDefinitions: changed.event,
    provideMcpServerDefinitions: async () => {
      const token = (await context.secrets.get(SECRET_KEY))?.trim();
      const env: Record<string, string | number | null> = {};
      if (token) env.CLOUDSKETCH_API_TOKEN = token;

      const source = vscode.workspace.getConfiguration('cloudsketch').get<string>('serverSource', 'bundled');
      if (source === 'npx') {
        return [new vscode.McpStdioServerDefinition('CloudSketch AI', 'npx', ['-y', 'cloudsketch-mcp'], env, version)];
      }

      // Default: run the copy of the server shipped inside the extension with
      // VS Code's own Node.js runtime, so users need neither Node nor npm.
      env.ELECTRON_RUN_AS_NODE = '1';
      const script = vscode.Uri.joinPath(context.extensionUri, 'server', 'server.mjs').fsPath;
      return [new vscode.McpStdioServerDefinition('CloudSketch AI', process.execPath, [script], env, version)];
    }
  };

  context.subscriptions.push(
    changed,
    vscode.lm.registerMcpServerDefinitionProvider(PROVIDER_ID, provider),

    vscode.commands.registerCommand('cloudsketch.setApiToken', async () => {
      const value = await vscode.window.showInputBox({
        title: 'CloudSketch AI: API token',
        prompt: 'Paste your CloudSketch AI API token (cloudsketchai.com → Account → API tokens). It is kept in VS Code\'s secure storage.',
        placeHolder: 'csk_…',
        password: true,
        ignoreFocusOut: true,
        validateInput: (v) => (!v.trim() ? 'Paste a token, or press Escape to cancel.' : /\s/.test(v.trim()) ? 'A token has no spaces.' : undefined)
      });
      if (value === undefined) return;
      await context.secrets.store(SECRET_KEY, value.trim());
      changed.fire();
      vscode.window.showInformationMessage('CloudSketch AI token saved. Its diagram tools in Copilot Chat agent mode now use your account.');
    }),

    vscode.commands.registerCommand('cloudsketch.clearApiToken', async () => {
      await context.secrets.delete(SECRET_KEY);
      changed.fire();
      vscode.window.showInformationMessage('CloudSketch AI token removed from VS Code. Opening Mermaid in the editor and listing diagram types still work.');
    }),

    vscode.commands.registerCommand('cloudsketch.getApiToken', () => vscode.env.openExternal(vscode.Uri.parse(TOKEN_PAGE))),

    // A token saved in another window, or a change of server source, refreshes the definition.
    context.secrets.onDidChange((e) => { if (e.key === SECRET_KEY) changed.fire(); }),
    vscode.workspace.onDidChangeConfiguration((e) => { if (e.affectsConfiguration('cloudsketch.serverSource')) changed.fire(); })
  );

  void welcome(context);
}

/** Once per install: offer to add the token. */
async function welcome(context: vscode.ExtensionContext): Promise<void> {
  if (context.globalState.get<boolean>(WELCOMED_KEY)) return;
  await context.globalState.update(WELCOMED_KEY, true);
  if (await context.secrets.get(SECRET_KEY)) return;

  const add = 'Add API Token';
  const get = 'Get a Token';
  const pick = await vscode.window.showInformationMessage(
    'CloudSketch AI is ready in Copilot Chat agent mode. Add your API token to generate diagrams. Without it, you can still open Mermaid diagrams in the CloudSketch AI editor.',
    add, get
  );
  if (pick === add) await vscode.commands.executeCommand('cloudsketch.setApiToken');
  else if (pick === get) await vscode.commands.executeCommand('cloudsketch.getApiToken');
}

export function deactivate(): void {}


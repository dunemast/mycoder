const vscode = require('vscode');
const {
  humanizeSelection,
  humanizeWithModel,
  selectModel,
  selectStyle,
  humanizeWithOptions,
  editPrompt
} = require('./src/commands');

/**
 * Called when the extension is activated
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('humanize-code.humanizeSelection', humanizeSelection),
    vscode.commands.registerCommand('humanize-code.humanizeWithModel', humanizeWithModel),
    vscode.commands.registerCommand('humanize-code.selectModel', selectModel),
    vscode.commands.registerCommand('humanize-code.selectStyle', selectStyle),
    vscode.commands.registerCommand('humanize-code.humanizeWithOptions', humanizeWithOptions),
    vscode.commands.registerCommand('humanize-code.editPrompt', editPrompt)
  );
}

/**
 * Called when the extension is deactivated
 */
function deactivate() {}

module.exports = {
  activate,
  deactivate
};

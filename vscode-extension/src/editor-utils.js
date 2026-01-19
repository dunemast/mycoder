const vscode = require('vscode');

/**
 * Get the currently selected text from the editor
 * @param {vscode.TextEditor} editor
 * @returns {string} Selected text
 */
function getSelectedText(editor) {
  const selection = editor.selection;
  return editor.document.getText(selection);
}

/**
 * Replace the current selection with new text
 * @param {vscode.TextEditor} editor
 * @param {string} newText
 * @returns {Promise<boolean>} Success status
 */
async function replaceSelection(editor, newText) {
  const selection = editor.selection;
  return await editor.edit(editBuilder => {
    editBuilder.replace(selection, newText);
  });
}

module.exports = {
  getSelectedText,
  replaceSelection
};

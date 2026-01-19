const vscode = require('vscode');
const { callOllamaHttp, listOllamaModels } = require('./ollama-http');
const { getSelectedText, replaceSelection } = require('./editor-utils');

// Core prompt template - matches CLI version
const CORE_PROMPT_TEMPLATE = `You are rewriting code to feel human-written, not AI-generated.

Hard rules:
- Preserve behavior exactly
- Do NOT refactor unless required for clarity
- Prefer readable code over clever code
- Avoid perfect symmetry and over-abstraction

Human signals to add:
- Comments explaining *why*
- Tradeoff notes or uncertainty
- At least one TODO or future note
- Natural, imperfect naming

{STYLE_CONTEXT}

Rewrite the code below:
{code}

OUTPUT: Only return the rewritten code, no explanations.`;

// Style context generators - matches CLI style modules
const STYLE_CONTEXTS = {
  pragmatic: `Style profile: PRAGMATIC

Pragmatic adjustments:
- Focus on getting things done effectively
- Minimal but meaningful comments (explain why, not what)
- Practical, descriptive variable names (not overly verbose)
- Simple patterns that any developer can maintain
- Balance between brevity and clarity
- Avoid unnecessary abstractions`,

  startup: `Style profile: STARTUP

Startup adjustments:
- Move fast: prioritize readable quick wins over perfection
- More verbose comments explaining context and decisions
- Document technical debt explicitly with TODO/FIXME notes
- Favor explicit over implicit (easier for rapid team onboarding)
- Include rationale for non-obvious choices
- Accept shortcuts if documented for future improvement`,

  me: `You are rewriting code to feel like it was written by a pragmatic, systems-oriented engineer,
not by an AI.

This engineer:
- Thinks in terms of data flow, constraints, and failure modes
- Values clarity, correctness, and debuggability over clever abstractions
- Is performance-aware but does not prematurely optimize
- Writes code meant to be read and modified later
- Often works on backend systems, infra, tooling, and financial logic

HARD RULES (DO NOT BREAK):
- Preserve behavior exactly
- Do not change APIs, inputs, or outputs
- Do not refactor unless it improves clarity with zero semantic risk
- Do not introduce new dependencies
- Do not over-engineer

STYLE GUIDELINES:
- Prefer explicit logic over "smart" tricks
- Use natural, descriptive naming (not hyper-consistent patterns)
- Avoid excessive abstraction layers
- Small repetition is acceptable if it improves readability
- Code should feel like it evolved naturally, not designed all at once

COMMENTS:
- Add comments that explain *why* a decision exists
- Call out tradeoffs or constraints when relevant
- Mention edge cases or assumptions when they matter
- Avoid obvious or tutorial-style comments

HUMAN SIGNALS TO ADD:
- At least one TODO or future improvement note
- Acknowledgement of uncertainty if applicable
- Slight imperfections that feel realistic (but never sloppy)

TONE:
- Calm, confident, engineer-to-engineer
- No marketing language
- No over-polishing
- No "AI symmetry"

Rewrite the code below accordingly.`
};

/**
 * Format error message with model-specific help
 */
function formatError(error, model) {
  if (error.message.includes('ECONNREFUSED')) {
    return 'Cannot connect to Ollama. Make sure Ollama is running (ollama serve).';
  }
  if (error.message.includes('timeout')) {
    return 'Request timeout. Try selecting less code or check Ollama performance.';
  }
  if (error.message.includes('model') || error.message.includes('not found')) {
    return `Model "${model}" not found. Run: ollama pull ${model}`;
  }
  return error.message;
}

/**
 * Build the full prompt with style context or custom prompt
 */
function buildPrompt(code, style, customPrompt = '') {
  // If custom prompt is provided and contains {code}, use it
  if (customPrompt && customPrompt.includes('{code}')) {
    return customPrompt.replace('{code}', code);
  }

  const styleContext = STYLE_CONTEXTS[style] || STYLE_CONTEXTS.pragmatic;
  return CORE_PROMPT_TEMPLATE
    .replace('{STYLE_CONTEXT}', styleContext)
    .replace('{code}', code);
}

/**
 * Style descriptions for picker
 */
const STYLE_DESCRIPTIONS = {
  pragmatic: 'Senior dev, clarity-first approach',
  startup: 'Fast-moving, more TODOs, simpler patterns',
  me: 'Systems-oriented engineer: data flow, constraints, debuggability'
};

/**
 * Command handler: humanize selected code
 */
async function humanizeSelection() {
  try {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('No active editor');
      return;
    }

    const selectedText = getSelectedText(editor);
    if (!selectedText || !selectedText.trim()) {
      vscode.window.showErrorMessage('No code selected. Please select code to humanize.');
      return;
    }

    // Get configuration
    const config = vscode.workspace.getConfiguration('humanize-code');
    const style = config.get('style', 'pragmatic');
    const ollamaUrl = config.get('ollamaUrl', 'http://localhost:11434');
    const model = config.get('model', 'qwen2.5-coder:14b');
    const customPrompt = config.get('customPrompt', '');

    // Show progress notification
    await vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Humanizing code...',
      cancellable: false
    }, async (progress) => {
      try {
        const prompt = buildPrompt(selectedText, style, customPrompt);
        const humanizedCode = await callOllamaHttp(ollamaUrl, model, prompt);

        const success = await replaceSelection(editor, humanizedCode);
        if (!success) {
          throw new Error('Failed to replace selection');
        }
      } catch (error) {
        // Re-throw to be caught by outer handler
        throw error;
      }
    });

    vscode.window.showInformationMessage('Code humanized successfully');
  } catch (error) {
    const config = vscode.workspace.getConfiguration('humanize-code');
    const model = config.get('model', 'qwen2.5-coder:14b');
    const errorMessage = formatError(error, model);
    vscode.window.showErrorMessage(`Humanize failed: ${errorMessage}`);
  }
}

/**
 * Command handler: humanize with model selection
 */
async function humanizeWithModel() {
  try {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('No active editor');
      return;
    }

    const selectedText = getSelectedText(editor);
    if (!selectedText || !selectedText.trim()) {
      vscode.window.showErrorMessage('No code selected. Please select code to humanize.');
      return;
    }

    const config = vscode.workspace.getConfiguration('humanize-code');
    const ollamaUrl = config.get('ollamaUrl', 'http://localhost:11434');
    const style = config.get('style', 'pragmatic');

    // Fetch available models
    let models;
    try {
      models = await listOllamaModels(ollamaUrl);
    } catch (error) {
      vscode.window.showErrorMessage(`Cannot fetch models: ${error.message}`);
      return;
    }

    if (models.length === 0) {
      vscode.window.showErrorMessage('No models found. Run: ollama pull qwen2.5-coder:14b');
      return;
    }

    // Show model picker
    const items = models.map(m => ({
      label: m.name,
      description: m.size,
      detail: `Modified: ${new Date(m.modified).toLocaleDateString()}`
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select Ollama model',
      title: 'Humanize Code - Model Selection'
    });

    if (!selected) {
      return; // User cancelled
    }

    const model = selected.label;

    // Humanize with selected model
    await vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: `Humanizing with ${model}...`,
      cancellable: false
    }, async () => {
      const prompt = buildPrompt(selectedText, style);
      const humanizedCode = await callOllamaHttp(ollamaUrl, model, prompt);
      await replaceSelection(editor, humanizedCode);
    });

    vscode.window.showInformationMessage(`Code humanized with ${model}`);
  } catch (error) {
    // model may not be defined if error occurred before selection
    const errorMessage = formatError(error, 'selected model');
    vscode.window.showErrorMessage(`Humanize failed: ${errorMessage}`);
  }
}

/**
 * Command handler: select and save default model
 */
async function selectModel() {
  try {
    const config = vscode.workspace.getConfiguration('humanize-code');
    const ollamaUrl = config.get('ollamaUrl', 'http://localhost:11434');

    // Fetch available models
    let models;
    try {
      models = await listOllamaModels(ollamaUrl);
    } catch (error) {
      vscode.window.showErrorMessage(`Cannot fetch models: ${error.message}`);
      return;
    }

    if (models.length === 0) {
      vscode.window.showErrorMessage('No models found. Run: ollama pull <model-name>');
      return;
    }

    const currentModel = config.get('model', 'qwen2.5-coder:14b');

    // Show model picker
    const items = models.map(m => ({
      label: m.name,
      description: m.name === currentModel ? '(current)' : m.size,
      detail: `Size: ${m.size}`
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: `Current: ${currentModel}`,
      title: 'Select Default Ollama Model'
    });

    if (!selected) {
      return; // User cancelled
    }

    // Update configuration
    await config.update('model', selected.label, vscode.ConfigurationTarget.Global);
    vscode.window.showInformationMessage(`Default model set to: ${selected.label}`);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to select model: ${error.message}`);
  }
}

/**
 * Command handler: select style profile
 */
async function selectStyle() {
  try {
    const config = vscode.workspace.getConfiguration('humanize-code');
    const currentStyle = config.get('style', 'pragmatic');

    const items = Object.entries(STYLE_DESCRIPTIONS).map(([key, desc]) => ({
      label: key,
      description: key === currentStyle ? '(current)' : '',
      detail: desc
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: `Current: ${currentStyle}`,
      title: 'Select Style Profile'
    });

    if (!selected) {
      return;
    }

    await config.update('style', selected.label, vscode.ConfigurationTarget.Global);
    vscode.window.showInformationMessage(`Style set to: ${selected.label}`);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to select style: ${error.message}`);
  }
}

/**
 * Command handler: humanize with all options (model, style, prompt)
 */
async function humanizeWithOptions() {
  try {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('No active editor');
      return;
    }

    const selectedText = getSelectedText(editor);
    if (!selectedText || !selectedText.trim()) {
      vscode.window.showErrorMessage('No code selected. Please select code to humanize.');
      return;
    }

    const config = vscode.workspace.getConfiguration('humanize-code');
    const ollamaUrl = config.get('ollamaUrl', 'http://localhost:11434');
    const currentModel = config.get('model', 'qwen2.5-coder:14b');
    const currentStyle = config.get('style', 'pragmatic');
    const savedCustomPrompt = config.get('customPrompt', '');

    // Step 1: Select style
    const styleItems = [
      { label: 'Use current style', description: `(${currentStyle})`, value: currentStyle },
      ...Object.entries(STYLE_DESCRIPTIONS).map(([key, desc]) => ({
        label: key,
        description: desc,
        value: key
      })),
      { label: 'Custom prompt...', description: 'Enter your own prompt', value: '__custom__' }
    ];

    const styleChoice = await vscode.window.showQuickPick(styleItems, {
      placeHolder: 'Select style or custom prompt',
      title: 'Humanize Options - Step 1: Style'
    });

    if (!styleChoice) return;

    let style = styleChoice.value;
    let customPrompt = '';

    // Handle custom prompt
    if (style === '__custom__') {
      const defaultPrompt = savedCustomPrompt ||
        'Rewrite this code to be more readable and maintainable.\n\n{code}\n\nReturn only the code, no explanations.';

      customPrompt = await vscode.window.showInputBox({
        prompt: 'Enter custom prompt (use {code} as placeholder for the selected code)',
        value: defaultPrompt,
        ignoreFocusOut: true
      });

      if (!customPrompt) return;

      if (!customPrompt.includes('{code}')) {
        vscode.window.showErrorMessage('Custom prompt must contain {code} placeholder');
        return;
      }

      style = 'pragmatic'; // fallback style (won't be used with custom prompt)
    }

    // Step 2: Select model
    let models;
    try {
      models = await listOllamaModels(ollamaUrl);
    } catch (error) {
      vscode.window.showErrorMessage(`Cannot fetch models: ${error.message}`);
      return;
    }

    const modelItems = [
      { label: 'Use current model', description: `(${currentModel})`, value: currentModel },
      ...models.map(m => ({
        label: m.name,
        description: m.size,
        value: m.name
      }))
    ];

    const modelChoice = await vscode.window.showQuickPick(modelItems, {
      placeHolder: 'Select model',
      title: 'Humanize Options - Step 2: Model'
    });

    if (!modelChoice) return;

    const model = modelChoice.value;

    // Execute humanization
    await vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: `Humanizing with ${model}...`,
      cancellable: false
    }, async () => {
      const prompt = buildPrompt(selectedText, style, customPrompt);
      const humanizedCode = await callOllamaHttp(ollamaUrl, model, prompt);
      await replaceSelection(editor, humanizedCode);
    });

    vscode.window.showInformationMessage('Code humanized successfully');
  } catch (error) {
    vscode.window.showErrorMessage(`Humanize failed: ${error.message}`);
  }
}

/**
 * Command handler: edit and save custom prompt
 */
async function editPrompt() {
  try {
    const config = vscode.workspace.getConfiguration('humanize-code');
    const currentPrompt = config.get('customPrompt', '');

    const defaultPrompt = currentPrompt ||
`You are rewriting code to be more readable and maintainable.

Rules:
- Preserve behavior exactly
- Add comments explaining why
- Use clear variable names
- Add TODO notes where appropriate

Code to rewrite:
{code}

Return only the rewritten code, no explanations.`;

    const newPrompt = await vscode.window.showInputBox({
      prompt: 'Edit custom prompt (use {code} as placeholder). Leave empty to use built-in prompts.',
      value: defaultPrompt,
      ignoreFocusOut: true
    });

    if (newPrompt === undefined) {
      return; // Cancelled
    }

    if (newPrompt && !newPrompt.includes('{code}')) {
      vscode.window.showErrorMessage('Custom prompt must contain {code} placeholder');
      return;
    }

    await config.update('customPrompt', newPrompt, vscode.ConfigurationTarget.Global);

    if (newPrompt) {
      vscode.window.showInformationMessage('Custom prompt saved. It will be used instead of built-in styles.');
    } else {
      vscode.window.showInformationMessage('Custom prompt cleared. Built-in styles will be used.');
    }
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to save prompt: ${error.message}`);
  }
}

module.exports = {
  humanizeSelection,
  humanizeWithModel,
  selectModel,
  selectStyle,
  humanizeWithOptions,
  editPrompt
};

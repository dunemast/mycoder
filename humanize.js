#!/usr/bin/env node

const { execSync } = require('child_process');
const { stdin, stdout, stderr } = process;
const path = require('path');

// Core prompt template embedding all rewriting rules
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

const AVAILABLE_STYLES = ['pragmatic', 'startup', 'me'];

function readStdin() {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stdin.setEncoding('utf8');

    stdin.on('data', chunk => chunks.push(chunk));
    stdin.on('end', () => resolve(chunks.join('')));
    stdin.on('error', reject);
  });
}

function escapeForShell(str) {
  // Platform-specific escaping to prevent command injection
  if (process.platform === 'win32') {
    // Windows: escape double quotes
    return str.replace(/"/g, '\\"');
  }
  // Unix: escape single quotes
  return str.replace(/'/g, "'\\''");
}

function stripCodeFences(text) {
  if (!text) return text;

  // Match ```lang\n...``` or ```\n...```
  const fenceMatch = text.match(/^```[\w]*\n?([\s\S]*?)```\s*$/);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }

  // Also handle case where there's text before/after fences
  const innerMatch = text.match(/```[\w]*\n?([\s\S]*?)```/);
  if (innerMatch) {
    return innerMatch[1].trim();
  }

  return text.trim();
}

function loadStyle(styleName) {
  try {
    const stylePath = path.join(__dirname, 'lib', 'styles', `${styleName}.js`);
    return require(stylePath);
  } catch (error) {
    throw new Error(`Style '${styleName}' not found. Available: ${AVAILABLE_STYLES.join(', ')}`);
  }
}

function buildPrompt(code, style = 'pragmatic') {
  const styleModifier = loadStyle(style);
  const styleContext = styleModifier();

  return CORE_PROMPT_TEMPLATE
    .replace('{STYLE_CONTEXT}', styleContext)
    .replace('{code}', code);
}

function callOllama(prompt) {
  try {
    const escapedPrompt = escapeForShell(prompt);

    // Platform-specific command construction
    const command = process.platform === 'win32'
      ? `cmd.exe /c ollama run qwen2.5-coder:14b "${escapedPrompt}"`
      : `ollama run qwen2.5-coder:14b '${escapedPrompt}'`;

    const result = execSync(command, {
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
      stdio: ['pipe', 'pipe', 'pipe']
    });

    return stripCodeFences(result);
  } catch (error) {
    // Parse error to provide helpful messages
    if (error.message.includes('command not found') || error.message.includes('is not recognized')) {
      throw new Error('Ollama not found. Install from https://ollama.ai');
    }
    if (error.message.includes('model') && error.message.includes('not found')) {
      throw new Error('Model not found. Run: ollama pull qwen2.5-coder:14b');
    }
    throw new Error(`Ollama execution failed: ${error.message}`);
  }
}

async function main() {
  try {
    // Parse style argument
    const style = process.argv[2] || 'pragmatic';

    // Validate style
    if (!AVAILABLE_STYLES.includes(style)) {
      stderr.write(`Error: Invalid style '${style}'. Available: ${AVAILABLE_STYLES.join(', ')}\n`);
      stderr.write(`Usage: node humanize.js [style]\n`);
      process.exit(1);
    }

    // Read input from STDIN
    const code = await readStdin();

    if (!code.trim()) {
      stderr.write('Error: No input provided. Pipe code via STDIN.\n');
      stderr.write(`Usage: cat myfile.js | node humanize.js [style]\n`);
      process.exit(1);
    }

    // Build prompt with style context
    const prompt = buildPrompt(code, style);

    // Call Ollama and get humanized code
    const humanizedCode = callOllama(prompt);

    // Output to STDOUT
    stdout.write(humanizedCode);
    process.exit(0);
  } catch (error) {
    stderr.write(`Error: ${error.message}\n`);
    process.exit(1);
  }
}

main();

# Humanize Code

Transform code into more readable, maintainable versions using local Ollama.

## Prerequisites

- Node.js 14+
- [Ollama](https://ollama.ai) installed and running
- Model: `qwen2.5-coder:14b`

```bash
# Install Ollama model
ollama pull qwen2.5-coder:14b
```

## Project Structure

```
mycoder/
├── humanize.js              # CLI tool (Level 1 & 2)
├── lib/styles/              # Style profiles
│   ├── pragmatic.js        # Default: clarity-first
│   ├── startup.js          # Fast-moving, more TODOs
│   └── me.js               # Systems-oriented engineer
└── vscode-extension/        # VS Code extension (Level 3)
    ├── package.json
    ├── extension.js
    └── src/
        ├── commands.js
        ├── ollama-http.js
        └── editor-utils.js
```

## Level 1: CLI Tool

Basic usage with default style:

```bash
cat myfile.js | node humanize.js
```

Output to file:

```bash
cat myfile.js | node humanize.js > humanized.js
```

## Level 2: Style Profiles

Use different styles:

```bash
# Pragmatic (default): senior dev, clarity-first
cat myfile.js | node humanize.js pragmatic

# Startup: fast-moving, simpler code, more TODOs
cat myfile.js | node humanize.js startup

# Me: systems-oriented engineer
cat myfile.js | node humanize.js me
```

### Style Differences

**Pragmatic:**
- Focus on getting things done
- Minimal but meaningful comments
- Practical naming
- Simple maintainable patterns

**Startup:**
- Move fast with readable quick wins
- More verbose context comments
- Explicit technical debt documentation (TODOs)
- Favor explicit over implicit

**Me:**
- Systems-oriented thinking (data flow, constraints, failure modes)
- Clarity, correctness, and debuggability over clever abstractions
- Performance-aware but not prematurely optimized
- Natural evolution over perfect design
- Comments explain why, not what
- Engineer-to-engineer tone

## Level 3: VS Code Extension

### Installation

1. Open VS Code
2. Press F5 to open Extension Development Host
3. Or package and install:

```bash
cd vscode-extension
npx vsce package
code --install-extension humanize-code-0.1.0.vsix
```

### Usage

1. Select code in editor
2. Open Command Palette (Cmd/Ctrl+Shift+P)
3. Run: "Humanize Selected Code"
4. Wait for processing
5. Selection replaced with humanized version

### Configuration

Open Settings (Cmd/Ctrl+,) and search for "Humanize Code":

- **Style**: Choose pragmatic, startup, or me
- **Ollama URL**: Server URL (default: http://localhost:11434)
- **Model**: Model name (default: qwen2.5-coder:14b)

Or edit `settings.json`:

```json
{
  "humanize-code.style": "pragmatic",
  "humanize-code.ollamaUrl": "http://localhost:11434",
  "humanize-code.model": "qwen2.5-coder:14b"
}
```

## How It Works

The tool uses Ollama to rewrite code with these rules:

**Hard rules:**
- Preserve behavior exactly
- Do NOT refactor unless required for clarity
- Prefer readable code over clever code
- Avoid perfect symmetry and over-abstraction

**Human signals added:**
- Comments explaining *why*
- Tradeoff notes or uncertainty
- At least one TODO or future note
- Natural, imperfect naming

## Troubleshooting

### "Ollama not found"
Install Ollama from https://ollama.ai

### "Model not found"
Pull the model:
```bash
ollama pull qwen2.5-coder:14b
```

### "Request timeout"
For large files, try:
- Selecting smaller sections
- Increasing timeout (extension only)
- Checking Ollama performance

### Extension: "Cannot connect to Ollama"
Start Ollama server:
```bash
ollama serve
```

### CLI: Empty output
Check stderr for errors:
```bash
cat myfile.js | node humanize.js 2> errors.log
```

## Examples

### Input (CLI):
```bash
echo "const x=(a,b)=>a+b;" | node humanize.js
```

### Expected Output:
```javascript
// Simple addition helper - could be extended for validation
const add = (a, b) => {
  return a + b;
};

// TODO: Consider adding type checking for production use
```

### Extension Example:

**Before:**
```javascript
function p(d){return d.map(x=>x*2).filter(x=>x>10)}
```

**After (pragmatic style):**
```javascript
// Process data by doubling values and filtering results
// We keep values over 10 for downstream analysis
function processData(data) {
  const doubled = data.map(value => value * 2);
  const filtered = doubled.filter(value => value > 10);
  return filtered;

  // TODO: May need batching for large datasets
}
```

## Technical Details

### CLI Implementation
- Uses `child_process.execSync` to call Ollama
- Cross-platform: Windows (cmd.exe), Unix (bash)
- 10MB buffer limit
- Proper quote escaping per platform

### Extension Implementation
- Native Node.js `http` module (no dependencies)
- Non-streaming Ollama API calls
- 60-second timeout
- Progress notifications during processing

## Known Limitations

1. Synchronous CLI (cannot interrupt during processing)
2. 10MB buffer limit for CLI
3. Model may occasionally include explanations despite instructions
4. Processing time depends on code complexity and Ollama performance
5. No streaming output (must wait for full response)

## License

MIT

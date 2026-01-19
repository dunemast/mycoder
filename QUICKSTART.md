# Quick Start Guide

## Prerequisites (5 minutes)

1. **Install Ollama:**
   ```bash
   # Visit https://ollama.ai for installation
   # Or on Linux/macOS:
   curl -fsSL https://ollama.ai/install.sh | sh
   ```

2. **Pull the model:**
   ```bash
   ollama pull qwen2.5-coder:14b
   ```

3. **Verify setup:**
   ```bash
   ollama list
   # Should show: qwen2.5-coder:14b
   ```

## CLI Usage (Level 1 & 2)

### Basic Command

```bash
# From STDIN
echo "const x=(a,b)=>a+b;" | node humanize.js

# From file
cat myfile.js | node humanize.js

# Save output
cat myfile.js | node humanize.js > humanized.js
```

### With Style Profiles

```bash
# Pragmatic (default): clarity-first
cat myfile.js | node humanize.js pragmatic

# Startup: fast-moving, more TODOs
cat myfile.js | node humanize.js startup

# Enterprise: verbose, defensive
cat myfile.js | node humanize.js me
```

### Test with Samples

```bash
# Test JavaScript
cat test/fixtures/sample-1.js | node humanize.js

# Test Python
cat test/fixtures/sample-2.py | node humanize.js startup
```

## VS Code Extension (Level 3)

### Development Mode

1. Open `vscode-extension` folder in VS Code
2. Press `F5` → Opens Extension Development Host
3. In new window:
   - Open any code file
   - Select code
   - `Cmd/Ctrl+Shift+P` → "Humanize Selected Code"
4. Wait for processing (progress notification shows)
5. Selection replaced automatically

### Configure Style

**Method 1: Settings UI**
1. `Cmd/Ctrl+,` (Settings)
2. Search: "Humanize Code"
3. Change style: pragmatic/startup/me

**Method 2: settings.json**
```json
{
  "humanize-code.style": "startup",
  "humanize-code.ollamaUrl": "http://localhost:11434",
  "humanize-code.model": "qwen2.5-coder:14b"
}
```

### Package for Installation

```bash
cd vscode-extension
npm install -g @vscode/vsce
vsce package
code --install-extension humanize-code-0.1.0.vsix
```

## Example Transformation

**Input:**
```javascript
const f=(x)=>x.map(i=>i*2).filter(i=>i>5).reduce((a,b)=>a+b,0);
```

**Command:**
```bash
echo "const f=(x)=>x.map(i=>i*2).filter(i=>i>5).reduce((a,b)=>a+b,0);" | node humanize.js
```

**Expected Output:**
```javascript
// Sum doubled values above threshold
const calculateSum = (numbers) => {
  const doubled = numbers.map(num => num * 2);
  const filtered = doubled.filter(num => num > 5);
  return filtered.reduce((sum, num) => sum + num, 0);
};

// TODO: Consider edge case handling for empty arrays
```

## Troubleshooting

### Error: "Ollama not found"
```bash
# Install from https://ollama.ai
# Verify:
ollama --version
```

### Error: "Model not found"
```bash
ollama pull qwen2.5-coder:14b
```

### Extension: "Cannot connect to Ollama"
```bash
# Start Ollama server
ollama serve

# Or check if running:
curl http://localhost:11434/api/version
```

### CLI: No output
```bash
# Check stderr for errors
cat myfile.js | node humanize.js 2>&1 | tee output.log
```

## Next Steps

- **Full documentation:** [README.md](README.md)
- **Usage examples:** [EXAMPLES.md](EXAMPLES.md)
- **Implementation details:** [IMPLEMENTATION.md](IMPLEMENTATION.md)

## Quick Reference

| Command | Description |
|---------|-------------|
| `cat file.js \| node humanize.js` | Basic usage |
| `cat file.js \| node humanize.js startup` | Use startup style |
| `node humanize.js` (empty input) | Show usage help |
| `ollama pull qwen2.5-coder:14b` | Download model |
| `F5` in vscode-extension | Test extension |

## Common Workflows

### Compare Styles
```bash
cat myfile.js | node humanize.js pragmatic > out-pragmatic.js
cat myfile.js | node humanize.js startup > out-startup.js
cat myfile.js | node humanize.js me > out-me.js
diff out-pragmatic.js out-startup.js
```

### Batch Process
```bash
for file in src/*.js; do
  cat "$file" | node humanize.js > "${file%.js}.humanized.js"
done
```

### VS Code Keyboard Shortcut
Add to `keybindings.json`:
```json
{
  "key": "ctrl+shift+h",
  "command": "humanize-code.humanizeSelection"
}
```

That's it! Start humanizing code. 🚀

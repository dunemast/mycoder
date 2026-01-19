# Usage Examples

## CLI Examples

### Basic Usage

```bash
# Simple code transformation
echo "const x=(a,b)=>a+b;" | node humanize.js

# From file
cat myfile.js | node humanize.js

# Save to new file
cat myfile.js | node humanize.js > humanized.js
```

### Style Profiles

```bash
# Default pragmatic style
cat test/fixtures/sample-1.js | node humanize.js

# Startup style (more TODOs, faster iteration)
cat test/fixtures/sample-1.js | node humanize.js startup

# Me style (systems-oriented engineer)
cat test/fixtures/sample-1.js | node humanize.js me
```

### Test with Sample Files

```bash
# JavaScript example
cat test/fixtures/sample-1.js | node humanize.js pragmatic

# Python example
cat test/fixtures/sample-2.py | node humanize.js startup
```

### Command Chaining

```bash
# Process and view
cat myfile.js | node humanize.js | less

# Compare before and after
diff myfile.js <(cat myfile.js | node humanize.js)

# Process multiple styles and compare
cat myfile.js | node humanize.js pragmatic > pragmatic.js
cat myfile.js | node humanize.js startup > startup.js
cat myfile.js | node humanize.js me > me.js
```

## VS Code Extension Examples

### Basic Workflow

1. Open any code file
2. Select code block:
   ```javascript
   function p(d){return d.map(x=>x*2).filter(x=>x>10)}
   ```
3. Press `Cmd/Ctrl+Shift+P`
4. Type: "Humanize Selected Code"
5. Wait for processing
6. Selection replaced automatically

### Configuration Examples

**Settings UI:**
1. Open Settings (Cmd/Ctrl+,)
2. Search "Humanize Code"
3. Change style to "startup"
4. Adjust Ollama URL if needed

**settings.json:**
```json
{
  "humanize-code.style": "me",
  "humanize-code.ollamaUrl": "http://localhost:11434",
  "humanize-code.model": "qwen2.5-coder:14b"
}
```

### Multi-Language Support

Works with any language VS Code supports:

**JavaScript:**
```javascript
const f=(x)=>x*2;
// → Humanized with proper naming and comments
```

**Python:**
```python
def p(d):return [i**2 for i in d if i%2==0]
# → Expanded with explanation
```

**Go:**
```go
func p(d[]int)int{s:=0;for _,v:=range d{s+=v};return s}
// → Readable with proper structure
```

## Expected Transformations

### Example 1: Condensed Arrow Function

**Input:**
```javascript
const f=(x)=>x.map(i=>i*2).filter(i=>i>5).reduce((a,b)=>a+b,0);
```

**Output (pragmatic style):**
```javascript
// Sum doubled values that exceed threshold
const sumFilteredDoubles = (numbers) => {
  const doubled = numbers.map(num => num * 2);
  const filtered = doubled.filter(num => num > 5);
  return filtered.reduce((sum, num) => sum + num, 0);
};

// TODO: Consider adding validation for non-numeric inputs
```

### Example 2: Compact Python Function

**Input:**
```python
def p(d):
    r=[]
    for i in d:
        if i%2==0:
            r.append(i**2)
    return r
```

**Output (startup style):**
```python
def process_even_numbers(data):
    """
    Square even numbers from input list.
    Quick implementation for initial data processing pipeline.
    """
    results = []
    for number in data:
        # Only process even numbers
        if number % 2 == 0:
            squared = number ** 2
            results.append(squared)

    return results

# TODO: Could optimize with list comprehension for larger datasets
# FIXME: Add input validation for production use
```

### Example 3: Complex Nested Logic

**Input:**
```javascript
function calc(a,b,c){if(a>b){if(b>c){return a+b-c}else{return a*b}}else{return c}}
```

**Output (me style):**
```javascript
/**
 * Calculate result based on hierarchical comparison rules
 *
 * Logic:
 * - If a > b and b > c: sum a and b, subtract c
 * - If a > b but b <= c: multiply a and b
 * - Otherwise: return c unchanged
 *
 * @param {number} a - First operand
 * @param {number} b - Second operand
 * @param {number} c - Third operand
 * @returns {number} Calculated result
 */
function calculateWithHierarchy(a, b, c) {
  // Primary condition: check if a dominates b
  if (a > b) {
    // Secondary condition: check if b dominates c
    if (b > c) {
      // All three in descending order
      return a + b - c;
    } else {
      // a > b but c >= b
      return a * b;
    }
  } else {
    // Fallback: c is the relevant value
    return c;
  }
}

// TODO: Document business logic rationale for these specific conditions
// TODO: Add input validation to ensure numeric types
```

## Testing the CLI

### Quick Validation

```bash
# Test basic functionality
echo "const x=1;" | node humanize.js

# Test error handling (empty input)
echo "" | node humanize.js
# Should show: Error: No input provided

# Test invalid style
echo "const x=1;" | node humanize.js invalid
# Should show: Error: Invalid style 'invalid'

# Test all three styles
for style in pragmatic startup me; do
  echo "=== $style ==="
  cat test/fixtures/sample-1.js | node humanize.js $style
done
```

### Verify Cross-Platform

**Linux/macOS:**
```bash
cat myfile.js | node humanize.js
```

**Windows (PowerShell):**
```powershell
Get-Content myfile.js | node humanize.js
```

**Windows (CMD):**
```cmd
type myfile.js | node humanize.js
```

## Troubleshooting Examples

### Check Ollama Installation

```bash
# Verify Ollama is installed
ollama --version

# Check if model is available
ollama list | grep qwen2.5-coder

# Pull model if missing
ollama pull qwen2.5-coder:14b
```

### Test Ollama Directly

```bash
# Test Ollama with simple prompt
ollama run qwen2.5-coder:14b "Write a hello world function"

# If this fails, Ollama setup needs attention
```

### Debug CLI Output

```bash
# Capture errors
cat myfile.js | node humanize.js 2> error.log

# Verbose output with timing
time cat myfile.js | node humanize.js > output.js
```

### Extension Debugging

1. Open Extension Development Host (F5 in VS Code)
2. Open Output panel: View → Output
3. Select "Humanize Code" from dropdown
4. Run command and check logs

### Performance Testing

```bash
# Test with different file sizes
wc -l test/fixtures/sample-1.js
time cat test/fixtures/sample-1.js | node humanize.js > /dev/null

# Stress test (larger file)
# Note: May hit 10MB buffer limit
cat large-file.js | node humanize.js
```

## Integration Examples

### Git Pre-commit Hook

```bash
#!/bin/bash
# .git/hooks/pre-commit

# Humanize staged JS files
for file in $(git diff --cached --name-only --diff-filter=ACM | grep '\.js$'); do
  echo "Humanizing $file..."
  cat "$file" | node humanize.js > "$file.humanized"
  # Manual review required before replacing
done
```

### CI/CD Pipeline

```yaml
# .github/workflows/humanize.yml
name: Humanize Code Review

on: [pull_request]

jobs:
  humanize:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Ollama
        run: curl -fsSL https://ollama.ai/install.sh | sh
      - name: Pull Model
        run: ollama pull qwen2.5-coder:14b
      - name: Humanize Changed Files
        run: |
          for file in $(git diff --name-only origin/main...HEAD | grep '\.js$'); do
            cat "$file" | node humanize.js > "$file.review"
          done
```

### Batch Processing Script

```bash
#!/bin/bash
# batch-humanize.sh

STYLE=${1:-pragmatic}

find src -name "*.js" -type f | while read file; do
  echo "Processing $file with $STYLE style..."
  cat "$file" | node humanize.js $STYLE > "${file%.js}.humanized.js"
done
```

## Advanced Usage

### Custom Preprocessing

```bash
# Remove comments before humanizing
sed '/^\/\//d' myfile.js | node humanize.js

# Process only function definitions
grep -A 10 "^function" myfile.js | node humanize.js
```

### Comparing Styles Side-by-Side

```bash
#!/bin/bash
# compare-styles.sh

CODE="$1"

echo "=== ORIGINAL ==="
echo "$CODE"
echo

for style in pragmatic startup me; do
  echo "=== $style ==="
  echo "$CODE" | node humanize.js $style
  echo
done
```

### VS Code Keybinding

Add to `keybindings.json`:
```json
{
  "key": "ctrl+shift+h",
  "command": "humanize-code.humanizeSelection",
  "when": "editorHasSelection"
}
```

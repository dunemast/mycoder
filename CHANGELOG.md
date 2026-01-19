# Changelog

## 2026-01-19 - Custom "Me" Style Profile

### Changed
- Replaced `enterprise` style with `me` style profile
- New style: Systems-oriented engineer approach

### "Me" Style Characteristics
- Thinks in terms of data flow, constraints, and failure modes
- Values clarity, correctness, and debuggability over clever abstractions
- Performance-aware but does not prematurely optimize
- Writes code meant to be read and modified later
- Backend systems, infra, tooling, and financial logic focus
- Engineer-to-engineer tone
- No marketing language, no over-polishing, no "AI symmetry"

### Files Updated
- `lib/styles/enterprise.js` → `lib/styles/me.js`
- `humanize.js` - Updated AVAILABLE_STYLES array
- `vscode-extension/package.json` - Updated enum and descriptions
- `vscode-extension/src/commands.js` - Updated STYLE_CONTEXTS
- `README.md` - Updated all documentation
- `EXAMPLES.md` - Updated examples
- `IMPLEMENTATION.md` - Updated implementation notes
- `QUICKSTART.md` - Updated quick start guide

### Usage
```bash
# CLI
cat myfile.js | node humanize.js me

# VS Code Extension
# Settings → Humanize Code → Style → "me"
```

// Startup style: fast-moving, simpler code, more TODOs
module.exports = function startupStyle() {
  return `Style profile: STARTUP

Startup adjustments:
- Move fast: prioritize readable quick wins over perfection
- More verbose comments explaining context and decisions
- Document technical debt explicitly with TODO/FIXME notes
- Favor explicit over implicit (easier for rapid team onboarding)
- Include rationale for non-obvious choices
- Accept shortcuts if documented for future improvement`;
};

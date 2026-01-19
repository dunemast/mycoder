// Me style: pragmatic, systems-oriented engineer
module.exports = function meStyle() {
  return `You are rewriting code to feel like it was written by a pragmatic, systems-oriented engineer,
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

Rewrite the code below accordingly.`;
};

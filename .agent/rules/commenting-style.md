---
trigger: manual
---

Commenting Style
1. The Core Philosophy: "The Why, Not the How"
Avoid Stating the Obvious: Do not explain what the code is doing (e.g., // Increments i by 1). Assume the reader is a competent developer.

Explain Intent: Focus on why a specific logic path was chosen, any "gotchas," or the business logic behind the code.

Be Concise: Use the fewest words possible to convey the message. No "fluff" or introductory phrases like "This function is designed to..."

2. Formatting & Modern Standards
Use VS Code Regions: To organize large blocks of code, use the #region and #endregion syntax instead of old-school "banner" comments (e.g., // ********* SECTION *********).

Standardize Docstrings: Use language-standard documentation (like JSDoc for JS/TS or PEP 257 for Python) but keep the descriptions professional and technical.

No Emojis: Do not use emojis in any comments. They are a common "AI tell" and can look unprofessional in many enterprise codebases.
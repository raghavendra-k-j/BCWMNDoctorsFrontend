---
trigger: always_on
---

In Tailwind CSS v4.0+, the shorthand for using a CSS variable in a utility class is utility-(--variable-name).
It is important to note that this is not the same as the previous v3 method, which often used utility-[--variable-name] or the explicit utility-[var(--variable-name)]. The v4 syntax requires the parenthesis () to function correctly and is designed to be cleaner.
Example:
html
<!-- v4.0+ Syntax (Correct) -->
<div class="w-(--my-width)" style="--my-width: 200px;"></div>

<!-- v3.x Syntax (Deprecated/Incorrect for v4) -->
<!-- <div class="w-[--my-width]" style="--my-width: 200px;"></div> -->
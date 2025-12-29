---
trigger: manual
---

This cheatsheet covers the modern way to handle CSS variables in Tailwind CSS, specifically focusing on the **v4 shorthand syntax** and the necessary **type hints** for ambiguous utilities like `text-`.

---

# Tailwind CSS Variable Cheatsheet (v4+)

Tailwind v4 introduced a streamlined syntax for CSS variables, replacing the verbose `[var(--name)]` with a cleaner `(--name)` format.

## 1. The New Shorthand Syntax

The primary change in v4 is the use of **parentheses** instead of square brackets for variables. This automatically wraps your variable in a `var()` function.

| Feature | Old Syntax (v3) | New Shorthand (v4) |
| --- | --- | --- |
| **Background** | `bg-[var(--brand)]` | `bg-(--brand)` |
| **Text Color** | `text-[var(--primary)]` | `text-(--primary)` |
| **Width** | `w-[var(--sidebar)]` | `w-(--sidebar)` |
| **Spacing** | `mt-[var(--gap)]` | `mt-(--gap)` |

---

## 2. Handling Ambiguity: Type Hints

Because the `text-` prefix is used for **both** font size and text color, Tailwind sometimes needs a "hint" to know which CSS property to apply, especially when using variables.

### The `text-` Utility Breakdown

Use type hints inside square brackets to disambiguate:

* **For Font Size (`length`):**
`text-[length:var(--my-size)]` or `text-[length:--my-size]`
* **For Text Color (`color`):**
`text-[color:var(--my-color)]` or `text-[color:--my-color]`

> [!TIP]
> **When to use hints:** You only need these when Tailwind can't infer the type. For example, `bg-(--var)` is always a color, but `text-(--var)` could be `14px` or `red`.

---

## 3. Advanced Variable Usage

While the shorthand is great for simple cases, some scenarios still require the full square-bracket syntax.

### Fallback Values

If your variable might be undefined, use the standard CSS fallback logic:
`text-[var(--primary,#000)]`

### Calculations

Calculations still require the `calc()` function inside square brackets:
`w-[calc(var(--width)*0.5)]`

### Setting Variables Inline

You can define a CSS variable directly on an element using "Arbitrary Properties":
`<div class="[--my-color:#ff0000] bg-(--my-color)">...</div>`

---

## 4. Quick Reference Summary Table

| Goal | Syntax Example |
| --- | --- |
| **Simple Variable** | `bg-(--main-bg)` |
| **Explicit Font Size** | `text-[length:--font-size]` |
| **Explicit Text Color** | `text-[color:--brand-red]` |
| **Variable + Opacity** | `text-(--primary)/50` |
| **Complex Calc** | `h-[calc(100vh-var(--nav-height))]` |

---

**Would you like me to convert this into a printable PDF format or a React/Tailwind component code snippet?**
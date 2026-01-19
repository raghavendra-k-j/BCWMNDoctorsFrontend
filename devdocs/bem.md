I'll teach you BEM (Block Element Modifier) completely! It's a powerful methodology created by Yandex.

## BEM Core Concept

BEM stands for **Block**, **Element**, **Modifier**. It's a naming convention that makes your CSS more maintainable, modular, and self-documenting.

---

## 1. Block

A standalone component that is meaningful on its own.

**Naming:** `block-name` (lowercase, hyphen-separated)

```css
.card { }
.navigation { }
.search-form { }
.user-profile { }
.product-list { }
```

**Characteristics:**
- Can be nested inside other blocks
- Can be reused anywhere
- Independent and self-contained
- Doesn't define positioning/layout (margins, positions)

---

## 2. Element

A part of a block that has no standalone meaning. Elements are semantically tied to their block.

**Naming:** `block__element` (double underscore)

```css
.card { }
.card__header { }
.card__body { }
.card__footer { }
.card__title { }
.card__image { }

.navigation { }
.navigation__list { }
.navigation__item { }
.navigation__link { }

.search-form { }
.search-form__input { }
.search-form__button { }
.search-form__label { }
```

**Characteristics:**
- Always part of a block, never standalone
- Can't be nested: `block__element__subelement` ❌
- Can exist inside other elements structurally, but naming stays flat

**Wrong:**
```css
/* DON'T DO THIS */
.card__header__title { }
```

**Correct:**
```css
/* Both are direct children of card in BEM naming */
.card__header { }
.card__title { }
```

---

## 3. Modifier

A flag that changes appearance, behavior, or state of a block or element.

**Naming:** 
- `block--modifier` or `block__element--modifier` (double hyphen)
- `block--modifier-value` for key-value modifiers

```css
/* Boolean modifiers (on/off) */
.card--featured { }
.card--disabled { }
.button--primary { }
.button--loading { }

/* Key-value modifiers */
.card--size-large { }
.card--size-small { }
.button--color-red { }
.button--color-blue { }

/* Element modifiers */
.card__title--highlighted { }
.navigation__item--active { }
.search-form__input--error { }
```

---

## Complete BEM Structure Examples

### Example 1: Card Component

```html
<div class="card card--featured card--size-large">
  <div class="card__header">
    <h2 class="card__title card__title--emphasized">Title</h2>
    <span class="card__badge">New</span>
  </div>
  
  <div class="card__body">
    <img class="card__image" src="..." alt="...">
    <p class="card__description">Description text</p>
  </div>
  
  <div class="card__footer">
    <button class="card__button card__button--primary">Read More</button>
  </div>
</div>
```

```css
/* Block */
.card {
  border: 1px solid #ddd;
  border-radius: 8px;
}

/* Elements */
.card__header {
  padding: 1rem;
  border-bottom: 1px solid #eee;
}

.card__title {
  font-size: 1.5rem;
  font-weight: bold;
}

.card__badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: #007bff;
  color: white;
}

.card__body {
  padding: 1rem;
}

.card__image {
  width: 100%;
  height: auto;
}

.card__description {
  color: #666;
}

.card__footer {
  padding: 1rem;
  border-top: 1px solid #eee;
}

.card__button {
  padding: 0.5rem 1rem;
  border: none;
  cursor: pointer;
}

/* Block modifiers */
.card--featured {
  border-color: gold;
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.card--size-large {
  max-width: 800px;
}

.card--size-small {
  max-width: 300px;
}

/* Element modifiers */
.card__title--emphasized {
  color: #007bff;
  text-transform: uppercase;
}

.card__button--primary {
  background: #007bff;
  color: white;
}
```

### Example 2: Navigation

```html
<nav class="navigation navigation--horizontal">
  <ul class="navigation__list">
    <li class="navigation__item navigation__item--active">
      <a href="#" class="navigation__link">Home</a>
    </li>
    <li class="navigation__item">
      <a href="#" class="navigation__link">About</a>
    </li>
    <li class="navigation__item navigation__item--disabled">
      <a href="#" class="navigation__link">Contact</a>
    </li>
  </ul>
  
  <button class="navigation__toggle">
    <span class="navigation__icon"></span>
  </button>
</nav>
```

```css
.navigation {
  background: #333;
}

.navigation__list {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
}

.navigation__item {
  position: relative;
}

.navigation__link {
  display: block;
  padding: 1rem;
  color: white;
  text-decoration: none;
}

.navigation__toggle {
  display: none;
  background: transparent;
  border: none;
}

.navigation__icon {
  display: block;
  width: 24px;
  height: 2px;
  background: white;
}

/* Modifiers */
.navigation--horizontal .navigation__list {
  flex-direction: row;
}

.navigation--vertical .navigation__list {
  flex-direction: column;
}

.navigation__item--active .navigation__link {
  background: #007bff;
}

.navigation__item--disabled .navigation__link {
  opacity: 0.5;
  pointer-events: none;
}
```

---

## BEM Naming Rules & Standards

### 1. **Use lowercase and hyphens**
```css
✅ .user-profile { }
✅ .search-form__input { }
❌ .UserProfile { }
❌ .search_form__input { }
```

### 2. **Blocks should be nouns**
```css
✅ .menu { }
✅ .button { }
✅ .header { }
❌ .red { }
❌ .large { }
```

### 3. **Elements describe what they are, not where they are**
```css
✅ .card__title { }
✅ .card__image { }
❌ .card__top-text { }
❌ .card__left-image { }
```

### 4. **Modifiers describe states or variations**
```css
✅ .button--primary { }
✅ .button--disabled { }
✅ .button--size-large { }
❌ .button--blue { } /* Use semantic names */
```

### 5. **Don't use element nesting in naming**
```html
<!-- HTML structure can be nested -->
<div class="card">
  <div class="card__header">
    <h2 class="card__title">Not card__header__title</h2>
  </div>
</div>
```

```css
/* Flat naming even if HTML is nested */
✅ .card__title { }
❌ .card__header__title { }
```

### 6. **Modifier must be used with base class**
```html
<!-- Always include both -->
✅ <div class="button button--primary">Click</div>
❌ <div class="button--primary">Click</div>
```

```css
.button {
  /* base styles */
}

.button--primary {
  /* only modifier-specific changes */
  background: blue;
}
```

---

## Mix: Combining Blocks

You can use multiple blocks on the same element (mix).

```html
<div class="header">
  <!-- Logo is a separate block used inside header -->
  <div class="logo header__logo">
    <img class="logo__image" src="..." alt="...">
  </div>
  
  <!-- Search form is a separate block -->
  <form class="search-form header__search">
    <input class="search-form__input" type="text">
  </form>
</div>
```

```css
/* Logo block */
.logo {
  display: inline-block;
}

.logo__image {
  height: 50px;
}

/* Header positions the logo */
.header__logo {
  margin-right: 2rem;
}

/* Search form block */
.search-form {
  display: flex;
}

/* Header positions the search */
.header__search {
  margin-left: auto;
}
```

---

## Common Modifier Patterns

### Boolean Modifiers
```css
.button--disabled { }
.card--featured { }
.menu--open { }
.form--valid { }
.item--active { }
```

### Key-Value Modifiers
```css
/* Size */
.button--size-small { }
.button--size-medium { }
.button--size-large { }

/* Theme */
.card--theme-light { }
.card--theme-dark { }

/* Type */
.button--type-primary { }
.button--type-secondary { }
.button--type-danger { }
```

### State Modifiers (often with `is-` or `has-` prefix)
```css
.menu--is-open { }
.form--is-loading { }
.card--has-image { }
.input--is-focused { }
```

---

## BEM with CSS Preprocessors (Sass/SCSS)

BEM works great with nesting in Sass:

```scss
.card {
  border: 1px solid #ddd;
  
  &__header {
    padding: 1rem;
  }
  
  &__title {
    font-size: 1.5rem;
    
    &--emphasized {
      color: blue;
    }
  }
  
  &__body {
    padding: 1rem;
  }
  
  &--featured {
    border-color: gold;
  }
  
  &--size {
    &-large {
      max-width: 800px;
    }
    
    &-small {
      max-width: 300px;
    }
  }
}
```

---

## When NOT to use BEM

**Don't use BEM for:**
- Utility classes: `.text-center`, `.mt-4`, `.flex`
- State classes: `.active`, `.open`, `.hidden` (when used globally)
- JavaScript hooks: `.js-modal-trigger`

**Example mixing BEM with utilities:**
```html
<button class="button button--primary text-center mt-4">
  Submit
</button>
```

---

## Key Takeaways

1. **Block**: Standalone component (`.card`)
2. **Element**: Part of block (`.card__title`)
3. **Modifier**: Variation or state (`.card--featured`)
4. **Naming**: `block-name__element-name--modifier-name`
5. **Flat structure**: No `block__element__element`
6. **Always use modifier WITH base**: `class="button button--primary"`
7. **Semantic names**: Describe what it is, not how it looks
8. **Consistency**: Stick to the convention throughout your project

BEM makes your CSS predictable, maintainable, and scalable. The naming convention might feel verbose at first, but it prevents CSS conflicts and makes your codebase much easier to understand!
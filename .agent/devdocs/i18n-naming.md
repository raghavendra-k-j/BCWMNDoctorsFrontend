Here is the formal documentation for your team’s localization naming conventions. I have also included a specific **System Prompt** section at the end that you can copy-paste into your AI tools (Cursor, Copilot, ChatGPT, etc.) to ensure they automatically generate code following these rules.

-----

# 📘 i18n & Localization Naming Conventions

## 1\. Core Philosophy: The "Entity-Attribute" Strategy

Do **not** name keys based on *where* they appear (e.g., `login_screen_username_label`).
**Do** name keys based on *what* the data represents (e.g., `label_username`).

**Why?**

  * **Reusability:** A `label_first_name` can be used in a Form, a Read-Only Detail View, a Table Header, and an CSV Export column.
  * **Predictability:** Developers stop guessing between `field_`, `text_`, or `input_` and stick to standard prefixes.

-----

## 2\. Standard Prefixes

All keys must start with a semantic prefix defining their function.

| Prefix | Meaning | Usage | Example |
| :--- | :--- | :--- | :--- |
| **`label_`** | **Attribute Name** | Form labels, Table headers, Detail rows. | `label_first_name`, `label_email` |
| **`ph_`** | **Placeholder** | Ghost text inside input fields. | `ph_enter_email`, `ph_select_date` |
| **`btn_`** | **Action / Button** | Buttons, Links, CTAs. | `btn_save`, `btn_cancel`, `btn_upload` |
| **`heading_`** | **Titles** | Section headers, Modal titles, Page titles. | `heading_basic_info`, `heading_security` |
| **`msg_`** | **System Feedback** | Toasts, Loading states, Success messages. | `msg_update_success`, `msg_loading` |
| **`err_`** | **Validation Error** | Form validation messages. | `err_required`, `err_invalid_email` |
| **`val_`** | **Value / Enum** | Visible text for Dropdown/Select options. | `val_active`, `val_pending`, `val_hidden` |
| **`unit_`** | **Units** | Suffixes for data (years, kg, cm). | `unit_years_exp` |

-----

## 3\. Comparison: Before vs. After

### ❌ Bad (Context-Based)

*Mixes UI context with data. Hard to maintain.*

```json
{
  "staff_details_field_first_name": "First Name",
  "login_screen_first_name_input": "First Name",
  "table_header_fname": "First Name",
  "upsert_submit_button": "Save"
}
```

### ✅ Good (Entity-Attribute Based)

*Clean, reusable, and predictable.*

```json
{
  "label_first_name": "First Name",
  "btn_save": "Save"
}
```

-----

## 4\. Specific Patterns

### Forms & Inputs

Always pair the label with its specific placeholder if unique.

```json
"label_password": "Password",
"ph_password": "Create a secure password"
```

### File Uploads

Treat the upload widget as a section containing actions.

```json
"label_profile_picture": "Profile Picture",
"ph_upload_picture": "Drag and drop to upload",
"btn_remove_picture": "Remove Picture"
```

### Common Actions

Generic actions should be short and reusable globally.

```json
"btn_edit": "Edit",
"btn_delete": "Delete",
"btn_cancel": "Cancel",
"btn_submit": "Submit"
```

-----

## 🤖 Instructions for AI Agents

*Copy and paste the block below into your AI tool's custom instructions or project rules.*

```markdown
### i18n Naming Conventions System Prompt

When generating JSON localization keys or React code involving translations (`t()` function), strictly follow the "Entity-Attribute" naming strategy.

**Rules:**
1. **Never** prefix keys with the screen name (e.g., no `login_screen_...`, `profile_page_...`).
2. **Always** use the following semantic prefixes:
   - `label_{attribute}` → For field labels, table headers, and detail view rows (e.g., `label_first_name`).
   - `ph_{attribute}` → For input placeholders (e.g., `ph_first_name`).
   - `btn_{action}` → For buttons and links (e.g., `btn_save`, `btn_edit_profile`).
   - `heading_{section}` → For titles (e.g., `heading_basic_info`).
   - `msg_{event}_{status}` → For system feedback (e.g., `msg_user_update_success`).
   - `err_{validation}` → For error messages (e.g., `err_email_required`).
   - `val_{value}` → For dropdown/enum display values (e.g., `val_visible`).

**Example Output:**
{
  "heading_account": "Account Settings",
  "label_username": "Username",
  "ph_username": "Enter your username",
  "err_username_taken": "This username is already taken",
  "btn_save_changes": "Save Changes"
}
```
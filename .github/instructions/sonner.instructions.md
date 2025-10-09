## Sonner Toast API

### Basic Usage
- `toast(message)` - Simple toast with string message
- `toast(message, options)` - Toast with options object

### Toast Types
- `toast.success(message, options)` - Success toast with checkmark
- `toast.error(message, options)` - Error toast with error icon
- `toast.promise(promise, messages)` - Promise-based toast (loading → success/error)
- `toast.loading(message, options)` - Loading toast with spinner
- `toast.custom(jsx, options)` - Custom JSX toast
- `toast.headless((toast) => jsx)` - Headless custom toast

### Options/Properties
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `description` | ReactNode | - | Additional description text |
| `closeButton` | boolean | false | Show close button |
| `invert` | boolean | false | Invert colors |
| `duration` | number | 4000 | Auto-close delay (ms) |
| `position` | string | 'bottom-right' | Toast position |
| `dismissible` | boolean | true | Allow manual dismissal |
| `icon` | ReactNode | - | Custom icon |
| `action` | ReactNode | - | Primary action button/JSX |
| `cancel` | ReactNode | - | Secondary cancel button/JSX |
| `id` | string | - | Unique toast ID |
| `testId` | string | - | Test identifier |
| `toasterId` | string | - | Associated toaster ID |
| `onDismiss` | function | - | Dismiss callback |
| `onAutoClose` | function | - | Auto-close callback |
| `containerAriaLabel` | string | 'Notifications' | ARIA label |
| `actionButtonStyle` | object | {} | Action button styles |
| `cancelButtonStyle` | object | {} | Cancel button styles |
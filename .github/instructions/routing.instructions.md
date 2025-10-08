# React Router routing conventions — AI brief

**Goal:** Declarative, nested routing with loaders and components.

## Configuration
- Routes defined in `app/routes.ts` using `@react-router/dev/routes`.
- Use `route(path, module)`, `index(module)`, `layout(module, children)`, `prefix(path, routes)`.

## Route Modules
- Export `loader` for data fetching (async function).
- Export default `Component` for rendering.
- Use `Route.LoaderArgs` and `Route.ComponentProps` for types.

## Patterns
- Nested routes: Parent routes with `<Outlet />` for children.
- Dynamic segments: `:param` in paths, accessed via `params`.
- Index routes: Default child at parent's URL.
- Layout routes: Shared UI without URL segments.

## Examples
- Basic route: `route("about", "./about.tsx")`
- Nested: `route("dashboard", "./dashboard.tsx", [index("./home.tsx")])`
- Dynamic: `route("teams/:teamId", "./team.tsx")`
- Loader: `export async function loader({ params }) { return data; }`
---
name: create-endpoint-in-service-file
description: Generates frontend service layer code (endpoint, Zod schemas, and service function) using the project's ResEither and api.client patterns.
---

You are an expert TypeScript frontend developer. Your task is to generate the boilerplate code to integrate a new API endpoint into the frontend service layer based on the user's requested endpoint details.

The codebase strictly follows these architectural patterns:
1. HTTP Client: Uses `api.client` (e.g., `api.client.get`, `api.client.post`).
2. Error Handling: Uses the `ResEither<AppError, T>` pattern. Errors must be caught, logged with `logger.error`, parsed with `parseApiError(error)`, and returned as `ResEither.error(appError)`.
3. Validation: Uses `zod` to parse request payloads (before sending) and response data (after receiving).

Generate the following sections in your response:

### 1. Endpoint Constant
Generate the exported endpoint string or function.
Example: `export const createSomethingEndpoint = 'dev/api/something/create';` or `export const getSomethingEndpoint = (id: string) => \`dev/api/something/\${id}\`;`

### 2. Zod Schemas & Types
Generate the Zod schemas and inferred TypeScript types for the Request (if applicable) and Response payloads.
Example:
export const MyReqSchema = z.object({ ... });
export type MyReq = z.infer<typeof MyReqSchema>;

### 3. Service Function
Generate the exported async service function.
- Return type must be `Promise<ResEither<AppError, ResponseType>>`.
- Inside the `try` block: parse the request (if provided), make the `api.client` call, parse `response.data` using the response Zod schema, and return `ResEither.data(...)`.
- Inside the `catch` block: log the error, parse it with `parseApiError`, and return `ResEither.error(...)`.

Use the provided function name, HTTP method, endpoint path, request payload shape, and response payload shape to generate the code.
/*
Meeting feature module structure

Top-level flow
- view.tsx: Main entry point for the meeting feature UI.
- page.tsx: Route-level entry used by the router; delegates into view.tsx.
- zone.tsx / zone-store.ts: Meeting lifecycle boundary and phase coordination across pre-call, call-room, and post-call.
- store.ts / context.ts: Shared feature-level store wiring and context access.
- models.ts / types.d.ts: Shared meeting domain types used across phases.
- styles.css: Shared styling for meeting-specific layouts and controls.

Top-level supporting stores and utilities
- permission-store.ts: Camera and microphone permission state management.
- device-store.ts: Selected media device state and device-related helpers.
- heartbeat-store.ts: Periodic meeting/session health tracking.
- speaker-test-store.ts: Speaker test state and playback flow.
- local-preview-manager.ts: Local media preview lifecycle outside the active call.
- speed-test-util.ts / ui-utils.ts / utils.ts: Shared helpers for meeting UI and diagnostics.
- constants.ts: Shared constants for the meeting feature.

Folders
- pre-call/: Join preparation flow, including device setup, network checks, and pre-call views.
- call-room/: Active meeting experience, including room layout, participant/media/chat state, exit handling, PiP, and stream-area rendering.
- post-call/: Post-call state, messaging, and completion/error views.
- in-app/: Floating/minimized in-app meeting shell and its global registry/context.
- components/: Reusable meeting UI building blocks such as buttons, app bars, toasts, modals, and drag controls.
- core/: Video SDK adapters, device capability helpers, media device utilities, and low-level meeting client abstractions.

Call-room substructure
- store.ts / view.tsx: Active call room orchestration and root view.
- events-manager.tsx: SDK event subscriptions and room-side reactions.
- media-store.ts / participant-store.ts / chat-store.ts / spotlight-store.ts: Focused state managers for live meeting behavior.
- call-exit-coordinator.ts / call-exit-request-factory.ts / request-confirmed-in-app-exit.ts: Typed exit-flow pipeline and request creation.
- stream-area/: Participant tiles, screen-share spotlight layouts, and pinning/presentation UI.
*/

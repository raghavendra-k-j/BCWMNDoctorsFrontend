Documentation Requirements:

Add multi-line comments (/* */) at the TOP of each component definition (right before the component function/export)
Keep comments to 1-3 lines maximum
Write in simple, plain English that anyone can understand at a glance
Explain WHAT the component does, not HOW it works technically
Avoid technical jargon - write for non-developers when possible
DO NOT include the component name in the comment (it's already visible in the code)

Format:
javascript/*
 * Brief description of what this component does.
 * Additional context if needed (max 2 more lines).
 */
export function ComponentName() {
Good Examples:
javascript/*
 * Initializes the meeting zone store and provides it to child components via context.
 * Manages the loading and error states during the zone initialization process.
 */
export function MeetingZone({ children }: { children: React.ReactNode }) {
javascript/*
 * Shows the login screen where users enter their email and password.
 */
export function LoginForm() {
javascript/*
 * Displays all patients in a table with their basic information.
 * Users can click on a patient to see their full details.
 */
export function PatientList() {
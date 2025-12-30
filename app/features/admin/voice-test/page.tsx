/**
 * Voice Transcriber Test Page
 * A test page to demonstrate the global transcriber functionality
 */

import { DemoVoiceForm } from "@/features/transcribe";

export default function VoiceTestPage() {
    return (
        <main className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-900 p-6">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Voice Transcriber Test
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                    This page demonstrates the global transcriber. Click the mic button in the app bar to fill the form with voice.
                </p>
                
                <DemoVoiceForm />
            </div>
        </main>
    );
}

import ReactDOM from "react-dom";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { Unlock } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Input } from "@/ui/components/input/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card/card";

const PIN = "1234";
const AUTO_LOCK_MS = 60 * 60 * 1000;

function LockButton({ onOpen }: { onOpen: () => void }) {
  return (
    <Button variant="ghost" size="icon" onClick={onOpen} aria-label="Open lock">
      <Unlock />
    </Button>
  );
}

function LockOverlay({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setValue("");
      setError("");
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleUnlock = useCallback(() => {
    if (value === PIN) {
      onClose();
      setValue("");
      setError("");
    } else {
      setError("Incorrect PIN. Please try again.");
    }
  }, [value, onClose]);

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") handleUnlock();
  };

  return isOpen
    ? ReactDOM.createPortal(
        <div className="fixed inset-0 z-50 bg-white/10 backdrop-blur-xl flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <Card className="w-full max-w-sm bg-surface/80 backdrop-blur-sm border border-white/10 shadow-lg">
            <CardHeader className="text-center">
              <div className="flex flex-col items-center space-y-2">
                <img src="/branding/logo.png" alt="Aryamba logo" className="w-12 h-12" />
                <CardTitle>Aryamba</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-secondary text-center">Your app is locked. Enter PIN to unlock.</p>
              <Input
                ref={inputRef as any}
                type="password"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError("");
                }}
                maxLength={4}
                placeholder="PIN"
                onKeyDown={onKeyDown}
                className="text-center"
                aria-label="Enter PIN"
              />
              {error && <p className="text-destructive text-sm text-center">{error}</p>}
              <Button onClick={handleUnlock} className="w-full">
                Unlock App
              </Button>
            </CardContent>
          </Card>
        </div>,
        document.body
      )
    : null;
}

export default function LockScreen() {
  const [open, setOpen] = useState(false);
  const timer = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), AUTO_LOCK_MS);
  }, []);

  useEffect(() => {
    const events = ["mousemove", "keydown", "click", "scroll"] as const;
    const handler = () => resetTimer();
    events.forEach((ev) => window.addEventListener(ev, handler));
    resetTimer();
    return () => {
      if (timer.current) clearTimeout(timer.current);
      events.forEach((ev) => window.removeEventListener(ev, handler));
    };
  }, [resetTimer]);

  useEffect(() => {
    if (open) {
      const handlePopState = (e: PopStateEvent) => {
        e.preventDefault();
        window.history.pushState(null, "", window.location.href);
      };
      window.history.pushState(null, "", window.location.href);
      window.addEventListener("popstate", handlePopState);
      return () => window.removeEventListener("popstate", handlePopState);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

  return (
    <div className="p-4">
      {!open && <LockButton onOpen={() => setOpen(true)} />}
      <LockOverlay isOpen={open} onClose={() => { setOpen(false); resetTimer(); }} />
    </div>
  );
}

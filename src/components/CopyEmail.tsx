"use client";

import { useState } from "react";

export function CopyEmail({ email, label, done }: { email: string; label: string; done: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus(done);
      window.setTimeout(() => setStatus(""), 2500);
    } catch {
      setStatus("");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="label-mono rounded-full border border-line px-4 py-2.5 text-muted transition-colors duration-300 hover:border-cyan/60 hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
      >
        {label}
      </button>
      <span aria-live="polite" className="label-mono text-success">
        {status}
      </span>
    </>
  );
}

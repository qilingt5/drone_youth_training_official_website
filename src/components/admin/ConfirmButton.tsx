"use client";

/** Submit button that asks for confirmation (message already translated). */
export function ConfirmButton({ label, confirm, className }: { label: string; confirm: string; className?: string }) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
    >
      {label}
    </button>
  );
}

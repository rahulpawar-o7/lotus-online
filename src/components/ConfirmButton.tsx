"use client";
export function ConfirmButton({ message, className, disabled, children }: { message: string; className?: string; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      disabled={disabled}
      className={className}
      onClick={(e) => {
        if (disabled || !confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

interface LoadingSpinnerProps {
  label?: string;
  fullPage?: boolean;
}

export default function LoadingSpinner({ label = 'Loading…', fullPage = false }: LoadingSpinnerProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${fullPage ? 'py-24' : 'py-12'}`}
      role="status"
      aria-live="polite"
    >
      <span className="h-8 w-8 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin" />
      <span className="text-sm text-charcoal/50">{label}</span>
    </div>
  );
}

import { AlertTriangle, RefreshCw } from 'lucide-react';

interface DataErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export default function DataErrorState({ message = 'We couldn’t load this content. Please check your connection and try again.', onRetry }: DataErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center" role="alert">
      <span className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-error/10 text-error">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <p className="text-sm text-charcoal/70 max-w-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline gap-2 text-sm">
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}

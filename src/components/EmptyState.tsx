import type { ReactNode } from 'react';
import { PackageSearch } from 'lucide-react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-charcoal/20 mb-4">
        {icon || <PackageSearch className="h-16 w-16" />}
      </div>
      <h3 className="font-heading font-semibold text-lg text-charcoal mb-1.5">{title}</h3>
      {description && <p className="text-sm text-charcoal/50 max-w-md mb-5">{description}</p>}
      {action}
    </div>
  );
}

import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
}

export default function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const location = useLocation();
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-charcoal/60 py-3 overflow-x-auto">
      <Link to="/" className="flex items-center gap-1 hover:text-primary transition-colors shrink-0">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <span key={i} className="flex items-center gap-1 shrink-0">
            <ChevronRight className="h-3.5 w-3.5 text-charcoal/30" />
            {crumb.to && !isLast ? (
              <Link to={crumb.to} className="hover:text-primary transition-colors">
                {crumb.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-charcoal font-medium' : ''}>{crumb.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

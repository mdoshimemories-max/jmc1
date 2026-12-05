import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  linkTo?: string;
  linkLabel?: string;
  children?: ReactNode;
}

export default function SectionHeading({ title, linkTo, linkLabel, children }: SectionHeadingProps) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h2 className="section-title">{title}</h2>
        </div>
        <svg viewBox="0 0 80 6" className="h-1.5 w-16" aria-hidden="true">
          <path d="M2 4 C20 1, 40 1, 78 4" stroke="#3AA0DC" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      </div>
      {linkTo && (
        <Link to={linkTo} className="flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-dark transition-colors shrink-0">
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
      {children}
    </div>
  );
}

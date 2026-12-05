import { Star } from 'lucide-react';

export default function StarRating({ rating, count, size = 'sm' }: { rating: number; count?: number; size?: 'sm' | 'md' }) {
  const starSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${star <= Math.round(rating) ? 'text-warning fill-warning' : 'text-charcoal/20'}`}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-charcoal/50">({count})</span>
      )}
    </div>
  );
}

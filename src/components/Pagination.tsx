interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages: (number | string)[] = [];
  const add = (p: number | string) => pages.push(p);

  if (currentPage > 1) add(1);
  if (currentPage > 3) add('...');
  for (let p = Math.max(2, currentPage - 1); p <= Math.min(totalPages - 1, currentPage + 1); p++) {
    add(p);
  }
  if (currentPage < totalPages - 2) add('...');
  if (totalPages > 1) add(totalPages);

  return (
    <nav className="flex items-center justify-center gap-1 mt-8" aria-label="Pagination">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="btn-outline px-3 py-2 text-sm disabled:opacity-30"
        aria-label="Previous page"
      >
        Prev
      </button>
      {pages.map((p, i) =>
        typeof p === 'number' ? (
          <button
            key={i}
            onClick={() => onPageChange(p)}
            className={`min-w-9 h-9 px-2 rounded-lg text-sm font-medium transition-colors ${
              p === currentPage ? 'bg-primary text-white' : 'bg-white border border-charcoal/15 text-charcoal hover:border-primary hover:text-primary'
            }`}
            aria-current={p === currentPage ? 'page' : undefined}
          >
            {p}
          </button>
        ) : (
          <span key={i} className="px-2 text-charcoal/40">…</span>
        ),
      )}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="btn-outline px-3 py-2 text-sm disabled:opacity-30"
        aria-label="Next page"
      >
        Next
      </button>
    </nav>
  );
}

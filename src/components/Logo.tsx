interface LogoProps {
  className?: string;
  /** show the wordmark text, otherwise just the mark */
  withText?: boolean;
  variant?: 'light' | 'dark';
}

/**
 * JMC logo — white lowercase "jmc" wordmark with a blue wave swoosh.
 * SVG inline so it renders without an external file. To use a real
 * logo image, replace this component with an <img src="/logo.png" />.
 */
export default function Logo({ className = '', withText = true, variant = 'light' }: LogoProps) {
  const textColor = variant === 'light' ? '#FFFFFF' : '#23262B';
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      {withText && (
        <span
          className="font-heading font-extrabold italic tracking-tight"
          style={{ color: textColor, fontSize: '1.6rem', lineHeight: 1 }}
          aria-label="JMC"
        >
          jmc
        </span>
      )}
      <svg
        viewBox="0 0 60 14"
        className="mt-0.5 h-3 w-auto"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path
          d="M2 9 C12 3, 20 3, 30 8 C40 13, 48 13, 58 6"
          stroke="#3AA0DC"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

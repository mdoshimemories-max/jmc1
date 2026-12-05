interface WaveDividerProps {
  className?: string;
  color?: string;
  flip?: boolean;
}

export default function WaveDivider({ className = '', color = '#3AA0DC', flip = false }: WaveDividerProps) {
  return (
    <div className={`w-full overflow-hidden leading-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1200 60"
        preserveAspectRatio="none"
        className="w-full h-12"
        style={{ transform: flip ? 'rotate(180deg)' : undefined }}
      >
        <path
          d="M0 30 C150 55 350 5 600 25 C850 45 1050 5 1200 30 L1200 60 L0 60 Z"
          fill={color}
          opacity="0.12"
        />
        <path
          d="M0 40 C200 60 400 20 600 35 C800 50 1000 20 1200 40 L1200 60 L0 60 Z"
          fill={color}
          opacity="0.2"
        />
      </svg>
    </div>
  );
}

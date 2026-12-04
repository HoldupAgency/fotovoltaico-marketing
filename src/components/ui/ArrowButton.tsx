interface ArrowButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  bgColor?: string;
  textColor?: string;
  circleColor?: string;
  arrowColor?: string;
  className?: string;
}

const ARROW_ICON = (
  <svg width="12" height="12" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M4.37316 0.00259691C4.28526 -0.00536267 4.19667 0.00508024 4.11304 0.0332581C4.0294 0.061436 3.95255 0.106732 3.88739 0.166257C3.82223 0.225783 3.77019 0.298232 3.73459 0.378987C3.69898 0.459741 3.68059 0.547028 3.68059 0.635284C3.68059 0.72354 3.69898 0.810827 3.73459 0.891581C3.77019 0.972335 3.82223 1.04478 3.88739 1.10431C3.95255 1.16384 4.0294 1.20913 4.11304 1.23731C4.19667 1.26549 4.28526 1.27593 4.37316 1.26797L10.8329 1.27177L0.163261 11.9414C0.0541928 12.0627 -0.00419589 12.2212 0.0001267 12.3843C0.00444929 12.5473 0.071154 12.7025 0.186495 12.8178C0.301836 12.9332 0.457026 12.9999 0.620086 13.0042C0.783146 13.0085 0.941652 12.9501 1.06294 12.8411L11.7326 2.17145L11.7275 8.63244C11.7314 8.79904 11.7992 8.95774 11.9171 9.07557C12.0349 9.1934 12.1936 9.26129 12.3602 9.26513C12.4433 9.26526 12.5257 9.24899 12.6025 9.21724C12.6793 9.18549 12.7491 9.13889 12.8079 9.08011C12.8666 9.02134 12.9132 8.95154 12.945 8.87472C12.9767 8.7979 12.993 8.71557 12.9929 8.63244L12.9929 0.635283C12.9945 0.55176 12.9792 0.468773 12.948 0.391292C12.9167 0.313811 12.8702 0.243429 12.8111 0.184358C12.7521 0.125288 12.6817 0.0787425 12.6042 0.047511C12.5267 0.0162795 12.4437 0.0010035 12.3602 0.00259631L4.37316 0.00259691Z"
      fill="currentColor"
    />
  </svg>
);

export default function ArrowButton({
  label,
  href,
  onClick,
  bgColor = "var(--color-accent)",
  textColor = "var(--color-background)",
  circleColor = "var(--color-background)",
  arrowColor = "var(--color-foreground)",
  className = "",
}: ArrowButtonProps) {
  const sharedClass = `group/arrow font-satoshi inline-flex items-center gap-5 rounded-full py-3 px-7 sm:py-[5px] sm:pr-0 sm:pl-7 text-sm font-medium transition-opacity duration-200 hover:opacity-80 ${className}`;
  const sharedStyle = { backgroundColor: bgColor, color: textColor };

  const inner = (
    <>
      <span className="w-full text-center sm:w-auto sm:text-left">{label}</span>
      <span
        className="mr-[6px] hidden h-[43px] w-[43px] shrink-0 items-center justify-center rounded-full sm:flex"
        style={{ backgroundColor: circleColor, color: arrowColor }}
      >
        <span className="inline-flex transition-transform duration-300 ease-out group-hover/arrow:rotate-45">
          {ARROW_ICON}
        </span>
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={sharedClass} style={sharedStyle}>
        {inner}
      </button>
    );
  }

  return (
    <a href={href} className={sharedClass} style={sharedStyle}>
      {inner}
    </a>
  );
}

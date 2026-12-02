export function TaoIcon({
  size = 16,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.6 17.65c-.85 0-1.35-.47-1.35-1.46V9.68h4.92c1.24 0 2.08-.77 2.08-1.92H6.88c-1.56 0-2.63 1.07-2.63 2.56v.46h1.92v-.22c0-.54.34-.88.94-.88h2.9v6.68c0 2.08 1.24 3.32 3.31 3.32 1.03 0 1.87-.3 2.48-.88l-.84-1.53c-.36.26-.82.38-1.36.38z" />
    </svg>
  );
}

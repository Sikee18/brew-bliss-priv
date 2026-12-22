import './TableBadge.css';

interface TableBadgeProps {
  tableNumber: string;
  variant?: 'compact' | 'banner';
}

export function TableBadge({ tableNumber, variant = 'compact' }: TableBadgeProps) {
  return (
    <span
      className={`bb-table-badge bb-table-badge--${variant}`}
      aria-label={`Detected Table ${tableNumber}`}
    >
      <svg
        className="bb-table-badge__icon"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
        <path
          d="M14 14H17V17H14V14ZM18 18H21V21H18V18ZM18 14H21M14 21H17"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
      <span>
        {variant === 'banner' ? `Seated at Table ${tableNumber}` : `Table ${tableNumber}`}
      </span>
    </span>
  );
}

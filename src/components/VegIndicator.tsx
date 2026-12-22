import type { DietaryType } from '../types/menu';
import './VegIndicator.css';

interface VegIndicatorProps {
  dietary: DietaryType;
  showLabel?: boolean;
}

export function VegIndicator({ dietary, showLabel = false }: VegIndicatorProps) {
  const isVeg = dietary === 'veg';
  const label = isVeg ? 'Vegetarian' : 'Non-Vegetarian';

  return (
    <span
      className={`bb-dietary bb-dietary--${dietary}`}
      aria-label={label}
      title={label}
    >
      <span className="bb-dietary__box" aria-hidden="true">
        <span className="bb-dietary__dot" />
      </span>
      {showLabel && (
        <span className="bb-dietary__label">{isVeg ? 'Veg' : 'Non-Veg'}</span>
      )}
    </span>
  );
}

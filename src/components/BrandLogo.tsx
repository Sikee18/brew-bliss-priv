import { useRestaurant } from '../context/RestaurantContext';
import './BrandLogo.css';

interface BrandLogoProps {
  tone?: 'dark' | 'light';
}

export function BrandLogo({ tone = 'dark' }: BrandLogoProps) {
  const { settings } = useRestaurant();

  return (
    <span className={`bb-logo bb-logo--${tone}`}>
      {settings.logoUrl ? (
        <img
          src={settings.logoUrl}
          alt={`${settings.name} logo`}
          className="bb-logo__mark"
          style={{ width: 32, height: 32, objectFit: 'contain', borderRadius: 6 }}
        />
      ) : (
        <svg
          className="bb-logo__mark"
          width="30"
          height="30"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 7.5C11 5.8 12.2 5 12.2 3.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M16 7.5C16 5.8 17.2 5 17.2 3.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M6.5 11.5H22V17.5C22 21.642 18.642 25 14.5 25H14C9.858 25 6.5 21.642 6.5 17.5V11.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M22 13.5H24.25C25.769 13.5 27 14.731 27 16.25C27 17.769 25.769 19 24.25 19H21.8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M5 27.5H24"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span className="bb-logo__wordmark">{settings.name}</span>
    </span>
  );
}

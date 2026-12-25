import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_RESTAURANT_SETTINGS } from '../config/defaultRestaurant';
import {
  subscribeCategories,
  subscribeMenuItems,
  subscribeRestaurantSettings,
} from '../services/dataService';
import type { MenuCategory, MenuItem, RestaurantSettings } from '../types/models';
import { useAuth } from './AuthContext';
import { formatPrice } from '../utils/table';

interface RestaurantContextType {
  settings: RestaurantSettings;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  loading: boolean;
  formatMoney: (amount: number) => string;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

function applyThemeToDocument(settings: RestaurantSettings): void {
  const root = document.documentElement;
  const { theme, name, tagline } = settings;

  root.style.setProperty('--color-caramel', theme.primaryColor);
  root.style.setProperty('--color-caramel-hover', theme.primaryHoverColor);
  root.style.setProperty('--color-espresso', theme.accentColor);
  root.style.setProperty('--color-cream', theme.backgroundColor);
  root.style.setProperty('--color-white', theme.surfaceColor);
  root.style.setProperty('--color-text-primary', theme.textColor);
  root.style.setProperty('--color-text-muted', theme.mutedTextColor);

  document.title = tagline ? `${name} | ${tagline}` : name;
}

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const { isStaff } = useAuth();
  const [settings, setSettings] = useState<RestaurantSettings>(DEFAULT_RESTAURANT_SETTINGS);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);

  useEffect(() => {
    const unsubSettings = subscribeRestaurantSettings((next) => {
      setSettings(next);
      applyThemeToDocument(next);
      setSettingsLoaded(true);
    });

    const unsubItems = subscribeMenuItems((next) => {
      setMenuItems(next);
      setMenuLoaded(true);
    });

    return () => {
      unsubSettings();
      unsubItems();
    };
  }, []);

  useEffect(() => {
    // Staff can read all categories (including hidden ones); customers only query enabled ones
    // so Firestore security rules allow unauthenticated reads cleanly.
    const unsubCategories = subscribeCategories(isStaff, (next) => {
      setCategories(next);
    });

    return () => {
      unsubCategories();
    };
  }, [isStaff]);

  const value = useMemo<RestaurantContextType>(
    () => ({
      settings,
      categories,
      menuItems,
      loading: !settingsLoaded || !menuLoaded,
      formatMoney: (amount: number) =>
        formatPrice(amount, settings.currencySymbol, settings.currencyLocale),
    }),
    [settings, categories, menuItems, settingsLoaded, menuLoaded],
  );

  return (
    <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>
  );
}

export function useRestaurant(): RestaurantContextType {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return ctx;
}

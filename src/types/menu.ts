export type { DietaryType, PageRoute } from './models';

export type MenuCategoryId = string;

export interface MenuCategory {
  id: MenuCategoryId;
  title: string;
  subtitle: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  dietary: 'veg' | 'non-veg';
  image: string;
  imageAlt: string;
  categoryId: MenuCategoryId;
  featured?: boolean;
}

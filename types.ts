export interface Category {
  id: string;
  name: string;
  subcategories: string[];
}

export interface ImageItem {
  id: string;
  url: string;
  title: string;
  category: string;
  subcategory: string;
  width: number;
  height: number;
  likes: number;
}

export interface AIEditConfig {
  prompt: string;
  mode: 'edit' | 'expand';
}

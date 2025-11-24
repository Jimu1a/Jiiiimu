import { Category, ImageItem } from './types';

export const CATEGORIES: Category[] = [
  {
    id: 'expression',
    name: 'Expression',
    subcategories: ['Happy', 'Sad', 'Angry', 'Curious', 'Sleepy', 'Goofy']
  },
  {
    id: 'action',
    name: 'Action',
    subcategories: ['Running', 'Jumping', 'Sleeping', 'Eating', 'Playing', 'Walking']
  },
  {
    id: 'tone',
    name: 'Tone',
    subcategories: ['Warm', 'Cool', 'Black & White', 'Vintage', 'High Contrast', 'Pastel']
  },
  {
    id: 'scene',
    name: 'Scene',
    subcategories: ['Indoor', 'Outdoor', 'Studio', 'Park', 'Beach', 'Urban']
  },
  {
    id: 'environment',
    name: 'Environment',
    subcategories: ['Sunny', 'Rainy', 'Snowy', 'Cloudy', 'Sunset', 'Night']
  }
];

// Helper to generate mock images
const generateMockImages = (count: number): ImageItem[] => {
  const items: ImageItem[] = [];
  for (let i = 0; i < count; i++) {
    const catIndex = Math.floor(Math.random() * CATEGORIES.length);
    const category = CATEGORIES[catIndex];
    const subIndex = Math.floor(Math.random() * category.subcategories.length);
    const subcategory = category.subcategories[subIndex];
    
    const width = Math.random() > 0.5 ? 800 : 600;
    const height = Math.random() > 0.5 ? 600 : 800;
    
    // Randomly select dog or cat
    const animal = Math.random() > 0.5 ? 'dog' : 'cat';
    // Clean subcategory for URL keywords (remove spaces, special chars)
    const keyword = subcategory.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    items.push({
      id: `img-${i}`,
      // Use loremflickr with animal and subcategory keywords to guarantee pet images
      url: `https://loremflickr.com/${width}/${height}/${animal},${keyword}?lock=${i}`,
      title: `${subcategory} ${category.name}`,
      category: category.id,
      subcategory: subcategory,
      width,
      height,
      likes: Math.floor(Math.random() * 1000) + 50
    });
  }
  return items;
};

export const MOCK_IMAGES = generateMockImages(150);
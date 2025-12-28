export interface Product {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviews: number;
  category?: string;
}

export const REFERENCE_PRODUCT: Product = {
  id: "B0XYZ123",
  title: "ProBrand Steel Bottle 32oz Insulated",
  price: 29.99,
  rating: 4.2,
  reviews: 1247,
  category: "Sports & Outdoors"
};

// MOCK_PRODUCTS_HAPPY: 5 good products that will pass filters
export const MOCK_PRODUCTS_HAPPY: Product[] = [
  {
    id: "B08HYM1234",
    title: "HydroFlask Wide Mouth Water Bottle 32oz - Vacuum Insulated Stainless Steel",
    price: 44.99,
    rating: 4.5,
    reviews: 8932,
    category: "Sports & Outdoors"
  },
  {
    id: "B07GJQ5678",
    title: "Yeti Rambler 26oz Insulated Stainless Steel Water Bottle with Chug Cap",
    price: 34.99,
    rating: 4.4,
    reviews: 5621,
    category: "Sports & Outdoors"
  },
  {
    id: "B09KLM9012",
    title: "Stanley Adventure Quencher Travel Tumbler 30oz - Hammertone Green",
    price: 35.00,
    rating: 4.3,
    reviews: 4102,
    category: "Sports & Outdoors"
  },
  {
    id: "B08NOP3456",
    title: "Contigo Autoseal Chill Stainless Steel Water Bottle 24oz - Vacuum Insulated",
    price: 24.99,
    rating: 4.1,
    reviews: 2891,
    category: "Sports & Outdoors"
  },
  {
    id: "B07QRS7890",
    title: "CamelBak Chute Mag Water Bottle 32oz - Stainless Steel Insulated",
    price: 22.00,
    rating: 4.0,
    reviews: 1523,
    category: "Sports & Outdoors"
  }
];

// MOCK_PRODUCTS_FAILURE: 5 bad products that will fail filters
export const MOCK_PRODUCTS_FAILURE: Product[] = [
  {
    id: "B01ABC1234",
    title: "Cheap Bottle Generic Water Bottle 32oz Plastic",
    price: 5.99,  // Fails: too cheap (below minPrice $14.99)
    rating: 3.0,  // Fails: too low (below minRating 3.8)
    reviews: 12,  // Fails: too few (below minReviews 100)
    category: "Sports & Outdoors"
  },
  {
    id: "B02DEF5678",
    title: "Low Rating Water Bottle 32oz Stainless Steel",
    price: 25.00,  // Passes: within range
    rating: 3.2,   // Fails: too low (below minRating 3.8)
    reviews: 1200, // Passes: above minReviews
    category: "Sports & Outdoors"
  },
  {
    id: "B03GHI9012",
    title: "Premium Luxury Water Bottle 32oz Gold Plated Insulated",
    price: 150.00, // Fails: too expensive (above maxPrice $59.98)
    rating: 4.8,   // Passes: above minRating
    reviews: 5000, // Passes: above minReviews
    category: "Sports & Outdoors"
  },
  {
    id: "B04JKL3456",
    title: "Cleaning Brush Set for Water Bottles - 3 Pack",
    price: 8.99,   // Fails: too cheap (below minPrice $14.99)
    rating: 4.2,   // Passes: above minRating
    reviews: 892,  // Passes: above minReviews
    category: "Home & Kitchen"
  },
  {
    id: "B05MNO7890",
    title: "Replacement Lid for Water Bottle - Universal Fit",
    price: 6.99,   // Fails: too cheap (below minPrice $14.99)
    rating: 3.9,   // Passes: above minRating
    reviews: 234,  // Passes: above minReviews
    category: "Sports & Outdoors"
  }
];


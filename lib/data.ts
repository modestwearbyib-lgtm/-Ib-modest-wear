import { Product, Category } from "./types";

export const categories: Category[] = [
  {
    id: "1",
    name: "Hijabs",
    slug: "hijabs",
    image: "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=600&h=700&fit=crop",
    description: "Premium quality hijabs in various styles and fabrics",
  },
  {
    id: "2",
    name: "Abayas",
    slug: "abayas",
    image: "https://images.unsplash.com/photo-1609948543911-7e88612e6e4f?w=600&h=700&fit=crop",
    description: "Elegant abayas for every occasion",
  },
  {
    id: "3",
    name: "Modest Dresses",
    slug: "modest-dresses",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=700&fit=crop",
    description: "Beautiful modest dresses for daily wear and special events",
  },
  {
    id: "4",
    name: "Prayer Wear",
    slug: "prayer-wear",
    image: "https://images.unsplash.com/photo-1585036156261-1e2ac1b9cacc?w=600&h=700&fit=crop",
    description: "Comfortable and elegant prayer garments",
  },
];

export const products: Product[] = [
  {
    id: "1",
    name: "Silk Chiffon Hijab - Dusty Rose",
    price: 2499,
    originalPrice: 3499,
    description:
      "Luxurious silk chiffon hijab in a beautiful dusty rose shade. Lightweight, breathable, and perfect for all seasons. Features a soft finish that drapes elegantly.",
    category: "hijabs",
    images: [
      "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=600&h=700&fit=crop",
    ],
    sizes: ["Standard"],
    colors: ["Dusty Rose", "Ivory", "Sage"],
    inStock: true,
    featured: true,
    newArrival: false,
    rating: 4.8,
  },
  {
    id: "2",
    name: "Classic Black Abaya",
    price: 8999,
    description:
      "Timeless black abaya crafted from premium nidha fabric. Features subtle embroidery along the cuffs and a flowing silhouette for ultimate comfort and elegance.",
    category: "abayas",
    images: [
      "https://images.unsplash.com/photo-1609948543911-7e88612e6e4f?w=600&h=700&fit=crop",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black"],
    inStock: true,
    featured: true,
    newArrival: false,
    rating: 4.9,
  },
  {
    id: "3",
    name: "Floral Modest Maxi Dress",
    price: 6499,
    originalPrice: 7999,
    description:
      "Stunning floral print maxi dress with long sleeves and a modest neckline. Made from soft, breathable cotton blend fabric, perfect for spring and summer occasions.",
    category: "modest-dresses",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=700&fit=crop",
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Blue Floral", "Pink Floral"],
    inStock: true,
    featured: true,
    newArrival: true,
    rating: 4.7,
  },
  {
    id: "4",
    name: "Premium Jersey Hijab - Olive",
    price: 1899,
    description:
      "Soft stretchy jersey hijab in a versatile olive green. Easy to style and stays in place all day. Perfect for everyday wear.",
    category: "hijabs",
    images: [
      "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=600&h=700&fit=crop",
    ],
    sizes: ["Standard"],
    colors: ["Olive", "Navy", "Mauve"],
    inStock: true,
    featured: false,
    newArrival: true,
    rating: 4.6,
  },
  {
    id: "5",
    name: "Embroidered Open Abaya - Navy",
    price: 11999,
    description:
      "Stunning open abaya in deep navy with intricate gold embroidery. A statement piece that combines tradition with modern elegance. Pairs beautifully with any outfit underneath.",
    category: "abayas",
    images: [
      "https://images.unsplash.com/photo-1609948543911-7e88612e6e4f?w=600&h=700&fit=crop",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Navy", "Burgundy"],
    inStock: true,
    featured: true,
    newArrival: true,
    rating: 4.9,
  },
  {
    id: "6",
    name: "Two-Piece Prayer Set - White",
    price: 3999,
    description:
      "Elegant two-piece prayer set in pristine white. Includes a long khimar and a matching skirt. Made from lightweight, non-transparent fabric for ultimate comfort during prayer.",
    category: "prayer-wear",
    images: [
      "https://images.unsplash.com/photo-1585036156261-1e2ac1b9cacc?w=600&h=700&fit=crop",
    ],
    sizes: ["One Size"],
    colors: ["White", "Black", "Grey"],
    inStock: true,
    featured: false,
    newArrival: false,
    rating: 4.5,
  },
  {
    id: "7",
    name: "Linen Blend Modest Shirt Dress",
    price: 7499,
    description:
      "Relaxed-fit modest shirt dress in a premium linen-cotton blend. Features button-down front, long sleeves with roll-up tabs, and side pockets. Ideal for casual outings.",
    category: "modest-dresses",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=700&fit=crop",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Beige", "Khaki", "Light Blue"],
    inStock: true,
    featured: false,
    newArrival: true,
    rating: 4.4,
  },
  {
    id: "8",
    name: "Luxury Satin Hijab - Champagne",
    price: 2999,
    description:
      "Luxurious satin hijab with a beautiful champagne sheen. Features hemmed edges for durability and a smooth texture that glides on effortlessly. Perfect for special occasions.",
    category: "hijabs",
    images: [
      "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=600&h=700&fit=crop",
    ],
    sizes: ["Standard"],
    colors: ["Champagne", "Silver", "Blush"],
    inStock: true,
    featured: true,
    newArrival: false,
    rating: 4.7,
  },
];

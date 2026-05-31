export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  isVeg?: boolean;
  bestseller?: boolean;
  spicy?: boolean;
  image: string;
  offers?: string;
};

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  image: string;
  image2?: string; // For split image card carousel
  rating: number;
  ratingCount: string;
  time: string;
  distance: string;
  locality: string;
  priceForOne: string;
  offer: string;
  promoted?: boolean;
  pureVeg?: boolean;
  menu: MenuItem[];
};

export const categories = [
  { name: "All", image: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=260&q=80" },
  { name: "Khichdi", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=260&q=80" },
  { name: "North Indian", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=260&q=80" },
  { name: "Thali", image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=260&q=80" },
  { name: "Biryani", image: "https://images.unsplash.com/photo-1563379091339-03246963d51a?auto=format&fit=crop&w=260&q=80" },
  { name: "Paneer", image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=260&q=80" },
  { name: "Sandwich", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=260&q=80" }
];

export const cuisineTabs = ["All", "Khichdi", "North Indian", "Thali", "Biryani"];
export const filters = ["Filters", "Under ₹150", "Schedule", "Rating 4.0+", "Pure Veg"];

export const restaurants: Restaurant[] = [
  {
    id: "hotel-woods-inn",
    name: "Hotel Woods Inn",
    cuisine: "North Indian • ₹150 for one",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80",
    image2: "https://images.unsplash.com/photo-1563379091339-03246963d51a?auto=format&fit=crop&w=900&q=80", // right split photo for list view
    rating: 4.0,
    ratingCount: "451 ratings",
    time: "30-35 mins",
    distance: "1.3 km",
    locality: "Raheja Mindspace, Hyderabad",
    priceForOne: "₹150 for one",
    offer: "50% OFF on select items",
    promoted: true,
    pureVeg: true,
    menu: [
      {
        id: "kadhai-paneer-roti",
        name: "Kadhai Paneer with 5 Butter Roti",
        description: "Kadhai Paneer+5 Butter Roti",
        price: 144.5,
        originalPrice: 289,
        isVeg: true,
        bestseller: true,
        spicy: true,
        image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=500&q=80"
      },
      {
        id: "paneer-masala",
        name: "Paneer Masala",
        description: "Creamy tomato onion gravy with soft paneer cubes",
        price: 219,
        isVeg: true,
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80"
      },
      {
        id: "paneer-pasanda",
        name: "Paneer Pasanda",
        description: "Rich cashew gravy with paneer and mild spices",
        price: 249,
        isVeg: true,
        image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80"
      },
      {
        id: "tawa-paneer",
        name: "Tawa Paneer",
        description: "Spicy and tangy griddle cooked paneer",
        price: 259,
        isVeg: true,
        image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    id: "vatika-palace",
    name: "Vatika Palace Pure Veg Restaurant",
    cuisine: "North Indian • Pure Veg Restaurant",
    image: "https://images.unsplash.com/photo-1543353071-10c8ba85a904?auto=format&fit=crop&w=900&q=80",
    rating: 3.9,
    ratingCount: "613 ratings",
    time: "25-30 mins",
    distance: "1 km",
    locality: "RMZ Ecospace, Bangalore",
    priceForOne: "₹180 for one",
    offer: "Items at 50% off",
    pureVeg: true,
    menu: [
      {
        id: "butter-paneer-paratha",
        name: "Butter Paneer with 2 Laccha Paratha",
        description: "Paneer Butter Masala+2 Laccha Paratha",
        price: 164,
        isVeg: true,
        bestseller: true,
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80"
      },
      {
        id: "paneer-tikka-pizza",
        name: "Paneer Tikka Pizza [10 Inches]",
        description: "Spicy paneer topping with cheese and peppers",
        price: 198,
        isVeg: true,
        bestseller: true,
        spicy: true,
        image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    id: "ghar-ka-swad",
    name: "Ghar Ka Swad",
    cuisine: "North Indian • Homestyle",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80",
    rating: 3.8,
    ratingCount: "500 ratings",
    time: "35-40 mins",
    distance: "2.1 km",
    locality: "Raheja Mindspace, Hyderabad",
    priceForOne: "₹120 for one",
    offer: "50% OFF select items",
    pureVeg: true,
    menu: [
      {
        id: "ghar-thali",
        name: "Home Style Veg Thali",
        description: "Dal, sabzi, rice, roti, pickle and salad",
        price: 149,
        isVeg: true,
        image: "https://images.unsplash.com/photo-1543353071-10c8ba85a904?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    id: "indian-coffee-house",
    name: "Indian Coffee House",
    cuisine: "South Indian • Coffee",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80",
    rating: 4.5,
    ratingCount: "900 ratings",
    time: "30-35 mins",
    distance: "1.8 km",
    locality: "Sattva Tech Park, Bangalore",
    priceForOne: "₹130 for one",
    offer: "₹80 OFF above ₹199",
    menu: [
      {
        id: "filter-coffee-idli",
        name: "Filter Coffee with Idli",
        description: "Fresh filter coffee with soft idlis and chutney",
        price: 110,
        isVeg: true,
        image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=500&q=80"
      }
    ]
  }
];

export const profileSections = [
  "Your preferences",
  "Veg Mode",
  "Appearance",
  "Payment methods",
  "Food delivery",
  "Your orders",
  "Your collections",
  "Manage recommendations"
];
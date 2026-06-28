export interface Addon {
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  available_addons: Addon[];
  in_stock: boolean;
}

export const MOCK_MENU_ITEMS: MenuItem[] = [
  {
    id: "m1",
    name: "Quinoa Power Bowl",
    description: "Protein-packed quinoa with roasted veggies, avocado, and tahini drizzle",
    price: 320,
    category: "Bowls",
    image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Cheese", price: 30 }, { name: "Extra Protein (Chicken)", price: 60 }, { name: "No Onion", price: 0 }],
    in_stock: true
  },
  {
    id: "m2",
    name: "Mediterranean Veggie Bowl",
    description: "Hummus, falafel, tabbouleh, pickled veggies, and garlic sauce",
    price: 290,
    category: "Bowls",
    image_url: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Hummus", price: 25 }, { name: "Extra Falafel (2pcs)", price: 40 }, { name: "No Pickles", price: 0 }],
    in_stock: true
  },
  {
    id: "m3",
    name: "Grilled Chicken Bowl",
    description: "Herb-marinated chicken, wild rice, steamed broccoli, and lemon herb sauce",
    price: 350,
    category: "Bowls",
    image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Chicken", price: 70 }, { name: "Extra Veggies", price: 30 }, { name: "Spicy Sauce", price: 0 }],
    in_stock: true
  },
  {
    id: "m4",
    name: "Green Detox Smoothie",
    description: "Spinach, kale, green apple, cucumber, mint, and lemon",
    price: 180,
    category: "Smoothies",
    image_url: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Protein Powder", price: 50 }, { name: "Chia Seeds", price: 20 }, { name: "No Mint", price: 0 }],
    in_stock: true
  },
  {
    id: "m5",
    name: "Berry Blast Smoothie",
    description: "Mixed berries, banana, Greek yogurt, and honey",
    price: 190,
    category: "Smoothies",
    image_url: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Protein Powder", price: 50 }, { name: "Almond Butter", price: 30 }, { name: "No Honey", price: 0 }],
    in_stock: true
  },
  {
    id: "m6",
    name: "Mango Tango Smoothie",
    description: "Fresh mango, coconut milk, pineapple, and turmeric",
    price: 170,
    category: "Smoothies",
    image_url: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=350&auto=format&fit=crop&q=60",
    available_addons: [],
    in_stock: true
  },
  {
    id: "m7",
    name: "Avocado Grilled Sandwich",
    description: "Smashed avocado, tomato, arugula, and feta on sourdough",
    price: 220,
    category: "Sandwiches",
    image_url: "https://images.unsplash.com/photo-1539252554453-80ab65ce3586?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Cheese", price: 30 }, { name: "Add Egg", price: 25 }, { name: "Gluten-Free Bread", price: 40 }],
    in_stock: true
  },
  {
    id: "m8",
    name: "Paneer Tikka Sandwich",
    description: "Spiced paneer tikka, mint chutney, onions, and peppers on ciabatta",
    price: 200,
    category: "Sandwiches",
    image_url: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Paneer", price: 50 }, { name: "Extra Chutney", price: 15 }, { name: "No Onion", price: 0 }],
    in_stock: true
  },
  {
    id: "m9",
    name: "Club Sandwich",
    description: "Triple-decker with grilled chicken, bacon, lettuce, tomato, and mayo",
    price: 240,
    category: "Sandwiches",
    image_url: "https://images.unsplash.com/photo-1554502078-ef0fc409efce?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Bacon", price: 40 }, { name: "Add Cheese", price: 30 }, { name: "No Mayo", price: 0 }],
    in_stock: true
  },
  {
    id: "m10",
    name: "Pesto Pasta",
    description: "Fusilli in fresh basil pesto with cherry tomatoes and pine nuts",
    price: 380,
    category: "Mains",
    image_url: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Chicken", price: 70 }, { name: "Extra Pine Nuts", price: 40 }, { name: "Gluten-Free Pasta", price: 50 }],
    in_stock: true
  },
  {
    id: "m11",
    name: "Grilled Veggie Platter",
    description: "Seasonal vegetables with herb quinoa and tahini dressing",
    price: 340,
    category: "Mains",
    image_url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Add Halloumi", price: 60 }, { name: "Extra Quinoa", price: 30 }, { name: "Spicy Harissa", price: 0 }],
    in_stock: true
  },
  {
    id: "m12",
    name: "Cold Brew Coffee",
    description: "Steeped 18 hours, served over ice with oat milk option",
    price: 150,
    category: "Beverages",
    image_url: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Oat Milk", price: 20 }, { name: "Vanilla Syrup", price: 15 }, { name: "Extra Shot", price: 30 }],
    in_stock: true
  },
  {
    id: "m13",
    name: "Fresh Lime Soda",
    description: "Fresh lime juice, soda water, mint, and a pinch of salt",
    price: 90,
    category: "Beverages",
    image_url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Add Ginger", price: 10 }, { name: "Less Sweet", price: 0 }, { name: "Mint Garnish", price: 0 }],
    in_stock: true
  },
  {
    id: "m14",
    name: "Teriyaki Tofu Bowl",
    description: "Glazed teriyaki tofu, jasmine rice, edamame, and broccoli",
    price: 310,
    category: "Bowls",
    image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Tofu", price: 40 }, { name: "Sesame Seeds", price: 10 }],
    in_stock: true
  },
  {
    id: "m15",
    name: "Spicy Salmon Poke Bowl",
    description: "Sashimi-grade salmon, avocado, cucumber, seaweed salad, and spicy mayo",
    price: 420,
    category: "Bowls",
    image_url: "https://images.unsplash.com/photo-1546069901-5ec6a28ee9ce?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Salmon", price: 90 }, { name: "Extra Avocado", price: 30 }],
    in_stock: true
  },
  {
    id: "m16",
    name: "Piña Colada Smoothie",
    description: "Pineapple, banana, coconut cream, and lime zest",
    price: 195,
    category: "Smoothies",
    image_url: "https://images.unsplash.com/photo-1579613832125-5d34a13e6db1?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Chia Seeds", price: 20 }],
    in_stock: true
  },
  {
    id: "m17",
    name: "Pesto Caprese Panini",
    description: "Fresh mozzarella, tomato, basil pesto, and balsamic glaze on panini",
    price: 215,
    category: "Sandwiches",
    image_url: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Mozzarella", price: 35 }],
    in_stock: true
  },
  {
    id: "m18",
    name: "Buddha Lentil Curry",
    description: "Spiced red lentils, coconut milk, spinach, served with brown rice",
    price: 360,
    category: "Mains",
    image_url: "https://images.unsplash.com/photo-1547592180-85f173990554?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Rice", price: 20 }],
    in_stock: true
  },
  {
    id: "m19",
    name: "Hibiscus Iced Tea",
    description: "Brewed organic hibiscus flower with fresh mint and lemon juice",
    price: 130,
    category: "Beverages",
    image_url: "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Less Sweet", price: 0 }],
    in_stock: true
  },
  {
    id: "m20",
    name: "Spiced Chickpea Buddha Bowl",
    description: "Roasted spiced chickpeas, kale, carrots, cucumber, quinoa, and maple tahini",
    price: 280,
    category: "Bowls",
    image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Add Avocado", price: 30 }, { name: "Extra Tahini", price: 15 }],
    in_stock: true
  },
  {
    id: "m21",
    name: "Avocado Spinach Green Smoothie",
    description: "Creamy blend of avocado, fresh spinach, green grapes, and banana",
    price: 190,
    category: "Smoothies",
    image_url: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Add Protein Powder", price: 50 }, { name: "Almond Milk", price: 15 }],
    in_stock: true
  },
  {
    id: "m22",
    name: "Sourdough Turkey Club",
    description: "Smoked turkey breast, crispy bacon, avocado, tomato, and garlic aioli",
    price: 260,
    category: "Sandwiches",
    image_url: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Bacon", price: 40 }, { name: "Cheddar Cheese", price: 25 }],
    in_stock: true
  },
  {
    id: "m23",
    name: "Wild Mushroom Risotto",
    description: "Creamy arborio rice with sauted wild mushrooms, parmesan, and truffle oil",
    price: 410,
    category: "Mains",
    image_url: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Truffle Oil", price: 30 }, { name: "Add Chicken", price: 70 }],
    in_stock: true
  },
  {
    id: "m24",
    name: "Ceremonial Matcha Latte",
    description: "Premium Japanese matcha whisked with warm oat milk and organic honey",
    price: 170,
    category: "Beverages",
    image_url: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Almond Milk", price: 15 }, { name: "Iced Matcha", price: 10 }],
    in_stock: true
  },
  {
    id: "m25",
    name: "Mediterranean Falafel Bowl",
    description: "Crispy baked falafel, cherry tomatoes, cucumbers, mixed greens, and tzatziki",
    price: 300,
    category: "Bowls",
    image_url: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=350&auto=format&fit=crop&q=60",
    available_addons: [{ name: "Extra Falafel (3pcs)", price: 40 }, { name: "Extra Tzatziki", price: 15 }],
    in_stock: true
  }
];

export const MOCK_TABLES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'];

// Helper to save order locally in memory / localStorage fallback
export function getMockOrders() {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('verdant_table_mock_orders');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return [];
      }
    }
  }
  return [];
}

export function saveMockOrder(order: any) {
  if (typeof window !== 'undefined') {
    const orders = getMockOrders();
    orders.push(order);
    localStorage.setItem('verdant_table_mock_orders', JSON.stringify(orders));
  }
}

export function updateMockOrderStatus(orderNumber: string, status: string) {
  if (typeof window !== 'undefined') {
    const orders = getMockOrders();
    const updated = orders.map((o: any) => 
      o.order_number === orderNumber ? { ...o, order_status: status } : o
    );
    localStorage.setItem('verdant_table_mock_orders', JSON.stringify(updated));
  }
}

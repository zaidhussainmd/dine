'use client';

import { createContext, useContext, useReducer, useEffect, ReactNode, useState } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  selectedAddOns: string[];
}

export interface CartState {
  items: CartItem[];
  orderSource: 'dine_in' | 'takeaway' | 'delivery' | null;
  tableNumber: string | null;
  discountCode: string | null;
  discountValue: number;
  discountType: 'percentage' | 'fixed' | null;
}

type Action =
  | { type: 'SET_ORDER_SOURCE'; payload: { orderSource: 'dine_in' | 'takeaway' | 'delivery'; tableNumber?: string } }
  | { type: 'ADD_ITEM'; payload: { item: Omit<CartItem, 'quantity'>; selectedAddOns: string[] } }
  | { type: 'REMOVE_ITEM'; payload: { id: string; selectedAddOns: string[] } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; selectedAddOns: string[]; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'APPLY_DISCOUNT'; payload: { code: string; value: number; type: 'percentage' | 'fixed' } }
  | { type: 'REMOVE_DISCOUNT' }
  | { type: 'HYDRATE'; payload: CartState };

const COMPOSITE_KEY_SEPARATOR = '||';

const getCompositeKey = (id: string, selectedAddOns: string[]): string => {
  const sortedAddOns = [...selectedAddOns].sort().join(',');
  return `${id}${COMPOSITE_KEY_SEPARATOR}${sortedAddOns}`;
};

const initialState: CartState = {
  items: [],
  orderSource: null,
  tableNumber: null,
  discountCode: null,
  discountValue: 0,
  discountType: null,
};

function cartReducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case 'SET_ORDER_SOURCE': {
      const { orderSource, tableNumber } = action.payload;
      return {
        ...state,
        orderSource,
        tableNumber: orderSource === 'dine_in' ? (tableNumber ?? state.tableNumber) : null,
      };
    }

    case 'ADD_ITEM': {
      const { item, selectedAddOns } = action.payload;
      const compositeKey = getCompositeKey(item.id, selectedAddOns);
      const existingIndex = state.items.findIndex(
        (i) => getCompositeKey(i.id, i.selectedAddOns) === compositeKey
      );

      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + 1,
        };
        return { ...state, items: newItems };
      }

      return {
        ...state,
        items: [...state.items, { ...item, quantity: 1, selectedAddOns }],
      };
    }

    case 'REMOVE_ITEM': {
      const { id, selectedAddOns } = action.payload;
      const compositeKey = getCompositeKey(id, selectedAddOns);
      return {
        ...state,
        items: state.items.filter((i) => getCompositeKey(i.id, i.selectedAddOns) !== compositeKey),
      };
    }

    case 'UPDATE_QUANTITY': {
      const { id, selectedAddOns, quantity } = action.payload;
      const compositeKey = getCompositeKey(id, selectedAddOns);

      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => getCompositeKey(i.id, i.selectedAddOns) !== compositeKey),
        };
      }

      return {
        ...state,
        items: state.items.map((i) =>
          getCompositeKey(i.id, i.selectedAddOns) === compositeKey
            ? { ...i, quantity }
            : i
        ),
      };
    }

    case 'CLEAR_CART': {
      return {
        ...state,
        items: [],
        discountCode: null,
        discountValue: 0,
        discountType: null,
      };
    }

    case 'APPLY_DISCOUNT': {
      const { code, value, type } = action.payload;
      return {
        ...state,
        discountCode: code,
        discountValue: value,
        discountType: type,
      };
    }

    case 'REMOVE_DISCOUNT': {
      return {
        ...state,
        discountCode: null,
        discountValue: 0,
        discountType: null,
      };
    }

    case 'HYDRATE': {
      return action.payload;
    }

    default:
      return state;
  }
}

interface CartContextType {
  state: CartState;
  dispatch: React.Dispatch<Action>;
  mounted: boolean;
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  total: number;
  itemCount: number;
  orderSource: 'dine_in' | 'takeaway' | 'delivery' | null;
  tableNumber: string | null;
  setOrderSource: (orderSource: 'dine_in' | 'takeaway' | 'delivery', tableNumber?: string) => void;
  addItem: (item: Omit<CartItem, 'quantity'>, selectedAddOns: string[]) => void;
  removeItem: (id: string, selectedAddOns: string[]) => void;
  updateQuantity: (id: string, selectedAddOns: string[], quantity: number) => void;
  clearCart: () => void;
  applyDiscount: (code: string, value: number, type: 'percentage' | 'fixed') => void;
  removeDiscount: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('verdant_table_cart');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
          dispatch({ type: 'HYDRATE', payload: parsed });
        }
      } catch {
        // ignore corrupted localStorage
      }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('verdant_table_cart', JSON.stringify(state));
    }
  }, [state, mounted]);

  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount =
    state.discountType === 'percentage'
      ? Math.round(subtotal * (state.discountValue / 100))
      : state.discountValue;
  const deliveryCharge =
    state.orderSource === 'delivery' && subtotal < 500 ? 40 : 0;
  const total = subtotal - discountAmount + deliveryCharge;
  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  const setOrderSource = (orderSource: 'dine_in' | 'takeaway' | 'delivery', tableNumber?: string) => {
    dispatch({ type: 'SET_ORDER_SOURCE', payload: { orderSource, tableNumber } });
  };

  const addItem = (item: Omit<CartItem, 'quantity'>, selectedAddOns: string[]) => {
    dispatch({ type: 'ADD_ITEM', payload: { item, selectedAddOns } });
  };

  const removeItem = (id: string, selectedAddOns: string[]) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { id, selectedAddOns } });
  };

  const updateQuantity = (id: string, selectedAddOns: string[], quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, selectedAddOns, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const applyDiscount = (code: string, value: number, type: 'percentage' | 'fixed') => {
    dispatch({ type: 'APPLY_DISCOUNT', payload: { code, value, type } });
  };

  const removeDiscount = () => {
    dispatch({ type: 'REMOVE_DISCOUNT' });
  };

  return (
    <CartContext.Provider
      value={{
        state,
        dispatch,
        mounted,
        subtotal,
        discountAmount,
        deliveryCharge,
        total,
        itemCount,
        orderSource: state.orderSource,
        tableNumber: state.tableNumber,
        setOrderSource,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        applyDiscount,
        removeDiscount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
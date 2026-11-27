import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const emptyCart = {
  cartId: null,
  restaurantId: null,
  restaurantName: null,
  itemCount: 0,
  items: [],
  summary: {
    subtotal: 0,
    taxAmount: 0,
    deliveryFee: 0,
    totalAmount: 0,
    freeDeliveryThreshold: 35
  }
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(emptyCart);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/cart');
      setCart(res.data.data);
    } catch {
      // ignore on initial load
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = async (foodItemId, quantity = 1, replaceCart = false) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart', 'error');
      return false;
    }
    try {
      const res = await api.post('/cart/items', { foodItemId, quantity, replaceCart });
      setCart(res.data.data);
      showToast('Added to cart', 'success');
      return true;
    } catch (err) {
      if (err.response?.status === 409) {
        const confirmed = window.confirm(
          'Your cart contains items from another restaurant. Clear your current cart and add this item?'
        );
        if (confirmed) {
          return addItem(foodItemId, quantity, true);
        }
        return false;
      }
      showToast(err.response?.data?.message || 'Could not add item to cart', 'error');
      return false;
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const res = await api.put(`/cart/items/${cartItemId}`, { quantity });
      setCart(res.data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update quantity', 'error');
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      const res = await api.delete(`/cart/items/${cartItemId}`);
      setCart(res.data.data);
      showToast('Item removed from cart', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove item', 'error');
    }
  };

  const clearCart = async () => {
    try {
      const res = await api.delete('/cart');
      setCart(res.data.data);
    } catch {
      setCart(emptyCart);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        setDrawerOpen,
        fetchCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as cartApi from '../services/cartApi';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], itemCount: 0, subtotal: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuth();

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const data = await cartApi.getCart();
      setCart({
        items: data.items || [],
        itemCount: data.itemCount || 0,
        subtotal: data.subtotal || 0,
      });
      setError(null);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      setError(err.userMessage || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch cart on mount and when auth status changes
  useEffect(() => {
    fetchCart();
  }, [fetchCart, isAuthenticated]);

  // Merge guest cart after login
  useEffect(() => {
    if (isAuthenticated) {
      const sessionId = localStorage.getItem('cart_session_id');
      if (sessionId) {
        cartApi.mergeCart()
          .then((data) => {
            setCart({
              items: data.items || [],
              itemCount: data.itemCount || 0,
              subtotal: data.subtotal || 0,
            });
            // Clear session ID after merge
            cartApi.clearSessionId();
          })
          .catch((err) => {
            console.error('Failed to merge cart:', err);
          });
      }
    }
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      setLoading(true);
      const data = await cartApi.addToCart(productId, quantity);
      setCart({
        items: data.items || [],
        itemCount: data.itemCount || 0,
        subtotal: data.subtotal || 0,
      });
      setError(null);
      return { success: true };
    } catch (err) {
      const message = err.userMessage || 'Failed to add item to cart';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      setLoading(true);
      const data = await cartApi.updateCartItem(itemId, quantity);
      setCart({
        items: data.items || [],
        itemCount: data.itemCount || 0,
        subtotal: data.subtotal || 0,
      });
      setError(null);
      return { success: true };
    } catch (err) {
      const message = err.userMessage || 'Failed to update item';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId) => {
    try {
      setLoading(true);
      const data = await cartApi.removeCartItem(itemId);
      setCart({
        items: data.items || [],
        itemCount: data.itemCount || 0,
        subtotal: data.subtotal || 0,
      });
      setError(null);
      return { success: true };
    } catch (err) {
      const message = err.userMessage || 'Failed to remove item';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    try {
      setLoading(true);
      await cartApi.clearCart();
      setCart({ items: [], itemCount: 0, subtotal: 0 });
      setError(null);
      return { success: true };
    } catch (err) {
      const message = err.userMessage || 'Failed to clear cart';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const refreshCart = () => {
    fetchCart();
  };

  const value = {
    cart,
    items: cart.items,
    itemCount: cart.itemCount,
    subtotal: cart.subtotal,
    loading,
    error,
    setError,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;

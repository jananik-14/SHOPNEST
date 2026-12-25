import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  item_count: 0,
  subtotal: '0.00',
  delivery_charge: '0.00',
  total_amount: '0.00',
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { notify } = useNotification();
  const [cart, setCart] = useState(EMPTY_CART);
  const [wishlist, setWishlist] = useState([]);
  const [loadingCart, setLoadingCart] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setLoadingCart(true);
    try {
      const res = await api.get('/cart/');
      setCart(res.data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoadingCart(false);
    }
  }, [isAuthenticated]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    try {
      const res = await api.get('/wishlist/');
      setWishlist(res.data);
    } catch {
      setWishlist([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist]);

  const addToCart = async ({ itemType, itemId, quantity = 1 }) => {
    if (!isAuthenticated) {
      notify('Please login to add items to your cart.', 'warning');
      return false;
    }
    try {
      const payload =
        itemType === 'product'
          ? { item_type: 'product', product_id: itemId, quantity }
          : { item_type: 'food', food_item_id: itemId, quantity };
      const res = await api.post('/cart/add/', payload);
      setCart(res.data);
      notify('Added to cart!', 'success');
      return true;
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not add item to cart.'), 'error');
      return false;
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const res = await api.patch(`/cart/items/${cartItemId}/`, { quantity });
      setCart(res.data);
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not update quantity.'), 'error');
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      const res = await api.delete(`/cart/items/${cartItemId}/`);
      setCart(res.data);
      notify('Item removed from cart.', 'info');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not remove item.'), 'error');
    }
  };

  const clearCart = async () => {
    try {
      const res = await api.delete('/cart/clear/');
      setCart(res.data);
      notify('Cart cleared.', 'info');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not clear cart.'), 'error');
    }
  };

  const isInWishlist = useCallback(
    (productId) => wishlist.some((w) => w.product === productId),
    [wishlist]
  );

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      notify('Please login to save items to your wishlist.', 'warning');
      return false;
    }
    try {
      if (isInWishlist(productId)) {
        await api.delete(`/wishlist/remove/${productId}/`);
        setWishlist((prev) => prev.filter((w) => w.product !== productId));
        notify('Removed from wishlist.', 'info');
      } else {
        const res = await api.post('/wishlist/add/', { product_id: productId });
        if (res.data.item) {
          setWishlist((prev) => [res.data.item, ...prev]);
        } else {
          fetchWishlist();
        }
        notify('Saved to wishlist!', 'success');
      }
      return true;
    } catch (err) {
      notify(extractErrorMessage(err, 'Wishlist update failed.'), 'error');
      return false;
    }
  };

  const moveWishlistToCart = async (productId) => {
    try {
      await api.post(`/wishlist/move-to-cart/${productId}/`);
      setWishlist((prev) => prev.filter((w) => w.product !== productId));
      await fetchCart();
      notify('Moved to cart!', 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not move item to cart.'), 'error');
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        loadingCart,
        fetchCart,
        fetchWishlist,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        isInWishlist,
        toggleWishlist,
        moveWishlistToCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

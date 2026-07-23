import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const toggleCart = (book) => {
    if (cart.some(item => item._id === book._id)) {
      setCart(cart.filter(item => item._id !== book._id));
    } else {
      setCart([...cart, book]);
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, book) => {
      const cleanPrice = parseFloat(book.Price.replace('£', '')) || 0;
      return total + cleanPrice;
    }, 0).toFixed(2);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setCheckoutLoading(true);
    try {
      const bookIds = cart.map(item => item._id);
      const response = await api.post('/purchases/checkout', { bookIds });
      if (response.data.success && response.data.url) {
        // Redirect to Stripe checkout page
        window.location.href = response.data.url;
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Stripe Checkout redirect failed.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider value={{
      cart,
      toggleCart,
      getCartTotal,
      handleCheckout,
      checkoutLoading,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

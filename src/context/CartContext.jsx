import React, { createContext, useState, useContext, useEffect } from 'react';
import { toast } from 'react-toastify';
import { hasTourDatePassed } from '../utils/tourDate';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const CART_TOAST_CONFIG = {
  autoClose: 8000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true
};

const getCartStorageKey = (user) => {
  if (!user) return 'cart_guest';
  return `cart_${user.id || user.username}`;
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  // Tải giỏ hàng theo từng tài khoản riêng biệt
  useEffect(() => {
    const key = getCartStorageKey(user);
    try {
      const savedCart = localStorage.getItem(key);
      setItems(savedCart ? JSON.parse(savedCart) : []);
    } catch {
      setItems([]);
    }
  }, [user]);

  // Lưu giỏ hàng theo tài khoản tương ứng
  useEffect(() => {
    const key = getCartStorageKey(user);
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch (e) {
      console.error('Không thể lưu giỏ hàng:', e);
    }
  }, [items, user]);

  const addToCart = (tour, quantity = 1) => {
    if (!user) {
      toast.warning('Vui lòng đăng nhập tài khoản để đặt chỗ chuyến đi!');
      return false;
    }

    // Availability Guardrail: Chặn thêm tour không mở bán / tạm ẩn
    if (tour && ((tour.status && tour.status !== 'ACTIVE') || tour.isActive === false || tour.is_active === 0)) {
      toast.error('Tour này hiện đang tạm ẩn hoặc ngừng mở bán, không thể đặt chỗ', CART_TOAST_CONFIG);
      return false;
    }

    const tourId = tour.id || tour.tourId;
    const availableSeats = Math.max(0, Number(tour.availableSeats ?? tour.available_seats ?? 0));
    const existingItem = items.find((item) => String(item.tour.id || item.tour.tourId) === String(tourId));
    const nextQuantity = (existingItem?.quantity || 0) + quantity;

    // Kiểm tra ngày khởi hành: ưu tiên ngày khách đã chọn (selectedDepartureDate / departureDate)
    const departureToCheck = tour.selectedDepartureDate || tour.departureDate;
    if (departureToCheck && hasTourDatePassed(departureToCheck)) {
      toast.error('Ngày khởi hành đã qua; vui lòng chọn ngày khác');
      return false;
    }
    // Nếu không có ngày cụ thể và tour.endDate đã qua
    if (!departureToCheck && tour.endDate && hasTourDatePassed(tour.endDate)) {
      toast.error('Tour đã kết thúc lịch trình; vui lòng chọn tour khác');
      return false;
    }

    if (!Number.isFinite(availableSeats) || availableSeats <= 0) {
      toast.error('Tour hiện không còn chỗ trống', CART_TOAST_CONFIG);
      return false;
    }
    if (nextQuantity > availableSeats) {
      toast.error(`Số lượng trong giỏ không thể vượt quá ${availableSeats} chỗ còn lại`, CART_TOAST_CONFIG);
      return false;
    }

    const selectedDep = tour.selectedDepartureDate || tour.departureDate || null;
    if (existingItem) {
      setItems((prevItems) => prevItems.map((item) =>
        String(item.tour.id || item.tour.tourId) === String(tourId)
          ? {
              ...item,
              tour: { ...item.tour, ...tour },
              quantity: nextQuantity,
              selectedDepartureDate: selectedDep || item.selectedDepartureDate || null,
            }
          : item
      ));
      toast.success('Đã cập nhật số lượng trong giỏ hàng', CART_TOAST_CONFIG);
    } else {
      setItems((prevItems) => [...prevItems, { tour, quantity, selectedDepartureDate: selectedDep }]);
      toast.success('Đã thêm tour vào giỏ hàng', CART_TOAST_CONFIG);
    }
    return true;
  };

  const removeFromCart = (tourId) => {
    setItems((prevItems) => prevItems.filter(
      (item) => String(item.tour.id || item.tour.tourId) !== String(tourId)
    ));
    toast.info('Đã xóa khỏi giỏ hàng', CART_TOAST_CONFIG);
  };

  const updateQuantity = (tourId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(tourId);
      return;
    }
    const item = items.find((cartItem) => String(cartItem.tour.id || cartItem.tour.tourId) === String(tourId));
    const availableSeats = Math.max(0, Number(item?.tour.availableSeats ?? item?.tour.available_seats ?? 0));
    if (item && (!Number.isFinite(availableSeats) || quantity > availableSeats)) {
      toast.error(`Số lượng không thể vượt quá ${Number.isFinite(availableSeats) ? availableSeats : 0} chỗ còn lại`, CART_TOAST_CONFIG);
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) =>
        String(item.tour.id || item.tour.tourId) === String(tourId) ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    const key = getCartStorageKey(user);
    localStorage.removeItem(key);
  };

  const getTotal = () => {
    return items.reduce((total, item) => total + item.tour.price * item.quantity, 0);
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotal,
    getTotalItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  return useContext(CartContext);
};

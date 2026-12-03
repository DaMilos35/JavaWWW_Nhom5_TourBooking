import React, { createContext, useState, useContext, useEffect } from 'react';
import { authApi } from '../api/axiosConfig';
import { DEMO_AUTH_ACCOUNTS } from '../api/realAdminDataApi';
import { requestOAuthToken, OAuthConfigError } from '../utils/socialOAuth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Khi app khởi động: kiểm tra session trên server còn sống không
  useEffect(() => {
    authApi.me()
      .then((res) => {
        const { userId, username, email, role, fullName, phone, address, membershipTier, loyaltyPoints, totalSpent } = res.data;
        const cleanRole = (role || '').replace(/^ROLE_/, '').trim().toUpperCase();
        const serverUser = {
          id: userId,
          username,
          email,
          role: cleanRole,
          fullName: fullName || username,
          phone: phone || '',
          address: address || '',
          membershipTier: membershipTier || 'STANDARD',
          loyaltyPoints: loyaltyPoints || 0,
          totalSpent: totalSpent || 0
        };
        setUser(serverUser);
        localStorage.setItem('user_display', JSON.stringify({
          id: userId,
          username,
          email,
          fullName: serverUser.fullName,
          role: cleanRole,
          membershipTier: serverUser.membershipTier
        }));
      })
      .catch((err) => {
        const status = err?.response?.status;
        if (!err?.response || status === 404 || status >= 502) {
          try {
            const savedDemo = sessionStorage.getItem('demo_auth_user');
            if (savedDemo) {
              setUser(JSON.parse(savedDemo));
              return;
            }
          } catch (_) {
            // ignore
          }
        }
        const hadPreviousSession = Boolean(localStorage.getItem('user_display'));
        if (status === 401 && hadPreviousSession) {
          const kickMsg = err?.response?.data?.message
            || 'Phiên đăng nhập đã hết hạn hoặc tài khoản đã đăng nhập ở thiết bị khác.';
          try {
            sessionStorage.setItem('auth_redirect_notice', kickMsg);
          } catch (_) {
            // ignore
          }
        }
        // Local storage is display-only; it must never restore an authenticated role without a server session.
        sessionStorage.removeItem('demo_auth_user');
        localStorage.removeItem('user_display');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    try {
      const response = await authApi.login(credentials);
      const { userId, username, email, role, fullName, phone, address, membershipTier, loyaltyPoints, totalSpent } = response.data;
      const cleanRole = (role || '').replace(/^ROLE_/, '');
      const newUser = {
        id: userId,
        username,
        email,
        role: cleanRole,
        fullName: fullName || username,
        phone: phone || '',
        address: address || '',
        membershipTier: membershipTier || 'STANDARD',
        loyaltyPoints: loyaltyPoints || 0,
        totalSpent: totalSpent || 0
      };
      setUser(newUser);
      // Lưu tên vào localStorage để hiển thị nhanh (không phải để xác thực)
      localStorage.setItem('user_display', JSON.stringify({
        username,
        fullName: newUser.fullName,
        role: cleanRole,
        membershipTier: newUser.membershipTier
      }));
      return { success: true, user: newUser };
    } catch (error) {
      const status = error.response?.status;
      const respData = error.response?.data;

      // Dual-Mode Standalone Fallback (e.g. Vercel static hosting without Spring Boot backend)
      if (!error.response || status === 404 || status >= 502) {
        const uname = String(credentials.username || '').trim().toLowerCase();
        const demoAccount = DEMO_AUTH_ACCOUNTS[uname];
        if (demoAccount && credentials.password === '123456') {
          setUser(demoAccount);
          sessionStorage.setItem('demo_auth_user', JSON.stringify(demoAccount));
          localStorage.setItem('user_display', JSON.stringify({
            username: demoAccount.username,
            fullName: demoAccount.fullName,
            role: demoAccount.role,
            membershipTier: demoAccount.membershipTier
          }));
          return { success: true, user: demoAccount, isOfflineDemo: true };
        }
        return { success: false, error: 'Tên đăng nhập hoặc mật khẩu demo không chính xác (mật khẩu mẫu: 123456).' };
      }

      let message = 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.';
      if (respData?.message) {
        message = respData.message;
      } else if (status === 401) {
        message = 'Tên đăng nhập hoặc mật khẩu không chính xác.';
      } else if (status === 403) {
        message = 'Tài khoản của bạn đã bị khóa hoặc không có quyền truy cập.';
      }
      return { success: false, error: message };
    }
  };

  const updateUser = (updatedData) => {
    const updated = { ...user, ...updatedData };
    setUser(updated);
    localStorage.setItem('user_display', JSON.stringify({ username: updated.username, fullName: updated.fullName, role: updated.role }));
  };

  const register = async (data) => {
    try {
      await authApi.register(data);
      return { success: true };
    } catch (error) {
      const status = error.response?.status;
      if (!error.response || status === 404 || status >= 502) {
        const isEnterprise = data?.accountType === 'ENTERPRISE';
        const newUser = {
          id: Date.now(),
          username: data.username || `user_${Date.now()}`,
          email: data.email || '',
          role: 'CUSTOMER',
          accountType: isEnterprise ? 'ENTERPRISE' : 'PERSONAL',
          companyName: isEnterprise ? (data.companyName || data.fullName) : '',
          taxCode: isEnterprise ? (data.taxCode || '0316889900') : '',
          fullName: data.fullName || data.username,
          phone: data.phone || '',
          membershipTier: isEnterprise ? 'PLATINUM' : 'STANDARD',
          loyaltyPoints: 0,
          totalSpent: 0
        };
        setUser(newUser);
        sessionStorage.setItem('demo_auth_user', JSON.stringify(newUser));
        localStorage.setItem('user_display', JSON.stringify({
          username: newUser.username,
          fullName: newUser.fullName,
          role: newUser.role,
          accountType: newUser.accountType,
          membershipTier: newUser.membershipTier
        }));
        return { success: true, user: newUser, isOfflineDemo: true };
      }
      const message = error.response?.data?.message || 'Đăng ký thất bại';
      return { success: false, error: message };
    }
  };

  const socialLogin = async (provider, accountType = 'PERSONAL') => {
    const isEnterprise = accountType === 'ENTERPRISE';
    const providerLabel = provider === 'facebook' ? 'Facebook' : 'Google';
    try {
      const token = await requestOAuthToken(provider);
      const res = await authApi.oauthLogin(provider, { token, accountType });
      const data = res.data || {};
      const cleanRole = (data.role || 'CUSTOMER').replace(/^ROLE_/, '').trim().toUpperCase();
      const socialUser = {
        id: data.userId,
        username: data.username,
        email: data.email,
        role: cleanRole,
        accountType: data.accountType || (isEnterprise ? 'ENTERPRISE' : 'PERSONAL'),
        oauthProvider: data.oauthProvider || providerLabel,
        companyName: isEnterprise ? (data.companyName || `Doanh Nghiệp (${providerLabel})`) : '',
        fullName: data.fullName || data.username,
        phone: data.phone || '',
        address: data.address || '',
        membershipTier: data.membershipTier || (isEnterprise ? 'PLATINUM' : 'STANDARD'),
        loyaltyPoints: data.loyaltyPoints || 0,
        totalSpent: data.totalSpent || 0
      };
      sessionStorage.removeItem('demo_auth_user');
      setUser(socialUser);
      localStorage.setItem('user_display', JSON.stringify({
        username: socialUser.username,
        fullName: socialUser.fullName,
        role: socialUser.role,
        accountType: socialUser.accountType,
        membershipTier: socialUser.membershipTier
      }));
      return { success: true, user: socialUser };
    } catch (error) {
      if (error instanceof OAuthConfigError) {
        return { success: false, needsConfig: true, error: error.message };
      }
      const message = error?.response?.data?.message || error?.message || `Đăng nhập ${providerLabel} thất bại.`;
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (_) {
      // bỏ qua lỗi mạng
    } finally {
      if (user) {
        localStorage.removeItem(`tour-wishlist_${user.id || user.username}`);
        localStorage.removeItem(`cart_${user.id || user.username}`);
      }
      sessionStorage.removeItem('demo_auth_user');
      localStorage.removeItem('user_display');
      localStorage.removeItem('cart');
      localStorage.removeItem('tour-wishlist');
      localStorage.removeItem('cart_guest');
      setUser(null);
    }
  };

  const isAdmin = () => {
    if (!user || !user.role) return false;
    const r = String(user.role).replace(/^ROLE_/, '').trim().toUpperCase();
    return r === 'ADMIN' || r.includes('ADMIN');
  };

  const isStaff = () => {
    if (!user || !user.role) return false;
    const r = String(user.role).replace(/^ROLE_/, '').trim().toUpperCase();
    return r === 'ADMIN' || r.includes('ADMIN') || r === 'PROVIDER' || r.includes('PROVIDER');
  };

  const value = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    socialLogin,
    updateUser,
    register,
    logout,
    isAdmin,
    isStaff,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

import { REAL_TOURS } from './realTourDataApi';

const DEMO_USERS = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@dulichviet.com.vn',
    fullName: 'Quản Trị Viên Hệ Thống',
    phone: '0901 234 567',
    address: '239A Hoàng Văn Thụ, Q. Phú Nhuận, TP.HCM',
    role: 'ADMIN',
    active: true,
    membershipTier: 'DIAMOND',
    loyaltyPoints: 12500,
    totalSpent: 0,
    createdAt: '2026-01-05T08:00:00Z'
  },
  {
    id: 2,
    username: 'vietravel',
    email: 'partner@vietravel.com',
    fullName: 'Công Ty Cổ Phần Du Lịch Vietravel',
    phone: '1900 1839',
    address: '190 Pasteur, Q.3, TP.HCM',
    role: 'PROVIDER',
    active: true,
    membershipTier: 'PARTNER',
    loyaltyPoints: 0,
    totalSpent: 0,
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 3,
    username: 'fpt_corp',
    email: 'travel@fpt.com.vn',
    fullName: 'Công Ty TNHH Phần Mềm FPT (Khách Đoàn B2B)',
    phone: '028 7300 8866',
    address: 'Lô T2, Đường D1, Khu Công Nghệ Cao, TP. Thủ Đức',
    role: 'CUSTOMER',
    active: true,
    membershipTier: 'PLATINUM',
    loyaltyPoints: 8400,
    totalSpent: 184500000,
    createdAt: '2026-02-14T09:30:00Z'
  },
  {
    id: 4,
    username: 'customer',
    email: 'nguyenvanan@gmail.com',
    fullName: 'Nguyễn Văn An',
    phone: '0918 456 789',
    address: '45 Lê Lợi, Q.1, TP.HCM',
    role: 'CUSTOMER',
    active: true,
    membershipTier: 'GOLD',
    loyaltyPoints: 2150,
    totalSpent: 28900000,
    createdAt: '2026-03-20T10:15:00Z'
  },
  {
    id: 5,
    username: 'bui_ductrong',
    email: 'buiductrong@gmail.com',
    fullName: 'Bùi Đức Trọng',
    phone: '0932 889 112',
    address: '12 Nguyễn Huệ, TP. Đà Lạt',
    role: 'CUSTOMER',
    active: true,
    membershipTier: 'SILVER',
    loyaltyPoints: 980,
    totalSpent: 15800000,
    createdAt: '2026-04-02T14:20:00Z'
  }
];

const buildInitialOrders = () => {
  const t1 = REAL_TOURS[0] || { id: 1, name: 'Phú Quốc 3N2Đ', price: 6590000 };
  const t6 = REAL_TOURS[5] || { id: 6, name: 'Đà Lạt Ngàn Hoa 3N2Đ', price: 3650000 };
  const t10 = REAL_TOURS[9] || { id: 10, name: 'Bangkok - Pattaya 5N4Đ', price: 8990000 };
  const t26 = REAL_TOURS[25] || { id: 26, name: 'Du Thuyền Hạ Long 5 Sao 2N1Đ', price: 4290000 };
  const t36 = REAL_TOURS[35] || { id: 36, name: 'Sapa - Fansipan 3N2Đ', price: 4850000 };
  const t73 = REAL_TOURS[73] || { id: 74, name: 'Côn Đảo Linh Thiêng 3N2Đ', price: 6890000 };

  return [
    {
      id: 1,
      orderCode: 'HD-01122026-001',
      fullName: 'Công Ty TNHH Phần Mềm FPT (Đoàn B2B)',
      contactName: 'Công Ty TNHH Phần Mềm FPT (Đoàn B2B)',
      customerName: 'Công Ty TNHH Phần Mềm FPT (Đoàn B2B)',
      customerEmail: 'travel@fpt.com.vn',
      phone: '028 7300 8866',
      contactPhone: '028 7300 8866',
      customerPhone: '028 7300 8866',
      status: 'COMPLETED',
      paymentStatus: 'PAID',
      paymentMethod: 'VNPAY',
      createdAt: '2026-12-01T08:30:00Z',
      orderDate: '2026-12-01T08:30:00Z',
      totalAmount: Number(t6.price) * 20,
      totalPrice: Number(t6.price) * 20,
      depositAmount: Math.round(Number(t6.price) * 20 * 0.3),
      orderDetails: [{ id: 101, tour: t6, quantity: 20, price: Number(t6.price) }]
    },
    {
      id: 2,
      orderCode: 'HD-01122026-002',
      fullName: 'Nguyễn Văn An',
      contactName: 'Nguyễn Văn An',
      customerName: 'Nguyễn Văn An',
      customerEmail: 'nguyenvanan@gmail.com',
      phone: '0918 456 789',
      contactPhone: '0918 456 789',
      customerPhone: '0918 456 789',
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      paymentMethod: 'VNPAY',
      createdAt: '2026-12-01T09:15:00Z',
      orderDate: '2026-12-01T09:15:00Z',
      totalAmount: Number(t1.price) * 4,
      totalPrice: Number(t1.price) * 4,
      depositAmount: Math.round(Number(t1.price) * 4 * 0.3),
      orderDetails: [{ id: 102, tour: t1, quantity: 4, price: Number(t1.price) }]
    },
    {
      id: 3,
      orderCode: 'HD-01122026-003',
      fullName: 'Bùi Đức Trọng',
      contactName: 'Bùi Đức Trọng',
      customerName: 'Bùi Đức Trọng',
      customerEmail: 'buiductrong@gmail.com',
      phone: '0932 889 112',
      contactPhone: '0932 889 112',
      customerPhone: '0932 889 112',
      status: 'CONFIRMED',
      paymentStatus: 'DEPOSITED',
      paymentMethod: 'BANK_TRANSFER',
      createdAt: '2026-11-30T16:40:00Z',
      orderDate: '2026-11-30T16:40:00Z',
      totalAmount: Number(t10.price) * 6,
      totalPrice: Number(t10.price) * 6,
      depositAmount: Math.round(Number(t10.price) * 6 * 0.5),
      orderDetails: [{ id: 103, tour: t10, quantity: 6, price: Number(t10.price) }]
    },
    {
      id: 4,
      orderCode: 'HD-30112026-004',
      fullName: 'Trần Minh Quân',
      contactName: 'Trần Minh Quân',
      customerName: 'Trần Minh Quân',
      customerEmail: 'tranminhquan@gmail.com',
      phone: '0908 771 234',
      contactPhone: '0908 771 234',
      customerPhone: '0908 771 234',
      status: 'PENDING',
      paymentStatus: 'UNPAID',
      paymentMethod: 'CASH',
      createdAt: '2026-11-30T11:20:00Z',
      orderDate: '2026-11-30T11:20:00Z',
      totalAmount: Number(t26.price) * 2,
      totalPrice: Number(t26.price) * 2,
      depositAmount: Math.round(Number(t26.price) * 2 * 0.3),
      orderDetails: [{ id: 104, tour: t26, quantity: 2, price: Number(t26.price) }]
    },
    {
      id: 5,
      orderCode: 'HD-29112026-005',
      fullName: 'Lê Thị Thanh Vy',
      contactName: 'Lê Thị Thanh Vy',
      customerName: 'Lê Thị Thanh Vy',
      customerEmail: 'thanhvy.le@gmail.com',
      phone: '0977 321 654',
      contactPhone: '0977 321 654',
      customerPhone: '0977 321 654',
      status: 'PENDING',
      paymentStatus: 'DEPOSITED',
      paymentMethod: 'VNPAY',
      createdAt: '2026-11-29T15:05:00Z',
      orderDate: '2026-11-29T15:05:00Z',
      totalAmount: Number(t73.price) * 3,
      totalPrice: Number(t73.price) * 3,
      depositAmount: Math.round(Number(t73.price) * 3 * 0.3),
      orderDetails: [{ id: 105, tour: t73, quantity: 3, price: Number(t73.price) }]
    },
    {
      id: 6,
      orderCode: 'HD-28112026-006',
      fullName: 'Phạm Hoàng Nam',
      contactName: 'Phạm Hoàng Nam',
      customerName: 'Phạm Hoàng Nam',
      customerEmail: 'hoangnam@gmail.com',
      phone: '0912 654 987',
      contactPhone: '0912 654 987',
      customerPhone: '0912 654 987',
      status: 'CANCELLED',
      paymentStatus: 'REFUNDED',
      paymentMethod: 'VNPAY',
      createdAt: '2026-11-28T10:10:00Z',
      orderDate: '2026-11-28T10:10:00Z',
      totalAmount: Number(t36.price) * 2,
      totalPrice: Number(t36.price) * 2,
      depositAmount: 0,
      orderDetails: [{ id: 106, tour: t36, quantity: 2, price: Number(t36.price) }]
    }
  ];
};

let demoOrdersCache = buildInitialOrders();
let demoUsersCache = [...DEMO_USERS];

export const realAdminApi = {
  getDashboard: async () => {
    const validOrders = demoOrdersCache.filter((o) => o.status !== 'CANCELLED');
    const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.totalAmount || o.totalPrice || 0), 0);
    return {
      data: {
        totalTours: REAL_TOURS.length,
        totalOrders: demoOrdersCache.length,
        totalUsers: demoUsersCache.length,
        totalRevenue,
        recentOrders: demoOrdersCache.slice(0, 5)
      }
    };
  },
  getOrders: async () => {
    let standaloneOrders = [];
    try {
      const raw = localStorage.getItem('dlv_standalone_my_orders');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) standaloneOrders = parsed;
      }
    } catch {}
    return { data: [...standaloneOrders, ...demoOrdersCache] };
  },
  getOrderById: async (id) => ({
    data: demoOrdersCache.find((o) => String(o.id) === String(id)) || demoOrdersCache[0]
  }),
  updateOrderStatus: async (id, status) => {
    demoOrdersCache = demoOrdersCache.map((o) =>
      String(o.id) === String(id) ? { ...o, status } : o
    );
    return { data: { success: true } };
  },
  confirmPayment: async (id) => {
    demoOrdersCache = demoOrdersCache.map((o) =>
      String(o.id) === String(id) ? { ...o, paymentStatus: 'PAID', status: 'CONFIRMED' } : o
    );
    return { data: { success: true } };
  },
  confirmRefund: async (id) => {
    demoOrdersCache = demoOrdersCache.map((o) =>
      String(o.id) === String(id) ? { ...o, paymentStatus: 'REFUNDED', status: 'CANCELLED' } : o
    );
    return { data: { success: true } };
  },
  getUsers: async () => ({ data: [...demoUsersCache] }),
  toggleUserActive: async (id) => {
    demoUsersCache = demoUsersCache.map((u) =>
      String(u.id) === String(id) ? { ...u, active: !u.active } : u
    );
    return { data: { success: true } };
  },
  getSystemMetrics: async () => ({
    data: {
      status: 'STANDALONE_DEMO',
      toursCount: REAL_TOURS.length,
      ordersCount: demoOrdersCache.length,
      usersCount: demoUsersCache.length
    }
  })
};

export const DEMO_AUTH_ACCOUNTS = {
  admin: {
    id: 1,
    username: 'admin',
    email: 'admin@dulichviet.com.vn',
    role: 'ADMIN',
    fullName: 'Quản Trị Viên Hệ Thống',
    phone: '0901 234 567',
    address: '239A Hoàng Văn Thụ, Q. Phú Nhuận, TP.HCM',
    membershipTier: 'DIAMOND',
    loyaltyPoints: 12500,
    totalSpent: 0
  },
  vietravel: {
    id: 2,
    username: 'vietravel',
    email: 'partner@vietravel.com',
    role: 'PROVIDER',
    fullName: 'Công Ty Cổ Phần Du Lịch Vietravel',
    phone: '1900 1839',
    address: '190 Pasteur, Q.3, TP.HCM',
    membershipTier: 'PARTNER',
    loyaltyPoints: 0,
    totalSpent: 0
  },
  fpt_corp: {
    id: 3,
    username: 'fpt_corp',
    email: 'travel@fpt.com.vn',
    role: 'CUSTOMER',
    accountType: 'ENTERPRISE',
    companyName: 'Công Ty TNHH Phần Mềm FPT',
    taxCode: '0301465890',
    fullName: 'Công Ty TNHH Phần Mềm FPT (Đoàn B2B)',
    phone: '028 7300 8866',
    address: 'Lô T2, Đường D1, Khu Công Nghệ Cao, TP. Thủ Đức',
    membershipTier: 'PLATINUM',
    loyaltyPoints: 8400,
    totalSpent: 184500000
  },
  customer: {
    id: 4,
    username: 'customer',
    email: 'nguyenvanan@gmail.com',
    role: 'CUSTOMER',
    accountType: 'PERSONAL',
    fullName: 'Nguyễn Văn An',
    phone: '0918 456 789',
    address: '45 Lê Lợi, Q.1, TP.HCM',
    membershipTier: 'GOLD',
    loyaltyPoints: 2150,
    totalSpent: 28900000
  }
};

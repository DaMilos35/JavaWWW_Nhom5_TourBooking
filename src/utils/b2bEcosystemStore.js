/**
 * Kho lưu trữ đồng bộ hệ sinh thái 4 vai trò (Admin ↔ Vietravel Provider ↔ B2B FPT ↔ Khách hàng)
 * Đảm bảo mọi thao tác KYB, hạn mức Credit Line, duyệt chi nội bộ và Báo giá đoàn MICE (RFQ)
 * phản ánh tức thì giữa B2BPortalPage và AdminB2B ngay cả khi chạy chế độ Standalone (Vercel).
 */

const KEYS = {
  COMPANIES: 'dlv_eco_companies_v1',
  APPROVALS: 'dlv_eco_approvals_v1',
  RFQS: 'dlv_eco_rfqs_v1',
};

const DEFAULT_COMPANIES = [
  {
    companyId: 1,
    companyName: 'Tập Đoàn FPT (FPT Corporation)',
    taxCode: '0101248141',
    emailDomain: 'fpt.com',
    billingEmail: 'accounting@fpt.com',
    registeredAddress: 'Tòa nhà FPT, Phố Duy Tân, Cầu Giấy, Hà Nội',
    industry: 'Công Nghệ Thông Tin & Viễn Thông',
    companySize: 'ENTERPRISE',
    kybStatus: 'VERIFIED',
    isActive: true,
    paymentMethod: 'CREDIT_LINE',
    creditLimit: 500000000,
    usedCredit: 145000000,
    reservedCredit: 32000000,
  },
  {
    companyId: 2,
    companyName: 'Tập Đoàn Vingroup - CTCP',
    taxCode: '0101245486',
    emailDomain: 'vingroup.net',
    billingEmail: 'finance@vingroup.net',
    registeredAddress: 'Số 7 Đường Bằng Lăng 1, KĐT Vinhomes Riverside, Long Biên, Hà Nội',
    industry: 'Bất Động Sản & Công Nghệ',
    companySize: 'ENTERPRISE',
    kybStatus: 'VERIFIED',
    isActive: true,
    paymentMethod: 'CREDIT_LINE',
    creditLimit: 800000000,
    usedCredit: 210000000,
    reservedCredit: 0,
  },
  {
    companyId: 3,
    companyName: 'Công Ty CP Sữa Việt Nam (Vinamilk)',
    taxCode: '0300588569',
    emailDomain: 'vinamilk.com.vn',
    billingEmail: 'procurement@vinamilk.com.vn',
    registeredAddress: '10 Tân Trào, Tân Phú, Quận 7, TP. Hồ Chí Minh',
    industry: 'Sản Xuất & Tiêu Dùng Nhanh (FMCG)',
    companySize: 'ENTERPRISE',
    kybStatus: 'PENDING_VERIFICATION',
    isActive: true,
    paymentMethod: 'BANK_TRANSFER',
    creditLimit: 300000000,
    usedCredit: 0,
    reservedCredit: 0,
  },
];

const DEFAULT_APPROVALS = [
  {
    id: 1,
    approvalCode: 'APR-2026101',
    companyId: 1,
    companyName: 'Tập Đoàn FPT (FPT Corporation)',
    requesterName: 'Nguyễn Minh Tuấn (Khối Kỹ thuật)',
    tourName: 'Phú Quốc 3N2Đ · Team Building 25 khách',
    bookingAmount: 123500000,
    exceededAmount: 13500000,
    status: 'PENDING',
    createdAt: '2026-12-01T09:15:00Z',
  },
  {
    id: 2,
    approvalCode: 'APR-2026102',
    companyId: 1,
    companyName: 'Tập Đoàn FPT (FPT Corporation)',
    requesterName: 'Trần Thu Hà (Phòng Nhân sự)',
    tourName: 'Đà Nẵng - Hội An 4N3Đ · Gala Dinner 40 khách',
    bookingAmount: 168000000,
    exceededAmount: 8000000,
    status: 'APPROVED',
    createdAt: '2026-11-28T14:20:00Z',
  },
];

const DEFAULT_RFQS = [
  {
    id: 1001,
    rfqCode: 'MICE-202601',
    companyId: 1,
    companyName: 'Tập Đoàn FPT (FPT Corporation)',
    destination: 'Đà Nẵng - Bà Nà Hills - Hội An',
    guestCount: 80,
    departureDate: '2026-12-20',
    budgetPerGuest: 5500000,
    requirements: 'Cần 2 xe 45 chỗ đời mới, Gala Dinner sân khấu riêng + MC Teambuilding bãi biển Mỹ Khê, xuất hóa đơn VAT.',
    providerName: 'Vietravel',
    quotedPrice: 418000000,
    quoteNote: 'Đã bao gồm 2 xe Universe 45 chỗ, phòng 4 sao Mỹ Khê, Gala Dinner & âm thanh ánh sáng (chiết khấu B2B 5%).',
    status: 'QUOTED', // SUBMITTED | QUOTED | ACCEPTED | REJECTED
    createdAt: '2026-12-01T08:00:00Z',
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return fallback;
}

function writeJson(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

export const b2bEcosystemStore = {
  getCompanies: () => readJson(KEYS.COMPANIES, DEFAULT_COMPANIES),
  saveCompanies: (list) => writeJson(KEYS.COMPANIES, list),

  updateCompany: (companyId, patch) => {
    const next = readJson(KEYS.COMPANIES, DEFAULT_COMPANIES).map((c) =>
      Number(c.companyId) === Number(companyId) ? { ...c, ...patch } : c
    );
    writeJson(KEYS.COMPANIES, next);
    return next;
  },

  getApprovals: () => readJson(KEYS.APPROVALS, DEFAULT_APPROVALS),
  saveApprovals: (list) => writeJson(KEYS.APPROVALS, list),

  updateApprovalStatus: (id, status) => {
    const approvals = readJson(KEYS.APPROVALS, DEFAULT_APPROVALS);
    const target = approvals.find((a) => String(a.id) === String(id));
    const next = approvals.map((a) => (String(a.id) === String(id) ? { ...a, status } : a));
    writeJson(KEYS.APPROVALS, next);

    // Nếu duyệt chi, đồng bộ cộng vào usedCredit của công ty tương ứng
    if (status === 'APPROVED' && target && target.status !== 'APPROVED') {
      const companies = readJson(KEYS.COMPANIES, DEFAULT_COMPANIES).map((c) =>
        Number(c.companyId) === Number(target.companyId || 1)
          ? { ...c, usedCredit: Number(c.usedCredit || 0) + Number(target.bookingAmount || 0) }
          : c
      );
      writeJson(KEYS.COMPANIES, companies);
    }
    return next;
  },

  getRfqs: () => readJson(KEYS.RFQS, DEFAULT_RFQS),
  createRfq: (rfq) => {
    const list = readJson(KEYS.RFQS, DEFAULT_RFQS);
    const created = {
      id: Date.now(),
      rfqCode: `MICE-${String(Date.now()).slice(-6)}`,
      status: 'SUBMITTED',
      providerName: 'Vietravel',
      quotedPrice: null,
      quoteNote: '',
      createdAt: new Date().toISOString(),
      ...rfq,
    };
    const next = [created, ...list];
    writeJson(KEYS.RFQS, next);
    return next;
  },
  quoteRfq: (id, quotedPrice, quoteNote, providerName = 'Vietravel') => {
    const next = readJson(KEYS.RFQS, DEFAULT_RFQS).map((r) =>
      String(r.id) === String(id)
        ? { ...r, quotedPrice: Number(quotedPrice), quoteNote, providerName, status: 'QUOTED' }
        : r
    );
    writeJson(KEYS.RFQS, next);
    return next;
  },
  respondRfq: (id, status) => {
    const list = readJson(KEYS.RFQS, DEFAULT_RFQS);
    const target = list.find((r) => String(r.id) === String(id));
    const next = list.map((r) => (String(r.id) === String(id) ? { ...r, status } : r));
    writeJson(KEYS.RFQS, next);

    if (status === 'ACCEPTED' && target && target.status !== 'ACCEPTED' && target.quotedPrice) {
      const companies = readJson(KEYS.COMPANIES, DEFAULT_COMPANIES).map((c) =>
        Number(c.companyId) === Number(target.companyId || 1)
          ? { ...c, reservedCredit: Number(c.reservedCredit || 0) + Number(target.quotedPrice || 0) }
          : c
      );
      writeJson(KEYS.COMPANIES, companies);
    }
    return next;
  },
};

/**
 * Kho lưu trữ đồng bộ hệ sinh thái 4 vai trò (Admin ↔ Vietravel Provider ↔ B2B FPT ↔ Khách hàng)
 * Đảm bảo mọi thao tác KYB, hạn mức Credit Line, duyệt chi nội bộ và Báo giá đoàn MICE (RFQ)
 * phản ánh tức thì giữa B2BPortalPage và AdminB2B ngay cả khi chạy chế độ Standalone (Vercel).
 */

const KEYS = {
  COMPANIES: 'dlv_eco_companies_v1',
  APPROVALS: 'dlv_eco_approvals_v1',
  RFQS: 'dlv_eco_rfqs_v1',
  EMPLOYEES: 'dlv_eco_employees_v1',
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

const DEFAULT_EMPLOYEES = [
  {
    id: 1,
    companyId: 1,
    name: 'Quản Lý Tài Khoản FPT',
    email: 'fpt_corp@fpt.com',
    phone: '0901234567',
    idNumber: '001090012345',
    department: 'Ban Điều Hành',
    corpRole: 'CORP_ADMIN',
    grade: 'L6',
    accountStatus: 'ACTIVE',
    username: 'fpt_corp',
  },
  {
    id: 2,
    companyId: 1,
    name: 'Nguyễn Minh Tuấn',
    email: 'tuan.nm@fpt.com',
    phone: '0912345678',
    idNumber: '001095023456',
    department: 'Khối Kỹ Thuật',
    corpRole: 'EMPLOYEE',
    grade: 'L3',
    accountStatus: 'ACTIVE',
    username: 'tuan.nm',
  },
  {
    id: 3,
    companyId: 1,
    name: 'Trần Lan Anh',
    email: 'anh.tl@fpt.com',
    phone: '0987654321',
    idNumber: '001192034567',
    department: 'Phòng Nhân Sự',
    corpRole: 'MANAGER',
    grade: 'L4',
    accountStatus: 'ACTIVE',
    username: 'anh.tl',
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
    window.dispatchEvent(new CustomEvent('dlv_eco_updated', { detail: { key } }));
  } catch {}
}

export const b2bEcosystemStore = {
  getCompanies: () => readJson(KEYS.COMPANIES, DEFAULT_COMPANIES),
  saveCompanies: (list) => writeJson(KEYS.COMPANIES, list),

  getCompanyByUser: (user) => {
    const companies = readJson(KEYS.COMPANIES, DEFAULT_COMPANIES);
    if (!user) return companies[0];
    const emailDomain = String(user.email || '').split('@')[1]?.toLowerCase() || '';
    const taxCode = String(user.taxCode || '').trim();
    const companyName = String(user.companyName || '').trim().toLowerCase();
    return (
      companies.find((c) => Number(c.companyId) === Number(user.companyId)) ||
      (taxCode ? companies.find((c) => String(c.taxCode).trim() === taxCode) : null) ||
      (companyName ? companies.find((c) => String(c.companyName).toLowerCase().includes(companyName)) : null) ||
      (emailDomain ? companies.find((c) => String(c.emailDomain || '').toLowerCase() === emailDomain) : null) ||
      companies[0]
    );
  },

  upsertCompanyFromAccount: (payload = {}) => {
    const companies = readJson(KEYS.COMPANIES, DEFAULT_COMPANIES);
    const taxCode = String(payload.taxCode || '').trim();
    const companyName = String(payload.companyName || '').trim();
    if (!companyName) return null;

    const emailDomain = String(payload.email || '').split('@')[1]?.toLowerCase() || 'enterprise.vn';
    let existing = companies.find(
      (c) =>
        (taxCode && String(c.taxCode).trim() === taxCode) ||
        String(c.companyName).trim().toLowerCase() === companyName.toLowerCase()
    );

    if (!existing) {
      const nextId = companies.reduce((max, c) => Math.max(max, Number(c.companyId) || 0), 0) + 1;
      existing = {
        companyId: nextId,
        companyName,
        taxCode: taxCode || '0300000000',
        emailDomain,
        billingEmail: payload.email || `accounting@${emailDomain}`,
        registeredAddress: payload.address || 'Việt Nam',
        industry: payload.industry || 'Doanh Nghiệp B2B',
        companySize: 'ENTERPRISE',
        kybStatus: 'PENDING_VERIFICATION',
        isActive: true,
        paymentMethod: 'BANK_TRANSFER',
        creditLimit: 200000000,
        usedCredit: 0,
        reservedCredit: 0,
      };
      writeJson(KEYS.COMPANIES, [...companies, existing]);
    }

    // Thêm người đăng ký vào danh sách nhân sự làm Quản trị doanh nghiệp (CORP_ADMIN)
    if (payload.fullName || payload.email) {
      const emps = readJson(KEYS.EMPLOYEES, DEFAULT_EMPLOYEES);
      const alreadyExists = emps.some(
        (e) =>
          Number(e.companyId) === Number(existing.companyId) &&
          String(e.email || '').toLowerCase() === String(payload.email || '').toLowerCase()
      );
      if (!alreadyExists) {
        const nextEmp = {
          id: Date.now(),
          companyId: existing.companyId,
          name: payload.fullName || payload.username || 'Quản trị doanh nghiệp',
          email: payload.email || `admin@${emailDomain}`,
          phone: payload.phone || '',
          idNumber: payload.idNumber || '',
          department: payload.department || 'Ban Điều Hành',
          corpRole: 'CORP_ADMIN',
          grade: payload.grade || 'L6',
          accountStatus: 'ACTIVE',
          username: payload.username || '',
          createdAt: new Date().toISOString(),
        };
        writeJson(KEYS.EMPLOYEES, [nextEmp, ...emps]);
      }
    }

    return existing;
  },

  getEmployees: (companyId) => {
    const all = readJson(KEYS.EMPLOYEES, DEFAULT_EMPLOYEES);
    if (companyId === undefined || companyId === null) return all;
    return all.filter((e) => Number(e.companyId) === Number(companyId));
  },

  addEmployee: (emp) => {
    const all = readJson(KEYS.EMPLOYEES, DEFAULT_EMPLOYEES);
    const created = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      companyId: Number(emp.companyId || 1),
      name: String(emp.name || '').trim(),
      email: String(emp.email || '').trim(),
      phone: String(emp.phone || '').trim(),
      idNumber: String(emp.idNumber || '').trim(),
      department: String(emp.department || 'Phòng Tổng Hợp').trim(),
      corpRole: emp.corpRole || 'EMPLOYEE',
      grade: String(emp.grade || 'L3').trim(),
      accountStatus: emp.createAccount ? 'ACTIVE' : (emp.accountStatus || 'INVITED'),
      username: emp.username || (emp.email ? String(emp.email).split('@')[0] : ''),
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...all];
    writeJson(KEYS.EMPLOYEES, next);
    return next.filter((e) => Number(e.companyId) === Number(created.companyId));
  },

  updateEmployee: (id, patch) => {
    const all = readJson(KEYS.EMPLOYEES, DEFAULT_EMPLOYEES);
    const next = all.map((e) => (String(e.id) === String(id) ? { ...e, ...patch } : e));
    writeJson(KEYS.EMPLOYEES, next);
    return next;
  },

  removeEmployee: (id) => {
    const all = readJson(KEYS.EMPLOYEES, DEFAULT_EMPLOYEES);
    const next = all.filter((e) => String(e.id) !== String(id));
    writeJson(KEYS.EMPLOYEES, next);
    return next;
  },

  bulkAddEmployees: (companyId, entries = []) => {
    const all = readJson(KEYS.EMPLOYEES, DEFAULT_EMPLOYEES);
    const now = Date.now();
    const additions = entries
      .filter((item) => item && String(item.name || '').trim())
      .map((item, idx) => ({
        id: now + idx + 1,
        companyId: Number(companyId || 1),
        name: String(item.name).trim(),
        email: String(item.email || '').trim(),
        phone: String(item.phone || '').trim(),
        idNumber: String(item.idNumber || '').trim(),
        department: String(item.department || 'Phòng Nhân Sự').trim(),
        corpRole: item.corpRole || 'EMPLOYEE',
        grade: String(item.grade || 'L3').trim(),
        accountStatus: 'ACTIVE',
        username: item.email ? String(item.email).split('@')[0] : `staff_${now + idx}`,
        createdAt: new Date().toISOString(),
      }));
    const next = [...additions, ...all];
    writeJson(KEYS.EMPLOYEES, next);
    return next.filter((e) => Number(e.companyId) === Number(companyId || 1));
  },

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

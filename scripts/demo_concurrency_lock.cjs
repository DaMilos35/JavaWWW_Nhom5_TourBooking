/**
 * Demo & kiem thu Race Condition / Pessimistic Lock (SELECT ... FOR UPDATE)
 * Mac dinh chay truc tiep tren Render Backend; them --local de chay localhost:8080.
 *
 * Vi du:
 *   node scripts/demo_concurrency_lock.cjs
 *   node scripts/demo_concurrency_lock.cjs --local --tour=34 --seats=2 --threads=6
 */

const args = process.argv.slice(2);
const getArg = (prefix, fallback) => {
  const hit = args.find((a) => a.startsWith(prefix + '='));
  return hit ? hit.slice(prefix.length + 1) : fallback;
};

const isLocal = args.includes('--local');
const noRestore = args.includes('--no-restore');
const BASE_API = getArg(
  '--api',
  isLocal ? 'http://localhost:8080/api' : 'https://javawww-nhom5-tourbooking-ghvl.onrender.com/api'
);
const TOUR_ID = Number(getArg('--tour', '34'));
const TEST_SEATS = Number(getArg('--seats', '2'));
const THREADS = Number(getArg('--threads', '6'));

class SessionClient {
  constructor(name) {
    this.name = name;
    this.cookies = new Map();
  }

  captureCookies(res) {
    const setCookies = typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : []);
    for (const raw of setCookies) {
      if (!raw) continue;
      const firstPart = raw.split(';')[0];
      const eqIdx = firstPart.indexOf('=');
      if (eqIdx > 0) {
        const k = firstPart.slice(0, eqIdx).trim();
        const v = firstPart.slice(eqIdx + 1).trim();
        if (v) this.cookies.set(k, v);
      }
    }
  }

  cookieHeader() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  async ensureCsrf() {
    if (!this.cookies.has('XSRF-TOKEN')) {
      const res = await fetch(`${BASE_API}/auth/csrf`, {
        method: 'GET',
        headers: this.cookieHeader() ? { Cookie: this.cookieHeader() } : {},
      });
      this.captureCookies(res);
    }
  }

  async request(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      await this.ensureCsrf();
    }
    const headers = { ...(options.headers || {}) };
    const cookieStr = this.cookieHeader();
    if (cookieStr) headers.Cookie = cookieStr;
    if (this.cookies.has('XSRF-TOKEN') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      headers['X-XSRF-TOKEN'] = decodeURIComponent(this.cookies.get('XSRF-TOKEN'));
    }

    const res = await fetch(`${BASE_API}${path}`, { ...options, method, headers });
    this.captureCookies(res);
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = { raw: text };
    }
    return { status: res.status, ok: res.ok, data: json };
  }

  async login(username, password) {
    await this.ensureCsrf();
    const body = new URLSearchParams({ username, password });
    const res = await this.request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!res.ok) {
      throw new Error(`Dang nhap ${username} that bai (HTTP ${res.status}): ${JSON.stringify(res.data)}`);
    }
    return res.data;
  }
}

function buildTourUpdatePayload(tour, overrideSeats) {
  return {
    categoryId: tour.category?.id || tour.categoryId,
    name: tour.name,
    description: tour.description || '',
    price: tour.price,
    originalPrice: tour.originalPrice ?? null,
    duration: tour.duration || 1,
    departureLocation: tour.departureLocation || 'TP. Hồ Chí Minh',
    vehicle: tour.vehicle || null,
    hotelStar: tour.hotelStar ?? 4,
    badge: tour.badge || null,
    highlights: tour.highlights || null,
    itinerary: tour.itinerary || null,
    inclusions: tour.inclusions || null,
    exclusions: tour.exclusions || null,
    imageUrl: tour.imageUrl || '',
    availableSeats: overrideSeats,
    startDate: tour.startDate || null,
    endDate: tour.endDate || null,
    status: tour.status || 'ACTIVE',
    rating: tour.rating ?? null,
  };
}

function pickFutureDeparture(tour) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const base = tour.startDate ? new Date(`${tour.startDate}T00:00:00`) : new Date(today.getTime() + 7 * 86400000);
  const chosen = base >= today ? base : new Date(today.getTime() + 7 * 86400000);
  return chosen.toISOString().slice(0, 10);
}

async function main() {
  console.log('==================================================================');
  console.log('  DEMO CHONG BAN QUA CHO (PESSIMISTIC_WRITE / SELECT ... FOR UPDATE)');
  console.log('==================================================================');
  console.log(`API Target : ${BASE_API}`);
  console.log(`Tour ID    : ${TOUR_ID} | So cho test: ${TEST_SEATS} | So luong dong thoi: ${THREADS}\n`);

  const admin = new SessionClient('admin');
  await admin.login('admin', '123456');

  const initialRes = await admin.request(`/tours/${TOUR_ID}`);
  if (!initialRes.ok) {
    throw new Error(`Khong lay duoc Tour #${TOUR_ID}: HTTP ${initialRes.status}`);
  }
  const originalTour = initialRes.data;
  const originalSeats = originalTour.availableSeats;
  const departureDate = pickFutureDeparture(originalTour);

  console.log(`[1] Tour: "${originalTour.name}"`);
  console.log(`    So cho ban dau: ${originalSeats} -> Tam set ve ${TEST_SEATS} cho de test tranh chap...`);

  const setRes = await admin.request(`/tours/${TOUR_ID}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildTourUpdatePayload(originalTour, TEST_SEATS)),
  });
  if (!setRes.ok) {
    throw new Error(`Admin cap nhat so cho that bai (HTTP ${setRes.status}): ${JSON.stringify(setRes.data)}`);
  }

  try {
    const customer = new SessionClient('customer');
    const corp = new SessionClient('fpt_corp');
    await Promise.all([
      customer.login('customer', '123456'),
      corp.login('fpt_corp', '123456'),
    ]);

    console.log(`[2] Ban dong thoi ${THREADS} request POST /api/orders (moi request dat 1 ve)...\n`);

    const tasks = Array.from({ length: THREADS }, (_, idx) => {
      const client = idx % 2 === 0 ? customer : corp;
      const payload = {
        contactName: `Khach Test #${idx + 1}`,
        contactPhone: '0909123456',
        contactEmail: idx % 2 === 0 ? 'customer@dulichviet.vn' : 'fpt_corp@dulichviet.vn',
        notes: `[Concurrency Lock Test #${idx + 1}]`,
        isB2b: idx % 2 === 1,
        paymentMethod: 'VIETQR',
        paymentType: 'FULL',
        depositPercent: 100,
        pointsUsed: 0,
        passengers: [{ fullName: `Hanh Khach Test #${idx + 1}`, gender: 'Nam', ageGroup: 'ADULT' }],
        items: [{ tourId: TOUR_ID, quantity: 1, childCount: 0, singleRoom: false, departureDate }],
      };

      const startedAt = Date.now();
      return client
        .request('/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        .then((res) => ({
          thread: idx + 1,
          user: client.name,
          ms: Date.now() - startedAt,
          status: res.status,
          ok: res.ok,
          detail: res.ok
            ? `DAT THANH CONG (Ma don: ${res.data?.orderCode || res.data?.id})`
            : (res.data?.message || JSON.stringify(res.data)),
        }));
    });

    const results = await Promise.all(tasks);
    for (const r of results) {
      const tag = r.ok ? 'PASS' : 'BLOCKED';
      console.log(`  Thread #${r.thread} (${r.user.padEnd(8)}) | HTTP ${r.status} [${tag.padEnd(7)}] | ${String(r.ms).padStart(4)}ms | ${r.detail}`);
    }

    const afterRes = await admin.request(`/tours/${TOUR_ID}`);
    const remainingSeats = afterRes.data?.availableSeats;
    const successCount = results.filter((r) => r.ok).length;
    const blockedCount = results.filter((r) => r.status === 400).length;

    console.log('\n------------------------------------------------------------------');
    console.log(`Ket qua: ${successCount} don thanh cong | ${blockedCount} don bi chan HTTP 400`);
    console.log(`So cho con lai trong MariaDB: ${remainingSeats}`);
    if (successCount === TEST_SEATS && remainingSeats === 0 && blockedCount === THREADS - TEST_SEATS) {
      console.log('KET LUAN: PASS 100% — PESSIMISTIC_WRITE khoa dong thanh cong, KHONG BI AM CHO!');
    } else {
      console.log('KET LUAN: Kiem tra lai ket qua tren.');
    }
    console.log('------------------------------------------------------------------\n');
  } finally {
    if (!noRestore) {
      await admin.request(`/tours/${TOUR_ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildTourUpdatePayload(originalTour, originalSeats)),
      });
      console.log(`[3] Da khoi phuc lai Tour #${TOUR_ID} ve ${originalSeats} cho ban dau.`);
    }
  }
}

main().catch((err) => {
  console.error('LOI:', err.message || err);
  process.exit(1);
});

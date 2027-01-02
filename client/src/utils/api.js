/**
 * POS Frontend - API Utils
 * Updated: registrations chỉ còn create / list / get / update / delete / stats (GIAO-DIEN-2 gỡ export SX)
 * Phase B: Thêm customersV2Api.updateDiscount
 */

import { ngayVN } from './ngayVN';
import { boMaGhi } from './maGhi.js';
import { xetBan, datBan } from './banMoi.js';   // BAN-MOI-1: máy chủ nói bản quầy đang chạy → trang cũ tự tải lại lúc rảnh
import { dauKho, xetDoiKho } from './khoQuay.js';   // BAN-THAT-1: trang khai mình đang ở kho nào
import { dinhDangTien } from './hoaDon.js';   // LOI-NHO-1 C: số tiền một kiểu "107.750đ"

const API_BASE = import.meta.env.VITE_API_URL || '/api/pos';

/**
 * POS-1 (POS-ERRHANDLING-v1) — PHÂN LOẠI 401 THEO `code`, KHÔNG THEO URL.
 *
 * Danh sách dưới đây là các mã 401 có nghĩa "PHIÊN ĐĂNG NHẬP ĐÃ CHẾT" —
 * CHỈ chúng mới được phép xoá token và đá về /login.
 *
 * Cố ý dùng DANH SÁCH CHO PHÉP, không dùng danh sách cấm: 401 lạ hoặc 401
 * không kèm code thì KHÔNG đăng xuất. Nhầm về phía "để yên" chỉ khiến nhân
 * viên bấm lại một lần; nhầm về phía "đăng xuất" đẻ ra vòng lặp
 * đăng nhập -> 401 -> đăng xuất không lối thoát.
 *
 * Đối chiếu server (đã rà HẾT 10 chỗ trả 401 trong server/, 23.08.2026):
 *
 *   middleware/auth.js — phiên nhân viên chết thật, CÓ trong danh sách:
 *     NO_TOKEN · USER_NOT_FOUND · USER_INACTIVE · TOKEN_EXPIRED · INVALID_TOKEN
 *
 *   middleware/auth.js — xác thực MÁY-GỌI-MÁY, cố ý ĐỂ NGOÀI danh sách:
 *     SERVICE_AUTH_NOT_CONFIGURED · INVALID_SERVICE_KEY
 *     Đây là lỗi CẤU HÌNH SERVER, không phải phiên nhân viên. Trình duyệt
 *     không gửi X-Service-Key nên thực tế không tới được, nhưng đăng xuất vì
 *     server thiếu cấu hình chính là công thức của vòng lặp vô tận.
 *
 *   routes/auth.js — 3 chỗ trong POST /auth/login, trả 401 KHÔNG KÈM CODE:
 *     sai tài khoản / sai mật khẩu / tài khoản bị vô hiệu hoá.
 *     PHẢI ĐỂ YÊN. Trước bản vá này, gõ sai mật khẩu bị window.location.href
 *     tải lại cả trang, xoá sạch state lỗi của màn Login — nhân viên không
 *     bao giờ đọc được lý do, chỉ thấy form trắng trở lại.
 *
 * ⚠ Ghi chú đã biết (CHƯA vá, nằm ngoài phạm vi đợt này): server KHÔNG có mã
 * AUTH_NOT_CONFIGURED. Nếu thiếu biến JWT_SECRET, jwt.verify ném
 * JsonWebTokenError và middleware trả INVALID_TOKEN — lỗi cấu hình đội lốt
 * token hỏng, nên vẫn bị đăng xuất. Không thành vòng lặp (đăng nhập lại sẽ
 * gặp lỗi 500 từ jwt.sign) nhưng thông báo gây hiểu nhầm.
 */
const SESSION_DEAD_CODES = [
  'NO_TOKEN',
  'INVALID_TOKEN',
  'TOKEN_EXPIRED',
  'USER_NOT_FOUND',
  'USER_INACTIVE'
];

/** Chuỗi rỗng / undefined KHÔNG được coi là khớp (checklist B5). */
function isSessionDead(status, code) {
  return status === 401 && !!code && SESSION_DEAD_CODES.includes(code);
}

/**
 * Đọc body ĐÚNG MỘT LẦN, chịu được body rỗng và body không phải JSON.
 *
 * `response.json()` trần ném SyntaxError khi gặp trang lỗi HTML của proxy
 * (Render / Cloudflare trả 502 dạng HTML). Lúc đó mã 401 thật bị che mất và
 * không còn gì để phân loại. Đọc text rồi tự parse thì luôn giữ được
 * response.status. Đọc text một lần nên không cần res.clone() (checklist B2).
 */
async function readBody(response) {
  let text;
  try {
    text = await response.text();
  } catch {
    throw loiMatKetNoi();   // KET-NOI-1: thân trả về đứt giữa chừng = mất kết nối (không coi là thành công rỗng)
  }
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { error: `HTTP ${response.status} (phản hồi không phải JSON)`, khong_json: true };
  }
}

// ── KET-NOI-1: mất kết nối máy quầy ↔ máy chủ ──
const LOI_MAT_KET_NOI = 'Mất kết nối tới máy chủ — kiểm tra mạng rồi thử lại';
const CHO_GUI_LAI_MS = [500, 1500];                         // chờ trước lần gửi lại thứ 1, 2
const MA_GUI_LAI = ['MAT_KET_NOI', 'KHO_MAT_KET_NOI'];      // lỗi mạng: GET và lời gọi đọc được gửi lại
const MA_GUI_LAI_CO_MA = ['DANG_XU_LY', 'KHO_BAN'];         // thêm cho lời gọi mang mã lượt bấm (máy chủ chưa ghi / trả đúng bản đã ghi)
const loiMatKetNoi = () => Object.assign(new Error(LOI_MAT_KET_NOI), { status: 0, code: 'MAT_KET_NOI' });
// GIAO-3 D3: lời gọi có `han` (ms) hết hạn → huỷ yêu cầu, ném QUA_HAN (không gửi lại — máy chủ có thể vẫn đang chạy). Câu báo đặt ở LOI_QUA_HAN ngay dưới.
// HAN-CHO-1 (chủ quán chọn A, 06.12): lời GHI (không phải GET) quá hạn — máy chủ có thể vẫn ghi xong sau đó (lời ghi tiền qua ghiTien mang mã lượt bấm từ CHONG-TRUNG-1)
// → KHÔNG mời "thử lại", nói rõ chưa biết đã ghi. GET quá hạn giữ lời cũ.
const LOI_QUA_HAN = { doc: 'Máy chủ trả lời quá lâu — thử lại sau', ghi: 'Máy chủ trả lời quá lâu — chưa biết đã ghi chưa, xem lại (số dư / lịch sử) trước khi bấm lại' };
const laLoiGhi = (options) => !!options.method && options.method.toUpperCase() !== 'GET';
const loiQuaHan = (ghi) => Object.assign(new Error(ghi ? LOI_QUA_HAN.ghi : LOI_QUA_HAN.doc), { status: 0, code: 'QUA_HAN' });
/** Gửi lại không? thuLai: 'mang' (chỉ lỗi mạng) · 'co_ma' (thêm DANG_XU_LY / KHO_BAN). */
const nenGuiLai = (err, thuLai) => !!thuLai && (MA_GUI_LAI.includes(err?.code) || (thuLai === 'co_ma' && MA_GUI_LAI_CO_MA.includes(err?.code)));
// HAN-CHO-1: MỌI lời gọi có hạn chờ (05.12: máy chủ không trả lời → màn quay mãi). Mỗi số một hằng có tên (chủ quán duyệt 06.12).
export const HAN_QUAY = { MAC_DINH_MS: 20000, DAI_MS: 60000, SAO_LUU_MS: 300000 };   // DAI: tải lên, báo cáo, gọi Ahamove, phiên thanh toán
const hanTheoThan = (body) => (body && typeof body !== 'string' ? HAN_QUAY.DAI_MS : HAN_QUAY.MAC_DINH_MS);   // MỘT luật: gửi tệp (FormData / Blob) → hạn tải lên
/** MỘT chỗ gọi fetch (request / upload / download / layByte / fetchCoHan). han (ms) phủ CẢ lúc đọc thân (doc đọc trong hạn): hết hạn → QUA_HAN
 *  (không gửi lại — máy chủ có thể vẫn đang chạy). Không có trả lời → MAT_KET_NOI. Tín hiệu RIÊNG của nơi gọi (options.signal) nối tay vào bộ huỷ
 *  (không dùng AbortSignal.any — thiếu ở Edge / Safari cũ); nơi gọi tự huỷ thì nhận lại đúng lỗi gốc (AbortError — trước
 *  HAN-CHO-1 là MAT_KET_NOI; nơi duy nhất truyền tín hiệu là layByte, DonAppNoi.jsx chỉ bắt rồi kêu Ding, không phân nhánh theo mã). */
let dangGui = 0;   // BAN-MOI-1: lời ghi / tệp sao lưu đang bay → trang không tự tải lại (cắt ngang là mất, không ai báo)
const demGui = (n) => { dangGui += n; datBan('dang-gui', dangGui > 0); };
async function goiFetch(url, options, han, doc) {
  const canGiu = laLoiGhi(options) || han >= HAN_QUAY.SAO_LUU_MS ? 1 : 0;
  demGui(canGiu);
  const huy = new AbortController();
  const hen = setTimeout(() => huy.abort(), han);
  const rieng = options.signal;
  const theo = () => huy.abort();
  if (rieng) { if (rieng.aborted) huy.abort(); else rieng.addEventListener('abort', theo, { once: true }); }
  try {
    const tl = await fetch(url, { ...options, headers: { ...options.headers, ...dauKho() }, signal: huy.signal });
    xetBan(tl);
    await xetDoiKho(tl);
    return await doc(tl);
  } catch (e) {
    if (rieng?.aborted) throw e;
    if (huy.signal.aborted) throw loiQuaHan(laLoiGhi(options));
    throw e?.status !== undefined ? e : loiMatKetNoi();
  } finally {
    demGui(-canGiu);
    clearTimeout(hen);
    rieng?.removeEventListener('abort', theo);
  }
}
/** HAN-CHO-1: lối cho các chỗ fetch cũ của màn — đọc HẾT thân trong hạn rồi trả Response mới (màn giữ nguyên res.ok / res.json() / res.blob()). */
export const fetchCoHan = (url, options = {}, han = hanTheoThan(options.body)) => goiFetch(url, options, han,
  async (r) => new Response(r.status === 204 ? null : await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }));
/** SAOLUU-NHE-1: kho lớn thì máy chủ đưa tệp nén thay Excel — đặt đuôi theo đúng loại tệp nhận được. */
export const tenTepTai = (ten, res) => (/gzip/.test(res.headers.get('content-type') || '') ? ten.replace(/\.xlsx$/, '.jsonl.gz') : ten);
const MA_TRANG_PROXY = [502, 503, 504, 520, 521, 522, 523, 524];   // trang lỗi (không JSON) của Render / Cloudflare đứng trước máy chủ

/** Dựng Error mang theo status + code để nơi gọi phân nhánh được nếu cần. */
function buildApiError(response, data) {
  // KET-NOI-1: trang lỗi của Render / Cloudflare (không JSON) = mất kết nối tới máy chủ
  if (data && data.khong_json && MA_TRANG_PROXY.includes(response.status)) return Object.assign(loiMatKetNoi(), { status: response.status });
  const err = new Error(
    (data && (data.error || data.message)) || `HTTP ${response.status}`
  );
  err.status = response.status;
  err.code = data && data.code;
  err.loi_o = data && data.loi_o;   // QC-APP-1: máy chủ chỉ ô nào sai ({ dong, truong }) để màn hiện dưới đúng ô
  err.ten = data && data.ten;   // KHO-MON-1: 409 CAN_XAC_NHAN kể tên các món bị ảnh hưởng (màn hỏi lại)
  err.id = data && data.id;   // KHO-SUA-LOAT-1: lượt sửa loạt lỗi → id dòng lỗi (màn tô đúng dòng)
  err.chon = data && data.chon;   // QUET-2: 409 VOUCHER_VUA_DOI — danh sách voucher máy chủ đang giữ (quầy nhận theo)
  err.lan = data && data.lan;
  err.ly_do = data && data.ly_do;
  err.goi_y = data && data.goi_y;   // THONG-BAO-KM-1: 409 GIO_YEN_LANG — giờ hẹn máy chủ gợi ý (màn hỏi "Hẹn lúc …?")
  err.ho_khac = data && data.ho_khac;   // DONVI-1b: 409 DON_HO_KHAC — đơn của hộ kinh doanh khác hộ đang bán { ho, ten, duoc_lam } (components/DonHoKhac.jsx)
  err.cach_huy = data && data.cach_huy;   // HUY-LIEN-2: huỷ đơn giao bị chặn → cách huỷ MỚI (hộp Huỷ đơn tự chuyển nhánh)
  return err;
}

// ── CHONG-TRUNG-1: mã lượt bấm cho lời GHI TIỀN (nạp / điều chỉnh ví, đền bù) — máy chủ server/utils/chongTrung.js ──
// Mã giữ theo "vân tay" thao tác (đường + thân, BỎ pin) trong sessionStorage — còn sau F5 cùng tab, không lưu PIN. Thành công → bỏ mã, lần bấm sau mã MỚI.
// Lần gửi ĐẦU của mã bị từ chối 4xx (máy chủ báo rõ chưa ghi) → bỏ mã. Mất mạng / quá hạn / 5xx (chưa biết đã ghi chưa) → GIỮ mã, đánh dấu `chuaRo`:
// từ đó lỗi 4xx của lần bấm LẠI (PIN sai, KHO_BAN, hết phiên) chỉ nói về lần này, không nói gì về lần trước → vẫn GIỮ (soát lần 1, khuôn donApp.js khoa_gui);
// chỉ bỏ khi thành công hoặc 409 KHOA_GUI_DA_DUNG. KHÔNG tự gửi lại (Cấm K7) — nhân viên bấm lại.
const KHOA_MA_GHI = 'pos_ma_ghi_tien';
const vanTay = (duong, than) => duong + ' ' + JSON.stringify(than, (k, v) => (k === 'pin' || k === 'mat_khau' || k === 'pin_duyet' ? undefined : v));   // khoá lưu sessionStorage: KHÔNG PIN / mật khẩu / PIN duyệt
const docMaGhi = () => { try { return JSON.parse(sessionStorage.getItem(KHOA_MA_GHI)) || {}; } catch { return {}; } };
const luuMaGhi = (ds) => { try { sessionStorage.setItem(KHOA_MA_GHI, JSON.stringify(ds)); } catch { /* không lưu được: mã chỉ sống trong lần bấm này */ } };
const maGhiMoi = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);   // như pages/Kho/chung.js maGuiMoi

const HAN_TAI_BYTE_MS = 10000;   // AM-THANH-1: tải byte tiếng báo quá hạn này thì bỏ (mạng treo)

class ApiClient {
  constructor() {
    this.baseUrl = API_BASE;
    this.token = localStorage.getItem('pos_token');
    // POS-1 — cờ chặn cho request SONG SONG (checklist B3). Màn Bán hàng bắn
    // nhiều lời gọi cùng lúc; hết phiên là tất cả cùng trả 401. Không có cờ
    // thì có bao nhiêu request là bấy nhiêu lần gán window.location.href.
    this.sessionExpiredHandled = false;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('pos_token', token);
      // Đăng nhập lại thành công -> mở cờ cho phiên mới.
      this.sessionExpiredHandled = false;
    } else {
      // Nhánh xoá token cố ý KHÔNG mở lại cờ.
      localStorage.removeItem('pos_token');
    }
  }

  getToken() {
    return this.token || localStorage.getItem('pos_token');
  }

  /**
   * POS-1 — chỗ DUY NHẤT xử lý phiên đã chết. Chỉ chạy một lần mỗi phiên.
   * Không đá đi khi đang ở sẵn /login: tránh tải lại trang thừa và tránh
   * xoá mất thông báo lỗi mà màn Login vừa hiện.
   */
  handleSessionExpired() {
    if (this.sessionExpiredHandled) return;
    this.sessionExpiredHandled = true;
    this.setToken(null);
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }

  /**
   * Chỗ DUY NHẤT quyết định một phản hồi lỗi phải làm gì.
   *
   * LUÔN NÉM lỗi (checklist A2): gán window.location.href KHÔNG dừng ngay mã
   * JavaScript đang chạy — điều hướng chỉ được xếp hàng. Không ném thì chuỗi
   * .then() phía sau vẫn chạy tiếp với object {error:...} và ném TypeError ở
   * chỗ .map(), tức là trắng màn hình đúng vào lúc đang đá về login.
   */
  raiseForStatus(response, data) {
    if (isSessionDead(response.status, data && data.code)) {
      this.handleSessionExpired();
    }
    throw buildApiError(response, data);
  }

  /** KET-NOI-1: `thuLai` — GET mặc định 'mang' (đọc an toàn); POST / PUT / DELETE mặc định KHÔNG gửi lại, trừ lời gọi tự đặt (phiên có mã, tinh-thu). */
  async request(endpoint, { thuLai, han, ...options } = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const guiLai = thuLai !== undefined ? thuLai : (options.method || 'GET') === 'GET' ? 'mang' : false;

    // HAN-CHO-1: thân không phải chuỗi (Blob ảnh, tiếng) = tải lên → hạn dài
    const hanGoi = han || hanTheoThan(options.body);
    for (let lan = 0; ; lan++) {
      try {
        const { response, data } = await goiFetch(url, { ...options, headers }, hanGoi, async (r) => ({ response: r, data: await readBody(r) }));

        if (!response.ok) {
          this.raiseForStatus(response, data);
        }

        return data;
      } catch (err) {
        if (lan < CHO_GUI_LAI_MS.length && nenGuiLai(err, guiLai)) {   // gửi lại NGUYÊN yêu cầu (cùng thân, cùng mã lượt bấm)
          await new Promise((xong) => setTimeout(xong, CHO_GUI_LAI_MS[lan]));
          continue;
        }
        console.error(`API Error [${endpoint}]:`, err.message);
        throw err;
      }
    }
  }

  /** tuy.han (ms): hạn chờ — hết hạn ném QUA_HAN (GIAO-3 D3). */
  get(endpoint, tuy = {}) {
    return this.request(endpoint, { method: 'GET', ...tuy });
  }

  post(endpoint, data, tuy = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...tuy
    });
  }

  put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  delete(endpoint, data) {
    return this.request(endpoint, data === undefined ? { method: 'DELETE' } : { method: 'DELETE', body: JSON.stringify(data) });
  }

  /** CHONG-TRUNG-1: POST ghi tiền kèm `ma_gui` — bấm lại cùng thao tác sau mất mạng gửi ĐÚNG mã cũ (máy chủ trả kết quả lần đầu, không ghi thêm). */
  async ghiTien(endpoint, data) {
    const vt = vanTay(endpoint, data);
    const cu = docMaGhi()[vt];
    const ma = cu?.ma || maGhiMoi();
    const dat = (moi) => { const { [vt]: _, ...con } = docMaGhi(); luuMaGhi(moi ? { ...con, [vt]: moi } : con); };
    dat({ ma, chuaRo: true });   // đang gửi = chưa rõ (tab đóng / F5 giữa chừng); lỗi bên dưới xét theo trạng thái TRƯỚC lần gửi này (cu)
    try {
      const kq = await this.post(endpoint, { ...data, ma_gui: ma });
      dat(null);
      return kq;
    } catch (err) {
      dat(boMaGhi(err, cu?.chuaRo) ? null : { ma, chuaRo: true });
      throw err;
    }
  }

  /** LOGO-TAI-1: `han` (ms, tuỳ chọn) — hết hạn huỷ yêu cầu, ném QUA_HAN (không gửi lại). HAN-CHO-1: không truyền = HAN_QUAY.DAI_MS (syncApi.import). */
  async upload(endpoint, formData, { han } = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const token = this.getToken();

    const { response, data } = await goiFetch(url, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData
    }, han || HAN_QUAY.DAI_MS, async (r) => ({ response: r, data: await readBody(r) }));

    // POS-1 — upload đi qua CÙNG bộ phân loại với request().
    if (!response.ok) {
      this.raiseForStatus(response, data);
    }
    return data;
  }

  /** AM-THANH-1: lấy byte một tệp (tiếng báo) theo đường dẫn tuyệt đối do máy chủ trả — công khai, không cần token. Lỗi / quá HAN_TAI_BYTE_MS → ném Error (quầy rơi về Ding, không treo). */
  async layByte(duong) {
    const huy = new AbortController();
    const hen = setTimeout(() => huy.abort(), HAN_TAI_BYTE_MS);
    try {
      const response = await goiFetch(duong, { signal: huy.signal }, HAN_TAI_BYTE_MS, (r) => r);
      if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
      return await response.arrayBuffer();
    } finally { clearTimeout(hen); }
  }

  /** ANH-TAI-1: lấy một tệp ảnh công khai theo đường tuyệt đối → { blob, kieu } (kieu = Content-Type thật, chữ thường, bỏ `; charset`). Lỗi → ném Error; quá HAN_TAI_BYTE_MS (kể cả đứt giữa thân ảnh) → QUA_HAN, lời tiếng Việt. */
  async taiTep(duong) {
    return goiFetch(duong, {}, HAN_TAI_BYTE_MS, async (r) => {   // HAN-CHO-1: hạn của goiFetch phủ cả lúc đọc thân ảnh
      if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
      return { blob: await r.blob(), kieu: String(r.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase() };
    });
  }

  async download(endpoint, filename) {
    const url = `${this.baseUrl}${endpoint}`;
    const token = this.getToken();

    const { response, data, blob } = await goiFetch(url, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    }, HAN_QUAY.SAO_LUU_MS, async (r) => (r.ok ? { response: r, blob: await r.blob() } : { response: r, data: await readBody(r) }));

    // POS-1 — download đi qua CÙNG bộ phân loại. Trước đây hết phiên khi bấm
    // "Xuất CSV" chỉ hiện "Không có token xác thực" rồi kẹt tại chỗ.
    if (!response.ok) {
      this.raiseForStatus(response, data);
    }

    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = tenTepTai(filename || 'download', response);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  }
}

export const api = new ApiClient();
const DAI = { han: HAN_QUAY.DAI_MS };   // HAN-CHO-1: lời gọi hợp lệ dài (báo cáo theo kỳ, Ahamove, phiên thanh toán)

// Auth API
export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  logout: () => api.post('/auth/logout', {}),
  me: () => api.get('/auth/me'),
  changePassword: (current_password, new_password) => 
    api.put('/auth/password', { current_password, new_password })
};

// ============ API MỚI ============

// Wallets API
export const walletsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/wallets${query ? '?' + query : ''}`);
  },
  get: (phone) => api.get(`/wallets/${phone}`),
  topup: (data) => api.ghiTien('/wallets/topup', data),   // CHONG-TRUNG-1: mã lượt bấm
  adjust: (data) => api.ghiTien('/wallets/adjust', data),
  transactions: (phone, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/wallets/${phone}/transactions${query ? '?' + query : ''}`);
  }
};

// CHONG-TRUNG-1 Câu 4 (chủ quán chọn B, 08.12): máy chủ trả `trung` = lệnh ĐÃ ghi từ lần bấm trước, không ghi thêm; ghiTien đã BỎ mã (200) → lần bấm sau
// là lệnh MỚI. Màn hiện câu VÀNG này thay cho "Đã …" và để hộp mở. Số dư đọc LẠI lúc này (số trong câu trả lần đầu có thể đã cũ); đọc hỏng → bỏ vế số dư.
export async function cauDaGhi(phone, cauThem) {
  const soDu = phone ? await walletsApi.get(phone).then((w) => w.balance, () => null) : null;
  return `Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm.${soDu == null ? '' : ` Số dư: ${dinhDangTien(soDu)}.`} ${cauThem}`;
}

// Registrations API — GIAO-DIEN-2: trang Đăng ký / Export SX đã bỏ; chỉ còn "Thêm khách" ở màn Khách hàng (máy chủ tạo khách thật trong POS)
export const registrationsApi = {
  create: (data) => api.post('/registrations', data),
};

// Customers V2 API - Phase B: Thêm updateDiscount
export const customersV2Api = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/v2/customers${query ? '?' + query : ''}`);
  },
  get: (phone) => api.get(`/v2/customers/${phone}`),
  getFull: (phone) => api.get(`/v2/customers/${phone}/full`),
  search: (query) => api.get(`/v2/customers/search/${encodeURIComponent(query)}`),
  // Phase B: Cập nhật chiết khấu mặc định cho khách
  updateDiscount: (phone, data) => api.put(`/v2/customers/${phone}/discount`, data),
  // CT-1a: ngày sinh nhập MỘT lần; đã có thì chỉ người có quyền sua_ngay_sinh sửa (bắt lý do)
  datNgaySinh: (phone, ngaySinh, lyDo) => api.put(`/v2/customers/${encodeURIComponent(phone)}/ngay-sinh`, { ngay_sinh: ngaySinh, ly_do: lyDo || undefined }),
  daXoa: () => api.get('/v2/customers/da-xoa'),   // XOA-TK-1: khách tự xoá tài khoản trên App (chỉ chủ quán)
};

// SO-DIA-CHI-1: sổ địa chỉ của khách ở quầy — xem (mọi nhân viên), thêm / sửa chữ + ghi chú cho shipper (sua_khach). Không có mã vị trí trong câu trả.
const duongSo = (phone) => `/v2/customers/${encodeURIComponent(phone)}/dia-chi`;
export const soDiaChiApi = {
  ds: (phone) => api.get(duongSo(phone)),                       // → { data: [{ id, ten, chu, phuong, ghi_chu, mac_dinh, co_vi_tri, ban_do }] }
  them: (phone, data) => api.post(duongSo(phone), data),
  sua: (phone, id, data) => api.put(`${duongSo(phone)}/${id}`, data),
};

// CT-1a · Cài đặt "Chương trình" (quyền manage_promotions) — chỉ lưu cấu hình; áp tại quầy là CT-1b
export const chuongTrinhApi = {
  danhSach: () => api.get('/chuong-trinh'),
  dangChay: () => api.get('/chuong-trinh/dang-chay'),   // COMBO-1b: quầy đọc khoá `combo` (combo bán ở quầy hôm nay)
  them: (d) => api.post('/chuong-trinh', d),
  sua: (id, d) => api.put(`/chuong-trinh/${id}`, d),
  xoa: (id) => api.delete(`/chuong-trinh/${id}`),
  datKhoangTuoi: (toiThieu, toiDa) => api.put('/chuong-trinh/khoang-tuoi', { toi_thieu: toiThieu, toi_da: toiDa })
};

// THUE-MAU-1: Báo cáo › Thuế. Lần đầu không gửi hộ → máy chủ trả hộ đang bán; các lời gọi sau gửi đúng hộ màn đang hiện. Ghi CHỈ chủ quán + PIN chủ quán.
export const thueApi = {
  nam: (nam, ho) => api.get(`/thue?nam=${nam}${ho ? `&ho=${ho}` : ''}`, DAI),
  so: (thang, ho) => api.get(`/thue/so?thang=${thang}&ho=${ho}`, DAI),
  taiSo: (thang, kieu, ten, ho) => api.download(`/thue/so/${kieu}?thang=${thang}&ho=${ho}`, `${ten}.${kieu === 'pdf' ? 'pdf' : 'xlsx'}`),
  loaiHinh: (nam, ho) => api.get(`/thue/loai-hinh?nam=${nam}&ho=${ho}`),
  datLoaiHinh: (than) => api.put('/thue/loai-hinh', than),
  datLuat: (than) => api.put('/thue/luat', than),
  boLuat: (nam, pin) => api.delete(`/thue/luat/${nam}`, { pin }),
  nop: (than) => api.post('/thue/nop', than),
  boNop: (nam, pin, ho) => api.delete(`/thue/nop/${nam}`, { pin, ho })
};

// DONVI-1a: hộ kinh doanh + khung giờ tự đổi hộ + đổi hộ ngay (Cài đặt › Thông tin quán). Ghi CHỈ chủ quán + PIN (đổi hộ ngay: quyền Cài đặt + PIN).
export const hoApi = {
  tai: () => api.get('/ho'),
  them: (d) => api.post('/ho', d),
  sua: (id, d) => api.put(`/ho/${id}`, d),
  luuLich: (d) => api.put('/ho/lich', d),
  doiTay: (d) => api.post('/ho/doi-tay', d),
  tuyChinh: (d) => api.put('/ho/tuy-chinh', d),   // DONVI-1b: { ho, tong } | { ho, tien_dau_ket } | { dong_bill } + PIN
  nhatKy: () => api.get('/ho/nhat-ky')
};

// NAP-1: gói nạp tiền — quầy đọc gói đang bật; Cài đặt (quyền manage_products) đọc tất cả, thêm, sửa / bật / tắt
export const goiNapApi = {
  danhSach: () => api.get('/goi-nap'),
  tatCa: () => api.get('/goi-nap/tat-ca'),
  them: (d) => api.post('/goi-nap', d),
  sua: (id, d) => api.put(`/goi-nap/${id}`, d)
};

// KENH-1a: kênh bán (GrabFood · ShopeeFood · …) — quầy đọc kênh BẬT + bảng giá kênh (chỉ hiển thị); Cài đặt (manage_products) đọc tất cả;
// thêm / sửa / giá riêng CHỈ chủ quán + PIN (máy chủ chặn). Tạo đơn sàn mang mã lượt bấm (ghiTien): bấm lại sau mất mạng không ghi đơn thứ hai.
export const kenhApi = {
  dsBat: () => api.get('/kenh'),
  tatCa: () => api.get('/kenh/tat-ca'),
  them: (d) => api.post('/kenh', d),
  sua: (id, d) => api.put(`/kenh/${id}`, d),
  luuBanSan: (d) => api.post('/kenh/ban-san', d),   // COMBO-1d: { ds: [{ loai, id, san }], pin } — nhiều món / combo một lần lưu
  taoDon: (d) => api.ghiTien('/kenh/don', d),
  baoCao: ({ nhom, tu, den, kenh_id }) => api.get(`/kenh/bao-cao?${new URLSearchParams({ nhom, tu, den, ...(kenh_id ? { kenh_id } : {}) })}`),   // KENH-1b
  ghiChuyen: (d) => api.ghiTien('/kenh/doi-soat', d),   // KENH-1b: số sàn chuyển (sổ chỉ thêm) — mã lượt bấm
};

// LOGO-TAI-1: logo cửa hàng — tải / xoá CÓ hạn (không bao giờ treo im lặng). Ảnh đã thu nhỏ ở máy (utils/thuNhoAnh.js), máy chủ không trả ảnh về.
export const HAN_LOGO_MS = 20000;
export const logoApi = {
  tai: (blob, han = HAN_LOGO_MS) => {
    const f = new FormData();
    f.append('logo', blob, blob.type === 'image/png' ? 'logo.png' : 'logo.jpg');
    return api.upload('/settings/logo', f, { han });
  },
  xoa: (han = HAN_LOGO_MS) => api.request('/settings/logo', { method: 'DELETE', han })
};

// QUA-TANG-1: gift card — mệnh giá (quầy đọc mệnh giá bật; Cài đặt đọc tất cả), cài đặt, nhập mã vào ví khách, thẻ theo khách / đơn, in phiếu, huỷ mã.
// Thêm / sửa / cài đặt / huỷ: chủ quán + PIN (máy chủ chặn). Bán KHÔNG ở đây — POST /orders thân `gift_card`.
export const giftCardApi = {
  tatCa: () => api.get('/gift-card/menh-gia/tat-ca'),
  them: (d) => api.post('/gift-card/menh-gia', d),
  sua: (id, d) => api.put(`/gift-card/menh-gia/${id}`, d),
  caiDat: () => api.get('/gift-card/cai-dat'),
  luuCaiDat: (d) => api.put('/gift-card/cai-dat', d),
  nhap: (phone, ma) => api.post('/gift-card/nhap', { phone, ma }),
  cuaKhach: (phone) => api.get(`/gift-card/khach/${encodeURIComponent(phone)}`),
  cuaDon: (orderId) => api.get(`/gift-card/don/${encodeURIComponent(orderId)}`),
  inPhieu: (ids, ngu) => api.post('/gift-card/in', { ids, ...ngu }),   // ngu = { order_id } | { phone } — máy chủ chỉ in thẻ thuộc đúng đơn / khách
  huy: (id, lyDo, pin) => api.post(`/gift-card/${id}/huy`, { ly_do: lyDo, pin })
};

// ANH-THE-1: ảnh gói Nạp tiền / mệnh giá Gift card / hạng thẻ / nhóm món — MỘT khuôn; ghi CHỈ chủ quán (máy chủ chặn); ảnh đọc qua đường dẫn `anh` trong danh sách.
const CANH_MAN_KHACH = 1280;   // MANKHACH-2a: máy tính bảng màn khách 1280 × 720
const DUONG_ANH_THE = { nap: (ma) => `/goi-nap/${ma}/anh`, gift: (ma) => `/gift-card/menh-gia/${ma}/anh`, hang: (ma) => `/tiers/${ma}/anh`,
  nhom: (ma) => `/products/nhom/${encodeURIComponent(ma)}/anh`,
  o: (ma) => `/products/o/${ma}/anh`, qua: (ma) => `/rewards/${ma}/anh`,
  mk: (ma) => `/man-khach/muc/${ma}/anh`,   // MANKHACH-2a: ảnh danh sách phát màn khách (ma = số ảnh | moi)
  ct: (ma) => `/chuong-trinh/${ma}/anh` };   // CT-1b: ảnh chương trình đặc biệt (bật chương trình phải có ảnh — máy chủ chặn)
// ANH-APP-1: ô cố định màn Bán hàng (tat_ca | nap | the) · quà đổi điểm
export const anhTheApi = {
  gui: (loai, ma, khoi) => api.request(DUONG_ANH_THE[loai](ma), { method: 'PUT', headers: { 'Content-Type': khoi.type }, body: khoi }),
  // thu nhỏ ở máy như ảnh món (cùng ANH_MON) rồi gửi — nhập lười để AnhMon.jsx không kéo Kho/anh vào bó của nó
  // MANKHACH-2a: giuKhung (mặc định TẮT = ảnh vuông như cũ) → giữ khung ảnh, cạnh dài ≤ CANH_MAN_KHACH (ảnh quảng cáo hiện trọn trên màn khách)
  tai: async (loai, ma, tep, giuKhung = false) => {
    const { thuNhoAnh, ANH_MON, ANH_VIEC } = await import('../pages/Kho/anh');
    const khoi = await thuNhoAnh(tep, giuKhung ? { ...ANH_VIEC, canh: CANH_MAN_KHACH } : ANH_MON);
    if (!khoi) throw new Error('Máy không thu nhỏ được ảnh này — chọn ảnh khác');
    return anhTheApi.gui(loai, ma, khoi);
  },
  xoa: (loai, ma) => api.delete(DUONG_ANH_THE[loai](ma)),
  oCoDinh: () => api.get('/products/nhom').then((r) => r.o_co_dinh || {})   // ANH-APP-1: ảnh hiện tại của ba ô cố định
};

// DIEM-MON-1: công tắc tích điểm theo món / gói / hạng (Cài đặt → Điểm thưởng; đổi cần quyền manage_promotions)
export const tichDiemApi = {
  danhSach: () => api.get('/loyalty/tich-diem'),
  dat: (loai, ids, bat) => api.put('/loyalty/tich-diem', { loai, ids, bat })
};

// ============ API CŨ (giữ lại để tương thích) ============

// Customers API (cũ)
export const customersApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/customers${query ? '?' + query : ''}`);
  },
  get: (id) => api.get(`/customers/${id}`),
  getByPhone: (phone) => api.get(`/customers/phone/${phone}`),
  getByQR: (code) => api.get(`/customers/qr/${code}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  stats: () => api.get('/customers/stats'),
  children: (id) => api.get(`/customers/${id}/children`),
  addChild: (id, data) => api.post(`/customers/${id}/children`, data)
};

// Balance API (cũ)
export const balanceApi = {
  get: (customerId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/customers/${customerId}/balance${query ? '?' + query : ''}`);
  },
  topup: (customerId, data) => api.post(`/customers/${customerId}/balance/topup`, data),
  adjust: (customerId, data) => api.post(`/customers/${customerId}/balance/adjust`, data)
};

// Products API
export const productsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/products${query ? '?' + query : ''}`);
  },
  get: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  updatePrice: (id, price) => api.put(`/products/${id}/price`, { price }),
  toggle: (id) => api.put(`/products/${id}/toggle`, {}),
  updatePricesBatch: (products) => api.put('/products/batch/prices', { products }),
  updateThongTin: (data) => api.put('/products/thong-tin', data),
  thongTin: (id) => api.get(`/products/${id}/thong-tin`),   // THONG-TIN-MON-1: khối Kho đọc theo id (cả món tắt bán)
  chepNhom: (id) => api.post(`/products/${id}/chep-nhom`, {})   // TOPPING-1: chép topping + ghi chú nhanh cho cả nhóm
};

// NHU-CAU-1 · danh sách nhu cầu (đọc: mọi người đăng nhập; ghi: chỉ chủ quán — máy chủ kiểm)
const duongNc = (ma) => `/products/nhu-cau/${encodeURIComponent(ma)}`;
export const nhuCauApi = {
  doc: () => api.get('/products/nhu-cau'),   // { nhu_cau[], mon[] }
  luu: (ds) => api.put('/products/nhu-cau', { ds }),   // CẢ danh sách theo thứ tự; dòng không ma = thêm
  luuBang: (mon) => api.put('/products/nhu-cau/bang', { mon }),   // bảng tick: [{ id, nhu_cau[] }] — một yêu cầu
  xoa: (ma) => api.delete(duongNc(ma)),
  guiAnh: (ma, khoi) => api.request(`${duongNc(ma)}/anh`, { method: 'PUT', headers: { 'Content-Type': khoi.type }, body: khoi }),
  xoaAnh: (ma) => api.delete(`${duongNc(ma)}/anh`),
  // NHAN-MON-1 · nhãn món — cùng nhóm "thông tin món cho App" (cùng quyền: đọc mọi người đăng nhập, ghi chỉ chủ quán). Tích cho món: productsApi.updateThongTin `nhan[]`.
  nhan: () => api.get('/products/nhan-mon'),   // { nhan[] (kèm so_mon), mau[] { ma, ten, nen, chu }, toi_da }
  luuNhan: (ds) => api.put('/products/nhan-mon', { ds }),   // CẢ danh sách theo thứ tự; dòng không id = thêm
  xoaNhan: (id) => api.delete(`/products/nhan-mon/${encodeURIComponent(id)}`),   // → { so_mon } đã gỡ
};

// POS-DODNO-v1 · So no kho
export const soNoApi = {
  xem: () => api.get('/so-no'),
  doiNgay: () => api.post('/so-no/doi-ngay', {})
};

// Orders API
export const ordersApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/orders${query ? '?' + query : ''}`);
  },
  get: (id) => api.get(`/orders/${id}`),
  tinhThu: (data) => api.post('/orders/tinh-thu', data, { thuLai: 'mang' }),   // BH-2: số máy chủ sẽ tính (hạng, mã) — không ghi gì → KET-NOI-1 #5: tự gửi lại khi rớt mạng
  cancel: (id, lyDo) => api.put(`/orders/${id}/cancel`, lyDo),   // HUY-1: lyDo = { ly_do_ma, ghi_them } (+ do_da_pha, HUY-LIEN-2 hoan_ngoai_may + pin) → { hoan: { tai_khoan, tien_mat, chuyen_khoan } }
  lyDoHuy: () => api.get('/orders/ly-do-huy'),
  danhDauThu: (id, pin) => api.put(`/orders/${id}/don-thu`, { pin }),   // DON-THU-2: chỉ chủ quán + PIN → { message, hoan }
  delete: (id, them) => api.delete(`/orders/${id}`, them),   // them = PIN khi đơn của hộ khác (DONVI-1b)
  payDebt: (id, data) => api.post(`/orders/${id}/pay-debt`, data)
};

// BH-2 · Phiên thanh toán (P3): giữ tiền tài khoản → chốt (tiền mặt / tài khoản) hoặc QR payOS tự xác nhận
export const thanhToanApi = {
  // KET-NOI-1 B3: tạo / chốt phiên mang mã lượt bấm (thân có ma_gui · id phiên) → gửi lại NGUYÊN yêu cầu khi rớt mạng / máy chủ đang làm
  taoPhien: (data) => api.post('/thanh-toan/phien', data, { thuLai: 'co_ma', ...DAI }),   // HAN-CHO-1: có thể gọi payOS (≤ 10 s) + giao dịch
  hoiPhien: (id) => api.get(`/thanh-toan/phien/${id}`),
  chotPhien: (id, data = {}) => api.post(`/thanh-toan/phien/${id}/chot`, data, { thuLai: 'co_ma', ...DAI }),
  huyPhien: (id) => api.post(`/thanh-toan/phien/${id}/huy`, {}),
  xacNhanTay: (id, lyDo) => api.post(`/thanh-toan/phien/${id}/xac-nhan-tay`, { ly_do: lyDo }),
  datPin: (phone, pin, pinLai) => api.post('/thanh-toan/pin', { phone, pin, pin_lai: pinLai })
};

// MANKHACH-1 · Màn khách. Quầy dùng JWT nhân viên; màn khách dùng khoá riêng ở header (không đăng nhập nhân viên).
const tieuDeKhoa = (khoa) => ({ headers: { 'X-Man-Khach-Khoa': khoa } });
export const manKhachApi = {
  moQuay: (quayId) => api.post('/man-khach/quay/mo', { quay_id: quayId || undefined }),
  doiMa: (quayId) => api.post('/man-khach/quay/doi-ma', { quay_id: quayId }),
  baoPhien: (quayId, phienId) => api.post('/man-khach/quay/phien', { quay_id: quayId, phien_id: phienId }),
  danhSachMay: () => api.get('/man-khach/may'),
  thuHoi: (id) => api.post(`/man-khach/may/${id}/thu-hoi`, {}),
  ghep: (ma, ten) => api.post('/man-khach/ghep', { ma, ten }),
  trangThai: (khoa) => api.request('/man-khach/trang-thai', { method: 'GET', ...tieuDeKhoa(khoa) }),
  noiDung: (khoa) => api.request('/man-khach/noi-dung', { method: 'GET', ...tieuDeKhoa(khoa) }),
  // QUET-2: voucher đang chọn — MỘT nguồn ở máy chủ theo máy quầy
  baoGio: (quayId, than) => api.post('/man-khach/quay/gio', { quay_id: quayId, than }),
  baoThu: (quayId, than, thu) => api.post('/man-khach/quay/thu', { quay_id: quayId, than, thu }),   // MANKHACH-2b: bước thu (null = xoá)
  hoiVoucher: (quayId) => api.get(`/man-khach/quay/voucher?quay_id=${encodeURIComponent(quayId)}`),
  latVoucher: (quayId, ma) => api.post('/man-khach/quay/voucher-lat', { quay_id: quayId, ma }),
  chotVoucher: (quayId, chon) => api.post('/man-khach/quay/chot-voucher', { quay_id: quayId, chon }),
  chonVoucher: (khoa, id) => api.request('/man-khach/voucher', { method: 'POST', body: JSON.stringify({ id }), ...tieuDeKhoa(khoa) }),
  // MANKHACH-2c: khách gõ PIN trên màn khách — máy chủ giữ trong bộ nhớ một lần, quầy lấy rồi gửi kèm phiên như cũ (kiểm PIN vẫn ở taoPhien)
  moPin: (quayId, buoc, lai) => api.post('/man-khach/quay/pin-mo', { quay_id: quayId, buoc, lai }),
  layPin: (quayId, luot) => api.post('/man-khach/quay/pin-lay', { quay_id: quayId, luot }),
  dongPin: (quayId, luot) => api.post('/man-khach/quay/pin-dong', { quay_id: quayId, luot }),
  guiPin: (khoa, than) => api.request('/man-khach/pin', { method: 'POST', body: JSON.stringify(than), ...tieuDeKhoa(khoa) })
};

// GIAO-1 · Giao hàng Ahamove: máy chủ hỏi Ahamove (khoá không ra trình duyệt); huỷ đơn giao đi qua ordersApi.huyGiao (cùng đường huỷ)
export const giaoHangApi = {
  caiDat: () => api.get('/giao-hang/cai-dat'),
  diaChi: (q) => api.get(`/giao-hang/dia-chi?q=${encodeURIComponent(q)}`, DAI),   // HAN-CHO-1: các lời gọi máy chủ hỏi Ahamove — hạn dài
  diemLay: (data) => api.post('/giao-hang/diem-lay', data),
  baoPhi: (data) => api.post('/giao-hang/bao-phi', data, DAI),
  danhSach: (docLai) => api.get(`/giao-hang${docLai ? '?doc_lai=1' : ''}`),   // docLai: nút Tải lại — máy chủ hỏi Ahamove ngay; hạn mặc định (máy chủ đọc chuyến song song, mỗi lời ≤ 8 s)
  trangThai: () => api.get('/giao-hang/trang-thai'),   // TB-XEP-1 A3: CHỈ ĐỌC — trạng thái các chuyến gần đây → { chuyen: [{ id, code, trang_thai, tai_xe_ten }] }
  canhBao: () => api.get('/giao-hang/canh-bao'),   // GIAO-MA-TAI-1 A7: lỗi Ahamove gộp 15 phút → { canh_bao: null | {...} }
  nhan: (id) => api.post(`/giao-hang/${id}/nhan`, {}),
  goiXe: (id, loaiXe, tu) => api.post(`/giao-hang/${id}/goi-xe`, { ...(loaiXe ? { loai_xe: loaiXe } : {}), tu }, DAI),   // tu: trạng thái thẻ màn đang thấy
  huyChuyen: (id, lyDo) => api.post(`/giao-hang/${id}/huy-chuyen`, { ly_do: lyDo }, DAI),
  inTem: (id, lai = false) => api.post(`/giao-hang/${id}/in-tem`, { lai }),
  dongThe: (id, lyDo) => api.post(`/giao-hang/${id}/dong-the`, { ly_do: lyDo }),
  huyDon: (id, lyDo, doDaPha) => api.put(`/orders/${id}/cancel`, { reason: lyDo, ...(doDaPha ? { do_da_pha: doDaPha } : {}) }),
};

// BH-2 · Dữ liệu hoá đơn (HD-1): một cửa, chỉ đọc
export const hoaDonApi = { lay: (id) => api.get(`/hoa-don/${id}`) };

// P17 · Trạm in: hàng đợi in (mọi nhân viên) + cấu hình / khoá trạm (chủ quán; khoá cần PIN chủ quán)
export const inTramApi = {
  tomTat: () => api.get('/in/tom-tat'),
  ds: () => api.get('/in/lenh'),
  gui: (body) => api.post('/in/lenh', body),   // { order_id, loai[], so_lien, tem[], in_lai }
  thu: (loai) => api.post('/in/thu', { loai }),   // IN-THU-1: in thử một loại tờ — không tạo đơn
  hocKho: (cach) => api.post('/in/thu', { loai: 'hoc_kho', cach }),   // TRAM-HOC-2: học khổ tem theo MỘT cách (danh sách trắng ở máy chủ)
  inLai: (id) => api.post(`/in/lenh/${id}/in-lai`, {}),
  inTay: (orderId, lenhIds) => api.post('/in/in-tay', { order_id: orderId, lenh_ids: lenhIds }),   // đúng các lệnh đã in bằng máy này
  tamDungApp: (tamDung) => api.post('/in/tam-dung-app', { tam_dung: tamDung }),
  tram: () => api.get('/in/tram'),
  luuTram: (cheDo, ip) => api.put('/in/tram', { che_do: cheDo, ip }),
  taoKhoa: (pin) => api.post('/in/tram/khoa', { pin }),
  thuHoiKhoa: (pin) => api.post('/in/tram/khoa/thu-hoi', { pin }),
  taiBoCai: () => api.download('/in/bo-cai', 'cai_tram_in.cmd'),
};

// VIEC-DUYET-1 · mục Việc: hộp Cần duyệt, xin in gift card, Cài đặt việc, sổ in (máy chủ kiểm quyền theo loại MỖI lần)
export const viecApi = {
  // QUYEN-THEM-1 luật 12: nguoiDuyet = username người được chọn (danh sách từ nguoiDuyet('in_gift')); không gửi → máy chủ chọn chủ quán
  xinIn: (giftId, lyDoMa, lyDo, nguoiDuyet) => api.post('/viec/yeu-cau', { gift_id: giftId, ly_do_ma: lyDoMa, ly_do: lyDo, nguoi_duyet: nguoiDuyet }),
  nguoiDuyet: (loai) => api.get(`/viec/nguoi-duyet?loai=${encodeURIComponent(loai)}`),
  // HUY-LIEN-2 B6: than = { order_id, ly_do_ma, ghi_them, hoan_ngoai_may, do_da_pha? } → { yeu_cau (con_phut), moi }
  xinHuy: (than) => api.post('/viec/yeu-cau', { loai: 'huy_hoan_ngoai_may', ...than }),   // DONVI-1b: than.loai 'huy_ho_khac' = huỷ đơn của hộ khác
  xin: (loai, du) => api.post('/viec/yeu-cau', { loai, ...du }),   // CAN-DUYET-2: chinh_vi | kim_cuong | huy_gift | tang_tay — gửi chủ quán duyệt
  lamThang: (loai, du) => api.ghiTien('/viec/yeu-cau', { loai, ...du }),   // pin_duyet (quản lý — QUYEN-THEM-1) | pin (chủ quán, tang_tay): ghi ngay → mã lượt bấm (CHONG-TRUNG-1), bấm lại không ghi hai lần
  hop: () => api.get('/viec/hop'),
  duyet: (id, xacNhan) => api.post(`/viec/yeu-cau/${id}/duyet`, xacNhan),   // { pin } (chủ quán) | { pin_duyet } (quản lý — QUYEN-THEM-1)
  tuChoi: (id, lyDo) => api.post(`/viec/yeu-cau/${id}/tu-choi`, { ly_do: lyDo }),
  tomTat: (ca = '') => api.get(`/viec/tom-tat${ca}`),   // GIAO-VIEC-1: ca = thamCa() (nhắc việc ca)
  caiDat: () => api.get('/viec/cai-dat'),
  luuCaiDat: (caiDat, pin) => api.put('/viec/cai-dat', { cai_dat: caiDat, pin }),
  soIn: (loc) => api.get(`/viec/so-in?${new URLSearchParams(loc)}`),   // { gift_id } | { phone } | { tu, den }
  // GIAO-VIEC-1: giao việc — `ca` = thamCa() của pages/Viec/tinhGiao.js ('?ca=…&ca_ngay=…' | ''); quyền xem lọc ở máy chủ
  giao: (ca = '') => api.get(`/viec/giao${ca}`),
  nguoiNhan: () => api.get('/viec/giao/nguoi'),
  taoGiao: (than) => api.post('/viec/giao', than),
  // khoi = ảnh đã thu nhỏ (Blob) hoặc null — gửi byte thẳng, máy chủ kiểm kiểu thật + cỡ, tự ghi tên + giờ xong
  xongGiao: (id, khoi, ca = '') => (khoi ? api.request(`/viec/giao/${id}/xong${ca}`, { method: 'POST', headers: { 'Content-Type': khoi.type }, body: khoi })
    : api.post(`/viec/giao/${id}/xong${ca}`, {})),
  anhGiao: (id) => api.get(`/viec/giao/${id}/anh`),
  kiemGiao: (id, dat, lyDo) => api.post(`/viec/giao/${id}/kiem`, dat ? { dat: true } : { dat: false, ly_do: lyDo }),
  ngungLap: (id) => api.delete(`/viec/giao/${id}/lap`),
};

// Refunds API
export const refundsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/refunds${query ? '?' + query : ''}`);
  },
  pending: () => api.get('/refunds/pending'),
  approve: (id, them = {}) => api.post(`/refunds/${id}/approve`, them),
  reject: (id, reason) => api.post(`/refunds/${id}/reject`, { reason })
};

// Stock API
export const stockApi = {
  summary: () => api.get('/stock'),
  detail: () => api.get('/stock/detail'),
  check: (product_type, product_id, quantity) => 
    api.get(`/stock/check?product_type=${product_type}&product_id=${product_id || ''}&quantity=${quantity}`)
};

// Sync API (cũ)
export const syncApi = {
  status: () => api.get('/sync/status'),
  exportPreview: () => api.get('/sync/export/preview'),
  export: () => api.download('/sync/export', `khach-moi_${ngayVN()}.csv`),
  import: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.upload('/sync/import', formData);
  },
  logs: (limit = 20) => api.get(`/sync/logs?limit=${limit}`)
};

// Reports API
export const reportsApi = {
  daily: ({ tu, den }) => api.get(`/reports/daily?tu=${tu}&den=${den}`, DAI),   // BAOCAO-KHOANG-1: một ngày thì tu = den
  mon: ({ tu, den }) => api.get(`/reports/mon?tu=${tu}&den=${den}`, DAI),   // BAOCAO-MON-1
  khuyenMai: (ma = '') => api.get(`/reports/khuyen-mai?ma=${encodeURIComponent(ma)}`, DAI),   // BAOCAO-KM-1
  luuKhungGio: (khung) => api.put('/reports/khung-gio', { khung }),
  sales: (from, to, group_by = 'day') => 
    api.get(`/reports/sales?from=${from}&to=${to}&group_by=${group_by}`, DAI),
  products: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/reports/products${query ? '?' + query : ''}`, DAI);
  },
  balance: () => api.get('/reports/balance', DAI),
  staff: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/reports/staff${query ? '?' + query : ''}`, DAI);
  },
  // Phase B: Báo cáo chiết khấu + shipping
  discounts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/reports/discounts${query ? '?' + query : ''}`, DAI);
  },
  // NAP-1: sổ sách tiền nạp (tiền thật vào quán · bán hàng trừ thưởng nạp đã dùng · quán đang giữ hộ khách)
  soSach: (tu, den) => api.get(`/reports/so-sach?tu=${tu}&den=${den}`, DAI),
  // LAM-LAI-1: khối Hao hụt của Đối soát (làm lại ly · phát sinh khác · đồ đã pha bỏ đi · kiểm kê)
  haoHut: (tu, den) => api.get(`/reports/doi-soat/hao-hut?tu=${tu}&den=${den}`, DAI),
};

// LAM-LAI-1: làm lại ly hỏng (📦 Đơn). POST qua ghiTien: mã lượt bấm — bấm hai lần / rớt mạng gửi lại → máy chủ ghi MỘT lượt
export const lamLaiApi = {
  docDon: (orderId) => api.get(`/kho/lam-lai/don/${orderId}`),
  tao: (d) => api.ghiTien('/kho/lam-lai', d),
  toIn: (id) => api.post(`/kho/lam-lai/${id}/in`, {}),   // trạm chưa bật: mỗi lần in ghi một lần (tờ sau "IN LẠI · LẦN n")
};

// HOAN-TIEN-2b: sổ mã lượt bấm treo theo đơn của hộp hoàn (utils/hoanTien.js soMaTreo) = CHÍNH sổ phiên của ghiTien (khoá 'hoan:<id đơn>').
export const khoMaGhi = { doc: docMaGhi, luu: luuMaGhi };
// HOAN-TIEN-2b: hoàn tiền có duyệt. xin: thân mang ma_gui của hộp (mã treo của đơn nếu lần trước chưa rõ — soMaTreo) → máy chủ ghi MỘT lần
export const hoanApi = {
  docDon: (orderId) => api.get(`/hoan/don/${orderId}`),   // { tran, khong_hoan, cach, nguoi_duyet, da_hoan[{…, duoc_anh}] }
  xin: (than) => api.post('/hoan', than),   // chủ quán + pin → { hoan } ngay; người khác + nguoi_duyet → { yeu_cau }
  inPhieu: (id) => api.post(`/hoan/${id}/in`, {}),   // → { phieu } (lần in do máy chủ đếm)
  // khoi = ảnh biên lai đã thu nhỏ (Blob) — byte thẳng như xongGiao, máy chủ kiểm kiểu thật + cỡ
  ganAnh: (id, khoi) => api.request(`/hoan/${id}/anh`, { method: 'POST', headers: { 'Content-Type': khoi.type }, body: khoi }),
  anh: (id) => api.get(`/hoan/${id}/anh`),
  maMoi: maGhiMoi,
};

// Discount Codes API - Phase B
export const discountCodesApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/discount-codes${query ? '?' + query : ''}`);
  },
  get: (id) => api.get(`/discount-codes/${id}`),
  create: (data) => api.post('/discount-codes', data),
  update: (id, data) => api.put(`/discount-codes/${id}`, data),
  delete: (id) => api.delete(`/discount-codes/${id}`),
  validate: (code, orderSubtotal) => api.post('/discount-codes/validate', { code, order_subtotal: orderSubtotal })
};

// Users API
export const usersApi = {
  list: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  resetPassword: (id, new_password) => api.put(`/users/${id}/password`, { new_password }),
  permissions: () => api.get('/users/permissions'),
  // ND-API-1: route ở users.js là PUT /permissions/:role DƯỚI /users — đường cũ `/permissions/${role}` rơi vào PUT /users/:id → 404, nút Lưu không lưu được
  updatePermissions: (role, permissions) => api.put(`/users/permissions/${role}`, { permissions }),
  // QUYEN-THEM-1 — trao quyền thêm + PIN duyệt (máy chủ: cửa trao / đặt lại chỉ chủ quán; đặt PIN: chính quản lý)
  dsQuyenThem: () => api.get('/users/quyen-them'),
  traoQuyen: (id, ma, bat) => api.put(`/users/${id}/quyen-them`, { ma, bat }),
  datLaiPinDuyet: (id) => api.delete(`/users/${id}/pin-duyet`),
  datPinDuyet: (than) => api.post('/users/toi/pin-duyet', than),
};

// ND-API-1: khoá sao lưu CHỈ ĐỌC nội dung App (thẻ Cài đặt "📱 App khách hàng", chỉ chủ quán + PIN chủ quán). Khoá chỉ hiện một lần lúc tạo.
export const ndKhoaApi = {
  ds: () => api.get('/nd-khoa-sao-luu'),
  tao: (ten, pin) => api.post('/nd-khoa-sao-luu', { ten, pin }),
  thuHoi: (id, pin) => api.post(`/nd-khoa-sao-luu/${id}/thu-hoi`, { pin })
};

// WALLET-1: thẻ Cài đặt "📱 App khách hàng" › Thẻ Ví Apple — trạng thái (chứng chỉ đã cài chưa, công tắc) + bật / tắt (khoá the_vi_bat của Cài đặt có sẵn)
export const theViApi = {
  trangThai: () => api.get('/kh/the-vi/trang-thai'),
  bat: (bat) => api.put('/settings', { settings: { the_vi_bat: bat ? '1' : '0' } })
};

// HANG-1 · Hạng thẻ: cài đặt hạng + gói, PIN chủ quán, cấp / thu hồi hạng chỉ cấp (chủ quán + PIN), nhật ký hạng của khách
export const hangApi = {
  ds: () => api.get('/tiers'),
  luu: (body) => api.put('/tiers', body),
  xoa: (id, pin) => api.delete(`/tiers/${id}`, { pin }),
  coPin: () => api.get('/membership/pin-chu-quan'),
  datPin: (matKhau, pin, pinLai, pinCu) => api.post('/membership/pin-chu-quan', { mat_khau: matKhau, pin, pin_lai: pinLai, pin_cu: pinCu }),
  trangThai: (sdt) => api.get(`/membership/status/${encodeURIComponent(sdt)}`),
  cap: (sdt, tierId, soThang, pin) => api.post('/membership/cap', { phone: sdt, tier_id: tierId, so_thang: soThang, pin }),
  thuHoi: (sdt, tierId, pin) => api.post('/membership/thu-hoi', { phone: sdt, tier_id: tierId, pin }),
  nhatKy: (sdt) => api.get(`/membership/nhat-ky/${encodeURIComponent(sdt)}`)
};

// NHATKY-CAIDAT-1 · Quản lý › Nhật ký Cài đặt: xem (chủ quán / quản lý có quyền), khôi phục giá trị cũ (chủ quán + PIN) qua CHÍNH cửa cũ —
// máy chủ dựng sẵn { method, url, body } của cửa đó; quầy gửi lại kèm pin + khoi_phuc_tu (cửa kiểm lại hết).
export const nhatKyCaiDatApi = {
  ds: (loc = {}) => api.get(`/nhat-ky-cai-dat?${new URLSearchParams(Object.entries(loc).filter(([, v]) => v)).toString()}`),
  khoiPhuc: async (id, pin) => {
    const yc = await api.get(`/nhat-ky-cai-dat/${id}/khoi-phuc`);
    if (yc.method !== 'PUT') throw new Error('Yêu cầu khôi phục không hợp lệ');
    return api.put(yc.url, { ...yc.body, pin, khoi_phuc_tu: id });
  }
};

// QC-APP-1 · Cài đặt "Quảng cáo trên App" (quyền manage_settings; lưu cần PIN chủ quán): đọc / lưu CẢ danh sách một lần
export const quangCaoApi = {
  ds: () => api.get('/quang-cao'),
  luu: (body) => api.put('/quang-cao', body)
};

// GIAM-DOT-1 · Cài đặt "Đợt giảm giá" (quyền manage_settings + chủ quán / quản lý — như Giờ vàng). Không có cửa xoá: chỉ tắt.
export const dotGiamApi = {
  ds: () => api.get('/flash/dot'),
  tao: (body) => api.post('/flash/dot', body),
  sua: (id, body) => api.put(`/flash/dot/${id}`, body)
};

// THONG-BAO-1 · thẻ "Gửi thông báo cho khách": khoá APNs / Web Push đã cài chưa + câu mặc định (giá trị khoá không bao giờ trả ra).
// Công tắc + câu chữ lưu qua PUT /settings (tb_bat, tb_tieu_de, tb_noi_dung).

export default api;

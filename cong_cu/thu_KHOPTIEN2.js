#!/usr/bin/env node
/**
 * ═════════════════════════════════════════════════════════════════
 *  THỬ KHOP-TIEN-2a — DANH SÁCH TRẮNG của bộ kiểm khớp tiền (bộ máy cong_cu/khop/danh_sach_trang.js + bảng bang_noi.js): MỌI lá của câu trả lời ở MỌI nơi đọc phải được xếp —
 *  so với trọng tài, hoặc "bỏ có chủ ý" với lý do có tên, hoặc "chờ đợt sau" (có số là hỏng). Trường chưa xếp → HỎNG, không còn xanh oan.
 * ═════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có danh_sach_trang.js). Chạy ở GỐC kho POS:   node cong_cu/thu_KHOPTIEN2.js
 *  Số ca CỐ ĐỊNH, viết tay ở đây — không sinh từ nội dung danh_sách (K3, TU-CHAY-5).
 *  W1  thêm trường giả vào câu trả lời của TỪNG nơi → "Trường chưa xếp" đúng câu · W1b trường giả trong phần tử mảng
 *  W2  gỡ một trường đang đọc khỏi bảng của TỪNG nơi → trường đó "chưa xếp"
 *  W3  L4: đại lượng lạ / điều kiện "?x" lạ → NÉM · W4 loại thanh toán MỚI → chưa xếp · W5 "chờ đợt sau" có số → hỏng, rỗng → qua
 *  W6  hai trường cùng nghĩa so RIÊNG · W8 tập tên nơi = BẰNG danh sách viết tay · W9 số mong mới tính tay · W11 lý do bỏ lạ → NÉM
 *  W12 dòng "chưa xếp" đi trọn docNoi → tronNoi → soMong (in ✗ có nhãn lần đặt)
 *  W13 khoá vắng ở một phần tử mảng → phép tính ghép theo phần tử, không lệch dòng
 *  W15 số phép so / bắt buộc / có điều kiện của từng nơi viết tay — đổi một trường đang so sang bỏ / chờ, hay bắt buộc sang "?", thì đỏ;
 *  W15b danh sách điều kiện "?x" viết tay — đổi "?x" sang "?y" thì đỏ
 *  W14 nơi phải có (trả lời chốt / tạo đơn thẳng / màn khách đang thu) xét theo cách trả bộ kiểm tự chọn, không theo câu trả lời đang canh
 *  W7  chạy thật 9 đơn (D10b vãng lai đợt, D02 vãng lai tiền thừa chờ mã bill, D03 lẻ vào ví + trả lại, D05, D09 Giờ vàng, D10 đợt, D25, D25b, D34) → 0 dòng chưa xếp / chưa khai báo / thiếu số / thiếu nơi / chờ có số / nhiều lá
 *  W10 cộng 1 vào TỪNG lá đang đọc của câu trả lời thô ghi lại ở W7 → số đọc ra phải đổi (lỗ "khai là đọc mà không so")
 *  K5  luồng hợp lệ không bị chặn: trường chỉ có ở một số đơn vắng → không hỏng; hiệu báo cáo null = 0
 *  In qua console.log (bài không dựng máy chủ trong tiến trình này; W7 / W10 chạy tiến trình con).
 * ═════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const KHOP = path.join(GOC, 'cong_cu', 'khop');
let dat = 0, hong = 0;
const ca = (ten, dung, chiTiet = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${chiTiet ? ' — ' + chiTiet : ''}`); }
};
const bang = (ten, thuc, mong) => ca(ten, JSON.stringify(thuc) === JSON.stringify(mong), `ra ${JSON.stringify(thuc)}, mong ${JSON.stringify(mong)}`);
const nem = (f) => { try { f(); return false; } catch { return true; } };

// Tên 35 nơi — viết TAY (kế hoạch 3.2 + "món trong App" giữ cho bài KHOP-TIEN-1 K9 + "dòng đơn báo cáo" tách khỏi báo cáo ngày vì cùng tên đại lượng)
const TEN_NOI = ['giỏ quầy', 'phiên thu', 'trả lời chốt', 'trả lời tạo đơn thẳng', 'màn khách đang thu', 'màn khách cảm ơn', 'đơn đã ghi', 'hoá đơn máy chủ',
  'cây tờ in', 'tờ in quầy', 'báo cáo ngày', 'dòng đơn báo cáo', 'sổ ví', 'sổ điểm', 'báo giá App', 'đặt đơn App', 'danh sách đơn App', 'chi tiết đơn App',
  'món trong App', 'bill trong App', 'trả lời huỷ', 'trả lời hoàn', 'trả lời đổi cách trả', 'đơn sau đổi cách trả', 'trả lời nhập mã bill', 'trả lời thu nợ',
  'trả lời bị từ chối', 'trả lời chốt lặp lại', 'đặt đơn App (gửi lại)',
  'dòng đơn màn Đơn', 'tờ lưu quầy', 'cây tờ lưu', 'tài khoản App', 'sổ ví App', 'sổ điểm App'];   // KHOP-TIEN-2b

// W1 × 35 — nơi → câu trả lời thô có MỘT trường giả (đặt đúng chỗ nơi đó quét; viết tay). Nơi dùng chung bảng thì vẫn thử riêng.
const GIA_W1 = {
  'giỏ quầy': { x_moi: 1 }, 'phiên thu': { phien: { x_moi: 1 } }, 'trả lời chốt': { order: { x_moi: 1 } }, 'trả lời tạo đơn thẳng': { order: { x_moi: 1 } },
  'màn khách đang thu': { thu: { x_moi: 1 } }, 'màn khách cảm ơn': { cam_on: { x_moi: 1 } }, 'đơn đã ghi': { x_moi: 1 }, 'hoá đơn máy chủ': { hoa_don: { x_moi: 1 } },
  'cây tờ in': { mon: [{ x_moi: 1 }] }, 'tờ in quầy': { x_moi: 1 }, 'báo cáo ngày': { order_stats: { x_moi: 1 } }, 'dòng đơn báo cáo': { x_moi: 1 },
  'sổ ví': { x_moi: 1 }, 'sổ điểm': { x_moi: 1 }, 'báo giá App': { x_moi: 1 }, 'đặt đơn App': { x_moi: 1 }, 'danh sách đơn App': { x_moi: 1 },
  'chi tiết đơn App': { don: { x_moi: 1 } }, 'món trong App': { don: { mon: [{ x_moi: 1 }] } }, 'bill trong App': { don: { hoa_don: [{ loai: 'tong', x_moi: 1 }] } },
  'trả lời huỷ': { hoan: { x_moi: 1 } }, 'trả lời hoàn': { hoan: { x_moi: 1 } }, 'trả lời đổi cách trả': { data: { x_moi: 1 } }, 'đơn sau đổi cách trả': { x_moi: 1 },
  'trả lời nhập mã bill': { x_moi: 1 }, 'trả lời thu nợ': { data: { x_moi: 1 } }, 'trả lời bị từ chối': { x_moi: 1 },
  'trả lời chốt lặp lại': { order: { x_moi: 1 } }, 'đặt đơn App (gửi lại)': { x_moi: 1 },
  'dòng đơn màn Đơn': { x_moi: 1 }, 'tờ lưu quầy': { x_moi: 1 }, 'cây tờ lưu': { mon: [{ x_moi: 1 }] }, 'tài khoản App': { khach: { x_moi: 1 } }, 'sổ ví App': { dong: [{ x_moi: 1 }] }, 'sổ điểm App': { x_moi: 1 },   // KHOP-TIEN-2b
};
const DUONG_W1 = { 'phiên thu': 'phien.x_moi', 'trả lời chốt': 'order.x_moi', 'trả lời tạo đơn thẳng': 'order.x_moi', 'màn khách đang thu': 'thu.x_moi',
  'màn khách cảm ơn': 'cam_on.x_moi', 'hoá đơn máy chủ': 'hoa_don.x_moi', 'cây tờ in': 'mon[].x_moi', 'báo cáo ngày': 'order_stats.x_moi', 'chi tiết đơn App': 'don.x_moi',
  'món trong App': 'don.mon[].x_moi', 'bill trong App': 'don.hoa_don[loai=tong].x_moi', 'trả lời huỷ': 'hoan.x_moi', 'trả lời hoàn': 'hoan.x_moi',
  'trả lời đổi cách trả': 'data.x_moi', 'trả lời thu nợ': 'data.x_moi', 'trả lời chốt lặp lại': 'order.x_moi', 'cây tờ lưu': 'mon[].x_moi', 'tài khoản App': 'khach.x_moi', 'sổ ví App': 'dong[].x_moi' };

// W2 — nơi → MỘT đường đang đọc (chọn tay) + giá trị đặt vào câu trả lời thô
const GO_W2 = {
  'giỏ quầy': ['total', 1], 'phiên thu': ['phien.tong', 1], 'trả lời chốt': ['order.total', 1], 'trả lời tạo đơn thẳng': ['order.total', 1],
  'màn khách đang thu': ['thu.tong', 1], 'màn khách cảm ơn': ['cam_on.tru_tai_khoan', 1], 'đơn đã ghi': ['total', 1], 'hoá đơn máy chủ': ['hoa_don.diem.truoc', 1],
  'cây tờ in': ['mon[].tien', '1đ'], 'tờ in quầy': ['diem[khoa=diem_co].tien', '1'], 'báo cáo ngày': ['order_stats.total_revenue', 1], 'dòng đơn báo cáo': ['total', 1],
  'sổ ví': ['balance', 1], 'sổ điểm': ['points', 1], 'báo giá App': ['qua_chao_mung_dung_duoc', 1], 'đặt đơn App': ['tra_qua_chao_mung', 1],
  'danh sách đơn App': ['data[don].da_tra', 1], 'chi tiết đơn App': ['don.giam', 1], 'món trong App': ['don.mon[].thanh_tien', 1],
  'bill trong App': ['don.hoa_don[loai=diem_truoc].phai', '1'], 'trả lời huỷ': ['hoan.tai_khoan', 1], 'trả lời hoàn': ['hoan.so_tien', 1],
  'trả lời đổi cách trả': ['data.so_tien', 1], 'đơn sau đổi cách trả': ['cash_amount', 1], 'trả lời nhập mã bill': ['tien_thua', 1], 'trả lời thu nợ': ['data.paid_amount', 1],
  'trả lời bị từ chối': ['code', 'X'], 'trả lời chốt lặp lại': ['order.code', 'X'],
  'đặt đơn App (gửi lại)': ['tra_qua_chao_mung', 1],
  'dòng đơn màn Đơn': ['total', 1], 'tờ lưu quầy': ['diem[khoa=diem_co].tien', '1'], 'cây tờ lưu': ['mon[].tien', '1đ'], 'tài khoản App': ['khach.so_du_vi', 1], 'sổ ví App': ['dong[].so_tien', 1], 'sổ điểm App': ['points', 1],   // KHOP-TIEN-2b
};

/** Đặt giá trị theo đường của danh sách trắng ("a.b", "a[].b", "a[k=v].b", "data[don].x" — phần tử đơn đang xét mang ma / id của ngu). */
function datDuong(o, duong, v, ngu = {}) {
  const phan = duong.split('.');
  let cur = o;
  phan.forEach((p, i) => {
    const cuoi = i === phan.length - 1;
    const m = /^(\w+)\[(.*)\]$/.exec(p);
    if (!m) { if (cuoi) cur[p] = v; else cur = cur[p] = cur[p] || {}; return; }
    const arr = cur[m[1]] = cur[m[1]] || [];
    const el = {};
    if (m[2] === 'don') Object.assign(el, { id: ngu.id, order_id: ngu.id, ma: ngu.ma });
    else if (m[2].includes('=')) { const [k, val] = m[2].split('='); el[k] = val === 'true' ? true : val === 'false' ? false : val; }
    arr.push(el);
    if (cuoi) throw new Error('đường kết thúc bằng mảng');
    cur = el;
  });
  return o;
}

function tinh() {
  console.log('[W] danh sách trắng — phép tính, không máy chủ');
  const D = require(path.join(KHOP, 'danh_sach_trang.js'));
  const S = require(path.join(KHOP, 'so.js'));
  const NGU = { id: 7, ma: 'AMAU', co_kh: true, vi: 0, diem: 0 };

  // W8 — tập tên nơi BẰNG danh sách viết tay (thiếu hay thừa một nơi đều hỏng)
  bang('W8 tập tên nơi của danh sách trắng = 35 tên viết tay', Object.keys(D.NOI).sort(), [...TEN_NOI].sort());

  // W1 × 35 — trường giả ở mỗi nơi → đúng một dòng "Trường chưa xếp · <nơi>: <đường> (bang_noi.js)"
  for (const ten of TEN_NOI) {
    const duong = DUONG_W1[ten] || 'x_moi';
    const r = D.quet(ten, JSON.parse(JSON.stringify(GIA_W1[ten])), NGU);
    bang(`W1 ${ten}: trường giả ${duong} → "Trường chưa xếp"`, r.hong.filter((h) => h.startsWith('Trường chưa xếp')),
      [`Trường chưa xếp · ${ten}: ${duong} (bang_noi.js)`]);
  }
  // W1b — trường giả trong phần tử mảng (mảng có trường phân biệt và không)
  bang('W1b đơn đã ghi: items[].x_moi → chưa xếp', D.quet('đơn đã ghi', { items: [{ x_moi: 1 }] }, NGU).hong, ['Trường chưa xếp · đơn đã ghi: items[].x_moi (bang_noi.js)']);
  bang('W1b hoá đơn máy chủ: thanh_toan[loai=tien_mat].x_moi → chưa xếp',
    D.quet('hoá đơn máy chủ', { hoa_don: { thanh_toan: [{ loai: 'tien_mat', so_tien: 0, x_moi: 1 }] } }, NGU).hong,
    ['Trường chưa xếp · hoá đơn máy chủ: hoa_don.thanh_toan[loai=tien_mat].x_moi (bang_noi.js)']);
  bang('W1b tờ in quầy: tien[khoa=tong].x_moi → chưa xếp', D.quet('tờ in quầy', { tien: [{ khoa: 'tong', ten: 'TỔNG', tien: '1đ', dam: true, x_moi: 1 }] }, NGU).hong,
    ['Trường chưa xếp · tờ in quầy: tien[khoa=tong].x_moi (bang_noi.js)']);
  bang('W1b sổ điểm: history[don].x_moi (dòng của đơn đang xét) → chưa xếp', D.quet('sổ điểm', { history: [{ order_id: 7, points: 0, x_moi: 1 }] }, NGU).hong,
    ['Trường chưa xếp · sổ điểm: history[don].x_moi (bang_noi.js)']);

  // W2 × 35 — gỡ một trường đang đọc khỏi bản sao bảng → trường đó thành "chưa xếp"
  for (const ten of TEN_NOI) {
    const [duong, v] = GO_W2[ten];
    const tho = datDuong({}, duong, v, NGU);
    const truoc = D.quet(ten, JSON.parse(JSON.stringify(tho)), NGU).hong.filter((h) => h.includes(duong));
    const go = D.goDuong(ten, duong);
    const sau = D.quet(ten, JSON.parse(JSON.stringify(tho)), NGU, go).hong;
    ca(`W2 ${ten}: gỡ ${duong} khỏi bảng → "Trường chưa xếp"`, truoc.length === 0 && sau.includes(`Trường chưa xếp · ${ten}: ${duong} (bang_noi.js)`),
      `trước ${JSON.stringify(truoc)} · sau ${JSON.stringify(sau)}`);
  }

  // W3 — L4: tên đại lượng lạ / điều kiện "?x" lạ → NÉM (trước: canCo coi "k?xx" là "mong xx vắng" → im lặng không bao giờ bắt buộc)
  ca('W3 canCo("tong?khong_co") → ném', nem(() => S.canCo('tong?khong_co', { tong: 1 })));
  ca('W3 canCo("khong_co") → ném', nem(() => S.canCo('khong_co', { tong: 1 })));
  ca('W3 [K5] canCo("vi_doi?tien_le_vi") với tiền lẻ 250 → bắt buộc; "tra_lai?" mong 0 → không', S.canCo('vi_doi?tien_le_vi', { tien_le_vi: 250 }) === true
    && S.canCo('tra_lai?', { tra_lai: 0 }) === false);
  ca('W3 bảng khai đại lượng lạ → kiemBang ném', nem(() => D.kiemBang('thử', { truong: { total: 'tong_moi' } })));
  ca('W3 bảng khai điều kiện lạ → kiemBang ném', nem(() => D.kiemBang('thử', { truong: { total: 'tong?khong_co' } })));
  ca('W3 bảng hai đường cùng một đại lượng (cộng ngầm) → kiemBang ném', nem(() => D.kiemBang('thử', { truong: { total: 'tong', tong2: 'tong' } })));
  ca('W3 [K5] bảng đúng → kiemBang không ném', !nem(() => D.kiemBang('thử', { truong: { total: 'tong', note: D.bo('chữ') } })));

  // W4 — loại thanh toán MỚI (không đổi tên loại cũ) → chưa xếp; loại đã có → không
  bang('W4 hoá đơn máy chủ: thanh_toan[loai=vi_moi] → "Trường chưa xếp"',
    D.quet('hoá đơn máy chủ', { hoa_don: { thanh_toan: [{ loai: 'tien_mat', so_tien: 10 }, { loai: 'vi_moi', so_tien: 0 }] } }, NGU).hong,
    ['Trường chưa xếp · hoá đơn máy chủ: hoa_don.thanh_toan[loai=vi_moi].so_tien (bang_noi.js)']);

  // W5 — chờ đợt sau: có số → hỏng; 0 / null → qua
  const w5 = (v) => D.quet('hoá đơn máy chủ', { hoa_don: { so_lan_in: v } }, NGU).hong;
  ca('W5 so_lan_in = 1 (chờ 2b) → "Trường chờ đợt sau mà có số"', w5(1).length === 1 && w5(1)[0].startsWith('Trường chờ đợt sau mà có số · hoá đơn máy chủ: hoa_don.so_lan_in = 1'),
    JSON.stringify(w5(1)));
  bang('W5 [K5] so_lan_in = 0 / null → không hỏng', [w5(0), w5(null)], [[], []]);

  // W6 — hai trường cùng nghĩa (đơn đã ghi discount / discount_amount) → hai đại lượng, so RIÊNG: một trường lệch → đúng MỘT dòng
  const q6 = D.quet('đơn đã ghi', { discount: 100, discount_amount: 101 }, NGU).so;
  bang('W6 discount → giam_tong_cu, discount_amount → giam_tong (không cộng chồng)', [q6.giam_tong_cu, q6.giam_tong], [100, 101]);
  const l6 = S.soMong('X', { 'đơn đã ghi': q6 }, { giam_tong_cu: 100, giam_tong: 100 }).hong;
  ca('W6 discount_amount lệch 1đ → đúng một dòng ✗, đại lượng "Tổng giảm"', l6.length === 1 && S.daiLuong(l6[0]) === S.TEN.giam_tong, JSON.stringify(l6));

  // W11 — lý do bỏ không có tên → ném; lý do có tên → không
  ca('W11 bo("tiện thì bỏ") → ném', nem(() => D.bo('tiện thì bỏ')));
  ca('W11 [K5] bo("mã / khoá") → không ném', !nem(() => D.bo('mã / khoá')));
  ca('W11 cho("2d") (đợt lạ) → ném', nem(() => D.cho('2d', 'x')));

  // W13 — khoá VẮNG ở một phần tử mảng (trả lời chốt bỏ tier_unit_price ở dòng không giảm): ghép theo PHẦN TỬ, không theo thứ tự (S042 tầng đầy đủ)
  const w13 = D.quet('trả lời chốt', { status: 200, success: true, order: { items: [{ unit_price: 45000, quantity: 1, total_price: 45000 },
    { unit_price: 29500, tier_unit_price: 20650, quantity: 2, total_price: 59000 }] } }, NGU).so;
  bang('W13 dòng 1 không có giá hạng, dòng 2 hạng 20.650 × 2 → tiền món 45.000 + 41.300 = 86.300; tạm tính 45.000 + 59.000 = 104.000',
    [w13.tien_mon, w13.tam_tinh_ly], [86300, 104000]);

  // W12 — dòng "chưa xếp" đi trọn đường thật: docNoi (quét) → tronNoi (gom) → soMong (in ✗ có nhãn lần đặt)
  const DN = require(path.join(KHOP, 'doc_noi.js'));
  const n12 = DN.tronNoi({ 'sổ ví': { tien_ve_vi: 0 } }, DN.docNoi('trả lời huỷ', { status: 200, success: true, message: 'x', hoan: { tai_khoan: 0, tien_mat: 0 }, x_moi: 1 }, {}));
  const h12 = S.soMong('W12 huỷ', n12, { tien_ve_vi: 0, hoan_tm: 0, hoan_ck: 0 }).hong;
  bang('W12 trường giả ở câu trả lời huỷ → soMong in ĐÚNG một dòng ✗ "Trường chưa xếp" có nhãn lần đặt', h12,
    ['✗ W12 huỷ · Trường chưa xếp · trả lời huỷ: x_moi (bang_noi.js)']);

  // W14 — nơi phải có xét theo ĐẦU VÀO bộ kiểm (cách trả tự chọn), không theo câu trả lời đang canh (soát lần 1: /chot bỏ `order` → bộ kiểm im)
  const noi14 = (kq) => Object.keys(DN.batBuoc({ tinh: {}, ...kq }, null)).filter((t) => /chốt|tạo đơn thẳng|màn khách đang thu/.test(t));
  const PH = { phien: {}, chot: { success: true } };   // câu chốt KHÔNG có order
  bang('W14 tiền mặt qua phiên, câu chốt mất order → vẫn bắt buộc "trả lời chốt"', noi14({ ...PH, man: { cach: 'tien_mat' } }), ['trả lời chốt']);
  bang('W14 trả đủ bằng tài khoản → bắt buộc "trả lời chốt"', noi14({ ...PH, man: { cach: 'tai_khoan' } }), ['trả lời chốt']);
  bang('W14 CK tay → bắt buộc "trả lời chốt"', noi14({ ...PH, man: { cach: 'ck_tay' } }), ['trả lời chốt']);
  bang('W14 QR (tiền về, quầy không có câu chốt) → chỉ "màn khách đang thu"', noi14({ ...PH, man: { cach: 'payos' }, chot: { status: 200 } }), ['màn khách đang thu']);
  bang('W14 POST /orders thẳng, câu trả lời mất order → bắt buộc "trả lời tạo đơn thẳng"', noi14({ thang: true, chot: { success: true } }), ['trả lời tạo đơn thẳng']);
  const h14 = S.soMong('W14', DN.tronNoi({}, DN.docNoi('trả lời chốt', { status: 200, success: true }, NGU)), { tien_mat_thu: 1000, tra_lai: 0, tong: 1000 }).hong;
  ca('W14 câu chốt chỉ còn { success } → soMong in "Thiếu số · trả lời chốt"', h14.some((h) => h.startsWith('✗ W14 · Thiếu số · trả lời chốt:')), h14.join(' | ').slice(0, 300));

  // W15 — khoá việc đổi một trường ĐANG SO sang bo(...) / cho(...) (cũng là "gỡ khỏi phần so", soát lần 1), và đổi "bắt buộc" sang "?" / "?x" (soát lần 2:
  //       bỏ bắt buộc cũng là gỡ). Mỗi nơi viết tay [số phép so, số bắt buộc (không "?"), số bắt buộc có điều kiện "?x"], so BẰNG.
  //       Đổi bảng có chủ ý thì sửa đúng số của nơi đó ở đây trong cùng commit — bài đỏ là để buộc việc đó có chủ ý.
  //       COMBO-1c: + khối combo[] (giá bán, giá lẻ, chênh) ở giỏ / đơn / hoá đơn, + chênh và topping trong combo ở App, + số ly combo ở báo cáo — đều "?" (chỉ đơn combo có).
  //       CT-1c: + tiền chương trình (giảm chung, tiền miễn, tiền giảm, Σ từng dòng) ở giỏ / đơn / hoá đơn / tờ in / báo cáo — đều "?" (chỉ đơn chương trình có).
  const SO_PHEP = { 'giỏ quầy': [23, 12, 1], 'phiên thu': [6, 5, 0], 'trả lời chốt': [23, 16, 1], 'trả lời tạo đơn thẳng': [23, 16, 1],
    'màn khách đang thu': [8, 6, 0], 'màn khách cảm ơn': [5, 1, 2], 'đơn đã ghi': [26, 19, 0], 'đơn sau đổi cách trả': [26, 19, 0], 'hoá đơn máy chủ': [36, 10, 5],
    'cây tờ in': [5, 5, 0], 'tờ in quầy': [28, 3, 4], 'báo cáo ngày': [17, 14, 0], 'dòng đơn báo cáo': [19, 16, 0], 'sổ ví': [7, 5, 0], 'sổ điểm': [2, 1, 0],
    'báo giá App': [16, 6, 0], 'đặt đơn App': [5, 2, 0], 'danh sách đơn App': [11, 5, 0], 'chi tiết đơn App': [12, 6, 0], 'món trong App': [4, 2, 0],
    'bill trong App': [27, 8, 1], 'trả lời huỷ': [3, 2, 0], 'trả lời hoàn': [1, 1, 0], 'trả lời đổi cách trả': [1, 1, 0], 'trả lời nhập mã bill': [5, 5, 0],
    'trả lời thu nợ': [2, 2, 0], 'trả lời bị từ chối': [0, 0, 0], 'trả lời chốt lặp lại': [0, 0, 0], 'đặt đơn App (gửi lại)': [5, 2, 0],
    'dòng đơn màn Đơn': [19, 16, 0], 'tờ lưu quầy': [28, 3, 4], 'cây tờ lưu': [5, 5, 0], 'tài khoản App': [1, 1, 0], 'sổ ví App': [1, 0, 0], 'sổ điểm App': [2, 1, 0] };
  const dem15 = (t) => { const k = D.khai(t); return [k.length, k.filter((x) => !x.includes('?')).length, k.filter((x) => /\?./.test(x)).length]; };
  const lech15 = TEN_NOI.filter((t) => JSON.stringify(dem15(t)) !== JSON.stringify(SO_PHEP[t])).map((t) => `${t}: ${JSON.stringify(dem15(t))} ≠ ${JSON.stringify(SO_PHEP[t])}`);
  bang('W15 số phép so / bắt buộc / có điều kiện của từng nơi = số viết tay (đổi "đọc → bỏ" hay "bắt buộc → ?" phải có chủ ý)', lech15, []);
  // W15b — điều kiện "?x" viết tay TỪNG lá (soát lần 3: đổi "diem?co_kh" → "diem?tra_tm" giữ nguyên ba số đếm — bỏ bắt buộc cho một nhóm đơn cũng là gỡ)
  const DK15 = { 'giỏ quầy': ['diem_du_kien?co_kh'], 'trả lời chốt': ['vi_sau_le?tien_le_vi'], 'trả lời tạo đơn thẳng': ['vi_sau_le?tien_le_vi'],
    'màn khách cảm ơn': ['tien_mat_thu?tra_tm', 'chuyen_khoan?tra_ck'],
    'hoá đơn máy chủ': ['thanh_toan?lam_tron', 'vi_sau_le?tien_le_vi', 'diem?co_kh', 'diem_truoc?co_kh', 'diem_co?co_kh'],
    'tờ in quầy': ['vi_sau_le?tien_le_vi', 'diem?in_diem', 'diem_truoc?in_diem', 'diem_co?in_diem'], 'bill trong App': ['vi_sau_le?tien_le_vi'],
    'tờ lưu quầy': ['vi_sau_le?tien_le_vi', 'diem?in_diem', 'diem_truoc?in_diem', 'diem_co?in_diem'] };
  const lech15b = TEN_NOI.filter((t) => JSON.stringify(D.khai(t).filter((x) => /\?./.test(x))) !== JSON.stringify(DK15[t] || []))
    .map((t) => `${t}: ${JSON.stringify(D.khai(t).filter((x) => /\?./.test(x)))}`);
  bang('W15b điều kiện "?x" của từng lá = danh sách viết tay (đổi điều kiện phải có chủ ý)', lech15b, []);

  // W9 — số mong mới, số tính TAY (không chép công thức)
  const tt = { tong: 45000, tam_tinh: 50000, giam_gv: 0, giam_dot: 0, giam_hang: 5000, giam_ma: 0, giam_voucher: 0, giam_ship: 0, giam_aha: 0, phi_khach: 0,
    tru_vi: 45000, tru_vi_me: 0, qua_dung: 20000, con_lai: 0, lam_tron: 0, tien_le: null, tien_mat_thu: 0, chuyen_khoan: 0, tra_lai: 0, diem: 8, dong: [{ cuoi: 45000 }] };
  const m = S.mong(tt, null, { co_kh: true, vi: 50000, diem: 120, qua: 20000, kha_dung: 50000 });
  bang('W9 điểm trước 120, cộng 8 → diem_truoc 120, diem_co 128', [m.diem_truoc, m.diem_co], [120, 128]);
  bang('W9 quà 20.000, khả dụng 50.000 (gồm quà), tổng 45.000 → quà dùng được 20.000', m.qua_dung_duoc, 20000);
  bang('W9 quà 20.000, khả dụng 50.000, tổng 12.000 → quà dùng được 12.000', S.mong({ ...tt, tong: 12000 }, null, { co_kh: true, vi: 50000, qua: 20000, kha_dung: 50000 }).qua_dung_duoc, 12000);
  // W9 điều kiện màn cảm ơn (soát lần 2: vế CK tắt được bằng một dòng) — TỪNG giá trị cách trả, viết tay: [tra_tm, tra_ck]
  const dk9 = (cach) => { const x = S.mong(tt, null, { co_kh: true, cach_man: cach }); return [x.tra_tm, x.tra_ck]; };
  bang('W9 cách trả tien_mat → tiền mặt [1, 0]', dk9('tien_mat'), [1, 0]);
  bang('W9 cách trả tai_khoan → tiền mặt [1, 0] (màn cảm ơn ghi số tiền mặt thu = 0)', dk9('tai_khoan'), [1, 0]);
  bang('W9 cách trả ck_tay → chuyển khoản [0, 1]', dk9('ck_tay'), [0, 1]);
  bang('W9 cách trả payos (QR) → chuyển khoản [0, 1]', dk9('payos'), [0, 1]);
  bang('W9 không có cách trả quầy (đơn App, thao tác sau bán) → [0, 0]', dk9(undefined), [0, 0]);
  bang('W9 ví đủ (còn phải trả 0) → quà ở câu trả lời đặt = 20.000; còn QR 5.000 → 0', [m.qua_dat, S.mong({ ...tt, con_lai: 5000 }, null, { co_kh: true }).qua_dat], [20000, 0]);
  bang('W9 trừ ví 45.000 từ 50.000 → balance_after 5.000; không đụng ví → 0', [m.vi_sau_tk, S.mong({ ...tt, tru_vi: 0, qua_dung: 0 }, null, { co_kh: true, vi: 50000 }).vi_sau_tk], [5000, 0]);
  const le = S.mong({ ...tt, tru_vi: 0, qua_dung: 0, tien_le: 'vao_vi', lam_tron: 250, tien_mat_thu: 45250 }, null, { co_kh: true, vi: 300 });
  bang('W9 tiền lẻ 250 vào ví có 300 → so_du_vi_sau 550, balance_after 550', [le.vi_sau_le, le.vi_sau_tk], [550, 550]);
  bang('W9 màn khách: giảm hạng 5.000 + voucher ship 3.000 → Σ dòng giảm 8.000', S.mong({ ...tt, giam_ship: 3000 }, null, {}).giam_man, 8000);
  bang('W9 mã 10 % đã áp (giảm 4.500) → tham số mã 10, có mã 1; mã không áp (giảm 0) → 0, 0',
    [[S.mong({ ...tt, giam_ma: 4500 }, null, { ma_giam: { gia_tri: 10 } }).ma_gia_tri, S.mong({ ...tt, giam_ma: 4500 }, null, { ma_giam: { gia_tri: 10 } }).co_ma],
      [S.mong(tt, null, { ma_giam: { gia_tri: 10 } }).ma_gia_tri, S.mong(tt, null, { ma_giam: { gia_tri: 10 } }).co_ma]], [[10, 1], [0, 0]]);
  bang('W9 vãng lai: điểm cộng tài khoản 0, ô mã hứa 8 × 3 = 24; có tài khoản: ô mã 0', [S.mong(tt, null, { co_kh: false }).diem, S.mong(tt, null, { co_kh: false }).diem_ma, m.diem_ma],
    [0, 24, 0]);

  // K5 — trường chỉ có ở một số đơn: vắng không hỏng; hiệu báo cáo null = 0
  const k5 = D.quet('trả lời chốt', { status: 200, success: true, order: { total: 1, so_du_vi_sau: null, dot: [] } }, NGU);
  ca('K5 trả lời chốt: so_du_vi_sau null, dot rỗng → không hỏng, không đọc', k5.hong.length === 0 && k5.so.vi_sau_le === undefined, JSON.stringify(k5));
  const h = D.hieu({ order_stats: { cash_revenue: null, total_orders: 0 } }, { order_stats: { cash_revenue: 29000, total_orders: 1 } });
  bang('K5 hiệu báo cáo: null trước = 0 → 29.000; 0 → 1', [h.order_stats.cash_revenue, h.order_stats.total_orders], [29000, 1]);
  const k5b = D.quet('hoá đơn máy chủ', { hoa_don: { diem: null, ma_nhan_diem: null, giao: null } }, NGU);
  ca('K5 hoá đơn máy chủ: khối diem / ma_nhan_diem / giao null (đơn không có) → không "chưa xếp"', k5b.hong.length === 0, JSON.stringify(k5b.hong));
}

function chayThat() {
  console.log('[W] chạy thật (một máy chủ tạm)');
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoptien2_'));
  const r = spawnSync(process.execPath, [path.join(KHOP, 'chay.js'), '--chi', 'D02,D03,D05,D09,D10,D25,D34,CB03'   /* chuỗi con: D10 khớp cả D10b, D25 cả D25b; CB03 (COMBO-1c): combo có chênh + topping — lá của khối combo */, '--tho', path.join(thuMuc, 'tho')],
    { cwd: GOC, encoding: 'utf8', timeout: 110000 });   // môi trường kế thừa (npm test chạy bài với MT_SACH)
  const ra = String(r.stdout || '');
  const tong = /Khớp tiền: (\d+) đơn · (\d+) phép · (\d+) chỗ hỏng/.exec(ra);
  ca('W7 chạy D02, D03, D05, D09, D10, D10b, D25, D25b, D34, CB03 → 10 đơn, 0 chỗ hỏng, thoát 0', r.status === 0 && !!tong && tong[1] === '10' && tong[3] === '0',
    `thoát ${r.status}: ${ra.slice(-400)}`);
  const xau = ra.split('\n').filter((l) => /Trường chưa xếp|Chưa khai báo|Thiếu số|Thiếu nơi|Trường chờ đợt sau|Một đường nhiều lá/.test(l));
  ca('W7 0 dòng "Trường chưa xếp / Chưa khai báo / Thiếu số / Thiếu nơi / chờ có số / nhiều lá"', xau.length === 0, xau.slice(0, 6).join(' | '));
  const tep = fs.existsSync(path.join(thuMuc, 'tho')) ? fs.readdirSync(path.join(thuMuc, 'tho')) : [];
  ca('W7 câu trả lời thô ghi lại cho W10: 15 lần đặt (D05, D09, D10, D25, CB03 ×2; D02, D03, D10b quầy; D25b, D34 App)', tep.length === 5 * 2 + 3 + 2, `${tep.length} tệp`);
  w10(path.join(thuMuc, 'tho'), tep);
  fs.rmSync(thuMuc, { recursive: true, force: true });
}

/** W10 — mỗi lá đang ĐỌC (đường xếp vào đại lượng, kể cả qua ham): cộng 1 (số), nhích mọi chữ số (chữ), null → 1 ⇒ số đọc ra ở nơi đó phải đổi.
 *  Một đường đạt khi ÍT NHẤT một lá của nó (trong 15 lần đặt) làm số đổi; đường đọc mà không lá nào làm đổi = hỏng (ham khai trường mà không dùng).
 *  GIỚI HẠN (soát lần 3): khoá theo (bảng, đường), KHÔNG theo từng ham — đường hai ham cùng đọc (cam_on.so_tien, mon[].tien, hoa_don.mon[].gia_goc,
 *  don.hoa_don[loai=mon].phai, dòng tong của luatTien) thì một ham thôi đọc vẫn đạt nhờ ham kia; ham chết kiểu đó chỉ tầng nhanh bắt (CHƯA KIỂM ở BAI2). */
function w10(thuMuc, tep) {
  const D = require(path.join(KHOP, 'danh_sach_trang.js'));
  const dung = new Map();   // "<bảng> <đường>" → đã thấy đổi chưa — bảng theo ĐỐI TƯỢNG (hai tên một bảng: luật là của bảng, đổi ở tên nào cũng là đổi)
  const tenBang = (ten) => Object.keys(D.NOI).find((t) => D.NOI[t] === D.NOI[ten]);
  let la = 0;
  for (const f of tep) {
    const ghi = JSON.parse(fs.readFileSync(path.join(thuMuc, f), 'utf8'));
    for (const { bang: ten, tho, ngu } of ghi.noi) {
      const goc = JSON.stringify(D.quet(ten, tho, ngu).so);
      for (const { duong, dat: datLai } of D.laDoc(ten, tho, ngu)) {
        la++;
        const k = `${tenBang(ten)} ${duong}`;
        if (dung.get(k)) continue;
        const sao = JSON.parse(JSON.stringify(tho));
        datLai(sao);
        dung.set(k, JSON.stringify(D.quet(ten, sao, ngu).so) !== goc);
      }
    }
  }
  const khong = [...dung].filter(([, v]) => !v).map(([k]) => k);
  ca(`W10 cộng 1 vào từng lá đang đọc (${la} lá, ${dung.size} đường) → mọi đường làm số đọc ra đổi`, la > 300 && khong.length === 0, khong.slice(0, 8).join(' | '));
}

(async () => {
  if (!fs.existsSync(path.join(KHOP, 'danh_sach_trang.js'))) {
    console.log('  ✗ chưa có cong_cu/khop/danh_sach_trang.js (danh sách trắng)');
    console.log('\nKHOP-TIEN-2: 0 đạt · 1 hỏng');
    process.exit(1);
  }
  tinh();
  chayThat();
  console.log(`\nKHOP-TIEN-2: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.log('  ✗ bài thử sập: ' + (e && e.stack || e)); console.log(`\nKHOP-TIEN-2: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

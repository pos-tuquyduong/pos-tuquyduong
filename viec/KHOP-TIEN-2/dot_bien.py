#!/usr/bin/env python3
"""KHOP-TIEN-2a — đột biến cho danh sách trắng. Chạy ở GỐC kho:
    python3 viec/KHOP-TIEN-2/dot_bien.py [tên...]      đột biến của 2a (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHOP-TIEN-2/dot_bien.py --hoi-quy     103 đột biến KHOP-TIEN-1 trên code của 2a (phải BẮT ≥ 102 + chiều ngược ĐÚNG 1 như cũ)
    python3 viec/KHOP-TIEN-2/dot_bien.py --liet-ke     chỉ in danh sách + kiểm neo (cả hai bộ)

Khung dùng lại của viec/KHOP-TIEN-1/dot_bien.py (bản sao thật, neo đếm đúng số lần, đích ghi trong thư mục tạm, cặp (đơn · đại lượng · nơi số) mới,
đối chứng hai lần). Nhóm:
  BAI1 / BAI2 — sửa cong_cu/khop/, chạy thu_KHOPTIEN1.js / thu_KHOPTIEN2.js. BẮT = thoát ≠ 0 VÀ có dòng ✗ khớp mẫu.
  NHANH / DAY — sửa code THẬT (server/, client/src/) hoặc khung trong bản sao, chạy tầng nhanh / đầy đủ. BẮT = có cặp MỚI khớp mẫu.
  Mẫu là DANH SÁCH → BẮT khi MỌI mẫu đều có cặp mới khớp (VS-THEM-TRUONG-MOI-JSON: đủ mọi nơi JSON, không chỉ một).
Không đụng server/ thật, data/, Turso.
"""
import importlib.util, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
_spec = importlib.util.spec_from_file_location('khop1_dot_bien', os.path.join(GOC, 'viec', 'KHOP-TIEN-1', 'dot_bien.py'))
K1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(K1)

BAI1, BAI2, NHANH, DAY = 'BAI1', 'BAI2', 'NHANH', 'DAY'
LENH = {BAI1: ['cong_cu/thu_KHOPTIEN1.js'], BAI2: ['cong_cu/thu_KHOPTIEN2.js'], NHANH: ['cong_cu/khop/chay.js'], DAY: ['cong_cu/khop/chay.js', '--so', '500', '--hat', '7']}
HAN = {BAI1: 300, BAI2: 300, NHANH: 600, DAY: 3000}
DS, SO, DN = 'cong_cu/khop/danh_sach_trang.js', 'cong_cu/khop/so.js', 'cong_cu/khop/doc_noi.js'
BN = 'cong_cu/khop/bang_noi.js'   # các bảng nơi — tách khỏi bộ máy danh_sach_trang.js ở vòng sửa 2
O, HD, DA, DH, QH, IX = 'server/routes/orders.js', 'server/routes/hoaDon.js', 'server/utils/donApp.js', 'server/utils/dongHoaDon.js', 'client/src/utils/hoaDon.js', 'server/index.js'
TT, MK, NM = 'server/routes/thanh-toan.js', 'server/utils/manKhach.js', 'server/routes/kh/nhapMaBill.js'

# mọi nơi đọc câu trả lời JSON của máy chủ (tầng nhanh chạm đủ) — thêm x_moi ở gốc câu trả lời thì nơi nào cũng phải báo "chưa xếp"
NOI_JSON = ['giỏ quầy', 'phiên thu', 'trả lời chốt', 'trả lời tạo đơn thẳng', 'màn khách đang thu', 'màn khách cảm ơn', 'đơn đã ghi', 'hoá đơn máy chủ',
            'báo cáo ngày', 'sổ ví', 'sổ điểm', 'báo giá App', 'đặt đơn App', 'danh sách đơn App', 'chi tiết đơn App', 'trả lời huỷ', 'trả lời hoàn',
            'trả lời đổi cách trả', 'đơn sau đổi cách trả', 'trả lời nhập mã bill', 'trả lời thu nợ', 'trả lời bị từ chối']
X_MOI = ("app.use(express.json({ limit: '5mb' }));",
         "app.use(express.json({ limit: '5mb' }));\napp.use((q, r, n) => { const j = r.json.bind(r); r.json = (b) => j(b && typeof b === 'object' && !Array.isArray(b) ? { ...b, x_moi: 1 } : b); n(); });")

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu | [mẫu…], nhóm[, kết quả phải có — mặc định BẮT])
DOT_BIEN = [
  # ── 7 đột biến người soát lần cuối của KHOP-TIEN-1 dựng (trang_thai KHOP-TIEN-1 N1–N3: cả 7 SỐNG trên bộ kiểm cũ) ──
  ('VS-TINH-THU-DOT', [(O, 'giam_dot: giamDot, dot: tongTheoDot(orderItems),', 'giam_dot: giamDot, dot: tongTheoDot(orderItems).map((x) => ({ ...x, so_tien: x.so_tien + 1000 })),', 1)],
   r'· Ưu đãi đợt \(Σ từng đợt\) · giỏ quầy', NHANH),
  ('VS-DIEM-TRUOC-MAY-CHU', [(HD, 'return { truoc: truoc + doi, doi_qua: doi,', 'return { truoc: truoc + doi + 1, doi_qua: doi,', 1)], r'· Điểm trước đơn · .*hoá đơn máy chủ', NHANH),
  ('VS-DIEM-CO-MAY-CHU', [(HD, 'cong, hien_co: truoc + cong };', 'cong, hien_co: truoc + cong + 1 };', 1)], r'· Điểm hiện có · .*hoá đơn máy chủ', NHANH),
  ('VS-APP-QUA-DUNG-DUOC', [(DA, 'qua_chao_mung_dung_duoc: await quaDungDuoc(khach, gio, ct.total),', 'qua_chao_mung_dung_duoc: (await quaDungDuoc(khach, gio, ct.total)) + 1000,', 1)],
   r'· Quà chào mừng dùng được \(báo giá\) · báo giá App', NHANH),
  ('VS-APP-DS-GIAM', [(DA, 'giam: coTien ? tinhGiam(o).tong : null,', 'giam: coTien ? tinhGiam(o).tong + 1000 : null,', 1)], r'· Tổng giảm \(Giờ vàng .*danh sách đơn App', NHANH),
  ('VS-APP-DS-TRA', [(DA, ".map((x) => ({ cach: x.loai, so_tien: x.so_tien })) : null,", ".map((x) => ({ cach: x.loai, so_tien: x.so_tien + 1000 })) : null,", 1)],
   r'· (Chuyển khoản|Trừ tài khoản \(dòng đã trả\)|Tiền mặt thu) · .*danh sách đơn App', NHANH),
  ('VS-APP-GIAO-PHI', [(DA, 'phi: Number(o?.shipping_fee ?? c.phi_khach),', 'phi: Number(o?.shipping_fee ?? c.phi_khach) + 1000,', 1)], r'· Phí giao khách trả · .*chi tiết đơn App', NHANH),
  # ── 11 trường C6 còn lại (điểm trên tờ in / bill App, quà đặt / chi tiết, đã trả, số dư ví sau đơn) ──
  ('VS-DIEM-TRUOC-TO-IN', [(QH, "if (hien('diem_truoc')) dg.push(dong('diem_truoc', soDiem(diem.truoc)));", "if (hien('diem_truoc')) dg.push(dong('diem_truoc', soDiem(diem.truoc + 1)));", 1)],
   r'· Điểm trước đơn · .*tờ in quầy', NHANH),
  ('VS-DIEM-CO-TO-IN', [(QH, "dg.push({ ...dong('diem_co', soDiem(diem.hien_co)), dam: true });", "dg.push({ ...dong('diem_co', soDiem(diem.hien_co + 1)), dam: true });", 1)],
   r'· Điểm hiện có · .*tờ in quầy', NHANH),
  ('VS-DIEM-TRUOC-BILL-APP', [(DH, "dong('tieu_de', d.ten) : dong(d.khoa, d.ten, d.tien, { dam: d.dam })", "dong('tieu_de', d.ten) : dong(d.khoa, d.ten, d.khoa === 'diem_truoc' ? '999' : d.tien, { dam: d.dam })", 1)],
   r'· Điểm trước đơn · .*bill trong App', NHANH),
  ('VS-DIEM-CO-BILL-APP', [(DH, "dong('tieu_de', d.ten) : dong(d.khoa, d.ten, d.tien, { dam: d.dam })", "dong('tieu_de', d.ten) : dong(d.khoa, d.ten, d.khoa === 'diem_co' ? '999' : d.tien, { dam: d.dam })", 1)],
   r'· Điểm hiện có · .*bill trong App', NHANH),
  ('VS-APP-DAT-QUA', [(DA, 'tra_qua_chao_mung: Number(o?.qua_amount || 0) } };', 'tra_qua_chao_mung: Number(o?.qua_amount || 0) + 1 } };', 1)],
   r'D25b App · Quà chào mừng đã trả \(lúc đặt\) · đặt đơn App', NHANH),
  ('VS-APP-CT-QUA', [(DA, 'tra_qua_chao_mung: Number(ext?.o?.qua_amount || 0), mon,', 'tra_qua_chao_mung: Number(ext?.o?.qua_amount || 0) + 1, mon,', 1)],
   r'· Phần quà chào mừng · .*chi tiết đơn App', NHANH),
  ('VS-APP-DA-TRA', [(DA, 'da_tra: r.loai ? Number(r.tong || 0) - Number(r.no || 0) : 0,', 'da_tra: r.loai ? Number(r.tong || 0) - Number(r.no || 0) + 1000 : 0,', 1)],
   r'· Đã trả \(App\) · (danh sách|chi tiết) đơn App', NHANH),
  ('VS-SO-DU-SAU-LE', [(O, '        so_du_vi_sau: soDuViSau,', '        so_du_vi_sau: soDuViSau == null ? null : soDuViSau + 1000,', 1)],
   r'D03 quầy · Số dư ví sau đơn \(tiền lẻ vào ví\) · .*trả lời chốt', NHANH),
  ('VS-BALANCE-AFTER', [(O, '        balance_after: balanceAfter,', '        balance_after: balanceAfter ? balanceAfter + 1000 : balanceAfter,', 1)],
   r'· Số dư ví sau đơn \(balance_after\) · .*trả lời chốt', NHANH),
  # ── trường MỚI ở máy chủ / tờ in: danh sách trắng phải báo "chưa xếp" (không còn xanh oan khi máy chủ thêm số) ──
  ('VS-THEM-TRUONG-MOI-JSON', [(IX, *X_MOI, 1)], [rf'Trường chưa xếp · {n}: x_moi \(' for n in NOI_JSON], NHANH),
  ('VS-THEM-KHOA-TO-IN', [(QH, "  dongTien.push(dong('tong', dinhDangTien(tien.tong), true));",
   "  dongTien.push(dong('khoa_moi', dinhDangTien(1000)));\n  dongTien.push(dong('tong', dinhDangTien(tien.tong), true));", 1)], r'Trường chưa xếp · tờ in quầy: tien\[khoa=khoa_moi\]', NHANH),
  ('VS-THEM-COT-CAY-TO-IN', [(QH, "      chu_giam: x.gia_hang != null ? chuGiaGoc(x.thanh_tien_goc, x.thanh_tien) : '',\n",
   "      chu_giam: x.gia_hang != null ? chuGiaGoc(x.thanh_tien_goc, x.thanh_tien) : '',\n      x_moi: 1,\n", 1)], r'Trường chưa xếp · cây tờ in: mon\[\]\.x_moi', NHANH),
  ('VS-THEM-LOAI-THANH-TOAN', [(HD, ".filter((k) => t[k] > 0).map((k) => ({ loai: k, so_tien: t[k] }));",
   ".filter((k) => t[k] > 0).map((k) => ({ loai: k, so_tien: t[k] })).concat([{ loai: 'vi_moi', so_tien: 0 }]);", 1)],
   r'Trường chưa xếp · hoá đơn máy chủ: hoa_don\.thanh_toan\[loai=vi_moi\]\.so_tien', NHANH),
  # ── bộ máy danh sách trắng / L4 (bài thử W) ──
  ('BV-TRANG-TAT', [(DS, '      if (!(ls.every((l) => l.v === null) && coLuatCon(bang, duong, tv))) hong.push(', '      if (false) hong.push(', 1)], r'✗ W1 ', BAI2),
  ('VS-TRANG-MANG-BO-PHAN-BIET', [(DS, '} else if (pb) { seg = `[${pb}=${el?.[pb]}]`; bk = pb; }', '} else if (pb) { bk = pb; }', 1)], r'✗ W4 ', BAI2),
  ('VS-TRANG-CHO-KHONG-SO', [(DS, '      for (const l of ls) if (!rong(l.v)) hong.push(', '      for (const l of ls) if (false) hong.push(', 1)], r'✗ W5 ', BAI2),
  ('VS-TRANG-GOP-TRUONG-CUNG-NGHIA', [(BN, "discount: 'giam_tong_cu', ", "discount: bo('nội bộ (Q3)'), ", 1)], r'✗ W6 ', BAI2),
  ('VS-TRANG-HAM-BO-TRUONG', [(BN, "gh: HM('gia_hang'), gg: HM('gia_goc'), sl: HM('so_luong') }).map((x) => (x.gh ?? x.gg) * x.sl)",
   "gh: HM('gia_hang'), gg: HM('gia_goc'), sl: HM('so_luong') }).map((x) => x.gg * x.sl)", 1)], r'✗ W10 .*hoá đơn máy chủ hoa_don\.mon\[\]\.gia_hang', BAI2),
  # lỗi chính mình gây rồi sửa (S042 tầng đầy đủ): ghép cột theo THỨ TỰ thay vì theo phần tử — đột biến đưa đúng lỗi cũ trở lại (K3 TACH-GL)
  ('VS-GHEP-THEO-THU-TU', [(BN, "(g) => cong(phanTu(g, { u: d[0], f: d[1], t: d[2], q: d[3] }).map((x) => Number(x.f || x.t || x.u) * x.q))",
   "(g) => { const [u, f, t, q] = d.map(g); return cong(q.map((sl, i) => Number(f[i] || t[i] || u[i]) * sl)); }", 1)], r'✗ W13 ', BAI2),
  ('VS-TRANG-BO-LY-DO-LA', [(BN, '  if (!LY_DO.includes(ly)) throw', '  if (false) throw', 1)], r'✗ W11 bo\("tiện thì bỏ"\)', BAI2),
  ('VS-KHAI-BAO-TEN-LA', [(SO, '  if (!TEN[k] || (dk && !TEN[dk] && !DK.includes(dk))) throw', '  if (false) throw', 1)], r'✗ W3 canCo', BAI2),
  ('BV-SO-MONG-BO-HONG', [(SO, "  hong.unshift(...(noi._hong || []).map((h) => `✗ ${nhan} · ${h}`));", '', 1)], r'✗ W12 ', BAI2),
  # ── vòng sửa 1 (soát lần 1) ──
  # E1 của người soát: /chot trả { success } không còn order → bộ kiểm cũ IM (bắt buộc xét theo .order). Giờ bắt buộc theo cách trả bộ kiểm tự chọn.
  ('VS-CHOT-BO-ORDER', [(TT, "tra(res, await chotPhien(p, p.cach, { khachDua, nguoi: req.user.username, lapLai: true }));",
   "{ const k = await chotPhien(p, p.cach, { khachDua, nguoi: req.user.username, lapLai: true }); tra(res, { ...k, body: { success: true } }); }", 1)],
   r'✗ D03 quầy · Thiếu số · trả lời chốt: ', NHANH),
  # đưa đúng lỗi cũ trở lại ở bộ kiểm: nơi chốt bắt buộc khi có .order → W14 đỏ
  ('BV-BAT-BUOC-THEO-ORDER', [(DN, "const coChot = (kq) => !!kq.thang || CACH_CO_CHOT.includes(kq.man?.cach);", "const coChot = (kq) => !!kq.chot?.order;", 1)], r'✗ W14 ', BAI2),
  # D43 (đơn nợ cũ): đơn + hoá đơn đọc bằng bảng — thu nợ để lại nợ giả 1.000đ trên đơn → "Còn nợ · đơn đã ghi" (bản nhặt tay cũ không đọc debt_amount)
  ('VS-D43-NO-CON-LAI', [(O, '[paidAmount, remainingDebt, newPaymentStatus, id, order.debt_amount],', '[paidAmount, remainingDebt + 1000, newPaymentStatus, id, order.debt_amount],', 1)],
   r'✗ D43 quầy · Còn nợ · .*đơn đã ghi 1\.000đ', NHANH),
  # màn cảm ơn: số tiền bắt buộc theo cách trả bộ kiểm tự chọn, kể cả khi 0 (trả đủ tài khoản) — máy chủ bỏ so_tien khi 0 → "Thiếu số"
  ('VS-CAM-ON-BO-SO-TIEN-0', [(MK, '  const c = { so_tien: tienMatThu(p), tru_tai_khoan: p.giu_vi + p.giu_vi_me };',
   '  const c = { ...(tienMatThu(p) ? { so_tien: tienMatThu(p) } : {}), tru_tai_khoan: p.giu_vi + p.giu_vi_me };', 1)],
   r'· Thiếu số · màn khách cảm ơn: Tiền mặt thu', NHANH),
  # vế CK của cùng phép (soát lần 2, đột biến M1 của người soát): màn cảm ơn bỏ so_tien ở phiên chuyển khoản → "Thiếu số … Chuyển khoản"
  ('VS-CAM-ON-BO-SO-TIEN-CK', [(MK, '  const c = { so_tien: tienMatThu(p), tru_tai_khoan: p.giu_vi + p.giu_vi_me };',
   "  const c = { ...(p.cach === 'tien_mat' || p.cach === 'tai_khoan' ? { so_tien: tienMatThu(p) } : {}), tru_tai_khoan: p.giu_vi + p.giu_vi_me };", 1)],
   r'· Thiếu số · màn khách cảm ơn: Chuyển khoản', NHANH),
  # điều kiện ở bộ kiểm: tra_ck luôn 0 (M8 của người soát) → W9 đỏ
  ('VS-TRA-CK-LUON-0', [(SO, '  m.tra_ck = ngu.cach_man && !m.tra_tm ? 1 : 0;', '  m.tra_ck = 0;', 1)], r'✗ W9 cách trả ', BAI2),
  ('VS-TRA-TM-LUON-0', [(SO, '  m.tra_tm = laTraTm(ngu.cach_man) ? 1 : 0;', '  m.tra_tm = 0;', 1)], r'✗ W9 cách trả ', BAI2),
  # D31 lần gửi thứ hai (200, trung) quét bằng bảng đặt đơn (soát lần 2): số trả lại lệch ở riêng câu "trung" → bắt ở nơi gửi lại
  ('VS-APP-GUI-LAI-LECH', [(DA, 'tong: p.tong, giu_vi: p.giu_vi, con_lai: p.con_lai,', 'tong: trung ? p.tong + 1000 : p.tong, giu_vi: p.giu_vi, con_lai: p.con_lai,', 1)],
   r'✗ D31 .*· đặt đơn App \(gửi lại\) ', NHANH),
  # D31 lần gửi lại trả 200 mà bỏ ma_don (R4 của người soát lần 3) → phải cùng mã, vắng = HỎNG
  ('VS-APP-GUI-LAI-BO-MA-DON', [(DA, "return { status: 200, body: { success: true, ma_don: a.ma, so_hd:",
   "return { status: 200, body: { success: true, ...(trung ? {} : { ma_don: a.ma }), so_hd:", 1)], r'✗ D31 .*· lần gửi lại trả 200 mà mã đơn \(vắng\)', NHANH),
  # hệ số mã bill so với số bộ kiểm tự cài (soát lần 1: xếp nhầm "đầu vào bộ kiểm")
  ('VS-MA-BILL-HE-SO', [(NM, 'he_so: Number(kq.he_so) || 1,', 'he_so: (Number(kq.he_so) || 1) + 1,', 1)], r'· Hệ số nhân điểm mã bill \(lần đầu\) · trả lời nhập mã bill', NHANH),
  # đổi một trường ĐANG SO sang bo(...) — ví dụ của người soát lần 1 (trước W15: bài xanh)
  ('VS-DOC-THANH-BO', [(BN, "['debt_amount', 'no'], ['lam_tron', 'lam_tron?'], ['balance_after', 'vi_sau_tk'],", "['debt_amount', 'no'], ['lam_tron', 'lam_tron?'], ['balance_after', MA],", 1)],
   r'✗ W15 ', BAI2),
  # đổi một trường bắt buộc sang "?" (M7 của người soát lần 2 — W15 cũ chỉ đếm phép so → SỐNG)
  ('VS-BAT-BUOC-THANH-HOI', [(BN, "['balance_after', 'vi_sau_tk'],", "['balance_after', 'vi_sau_tk?'],", 1)], r'✗ W15 ', BAI2),
  # đổi điều kiện "?x" → "?y" giữ nguyên ba số đếm (R7 của người soát lần 3 — W15 đếm SỐNG) → W15b
  ('VS-DOI-DIEU-KIEN', [(BN, "diem_du_kien: 'diem?co_kh',", "diem_du_kien: 'diem?tra_tm',", 1)], r'✗ W15b ', BAI2),
  # câu HỎNG trỏ lại file cũ sau khi tách bảng (lỗi 3 soát lần 3) → W1 đỏ đúng câu
  ('VS-CAU-HONG-SAI-FILE', [(DS, "${duong} (bang_noi.js)`);   // chỗ phải sửa = bảng", "${duong} (danh_sach_trang.js)`);", 1)], r'✗ W1 ', BAI2),
  ('VS-DOC-KHONG-QUET-THO', [(DN, "    doc('đơn đã ghi', await goi('chu', 'GET', `/orders/${kq.id}`));", "    doc('đơn đã ghi', { total: (await goi('chu', 'GET', `/orders/${kq.id}`)).total });", 1)],
   r'· Thiếu số · đơn đã ghi', NHANH),
  # ── K5: luồng hợp lệ có thật đi qua — gỡ vế "?" / null = 0 thì phải ĐỎ ──
  ('VS-K5-HOI-THANH-BAT-BUOC', [(BN, "theo('hoa_don.ma_nhan_diem.', [['diem', 'diem_ma?']", "theo('hoa_don.ma_nhan_diem.', [['diem', 'diem_ma']", 1)],
   r'D03 quầy · Thiếu số · hoá đơn máy chủ: .*Điểm hứa', NHANH),
  ('VS-K5-NULL-KHONG-LA-0', [(DS, '  if (typeof b === \'number\' || (b === null && typeof a === \'number\')) return Number(b ?? 0) - Number(a ?? 0);',
   '  if (typeof b === \'number\' || (b === null && typeof a === \'number\')) return a == null ? NaN : Number(b ?? 0) - Number(a);', 1)], r'✗ K5 hiệu báo cáo', BAI2),
]


def hoi_quy():
  """103 đột biến KHOP-TIEN-1 trên code 2a: nhóm BAI → BAI1; chỉ khai lại neo / mẫu ở chỗ 2a dời code (diemTo sang bang_noi.js; nơi nhập mã đổi tên)."""
  doi_file = {'VS-DIEM-TO-BO-MUC': (DN, BN)}
  # mẫu đổi vì 2a đọc lại cùng số dưới tên / câu mới — vẫn neo ĐÚNG nơi + đại lượng bị đột biến (bảng lý do ở trang_thai.md "Hồi quy"):
  #   nơi nhập mã đổi tên; nơi luôn có mặt khi có câu trả lời (khối rỗng → "Thiếu số" thay "Thiếu nơi"); dòng tờ in / bill bị bỏ → ham không có lá
  #   → "Thiếu số" thay số 0; ô "Số dư ví sau đơn" của tờ in giờ so thẳng (vi_sau_le) thay vì quy về "Ví đổi"
  doi_mau = {'BV-NHAP-MA-BO-TIEN-THUA': r'· Thiếu số · trả lời nhập mã bill: Tiền vào ví',
             'BV-APP-CHI-TIET-RONG': r'· Thiếu số · bill trong App: Tạm tính',
             'VS-BILL-APP-BO-GV': r'· Thiếu số · bill trong App: Giảm Giờ vàng',
             'VS-BILL-GIAM-MA': r'· Thiếu số · tờ in quầy: .*Mã giảm',
             'VS-TO-IN-SO-DU-VI': r'· Số dư ví sau đơn \(tiền lẻ vào ví\) · tờ in quầy 1\.500đ'}
  ds = []
  for ten, thay, mau, nhom, *phai in K1.DOT_BIEN:
    if ten in doi_file:
      cu, moi = doi_file[ten]
      thay = [(moi if f == cu else f, g, m, n) for f, g, m, n in thay]
    ds.append((ten, thay, doi_mau.get(ten, mau), BAI1 if nhom == K1.BAI else nhom, *phai))
  return ds


def kiem_neo(ds):
  loi = []
  for t, thay, *_ in ds:
    for f, goc, _moi, n in thay:
      c = open(os.path.join(GOC, f), encoding='utf-8').read().count(goc)
      if c != n: loi.append(f'{t}: {f} khớp {c} lần, cần {n}')
  return loi


def chay_bai(tmp, nhom):
  r = subprocess.run(['node', os.path.join(tmp, LENH[nhom][0]), *LENH[nhom][1:]], cwd=tmp, capture_output=True, text=True, timeout=HAN[nhom])
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def la_bai(nhom):
  return nhom in (BAI1, BAI2)


def co_dong_tong(nhom, ra):
  return re.search(r'\d+ đạt · \d+ hỏng' if la_bai(nhom) else r'Khớp tiền: \d+ đơn · \d+ phép · \d+ chỗ hỏng', ra)


def chay_mot(ten, thay, mau, nhom, nen):
  tmp, loi = K1.ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, nhom)
    if not co_dong_tong(nhom, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if la_bai(nhom):
      moi = K1.dong_hong(ra) if ma != 0 else []
      goc = {l: l for l in moi}
    else:
      goc = {c: d for d in K1.dong_hong(ra) for c in K1.cap_so(d)}
      moi = sorted(set(goc) - K1.tap_cap(nen))
    if not moi:
      return ten, 'SỐNG', 'không có dòng lệch mới'
    cac = mau if isinstance(mau, list) else [mau]
    thieu = [m for m in cac if not any(re.search(m, l) for l in moi)]
    if thieu:
      return ten, 'LẠC', f'{len(cac) - len(thieu)}/{len(cac)} mẫu khớp; thiếu: ' + ' | '.join(thieu[:4]) + ' — dòng mới: ' + ' | '.join(h[:80] for h in moi[:3])
    khop = sorted((l for l in moi if re.search(cac[0], l)), key=lambda c: not K1.lech_tt(c, goc[c]))
    return ten, 'BẮT', (f'đủ {len(cac)} mẫu · ' if len(cac) > 1 else '') + goc[khop[0]][:200]
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', f'quá hạn {HAN[nhom]} s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay(ten, thay, mau, nhom, nen, phai='BẮT'):
  kq = chay_mot(ten, thay, mau, nhom, nen)
  return kq if phai == 'BẮT' else (ten, 'ĐÚNG' if kq[1] == phai else 'SAI', f'phải {phai}, ra {kq[1]}: {kq[2]}')


def doi_chung(nhom):
  """Bản chưa đột biến (BAI: phải xanh trọn; tầng nhanh / đầy đủ: chạy HAI lần, tập dòng ✗ bằng nhau)."""
  tap = []
  for _ in range(1 if la_bai(nhom) else 2):
    tmp, _l = K1.ban_sao([])
    try:
      ma, ra = chay_bai(tmp, nhom)
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    m = co_dong_tong(nhom, ra)
    if not m:
      return False, 'không in dòng tổng: ' + ra[-200:], set()
    if la_bai(nhom) and ma != 0:
      return False, m.group(0) + ' · ' + ' | '.join(h[:200] for h in K1.dong_hong(ra)), set()
    tap.append(set(K1.dong_hong(ra)))
  if len(tap) == 2 and tap[0] != tap[1]:
    return False, f'hai lần đối chứng ra dòng lệch KHÁC nhau ({len(tap[0] ^ tap[1])} dòng) — không tất định', set()
  return True, f'{m.group(0)} · {len(tap[0])} dòng lệch thật làm nền', tap[0]


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  bo = hoi_quy() if '--hoi-quy' in sys.argv else DOT_BIEN
  if '--liet-ke' in sys.argv:
    for ten_bo, b in (('2a', DOT_BIEN), ('hồi quy KHOP-TIEN-1', hoi_quy())):
      neo = kiem_neo(b)
      for t, _th, _m, n, *p in b: print(f'{t}  ({n}{", phải " + p[0] if p else ""})')
      print(f'[{ten_bo}] {len(b)} đột biến · neo hỏng {len(neo)}' + ''.join('\n  ' + l for l in neo))
    sys.exit(1 if kiem_neo(DOT_BIEN) + kiem_neo(hoi_quy()) else 0)
  neo = kiem_neo(bo)
  if neo:
    sys.exit('neo hỏng — sửa trước khi chạy:\n  ' + '\n  '.join(neo))
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in bo if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  nen = {}
  for nhom in [n for n in (BAI1, BAI2, NHANH, DAY) if any(d[3] == n for d in ds)]:
    ok, mo_ta, tap = doi_chung(nhom)
    print(f'ĐỐI CHỨNG {nhom} (bản chưa đột biến): {"ỔN" if ok else "HỎNG"} · {mo_ta}', flush=True)
    if not ok:
      sys.exit('đối chứng hỏng — không chạy đột biến (K3)')
    nen[nhom] = tap
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d[:4], nen[d[3]], *d[4:]), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC', 'ĐÚNG', 'SAI')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]} · chiều ngược ĐÚNG {dem["ĐÚNG"]} · SAI {dem["SAI"]}')
  sys.exit(0 if dem['BẮT'] + dem['ĐÚNG'] == len(kq) else 1)

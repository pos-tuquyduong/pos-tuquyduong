#!/usr/bin/env python3
"""AM-THANH-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/AM-THANH-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG — bản chưa đột biến — trước)
    python3 viec/AM-THANH-1/dot_bien.py --liet-ke
    python3 viec/AM-THANH-1/dot_bien.py --goc <sha>   (bằng chứng ĐỎ: chép server/ + client/src/ của commit <sha> + bài thử HIỆN TẠI, chạy)

Khuôn viec/ANH-MON-2/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử bằng `--may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
B = 'cong_cu/thu_AMTHANH1.js'
RT, U, ST, BK, IDX, NC = 'server/routes/am-thanh.js', 'server/utils/amThanh.js', 'server/routes/settings.js', 'server/routes/backup.js', 'server/index.js', 'server/nang_cap/044_am_thanh.js'
DN, AM, QR, API, DA = 'client/src/components/DonAppNoi.jsx', 'client/src/pages/CaiDat/AmThanh.jsx', 'client/src/pages/BanHang/ManQr.jsx', 'client/src/utils/api.js', 'client/src/pages/DonApp.jsx'
MN, TC, SS = 'client/src/pages/QuanLy/menu.js', 'client/src/pages/CaiDat/theCaiDat.js', 'client/src/pages/Settings.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A3: kiểm kiểu theo BYTE ĐẦU ──
  ('BV-bo-kiem-byte-dau', [(RT, 'const kieu = Buffer.isBuffer(req.body) ? loaiAmThanh(req.body) : null;', "const kieu = Buffer.isBuffer(req.body) ? 'audio/mpeg' : null;", 1)], r'✗ A1[012] '),
  ('VS-wav-chi-nhin-RIFF', [(U, "if (chu(0, 4) === 'RIFF' && chu(8, 12) === 'WAVE') return 'audio/wav';", "if (chu(0, 4) === 'RIFF') return 'audio/wav';", 1)], r'✗ A10 '),
  ('VS-mp3-khung-nhan-moi-0xFF', [(U, "if ((buf[1] & 0xE0) === 0xE0 && ((buf[1] >> 3) & 3) !== 1 && ((buf[1] >> 1) & 3) !== 0 && (buf[2] >> 4) !== 0xF && ((buf[2] >> 2) & 3) !== 3) return 'audio/mpeg';", "return 'audio/mpeg';", 1)], r'✗ A10 '),
  ('VS-mp3-khung-bo-bit-dong-bo', [(U, "if ((buf[1] & 0xE0) === 0xE0 && ((buf[1] >> 3)", "if (((buf[1] >> 3)", 1)], r'✗ A10 .*đồng bộ'),
  ('VS-mp3-khung-bo-kiem-phien-ban', [(U, ' && ((buf[1] >> 3) & 3) !== 1 && ((buf[1] >> 1)', ' && ((buf[1] >> 1)', 1)], r'✗ A10 .*phiên bản'),
  ('VS-mp3-khung-bo-kiem-lop', [(U, ' && ((buf[1] >> 1) & 3) !== 0 && (buf[2] >> 4)', ' && (buf[2] >> 4)', 1)], r'✗ A10 .*lớp'),
  ('VS-mp3-khung-bo-kiem-bitrate', [(U, ' && (buf[2] >> 4) !== 0xF && ((buf[2] >> 2)', ' && ((buf[2] >> 2)', 1)], r'✗ A10 .*bitrate'),
  ('VS-mp3-khung-bo-kiem-tan-so', [(U, " && ((buf[2] >> 2) & 3) !== 3) return 'audio/mpeg';", ") return 'audio/mpeg';", 1)], r'✗ A10 .*tần số'),
  ('VS-ftyp-nhan-moi-nhan-ISO-BMFF', [(U, " && NHAN_MP4_AM_THANH.includes(chu(8, 12))) return 'audio/mp4';", ") return 'audio/mp4';", 1)], r'✗ A10 .*(HEIC|AVIF)'),
  ('VS-ftyp-bo-nhan-mp42', [(U, "'mp41', 'mp42', ", "'mp41', ", 1)], r'✗ A9 '),
  ('VS-ftyp-bo-nhan-iso-3-6', [(U, "'iso3', 'iso4', 'iso5', 'iso6', ", '', 1)], r'✗ A9b '),
  ('VS-ftyp-bo-ho-3gp-3g2', [(U, "'3gp1', '3gp2', '3gp4', '3gp5', '3gp6', '3g2a', '3g2b', '3g2c'];", '];', 1)], r'✗ A9b '),
  ('VS-ftyp-bo-nhan-3g2', [(U, ", '3g2a', '3g2b', '3g2c'];", '];', 1)], r'✗ A9b '),
  ('VS-bo-nhan-aac-adts', [(U, "if ((buf[1] & 0xF6) === 0xF0) return 'audio/aac';", '', 1)], r'✗ A9 '),
  ('VS-bo-nhan-m4a', [(U, "if (chu(4, 8) === 'ftyp' && NHAN_MP4_AM_THANH.includes(chu(8, 12))) return 'audio/mp4';", '', 1)], r'✗ A9 '),
  ('VS-bo-nhan-ogg', [(U, "if (chu(0, 4) === 'OggS') return 'audio/ogg';", '', 1)], r'✗ A9 '),
  # ── A3: giới hạn byte / số tiếng / tên / thời lượng ──
  ('BV-gioi-han-byte-ve-1MB', [(U, 'const GIOI_HAN_AM_THANH = 100 * 1024;', 'const GIOI_HAN_AM_THANH = 1024 * 1024;', 1)], r'✗ (A7|B5) '),
  ('VS-gioi-han-byte-thap-mot', [(U, 'const GIOI_HAN_AM_THANH = 100 * 1024;', 'const GIOI_HAN_AM_THANH = 100 * 1024 - 1;', 1)], r'✗ A4 '),
  ('VS-gioi-han-byte-cao-mot', [(U, 'const GIOI_HAN_AM_THANH = 100 * 1024;', 'const GIOI_HAN_AM_THANH = 100 * 1024 + 1;', 1)], r'✗ (A7|B5) '),
  ('VS-so-tieng-13', [(U, 'const SO_TIENG_TOI_DA = 12;', 'const SO_TIENG_TOI_DA = 13;', 1)], r'✗ B[2345] '),
  ('VS-so-tieng-11', [(U, 'const SO_TIENG_TOI_DA = 12;', 'const SO_TIENG_TOI_DA = 11;', 1)], r'✗ B[1235] '),
  ('VS-dem-12-dung-nho-hon-hoac-bang', [(RT, 'WHERE (SELECT COUNT(*) FROM pos_am_thanh) < ?', 'WHERE (SELECT COUNT(*) FROM pos_am_thanh) <= ?', 1)], r'✗ B[2345] '),
  ('BV-bo-dem-trong-cau-ghi', [(RT, 'WHERE (SELECT COUNT(*) FROM pos_am_thanh) < ?', 'WHERE ? > 0', 1)], r'✗ B[2345] '),
  ('VS-dem-doc-roi-ghi-hai-buoc', [(RT, "    const ghi = await run(`INSERT INTO pos_am_thanh (ten, loai, du_lieu, phien_ban, kich_thuoc, thoi_luong_ms, tao_luc)\n      SELECT ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM pos_am_thanh) < ?`,",
     "    if (Number((await queryOne('SELECT COUNT(*) AS n FROM pos_am_thanh')).n) >= SO_TIENG_TOI_DA) return loi(res, 400, 'AM_THANH_DAY', 'day');\n    await new Promise((r) => setTimeout(r, 30));\n    const ghi = await run(`INSERT INTO pos_am_thanh (ten, loai, du_lieu, phien_ban, kich_thuoc, thoi_luong_ms, tao_luc)\n      SELECT ?, ?, ?, ?, ?, ?, ? WHERE ? > 0`,", 1)], r'✗ B[23] '),
  ('VS-ten-39', [(U, 'const TEN_TOI_DA = 40;', 'const TEN_TOI_DA = 39;', 1)], r'✗ (A13|B5) '),
  ('VS-ten-41', [(U, 'const TEN_TOI_DA = 40;', 'const TEN_TOI_DA = 41;', 1)], r'✗ (A14|B5) '),
  ('VS-ten-khong-cat-dau-cach', [(RT, "typeof req.query.ten === 'string' ? req.query.ten.trim() : ''", "typeof req.query.ten === 'string' ? req.query.ten : ''", 1)], r'✗ A15 '),
  ('VS-thoi-luong-5999', [(U, 'const THOI_LUONG_TOI_DA_MS = 6000;', 'const THOI_LUONG_TOI_DA_MS = 5999;', 1)], r'✗ (A16|B5) '),
  ('VS-thoi-luong-6001', [(U, 'const THOI_LUONG_TOI_DA_MS = 6000;', 'const THOI_LUONG_TOI_DA_MS = 6001;', 1)], r'✗ (A17|B5) '),
  ('VS-thoi-luong-bo-kiem-dang-so', [(RT, '!/^\\d{1,9}$/.test(tho)', 'false', 1)], r'✗ A18 '),
  ('VS-tao-luc-gio-UTC-co-hau-to', [(RT, 'getNow(), SO_TIENG_TOI_DA]', 'new Date().toISOString(), SO_TIENG_TOI_DA]', 1)], r'✗ A6 '),
  ('VS-duong-thieu-phien-ban', [(RT, '`/api/pos/am-thanh/${id}/${phienBan}`', '`/api/pos/am-thanh/${id}/x${phienBan}`', 1)], r'✗ A5 '),
  # ── quyền ──
  ('BV-bo-quyen-POST', [(RT, "router.post('/', authenticate, checkPermission('manage_settings'), nhanTep,", "router.post('/', authenticate, nhanTep,", 1)], r'✗ C1 '),
  ('BV-bo-quyen-DELETE', [(RT, "router.delete('/:id', authenticate, checkPermission('manage_settings'),", "router.delete('/:id', authenticate,", 1)], r'✗ C2 '),
  ('VS-GET-danh-sach-doi-quyen-quan-ly', [(RT, "router.get('/', authenticate, async", "router.get('/', authenticate, checkPermission('manage_settings'), async", 1)], r'✗ C4 '),
  ('BV-GET-danh-sach-bo-dang-nhap', [(RT, "router.get('/', authenticate, async", "router.get('/', async", 1)], r'✗ C5 '),
  # ── phát công khai ──
  ('VS-GET-cong-khai-doi-dang-nhap', [(RT, "router.get('/:id/:phienBan', async", "router.get('/:id/:phienBan', authenticate, async", 1)], r'✗ D1 '),
  ('VS-GET-bo-kiem-phien-ban', [(RT, "WHERE id = ? AND phien_ban = ?', [Number(id), phienBan]", "WHERE id = ?', [Number(id)]", 1)], r'✗ D5 '),
  ('VS-GET-bo-nosniff', [(RT, ", 'X-Content-Type-Options': 'nosniff' }", ' }', 1)], r'✗ D4 '),
  ('VS-GET-cache-ngan', [(U, "'public, max-age=31536000, immutable'", "'public, max-age=60'", 1)], r'✗ D3 '),
  ('VS-GET-kieu-sai', [(RT, "res.set({ 'Content-Type': t.loai,", "res.set({ 'Content-Type': 'application/octet-stream',", 1)], r'✗ D2 '),
  # ── xoá tiếng đang gán ──
  ('BV-xoa-khong-doi-khoa-ve-ding', [(RT, '`tai:${id}`]);\n        if (r.changes)', '`tai:x${id}`]);\n        if (r.changes)', 1)], r'✗ E1[12] '),
  ('VS-xoa-chi-doi-viec-dau', [(RT, 'for (const v of VIEC) {\n        const r = await tx.run(', 'for (const v of VIEC.slice(0, 1)) {\n        const r = await tx.run(', 1)], r'✗ E1[12] '),
  ('VS-xoa-bo-gia-tri-bat-tat', [(RT, "'UPDATE pos_settings SET value = ?, updated_at = ? WHERE key = ? AND value = ?', ['ding'", "'UPDATE pos_settings SET value = ?, updated_at = ? WHERE key = ? AND value != ?', ['ding'", 1)], r'✗ E1[012] '),
  # ── việc ↔ tiếng, khoá cũ ──
  ('BV-mat-khoa-cu-don_app', [(U, "tienTo: 'don_app_chuong'", "tienTo: 'am_thanh_don_app'", 1)], r'✗ E[3456] '),
  ('VS-ck_ve-mac-dinh-bat', [(U, 'batMacDinh: false', 'batMacDinh: true', 1)], r'✗ E1 '),
  ('VS-don_app-mac-dinh-tat', [(U, "tienTo: 'don_app_chuong', batMacDinh: true", "tienTo: 'don_app_chuong', batMacDinh: false", 1)], r'✗ E1 '),
  ('VS-tieng-mat-tra-duong-chet', [(RT, "tieng: tai ? luu : (TIENG_CO_SAN.some(([ma]) => ma === luu) ? luu : 'ding'),", "tieng: luu || 'ding',", 1)], r'✗ E14 '),
  ('BV-settings-bo-kiem-khoa-moi', [(ST, 'const chuongSai = khoaAmThanhSai(settings);', 'const chuongSai = null;', 1)], r'✗ E[78] '),
  ('VS-settings-tai-nhan-moi-thu', [(U, '/^tai:[1-9]\\d{0,8}$/', '/^tai:/', 1)], r'✗ E7 '),
  ('VS-settings-am-luong-tran-1000', [(U, 'Number(settings[amLuong]) <= 100', 'Number(settings[amLuong]) <= 999', 1)], r'✗ E8 '),
  ('VS-settings-chi-kiem-khoa-cu', [(U, 'for (const v of VIEC) {\n    const { khoa_bat', 'for (const v of VIEC.slice(0, 1)) {\n    const { khoa_bat', 1)], r'✗ E8 '),
  ('VS-GET-loi-dung-loiGhi', [(RT, "    if (traLoiKho(res, err)) return;   // mất kết nối tới kho → 503 như các đường đọc khác\n    console.error('GET /am-thanh:', err.message);\n    loi(res, 500, 'LOI_MAY_CHU', 'Lỗi máy chủ, thử lại sau');", '    return loiGhi(res, err);', 1)], r'✗ E17 '),
  ('VS-GET-am-luong-hong-van-tra', [(RT, "am_luong: /^\\d{1,3}$/.test(amLuong || '') && Number(amLuong) <= 100 ? Number(amLuong) : AM_LUONG_MAC_DINH,", 'am_luong: Number(amLuong),', 1)], r'✗ E1(5)? '),
  ('VS-GET-am-luong-hong-khong-tran-100', [(RT, "&& Number(amLuong) <= 100 ? Number(amLuong)", "? Number(amLuong)", 1)], r'✗ E15 '),
  ('VS-GET-bat-la-thanh-tat', [(RT, "cai.get(kh.khoa_bat) === '1' ? true : (cai.get(kh.khoa_bat) === '0' ? false : v.batMacDinh)", "cai.get(kh.khoa_bat) === '1'", 1)], r'✗ E(1|16) '),
  # ── bảng · sao lưu · gắn đường ──
  ('BV-bang-044-thieu-cot-thoi-luong', [(NC, '    thoi_luong_ms INTEGER NOT NULL DEFAULT 0,\n', '', 1)], r'✗ A1 '),
  ('BV-backup-bo-pos_am_thanh', [(BK, "const BANG_KHONG_XUAT_EXCEL = ['pos_anh_mon', 'kho_anh_phieu', 'pos_am_thanh'];", "const BANG_KHONG_XUAT_EXCEL = ['pos_anh_mon', 'kho_anh_phieu'];", 1)], r'✗ H1 '),
  ('BV-index-bo-gan-am-thanh', [(IDX, "app.use('/api/pos/am-thanh', require('./routes/am-thanh'));", "// app.use('/api/pos/am-thanh', require('./routes/am-thanh'));", 1)], r'✗ H4 '),
  ('BV-settings-ve-mang-tieng-rieng', [(ST, "const { khoaAmThanhSai } = require('../utils/amThanh');", "const { khoaAmThanhSai } = require('../utils/amThanh'); const TIENG_CHUONG = ['ding'];", 1)], r'✗ H3 '),
  # ── quầy: phát ──
  ('BV-bo-keuViec-ck_ve', [(QR, "{ keuViec('ck_ve'); onXong(r.phien.order?.id); }", 'onXong(r.phien.order?.id);', 1)], r'✗ G16 '),
  ('VS-keu-ca-khi-xac-nhan-tay', [(QR, 'if (!daXong.current) { daXong.current = true; onXong(r.order?.id); }', "if (!daXong.current) { daXong.current = true; keuViec('ck_ve'); onXong(r.order?.id); }", 1)], r'✗ G1[67] '),
  ('VS-keu-ca-khi-huy', [(QR, "try { await thanhToanApi.huyPhien(phien.id); }", "try { keuViec('ck_ve'); await thanhToanApi.huyPhien(phien.id); }", 1)], r'✗ G1[67] '),
  ('VS-keu-truoc-daXong-keu-lap', [(QR, "      daXong.current = true;\n      if (viec === 'xong') { keuViec('ck_ve'); onXong(r.phien.order?.id); }", "      if (viec === 'xong') keuViec('ck_ve');\n      daXong.current = true;\n      if (viec === 'xong') { onXong(r.phien.order?.id); }", 1)], r'✗ G16 '),
  ('BV-keuChuong-khong-giu-trong-may', [(DN, 'if (!boNho.has(duong)) boNho.set(', 'boNho.set(', 1)], r'✗ F3 '),
  ('VS-loi-tai-nho-mai', [(DN, 'boNho.delete(duong); throw e;', 'throw e;', 1)], r'✗ F8 '),
  ('BV-loi-tai-khong-ve-Ding', [(DN, "phatCoSan('ding', muc, ac); });", '});', 1)], r'✗ F[67] '),
  ('VS-am-luong-0-van-keu', [(DN, 'if (!muc) { dongAm(acSan); return undefined; }', '', 1)], r'✗ F5 '),
  ('VS-keuViec-bo-qua-tat', [(DN, 'if (!v || (!v.bat && !thu)) { dongAm(ac); return; }', 'if (!v) { dongAm(ac); return; }', 1)], r'✗ F10 '),
  ('VS-nut-thu-khong-kep-khi-tat', [(DN, '(!v.bat && !thu)', '!v.bat', 1)], r'✗ F11 '),
  ('VS-keuViec-nuot-loi-khi-thu', [(DN, '    if (thu) throw e;\n', '', 1)], r'✗ F15 '),
  ('VS-keuViec-nem-loi-thuong', [(DN, 'if (thu) throw e;', 'throw e;', 1)], r'✗ F14 '),
  ('VS-iOS-AudioContext-tao-sau-await', [(DN, "  const ac = acSan || taoAm();   // MỘT AudioContext của cú bấm cho cả tiếng tải lên lẫn đường rơi về Ding (tạo mới sau `await` là hết cú bấm trên iOS)", "  const ac = acSan || null;", 1),
     (DN, "  if (!ac) return;\n  const byte = await taiByte(duong);\n", "  const byte = await taiByte(duong);\n  ac = ac || taoAm();\n  if (!ac) return;\n", 1),
     (DN, 'async function phatTaiLen(duong, muc, ac) {', 'async function phatTaiLen(duong, muc, ac0) {\n  let ac = ac0;', 1)], r'✗ F16 '),
  ('VS-iOS-keuViec-thu-tao-am-sau-await', [(DN, 'const ac = thu ? taoAm() : null;', 'let ac = null;', 1), (DN, 'if (!v || (!v.bat && !thu)) { dongAm(ac); return; }', 'if (!v || (!v.bat && !thu)) { dongAm(ac); return; }\n    if (thu) ac = taoAm();', 1)], r'✗ F17 '),
  ('VS-iOS-keuViec-khong-chuyen-ac-san', [(DN, 'v.duong || undefined, ac || undefined)', 'v.duong || undefined)', 1)], r'✗ F17 '),
  ('VS-keuViec-doc-sai-viec', [(DN, "find((x) => x.ma === ma)", "find((x) => x.ma !== ma)", 1)], r'✗ F(9|1[0-3]) '),
  ('BV-useDonApp-bo-keuViec', [(DN, "await keuViec('don_app');", '', 1)], r'✗ G15 '),
  ('VS-useDonApp-bo-mayOQuan', [(DN, '!mayOQuan() ||', '', 1)], r'✗ G15 '),
  ('VS-DonApp-thu-khong-co-co-thu', [(DA, "keuViec('don_app', { thu: true })", "keuViec('don_app')", 1)], r'✗ G14 '),
  ('VS-api-layByte-fetch-tran', [(API, 'const response = await goiFetch(duong, { signal: huy.signal });', 'const response = await fetch(duong, { signal: huy.signal });', 1)], r'✗ G24 '),
  ('VS-kiem-tep-byte-lech', [(AM, 'kichThuoc > gioiHan.byte ? loiQuaLon(', 'kichThuoc >= gioiHan.byte ? loiQuaLon(', 1)], r'✗ G[23] '),
  ('BV-kiem-tep-bo-byte', [(AM, 'kichThuoc > gioiHan.byte ? loiQuaLon(', 'false ? loiQuaLon(', 1)], r'✗ G3 '),
  ('VS-kiem-tep-thoi-luong-lech', [(AM, 'if (thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);', 'if (thoiLuongMs >= gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);', 1)], r'✗ G[24] '),
  ('BV-kiem-tep-bo-thoi-luong', [(AM, 'if (thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);', '', 1)], r'✗ G4 '),
  ('BV-kiem-tep-bo-NaN', [(AM, 'if (!Number.isFinite(thoiLuongMs))', 'if (false)', 1)], r'✗ G6 '),
  ('VS-AmThanh-giu-nhap-chua-cham', [(AM, 'nhap && gocCu && bang(nhap) !== bang(gocCu[v.ma]) ? nhap : moi', 'nhap ? nhap : moi', 1)], r'✗ G26a '),
  ('VS-AmThanh-luon-lay-may-chu-mat-nhap-dang-sua', [(AM, 'nhap && gocCu && bang(nhap) !== bang(gocCu[v.ma]) ? nhap : moi', 'moi', 1)], r'✗ G26b '),
  ('VS-AmThanh-nghe-so-70-cung', [(AM, 'nghe(`tai:${t.id}`, AM_LUONG_MAC_DINH)', 'nghe(`tai:${t.id}`, 70)', 1)], r'✗ G26f '),
  ('VS-AmThanh-xoa-khong-sua-nhap', [(AM, "x.tieng === `tai:${t.id}` ? { ...x, tieng: 'ding' } : x", 'x', 1)], r'✗ G26e '),
  ('VS-AmThanh-cat-ten-theo-UTF16', [(AM, "[...ten].slice(0, toiDa).join('')", 'ten.slice(0, toiDa)', 1)], r'✗ G25 '),
  ('BV-AmThanh-bo-LoiO', [(AM, '      <LoiO loi={loi} />\n', '', 1)], r'✗ G27 '),
  ('BV-AmThanh-bo-nut-thu-lai', [(AM, '>Thử lại</button>', '>Mở lại màn</button>', 1)], r'✗ G27 '),
  ('VS-AmThanh-chu-duoi-6-giay', [(AM, 'mỗi tiếng tối đa {du.gioi_han.thoi_luong_ms / 1000}', 'mỗi tiếng dưới {du.gioi_han.thoi_luong_ms / 1000}', 1)], r'✗ G28 '),
  ('VS-AM_LUONG_MAC_DINH-may-lech', [(DN, 'export const AM_LUONG_MAC_DINH = 70;', 'export const AM_LUONG_MAC_DINH = 65;', 1)], r'✗ F0b '),
  ('VS-roi-ve-Ding-tao-AudioContext-moi', [(DN, "phatCoSan('ding', muc, ac); });", "phatCoSan('ding', muc); });", 1)], r'✗ F[67] '),
  ('BV-bo-dong-AudioContext-am-luong-0', [(DN, 'if (!muc) { dongAm(acSan); return undefined; }', 'if (!muc) return undefined;', 1)], r'✗ F21 '),
  ('BV-bo-dong-AudioContext-viec-khong-co', [(DN, 'if (!v || (!v.bat && !thu)) { dongAm(ac); return; }', 'if (!v || (!v.bat && !thu)) return;', 1)], r'✗ F19 '),
  ('BV-bo-dong-AudioContext-loi-cau-hinh', [(DN, '  } catch (e) {\n    dongAm(ac);\n    if (thu) throw e;', '  } catch (e) {\n    if (thu) throw e;', 1)], r'✗ F20 '),
  ('VS-tronNhap-bo-qua-am-luong', [(AM, '`${x.bat}|${x.tieng}|${x.am_luong}`', '`${x.bat}|${x.tieng}`', 1)], r'✗ G26g '),
  ('VS-tronNhap-bo-qua-bat-tat', [(AM, '`${x.bat}|${x.tieng}|${x.am_luong}`', '`${x.tieng}|${x.am_luong}`', 1)], r'✗ G26h '),
  ('VS-tronNhap-bo-qua-tieng', [(AM, '`${x.bat}|${x.tieng}|${x.am_luong}`', '`${x.bat}|${x.am_luong}`', 1)], r'✗ G26i '),
  ('VS-ftyp-nhan-moi-mif1', [(U, "'dash',\n  '3gp1'", "'dash', 'mif1',\n  '3gp1'", 1)], r'✗ A10b '),
  ('VS-ftyp-nhan-moi-avis', [(U, "'dash',\n  '3gp1'", "'dash', 'avis',\n  '3gp1'", 1)], r'✗ A10b '),
  ('VS-layByte-bo-han-gio', [(API, 'const hen = setTimeout(() => huy.abort(), HAN_TAI_BYTE_MS);', 'const hen = null;', 1)], r'✗ G29 '),
  ('VS-AmThanh-viet-cung-khoa', [(AM, 'settings[v.khoa_bat] =', "settings['don_app_chuong_bat'] =", 1)], r'✗ G9 '),
  ('BV-AmThanh-khong-bao-ve-ding', [(AM, 'r.ve_ding', 'r.ve', 1)], r'✗ G10 '),
  ('VS-AmThanh-chep-danh-sach-viec', [(AM, "du.viec.map((v) => {\n        const n =", "[{ ma: 'ck_ve', ten: 'x' }].concat(du.viec).map((v) => {\n        const n =", 1)], r'✗ G8 '),
  ('BV-menu-bo-Am-thanh', [(MN, "    { ten: 'Âm thanh', to: '/settings?the=amThanh', quyen: 'manage_settings', tuKhoa: ['am thanh', 'chuong', 'tieng bao', 'chuong don app'] },   // AM-THANH-1\n", '', 1)], r'✗ G(19|21) '),
  ('VS-menu-tuKhoa-chuong-don-app-o-Gio-mo-cua', [(MN, "tuKhoa: ['gio hoat dong', 'dong cua'] },", "tuKhoa: ['gio hoat dong', 'dong cua', 'chuong don app'] },", 1)], r'✗ G22 '),
  ('VS-menu-Am-thanh-quyen-khac', [(MN, "{ ten: 'Âm thanh', to: '/settings?the=amThanh', quyen: 'manage_settings'", "{ ten: 'Âm thanh', to: '/settings?the=amThanh', quyen: 'export_data'", 1)], r'✗ G(19|20) '),
  ('BV-theCaiDat-bo-amThanh', [(TC, "amThanh: 'manage_settings', ", '', 1)], r'✗ G18 '),
  ('VS-theCaiDat-amThanh-quyen-khac', [(TC, "amThanh: 'manage_settings'", "amThanh: 'export_data'", 1)], r'✗ G18 '),
  ('BV-Settings-bo-nhanh-amThanh', [(SS, "tab === 'amThanh'", "tab === 'amThanhX'", 1)], r'✗ G12 '),
  ('BV-Settings-bo-ghi-chu-sao-luu', [(SS, '<li>Tiếng của quán không nằm trong sao lưu — mất thì tải lại</li>', '', 1)], r'✗ G13 '),
]


def ban_sao(thay, goc_sha=None):
  """Chép server/ + client/src/ (bản hiện tại, hoặc của commit goc_sha) ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_amthanh1_')
  if goc_sha:
    ra = subprocess.run(['git', 'archive', goc_sha, 'server', 'client/src'], cwd=GOC, capture_output=True, check=True).stdout
    subprocess.run(['tar', '-x', '-C', tmp], input=ra, check=True)
  else:
    shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
    shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.makedirs(os.path.join(tmp, 'client'), exist_ok=True)
  if not os.path.exists(os.path.join(tmp, 'client', 'node_modules')):
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild dựng giao diện
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp):
  return ['node', os.path.join(GOC, B), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--goc') + 1]
    tmp, loi = ban_sao([], sha)
    try:
      r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
      ra = sach((r.stdout or '') + (r.stderr or ''))
      for l in ra.splitlines():
        if '✗' in l or re.search(r'\d+ đạt · \d+ hỏng', l): print(l.rstrip()[:200])
      print(f'THOÁT {r.returncode} (trên cây {sha})')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {B} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)

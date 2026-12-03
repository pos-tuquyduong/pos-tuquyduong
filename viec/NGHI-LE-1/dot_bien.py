#!/usr/bin/env python3
"""NGHI-LE-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/NGHI-LE-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/NGHI-LE-1/dot_bien.py --liet-ke
    python3 viec/NGHI-LE-1/dot_bien.py --goc          (chạy bài thử trên code GỐC mốc PHIEU: bằng chứng đỏ)

Khuôn viec/BAO-MAT-POS-2/dot_bien.py: chép server/ + cong_cu/ + client/src/pages/CaiDat + hợp đồng ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules
nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_NGHILE1.js TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng file thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = 'bf1c327'   # commit PHIEU: NGHI-LE-1 — code gốc
HD = 'server/utils/gioHoatDong.js'
DB = 'server/database.js'
DL = 'client/src/pages/CaiDat/gioHoatDongDuLieu.js'
MAN = 'client/src/pages/CaiDat/GioHoatDong.jsx'
MD = 'HOP_DONG_API_KH.md'
BAI = 'thu_NGHILE1.js'
FILE_DOI = [HD, DB, MAN, MD]   # --goc: đưa về mốc PHIEU
FILE_XOA = [DL]                # --goc: file mới của việc (chưa có ở mốc PHIEU)

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: nghỉ từ – đến ──
  ('BV-NGHI-CHI-NGAY-DAU', [(HD, 'd.tu <= ngay && ngay <= d.den', 'd.tu === ngay', 1)], r'✗ A1 '),
  ('VS-NGHI-BO-NGAY-CUOI', [(HD, 'd.tu <= ngay && ngay <= d.den', 'd.tu <= ngay && ngay < d.den', 1)], r'✗ A1 '),
  ('VS-NGHI-BO-NGAY-DAU', [(HD, 'd.tu <= ngay && ngay <= d.den', 'd.tu < ngay && ngay <= d.den', 1)], r'✗ A1 '),
  ('VS-NGHI-NHAN-TU-LON-DEN', [(HD, 'laNgay(den) && tu <= den && ', 'laNgay(den) && ', 1)], r'✗ B1 từ chối tu > den'),
  ('VS-NGHI-61-NGAY', [(HD, 'soNgay(tu, den) <= NGHI_TOI_DA_NGAY', 'soNgay(tu, den) <= NGHI_TOI_DA_NGAY + 1', 1)], r'✗ B1 '),
  ('VS-NGHI-CHAN-60-NGAY', [(HD, 'soNgay(tu, den) <= NGHI_TOI_DA_NGAY', 'soNgay(tu, den) < NGHI_TOI_DA_NGAY', 1)], r'✗ B1 '),
  ('VS-NGHI-NHAN-PHA-HAI-DANG', [(HD, ' && !(d.ngay !== undefined && (d.tu !== undefined || d.den !== undefined))', '', 1)], r'✗ B1 '),
  ('BV-NGHI-MAT-DONG-CU', [(HD, 'd.ngay !== undefined ? d.ngay : d.tu', 'd.tu', 1)], r'✗ A1 '),
  # ── A2: ngày giờ đặc biệt ──
  ('BV-BO-NGAY-DAC-BIET', [(HD, '  if (dacBiet) return { ...khungGio(ngay, dacBiet.mo, dacBiet.dong), dacBiet: true };\n', '', 1)], r'✗ A2 '),
  ('VS-DAC-BIET-THANG-NGHI', [(HD, '  if (cd.ngayNghi.some((d) => d.tu <= ngay && ngay <= d.den)) return null;\n  const dacBiet = cd.ngayDacBiet.find((d) => d.ngay === ngay);\n  if (dacBiet) return { ...khungGio(ngay, dacBiet.mo, dacBiet.dong), dacBiet: true };\n',
    '  const dacBiet = cd.ngayDacBiet.find((d) => d.ngay === ngay);\n  if (dacBiet) return { ...khungGio(ngay, dacBiet.mo, dacBiet.dong), dacBiet: true };\n  if (cd.ngayNghi.some((d) => d.tu <= ngay && ngay <= d.den)) return null;\n', 1)], r'✗ A2 nghỉ THẮNG'),
  ('VS-DAC-BIET-KHONG-QUA-DEM', [(HD, '{ ...khungGio(ngay, dacBiet.mo, dacBiet.dong), dacBiet: true }', '{ mo: `${ngay}T${dacBiet.mo}:00`, dong: `${ngay}T${dacBiet.dong}:00`, dacBiet: true }', 1)], r'✗ A2 qua nửa đêm'),
  ('VS-DAC-BIET-KHONG-HOM-NAY', [(HD, 'goc && (cd.lich || goc.dacBiet)', 'goc && cd.lich', 1)], r'✗ A2 chưa cài lịch'),
  ('VS-DAC-BIET-NHAN-GIO-HONG', [(HD, '!loiNgayLich({ mo: d.mo, dong: d.dong })', 'GIO_HHMM.test(d.mo) && GIO_HHMM.test(d.dong)', 1)], r'✗ B2 '),
  ('VS-DAC-BIET-TRUNG-NGAY', [(HD, ' || new Set(ds.map((d) => d.ngay)).size !== ds.length', '', 1)], r'✗ B2 '),
  # ── A3: dạng trả cho App ──
  ('BV-BUNG-CA-NGAY-DA-QUA', [(HD, 'd.tu > hom ? d.tu : hom', 'd.tu', 1)], r'✗ A3 '),
  ('VS-BUNG-KHONG-SAP-XEP', [(HD, '[...theoNgay.keys()].sort()', '[...theoNgay.keys()]', 1)], r'✗ A3 '),
  # ── A4: báo trước N ngày ──
  ('BV-BO-BAO-NGHI', [(HD, 'bao_nghi: baoNghi(bayGio, cd),', "bao_nghi: '',", 1)], r'✗ A4 '),
  ('VS-BAO-CA-NGAY-BAT-DAU', [(HD, 'd.tu > hom && d.tu <= han', 'd.tu >= hom && d.tu <= han', 1)], r'✗ A4 ngày kỳ nghỉ BẮT ĐẦU'),
  ('VS-BAO-THIEU-MOT-NGAY', [(HD, 'd.tu <= han', 'd.tu < han', 1)], r'✗ A4 '),
  ('VS-BAO-THUA-MOT-NGAY', [(HD, 'd.tu <= han', 'd.tu <= congNgay(han, 1)', 1)], r'✗ A4 '),
  ('VS-BAO-KHONG-SAP-XEP', [(HD, '[...ds].sort((a, b) => (a.tu < b.tu ? -1 : a.tu > b.tu ? 1 : 0))', '[...ds]', 1)], r'✗ A4 nhiều kỳ'),
  # ── vòng sửa 1 (soát lần 1): gộp ngày liền kề thành MỘT kỳ, các ngưỡng / phép còn sống ──
  ('VS-GOP-KHONG-LIEN-KE', [(HD, 'd.tu <= congNgay(cuoi.den, 1)', 'd.tu <= cuoi.den', 1)], r'✗ A4 7 dòng'),
  ('VS-GOP-NOI-QUA-TAY', [(HD, 'd.tu <= congNgay(cuoi.den, 1)', 'd.tu <= congNgay(cuoi.den, 2)', 1)], r'✗ A4 hai kỳ cách nhau'),
  ('VS-GOP-GIU-DEN-DAU', [(HD, 'if (d.den > cuoi.den) cuoi.den = d.den; ', '', 1)], r'✗ A4 kỳ chồng nhau'),
  ('VS-NGHI-LY-DO-100', [(HD, "typeof d.ly_do === 'string' && d.ly_do.length <= 200 && !(d.ngay", "typeof d.ly_do === 'string' && d.ly_do.length <= 100 && !(d.ngay", 1)], r'✗ B1 NHẬN lý do'),
  ('VS-DAC-BIET-LY-DO-100', [(HD, "d.ly_do.length <= 200) || new Set", "d.ly_do.length <= 100) || new Set", 1)], r'✗ B2 NHẬN lý do'),
  ('VS-NGHI-NHAN-THIEU-LY-DO', [(HD, "typeof d.ly_do === 'string' && d.ly_do.length <= 200 && !(d.ngay", "(d.ly_do || '').length <= 200 && !(d.ngay", 1)], r'✗ B1 từ chối dòng thiếu ly_do'),
  ('VS-DAC-BIET-NHAN-THIEU-LY-DO', [(HD, "typeof d.ly_do === 'string' && d.ly_do.length <= 200) || new Set", "(d.ly_do || '').length <= 200) || new Set", 1)], r'✗ B2 '),
  ('VS-DOC-LY-DO-UNDEFINED', [(HD, "ly_do: typeof d.ly_do === 'string' ? d.ly_do : ''", 'ly_do: d.ly_do', 1)], r'✗ A[34] '),
  ('VS-CAU-KHONG-TRIM', [(HD, ".replace(/ {2,}/g, ' ').trim()", ".replace(/ {2,}/g, ' ')", 1)], r'✗ A4 câu "\{ly_do\} nghỉ"'),
  ('VS-BUNG-DONG-SAU-DE', [(HD, 'if (!theoNgay.has(ngay)) theoNgay.set(ngay, d.ly_do)', 'theoNgay.set(ngay, d.ly_do)', 1)], r'✗ A3 hai dòng chồng ngày'),
  ('BV-HOPDONG-CAU-HOM-NAY-CU', [(MD, '(trừ khi hôm nay là ngày giờ đặc biệt của quầy: có `hom_nay` dù chưa cài lịch tuần)', '', 1)], r'✗ E1 câu mô tả'),
  ('VS-UI-DAC-BIET-LY-DO-KHONG-CAT', [(DL, 'dong: d.dong, ly_do: cat(d.ly_do) }));', 'dong: d.dong, ly_do: d.ly_do }));', 1)], r'✗ D3 '),
  ('VS-UI-NGHI-THIEU-TU-KHONG-BAO', [(DL, 'if (!d.tu || !d.den) return', 'if (!d.den) return', 1)], r'✗ D2 loiNghi: thiếu "Từ ngày"'),
  ('VS-UI-DAC-BIET-THIEU-NGAY-KHONG-BAO', [(DL, "    if (!d.ngay) return 'Mỗi ngày đặc biệt cần chọn ngày';\n", '', 1)], r'✗ D2 '),
  ('VS-UI-DAC-BIET-THIEU-DONG-KHONG-BAO', [(DL, 'if (!d.mo || !d.dong) return', 'if (!d.mo) return', 1)], r'✗ D2 '),
  ('VS-UI-DOC-KHONG-LOC-PHAN-TU-RONG', [(DL, 'Array.isArray(v) ? v.filter(Boolean) : []', 'Array.isArray(v) ? v : []', 1)], r'✗ D1 dữ liệu có phần tử rỗng'),
  ('VS-UI-NGHI-61-NGAY-KHONG-BAO', [(DL, 'congNgay(d.tu, NGHI_TOI_DA_NGAY - 1)', 'congNgay(d.tu, NGHI_TOI_DA_NGAY)', 1)], r'✗ D2 '),
  ('VS-UI-NGHI-CHAN-60-NGAY', [(DL, 'congNgay(d.tu, NGHI_TOI_DA_NGAY - 1)', 'congNgay(d.tu, NGHI_TOI_DA_NGAY - 2)', 1)], r'✗ D2 '),
  ('VS-BAO-MAC-DINH-0', [(HD, 'Number(m.gio_hd_bao_truoc_ngay) : BAO_TRUOC_MAC_DINH;', 'Number(m.gio_hd_bao_truoc_ngay) : 0;', 1)], r'✗ A4 '),
  ('VS-BAO-NHAN-31', [(HD, 'Number(m.gio_hd_bao_truoc_ngay) <= BAO_TRUOC_TOI_DA ?', 'Number(m.gio_hd_bao_truoc_ngay) <= 31 ?', 1)], r'✗ A4 N hỏng'),
  ('VS-CAU-KHONG-GON-KHOANG-TRANG', [(HD, ".replace(/ {2,}/g, ' ').trim()", '', 1)], r'✗ A4 lý do rỗng'),
  ('VS-CAU-CHI-DIEN-LY-DO-MOT-LAN', [(HD, '.replace(/\\{ly_do\\}/g,', '.replace(/\\{ly_do\\}/,', 1)], r'✗ A4 câu sửa được'),
  ('VS-CAU-DAO-TU-DEN', [(HD, '() => ddMM(ky.tu)', '() => ddMM(ky.den)', 1)], r'✗ A4 '),
  # ── A4/A5: khoá cài đặt ──
  ('VS-SEED-BAO-TRUOC-0', [(HD, 'String(BAO_TRUOC_MAC_DINH)', "'0'", 1)], r'✗ C'),
  ('BV-DATABASE-KHONG-SEED', [(DB, "['gio_hd_ngung_truoc_phut', '0'], ...CAI_DAT_MOI_GIO_HD]) {", "['gio_hd_ngung_truoc_phut', '0']]) {", 1)], r'✗ C1 '),
  ('VS-CAU-BAO-QUA-DAI', [(HD, "key === 'gio_hd_cau_bao_nghi' && s.length > 300", "key === 'gio_hd_cau_bao_nghi' && s.length > 301", 1)], r'✗ B3 '),
  ('VS-BAO-TRUOC-NHAN-CHU', [(HD, "key === 'gio_hd_bao_truoc_ngay' && !(/^\\d+$/.test(s) && Number(s) <= BAO_TRUOC_TOI_DA)", "key === 'gio_hd_bao_truoc_ngay' && !(Number(s) <= BAO_TRUOC_TOI_DA)", 1)], r'✗ B3 '),
  # ── hợp đồng ──
  ('BV-HOPDONG-KHONG-GHI-BAO-NGHI', [(MD, '"ngay_nghi", "bao_nghi"]', '"ngay_nghi"]', 1)], r'✗ E1 '),
  ('VS-HOPDONG-KHONG-TANG-PHIEN-BAN', [(MD, 'PHIEN_BAN: 27', 'PHIEN_BAN: 26', 1)], r'✗ E1 '),
  # ── A5: màn hình ──
  ('BV-UI-MAT-DONG-CU', [(DL, 'd.ngay ?? d.tu ?? ', 'd.tu ?? ', 1)], r'✗ D1 '),
  ('BV-UI-KHONG-BAO-TU-LON-DEN', [(DL, "    if (d.tu > d.den) return '\"Đến ngày\" phải cùng hoặc sau \"Từ ngày\"';\n", '', 1)], r'✗ D2 '),
  ('VS-UI-DAC-BIET-MO-BANG-DONG', [(DL, 'if (d.mo === d.dong) return', 'if (d.mo === d.dong + "x") return', 1)], r'✗ D2 '),
  ('VS-UI-DAC-BIET-TRUNG-NGAY', [(DL, 'new Set(co.map((d) => d.ngay)).size === co.length ? null :', 'true ? null :', 1)], r'✗ D2 '),
  ('VS-UI-BAO-TRUOC-NGAT-29', [(DL, 'Number(cat(v)) <= BAO_TRUOC_TOI_DA', 'Number(cat(v)) < BAO_TRUOC_TOI_DA', 1)], r'✗ D4 '),
  ('VS-UI-BAO-TRUOC-31', [(DL, 'const BAO_TRUOC_TOI_DA = 30;', 'const BAO_TRUOC_TOI_DA = 31;', 1)], r'✗ D4 '),
  ('BV-MAN-KHONG-BAO-DO', [(MAN, "      baoLoi('Chưa lưu giờ hoạt động được', 'Sửa chỗ báo đỏ rồi bấm Lưu lại.');\n", '', 1)], r'✗ D5 '),
  ('BV-MAN-BO-KHOI-DAC-BIET', [(MAN, '>Ngày giờ đặc biệt</div>', '></div>', 1)], r'✗ D5 '),
  ('BV-MAN-BO-O-BAO-TRUOC', [(MAN, '>Báo trước (ngày)</div>', '></div>', 1)], r'✗ D5 '),
  ('BV-MAN-BO-NHAN-DEN-NGAY', [(MAN, '>Đến ngày\n', '>\n', 1)], r'✗ D5 '),
  # ── vòng sửa 2 (soát lần 2): hàm thuần của màn + ranh tháng / năm + dữ liệu hỏng ──
  ('VS-UI-LUU-CA-DONG-TRONG', [(DL, 'luuNghi = (ds) => ds.filter((d) => !nghiTrong(d)).map(', 'luuNghi = (ds) => ds.map(', 1)], r'✗ D1 dòng chưa điền'),
  ('VS-UI-DAC-BIET-KHONG-BO-DONG-TRONG', [(DL, 'luuDacBiet = (ds) => ds.filter((d) => !dacBietTrong(d)).map(', 'luuDacBiet = (ds) => ds.map(', 1)], r'✗ D3 đặc biệt'),
  ('VS-UI-NGHI-KIEM-CA-DONG-TRONG', [(DL, 'for (const d of ds.filter((x) => !nghiTrong(x))) {', 'for (const d of ds) {', 1)], r'✗ D2 loiNghi / loiDacBiet bỏ qua'),
  ('VS-UI-DAC-BIET-KIEM-CA-DONG-TRONG', [(DL, 'const co = ds.filter((d) => !dacBietTrong(d));', 'const co = ds;', 1)], r'✗ D2 loiNghi / loiDacBiet bỏ qua'),
  ('VS-UI-NGHI-BO-QUA-CHI-CO-LY-DO', [(DL, 'const nghiTrong = (d) => !(d.tu || d.den || cat(d.ly_do));', 'const nghiTrong = (d) => !(d.tu || d.den);', 1)], r'✗ D5 dòng chỉ có LÝ DO'),
  ('VS-UI-DAC-BIET-BO-QUA-CHI-CO-LY-DO', [(DL, 'const dacBietTrong = (d) => !(d.ngay || d.mo || d.dong || cat(d.ly_do));', 'const dacBietTrong = (d) => !(d.ngay || d.mo || d.dong);', 1)], r'✗ D5 dòng chỉ có LÝ DO'),
  ('BV-UI-DEN-KHONG-THEO-TU-DOI', [(DL, '(!d.den || d.den === d.tu)', '(!d.den)', 1)], r'✗ D5 suaDongNghi'),
  ('BV-UI-DEN-KHONG-TU-DIEN', [(DL, '(!d.den || d.den === d.tu)', '(false)', 1)], r'✗ D5 suaDongNghi'),
  ('VS-UI-DEN-LUON-GHI-DE', [(DL, '(!d.den || d.den === d.tu)', '(true)', 1)], r'✗ D5 suaDongNghi'),
  ('VS-UI-NAP-THO-DONG-CU', [(DL, "ngayNghi: docNghi(s.gio_hd_ngay_nghi)", "ngayNghi: docDs(s.gio_hd_ngay_nghi)", 1)], r'✗ D5 nạp'),
  ('VS-UI-NAP-MAC-DINH-BAO-TRUOC-0', [(DL, "const BAO_TRUOC_MAC_DINH = '3';", "const BAO_TRUOC_MAC_DINH = '0';", 1)], r'✗ D5 nạp khi kho'),
  ('VS-UI-LUU-THO-NGHI', [(DL, 'JSON.stringify(luuNghi(ngayNghi))', 'JSON.stringify(ngayNghi)', 1)], r'✗ D5 '),
  ('VS-UI-LUU-THO-DAC-BIET', [(DL, 'JSON.stringify(luuDacBiet(dacBiet))', 'JSON.stringify(dacBiet)', 1)], r'✗ D5 '),
  ('VS-UI-LUU-BAO-TRUOC-KHONG-CAT', [(DL, 'gio_hd_bao_truoc_ngay: cat(baoTruoc)', 'gio_hd_bao_truoc_ngay: baoTruoc', 1)], r'✗ D5 '),
  ('VS-UI-LUU-MAT-CAU-BAO', [(DL, 'gio_hd_cau_bao_nghi: cauBao,', "gio_hd_cau_bao_nghi: '',", 1)], r'✗ D5 '),
  ('VS-UI-LOI-KHONG-TACH-O', [(DL, 'return nghi || db || bt ? { nghi, dacBiet: db, baoTruoc: bt } : null;', 'return nghi || db || bt ? { nghi: nghi || db || bt, dacBiet: null, baoTruoc: null } : null;', 1)], r'✗ D5 loiTruocKhiLuu'),
  ('BV-MAN-KHONG-DUNG-THANLUU', [(MAN, '...thanLuu({ ngayNghi, dacBiet, baoTruoc, cauBao }),', '', 1)], r'✗ D5 màn nối'),
  ('BV-MAN-KHONG-KIEM-TRUOC-KHI-LUU', [(MAN, 'const loiMoi = loiTruocKhiLuu({ ngayNghi, dacBiet, baoTruoc });', 'const loiMoi = null;', 1)], r'✗ D5 màn nối'),
  ('BV-MAN-KHONG-NAP-DAC-BIET', [(MAN, 'setDacBiet(moi.dacBiet);', '', 1)], r'✗ D5 màn nối'),
  ('BV-MAN-KHONG-THEO-DOI-DAC-BIET', [(MAN, 'useThayDoi({ coLich, lich, ngayNghi, dacBiet, baoTruoc, cauBao,', 'useThayDoi({ coLich, lich, ngayNghi, baoTruoc, cauBao,', 1)], r'✗ D5 màn nối'),
  ('BV-MAN-KHONG-SUA-DONG-NGHI', [(MAN, 'suaDongNghi(d, truong, v)', '({ ...d, [truong]: v })', 1)], r'✗ D5 màn nối'),
  ('BV-MAN-KHONG-HIEN-LOI-NGHI', [(MAN, '<LoiO loi={loiO.nghi} />', '', 1)], r'✗ D5 màn: hiện câu lỗi'),
  ('BV-MAN-KHONG-HIEN-LOI-DAC-BIET', [(MAN, '<LoiO loi={loiO.dacBiet} />', '', 1)], r'✗ D5 màn: hiện câu lỗi'),
  ('BV-MAN-KHONG-HIEN-LOI-BAO-TRUOC', [(MAN, '<LoiO loi={loiO.baoTruoc} />', '', 1)], r'✗ D5 màn: hiện câu lỗi'),
  ('VS-GOP-CONG-NGAY-KIEU-CHUOI', [(HD, 'd.tu <= congNgay(cuoi.den, 1)', "d.tu <= cuoi.den.slice(0, 8) + String(+cuoi.den.slice(8) + 1).padStart(2, '0')", 1)], r'✗ A4 '),
  ('VS-GOP-GHI-DE-CAI-DAT', [(HD, 'ky.push({ ...d })', 'ky.push(d)', 1)], r'✗ A4 '),
  ('VS-DAC-BIET-NHAN-KHONG-PHAI-DANH-SACH', [(HD, '!Array.isArray(ds) || !ds.every((d) => dongDacBietDoc(d)', '!ds.every((d) => dongDacBietDoc(d)', 1)], r'✗ B2 từ chối khi không phải danh sách'),
  ('VS-NGHI-NHAN-KHONG-PHAI-DANH-SACH', [(HD, '!Array.isArray(ds) || !ds.every(dongNghiHopLe)', '!ds.every(dongNghiHopLe)', 1)], r'✗ B1 từ chối không phải danh sách'),
  ('VS-DOC-DS-KHONG-PHAI-MANG', [(HD, 'return Array.isArray(v) ? v : [];', 'return v;', 1)], r'✗ B5 '),
  ('VS-DOC-DAC-BIET-PHAN-TU-NULL', [(HD, 'const dongDacBietDoc = (d) => !!d && ', 'const dongDacBietDoc = (d) => ', 1)], r'✗ B[25] '),
  ('VS-CAU-LY-DO-DIEN-KIEU-CHUOI', [(HD, '() => ky.ly_do', 'ky.ly_do', 1)], r'✗ A4 '),
  ('VS-GOP-TACH-KHI-KHAC-LY-DO', [(HD, 'if (cuoi && d.tu <= congNgay(cuoi.den, 1))', 'if (cuoi && d.ly_do === cuoi.ly_do && d.tu <= congNgay(cuoi.den, 1))', 1)], r'✗ A4 '),
  # ── vòng sửa 3 (soát lần 3) ──
  ('VS-CAU-TU-CHI-DIEN-MOT-LAN', [(HD, '.replace(/\\{tu\\}/g,', '.replace(/\\{tu\\}/,', 1)], r'✗ A4 câu dùng \{tu\}'),
  ('VS-CAU-DEN-CHI-DIEN-MOT-LAN', [(HD, '.replace(/\\{den\\}/g,', '.replace(/\\{den\\}/,', 1)], r'✗ A4 câu dùng \{tu\}'),
  ('VS-GOP-SAP-XEP-HOA-DAO-THU-TU', [(HD, '(a.tu < b.tu ? -1 : a.tu > b.tu ? 1 : 0)', '(a.tu <= b.tu ? -1 : 1)', 1)], r'✗ A4 ba dòng CÙNG ngày bắt đầu'),
  ('VS-DAC-BIET-DOC-NHAN-MO-BANG-DONG', [(HD, 'const dongDacBietDoc = (d) => !!d && laNgay(d.ngay) && !loiNgayLich({ mo: d.mo, dong: d.dong });', 'const dongDacBietDoc = (d) => !!d && laNgay(d.ngay) && GIO_HHMM.test(d.mo) && GIO_HHMM.test(d.dong);', 1)], r'✗ A2 dữ liệu đặc biệt nhập tay mo = dong'),
  ('VS-DAC-BIET-DOC-DOI-LY-DO', [(HD, 'const dongDacBietDoc = (d) => !!d && ', "const dongDacBietDoc = (d) => !!d && typeof d.ly_do === 'string' && ", 1)], r'✗ A2 dữ liệu đặc biệt nhập tay THIẾU ly_do'),
  ('VS-UI-LY-DO-KHONG-CAT-KHI-XET-TRONG', [(DL, 'const nghiTrong = (d) => !(d.tu || d.den || cat(d.ly_do));', 'const nghiTrong = (d) => !(d.tu || d.den || d.ly_do);', 1)], r'✗ D5 dòng chỉ có lý do TOÀN KHOẢNG TRẮNG'),
  ('VS-UI-DAC-BIET-LY-DO-KHONG-CAT-KHI-XET-TRONG', [(DL, 'const dacBietTrong = (d) => !(d.ngay || d.mo || d.dong || cat(d.ly_do));', 'const dacBietTrong = (d) => !(d.ngay || d.mo || d.dong || d.ly_do);', 1)], r'✗ D5 dòng chỉ có lý do TOÀN KHOẢNG TRẮNG'),
  ('BV-MAN-KHONG-CHAN-LUU-KHI-CO-LOI', [(MAN, 'if (loiMoi) {', 'if (false) {', 1)], r'✗ D5 màn: có lỗi thì CHẶN lưu'),
  # ── vòng sửa 4 (soát lần 4, lỗi nhẹ) — mẫu bắt neo vào tên ca ──
  ('VS-UI-DAC-BIET-TRUNG-NGAY-TINH-CA-DONG-TRONG', [(DL, 'new Set(co.map((d) => d.ngay)).size === co.length', 'new Set(ds.map((d) => d.ngay)).size === ds.length', 1)], r'✗ D5 HAI dòng đặc biệt trống'),
  ('VS-SO-NGAY-DO-59', [(HD, 'const SO_NGAY_DO = 400;', 'const SO_NGAY_DO = 59;', 1)], r'✗ A1 kỳ nghỉ dài ĐÚNG 60 ngày'),
  ('VS-SO-NGAY-DO-30', [(HD, 'const SO_NGAY_DO = 400;', 'const SO_NGAY_DO = 30;', 1)], r'✗ A1 kỳ nghỉ dài ĐÚNG 60 ngày'),
  ('VS-DONG-THAT-BO-QUA-DAC-BIET', [(HD, 'dong = goc && dongThat(goc, cd);', 'dong = goc && (goc.dacBiet ? goc.dong : dongThat(goc, cd));', 1)], r'✗ A2 đặc biệt đóng 00:00'),
  ('VS-NGHI-PHA-NGAY-TU-CHI-MOT-VE', [(HD, '(d.tu !== undefined || d.den !== undefined)', '(d.tu !== undefined && d.den !== undefined)', 1)], r'✗ B1 từ chối dòng pha \{ ngay, tu \}'),
  ('VS-NGHI-LY-DO-200-CHI-DONG-MOI', [(HD, "typeof d.ly_do === 'string' && d.ly_do.length <= 200 && !(d.ngay !== undefined &&", "typeof d.ly_do === 'string' && (d.ngay !== undefined || d.ly_do.length <= 200) && !(d.ngay !== undefined &&", 1)], r'✗ B1 từ chối lý do 201 ký tự ở dòng CŨ'),
  ('VS-UI-LUU-CHI-DONG-DAU-DAC-BIET', [(DL, 'JSON.stringify(luuDacBiet(dacBiet))', 'JSON.stringify(luuDacBiet(dacBiet).slice(0, 1))', 1)], r'✗ D5 thanLuu NHIỀU dòng'),
  ('VS-UI-LUU-CHI-DONG-DAU-NGHI', [(DL, 'JSON.stringify(luuNghi(ngayNghi))', 'JSON.stringify(luuNghi(ngayNghi).slice(0, 1))', 1)], r'✗ D5 thanLuu NHIỀU dòng'),
  ('VS-CAU-CHI-GOP-DUNG-HAI-DAU-CACH', [(HD, ".replace(/ {2,}/g, ' ').trim()", ".replace(/  /g, ' ').trim()", 1)], r'✗ A4 câu có ba dấu cách liền'),
  ('VS-UI-CAU-LOI-DAC-BIET-DOI-CHO-NGAY-GIO', [(DL, "return 'Mỗi ngày đặc biệt cần chọn ngày';", "return 'Mỗi ngày đặc biệt cần điền đủ giờ mở và giờ đóng';", 1)], r'✗ D2 chữ câu lỗi đúng TỪNG nhánh của loiDacBiet'),
  ('VS-UI-CAU-LOI-DAC-BIET-DOI-CHO-TRUNG', [(DL, "'Mỗi ngày chỉ được một dòng đặc biệt'", "'Mỗi ngày đặc biệt cần chọn ngày'", 1)], r'✗ D2 chữ câu lỗi đúng TỪNG nhánh của loiDacBiet'),
  ('VS-UI-CAU-LOI-NGHI-DOI-CHO', [(DL, "'\"Đến ngày\" phải cùng hoặc sau \"Từ ngày\"'", "'Mỗi kỳ nghỉ cần chọn đủ \"Từ ngày\" và \"Đến ngày\"'", 1)], r'✗ D2 chữ câu lỗi đúng TỪNG nhánh của loiNghi'),
]


def ban_sao(thay, goc=False):
  """Chép server/ + cong_cu/ + client/src/pages/CaiDat + hợp đồng ra thư mục tạm, áp các thay thế (goc=True: đưa về mốc PHIEU). Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_nghile1_')
  for d in ('server', 'cong_cu'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  os.makedirs(os.path.join(tmp, 'client', 'src', 'pages'))
  shutil.copytree(os.path.join(GOC, 'client', 'src', 'pages', 'CaiDat'), os.path.join(tmp, 'client', 'src', 'pages', 'CaiDat'))
  os.makedirs(os.path.join(tmp, 'client', 'src', 'utils'))
  shutil.copy(os.path.join(GOC, 'client', 'src', 'utils', 'ngayVN.js'), os.path.join(tmp, 'client', 'src', 'utils', 'ngayVN.js'))   # gioHoatDongDuLieu.js nhập congNgay
  shutil.copy(os.path.join(GOC, MD), os.path.join(tmp, MD))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  if goc:
    for f in FILE_DOI:
      noi_dung = subprocess.run(['git', 'show', f'{MOC}:{f}'], cwd=GOC, capture_output=True, check=True).stdout
      open(os.path.join(tmp, f), 'wb').write(noi_dung)
    for f in FILE_XOA:
      os.remove(os.path.join(tmp, f))
  for f, cu, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != n:
      return tmp, f'{f}: khớp {s.count(cu)} lần, cần {n} — {cu[:50]!r}'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None


def chay_bai(tmp, bai=BAI):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l) and 'không chạy được' not in l]   # bài sập ≠ BẮT (TOC-DO-1)
    return (ten, 'BẮT', khop[0][:120]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if '--goc' in sys.argv:
    tmp, _ = ban_sao([], goc=True)
    try:
      ma, ra = chay_bai(tmp)
      print(ra.replace(tmp, '<tạm>'))
      print(f'MÃ THOÁT trên code gốc {MOC}: {ma}')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)

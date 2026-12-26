#!/usr/bin/env python3
"""DONVI-1b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DONVI-1b/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DONVI-1b/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/LICH-HO-2/dot_bien.py: chép server/, client/src/, bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DL, DOI, NH, KE, CO, DU = 'server/ho/duLieu.js', 'server/ho/doi.js', 'server/ho/nhip.js', 'server/ho/ket.js', 'server/ho/cong.js', 'server/ho/duong.js'
OR, RF, DM, PK, HB = 'server/routes/orders.js', 'server/routes/refunds.js', 'server/routes/damages.js', 'server/routes/packages.js', 'server/routes/hoaDon.js'
DS, HD, HR, VD, VT = 'server/utils/doiSoat.js', 'server/hoan/duLieu.js', 'server/hoan/duong.js', 'server/viec/duLieu.js', 'server/viec/tinh.js'
HQ, DH, DK, KM = 'client/src/components/hoQuay.js', 'client/src/components/DaiHo.jsx', 'client/src/components/DonHoKhac.jsx', 'client/src/components/KetHo.jsx'
TC, HH, HK, TG = 'client/src/pages/CaiDat/TuyChinhHo.jsx', 'client/src/components/HopHuyDon.jsx', 'client/src/pages/CaiDat/HoKinhDoanh.jsx', 'client/src/tong.css'
M, U = 'cong_cu/thu_DONVI1b.js', 'cong_cu/thu_DONVI1bUI.js'
X, GO = 'cong_cu/thu_DOISOATXULY1.js', 'cong_cu/thu_GOI1.js'   # hai bài CŨ bắt được lỗi của vòng sửa 2
CHEP = [M, U, X, GO]

# (tên, bài thử, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── đổi hộ + nhịp (doi.js, duLieu.js, nhip.js) ──
  ('VS-HO-DOI-KHI-CO-GIO', M, [(DL, '  if (nhip.coGioDo()) return false;\n', '', 1)], r'✗ B1 '),
  ('VS-HO-DOI-KHONG-CAS', M, [(DOI, "WHERE key = ? AND value = ?', [trangThai(sang, now, theo), now, duLieu.KHOA_DANG_BAN, c.dangBanTho]", "WHERE key = ?', [trangThai(sang, now, theo), now, duLieu.KHOA_DANG_BAN]", 1)], r'✗ B11 '),
  ('BV-HO-DOI-KIEM-LAI', M, [(DOI, '      if (d.ho === moi.dangBan?.ho) return { huy: true };   // máy khác vừa đổi xong\n', '', 1)], r'✗ B12 '),
  ('VS-NHIP-HET-76', M, [(NH, 'const NHIP_HET_GIAY = 75;', 'const NHIP_HET_GIAY = 76;', 1)], r'✗ B3b '),
  ('VS-NHAC-SAU-16-PHUT', M, [(NH, 'const CHO_DOI_HO_PHUT = 15;', 'const CHO_DOI_HO_PHUT = 16;', 1)], r'✗ B2 '),
  ('BV-VUA-KHOI-DONG', M, [(DL, 'return nhip.duTuoi() || ', 'return true || ', 1)], r'✗ B8 '),
  ('BV-TRAN-MAY-GIU-GIO', M, [(NH, "([...may].find(([, m]) => !m.coGio) || [...may][0])[0]", '[...may][0][0]', 1)], r'✗ F4b '),
  ('VS-HO-LICH-KHI-DANG-CHO', M, [(DL, 'return await duocDoi(q, now) ? dich : { ho', 'return true ? dich : { ho', 1)], r'✗ B1b '),
  ('VS-KET-HO-CU-KHI-TAT-MAY', M, [(DL, 'return await duocDoi(q, now) ? dich : { ho', 'return false ? dich : { ho', 1)], r'✗ B10 '),
  ('BV-QUAN-MOT-HO', M, [(DOI, '  if (!(await nhieuHo(csdl))) return { nhieu_ho: false };\n', '', 1)], r'✗ A1 '),
  ('BV-LICH-HO-CHUA-CONG', M, [(DU, "  if (thieu) return { loi: { code: 'HO_CHUA_CO_CONG'", "  if (false) return { loi: { code: 'HO_CHUA_CO_CONG'", 1)], r'✗ H1 '),
  ('BV-MAC-DINH-CHUA-CONG', M, [(DU, '.map((x) => x.ho), macDinh].find(', '.map((x) => x.ho)].find(', 1)], r'✗ H1b '),
  ('BV-TUY-CHINH-PIN', M, [(DU, "    if (!(await quaPin(req, res, true))) return undefined;\n    await nk.ghi(req, nkKhoa(k.khoa)", "    await nk.ghi(req, nkKhoa(k.khoa)", 1)], r'✗ F2 '),
  ('BV-TIEN-DAU-KET-SO-NGUYEN', M, [(DU, 'Number.isInteger(tien) && ', '', 1)], r'✗ H5 '),
  # ── két theo hộ (ket.js, doiSoat.js) ──
  ('VS-KET-HO-THEO-DANG-BAN', M, [(DS, "COALESCE((SELECT h.ho_id FROM pos_orders h WHERE h.id = ${cotDon}), 1)", "COALESCE((SELECT d.sang_ho FROM pos_ho_doi d WHERE d.luc <= ${ngay.slice('DATE('.length, -1)} ORDER BY d.id DESC LIMIT 1), 1)", 1)], r'✗ C5 '),
  ('VS-DOI-SOAT-MOT-DUONG-GHI', X, [('client/src/components/DoiSoat.jsx', 'await api.post(url, body);', "await api.post('/reports/doi-soat/ghi', body);", 1)], r'✗ A11i '),
  ('BV-KET-THUC-GOI-PIN', GO, [('client/src/pages/Reports.jsx', ' : undefined, ...pin }', ' : undefined }', 1)], r'✗ B5c '),
  ('BV-KET-LOC-HO', M, [(KE, "['luc >= ? AND ho = ?', [moc, ho]]", "['luc >= ?', [moc]]", 1)], r'✗ C4 '),
  ('BV-KET-LOC-HO-1', M, [(KE, "['(luc < ? OR ho = 1)', [moc]]", "['luc > ?', ['']]", 1)], r'✗ C4 '),
  ('VS-SOKET-MAC-DINH-HO1', M, [(DS, 'nguoi, getNow(), ho]);', 'nguoi, getNow(), ho && 1]);', 1)], r'✗ C7b '),
  ('BV-KET-CHOT-LUC-DEM', M, [(KE, "? g.luc + HET_GIAY : dauNgay(addDaysToDateString(g.ky, 1)));", ': dauNgay(addDaysToDateString(g.ky, 1)));'.replace(': ', '? dauNgay(addDaysToDateString(g.ky, 1)) : ', 1), 1)], r'✗ K'),
  ('VS-KET-DEM-LAI-GIU-MOC-CU', M, [(KE, '(sua ? mocCu : ganNhat)', 'mocCu', 1)], r'✗ K4 '),
  ('BV-MO-KET-MOT-LAN', M, [(KE, " WHERE NOT EXISTS (SELECT 1 FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') AND ${HO} = ?)`,\n  [now.slice(0, 10), so(dauKet[ho]), so(dauKet[ho]), now, ho, ho]", "`,\n  [now.slice(0, 10), so(dauKet[ho]), so(dauKet[ho]), now, ho]", 1)], r'✗ C9 '),
  ('VS-MO-KET-SO-0', M, [(KE, 'so(dauKet[ho]), so(dauKet[ho])', '0, 0', 1)], r'✗ C9 '),
  ('BV-KHAY-CHUA-CO', M, [(DS, 'if (!(await ketHo.hoCoKhay(db.query, d.ky)).has(ho)) throw', 'if (false) throw', 1)], r'✗ C11 '),
  ('BV-KET-SUA-SO-GO-NHAM', M, [(KE, 'xa(lanTruoc.o) <= xa(ganNhat)', 'false', 1)], r'✗ (C2b|K8) '),
  ('BV-KET-CHUA-CAT-TIEN', M, [(KE, '(n !== noi(ganNhat) && goc.findLast((x) => noi(x) === n)) || ', '', 1)], r'✗ K8b '),
  ('VS-KET-LUI-MOT-LAN', M, [(KE, 'goc.findLast(', 'goc.slice(-2).findLast(', 1)], r'✗ K9d '),
  ('BV-KET-BO-MOC-DA-THAY', M, [(KE, '    if (n === noi(o)) goc = goc.filter(', '    if (false) goc = goc.filter(', 1)], r'✗ K9d '),
  ('VS-KET-BO-CA-MOC-DUNG', M, [(KE, ' || x.cac.every((c) => soCua(c) === so(c.g.so_tien))', '', 1)], r'✗ M1c '),
  ('BV-KET-LIEN-TRUOC-LAN-NHAM', M, [(KE, 'xa(lienTruoc) < xa(lanTruoc.o) ? lienTruoc : lanTruoc.o', 'lanTruoc.o', 1)], r'✗ M1b '),
  ('VS-KET-CHI-SO-DAY-DA-GOP', M, [(KE, 'goc.findLast(', 'ganNhat.cac.map((c) => c.o).findLast(', 1)], r'✗ M1 '),
  ('BV-KET-LUU-HAI-LAN', M, [(KE, 'khongCat || ', '', 1)], r'✗ K9c '),
  ('BV-KET-NGAY-CU-MOT-KHAY', M, [(KE, 'motKhay = ky < moc.slice(0, 10)', 'motKhay = false', 1)], r'✗ K16 '),
  ('VS-KET-CHE-DONG-LECH', M, [(KE, 'n !== noi(ganNhat) && goc.findLast(', 'goc.slice(0, -1).findLast(', 1)], r'✗ K8c '),
  ('BV-KET-SUA-KHI-KHONG-CO-TIEN', M, [(KE, 'const sua = t.dong === 0 && (', 'const sua = false && (', 1)], r'✗ (C2b|K8|K9) '),
  ('VS-KET-SUA-KHI-CO-TIEN', M, [(KE, 'const sua = t.dong === 0 && (', 'const sua = true && (', 1)], r'✗ (K1|K8c) '),
  ('VS-KET-SO-VOI-SO-TRUOC-KHI-CAT', M, [(KE, 'xa(lanTruoc.o) <= xa(ganNhat)', 'true', 1)], r'✗ K9b '),
  ('VS-KET-DEM-BU-CHOT-LUC-GO', M, [(KE, 'String(g.luc).slice(0, 10) === g.ky && ', '', 1)], r'✗ K13 '),
  ('BV-KET-CHO-DEM-KHI-CO-TIEN', M, [(KE, "|| k.dong > 0, so_hien_tai", ', so_hien_tai', 1)], r'✗ K3 '),
  ('VS-KET-CHO-DEM-THEO-LUC-RUT', M, [(KE, "cho_dem: k.dem?.loai !== 'ket' || k.dong > 0", 'cho_dem: !demSauRut || k.dong > 0', 1)], r'✗ K2 '),
  ('VS-KET-GHI-KHAY-DANG-BAN', M, [(DS, 'nguoi, getNow(), ho]);', 'nguoi, getNow(), ho && await hoDuLieu.hoLuc(db, getNow())]);', 1)], r'✗ K6 '),
  ('BV-KET-KHAY-CHUA-RO', M, [(DS, 'if (!Number.isInteger(ho)) throw', 'if (false) throw', 1)], r'✗ (C11|K7) '),
  ('BV-KET-SAU-DEM', M, [(KE, 'cuoi && het.dong > 0 ? soHet : null', 'null', 1)], r'✗ K11 '),
  ('BV-NHIP-DAU-GIO-HO-2', M, [(DOI, 'if (r.changes === 1 && d.ho !== 1) await doi(', 'if (false) await doi(', 1)], r'✗ K15 '),
  ('BV-DON-THU-THEO-KHAY', M, [(KE, 'const khay = r.luc < moc ? 1 : Number(r.ho);', 'const khay = 1;', 1)], r'✗ G5 '),
  ('BV-SAO-LUU-DOI-HO', M, [('server/routes/backup.js', "  { name: 'pos_ho_doi',", "  { name: 'pos_ho_kd',", 1)], r'✗ G4 '),
  # ── dòng hộ trên bill ──
  ('VS-BILL-HO-DANG-BAN', M, [(HB, 'await dongHoBill({ query }, o.ho_id)', "await dongHoBill({ query }, await require('../ho/duLieu').hoLuc({ query }, require('../utils/helpers').getNow()))", 1)], r'✗ D4 '),
  ('BV-CONG-TAC-BILL', M, [(DL, '  if (!(await docCauHinh(q)).dongBill) return null;\n', '', 1)], r'✗ D1 '),
  ('BV-BILL-TRAM-IN', M, [('server/utils/hangDoiIn.js', 'await hoaDonCuaQuay(o)', "await require('../routes/hoaDon').dungHoaDon(o)", 1)], r'✗ D4b '),
  # ── cổng đơn hộ khác: mỗi đường một đột biến ──
  ('BV-DON-HO-KHAC-HUY', M, [(OR, 'const ho = await congHo.xacNhanHoDon({ query }, req.params.id, req.user, req.body, req.body?.hoan_ngoai_may != null);', 'const ho = { daXacNhan: true };', 1), (OR, 'thu || hoDaQua ? null', 'true ? null', 1)], r'✗ E1-huỷ'),
  ('BV-DON-HO-KHAC-XOA', M, [(OR, 'const ho = await congHo.xacNhanHoDon({ query }, req.params.id, req.user, req.body);', 'const ho = {};', 1), (OR, 'const chanHo = await congHo.kiemHoDon(tx, order, req.user, ho.daXacNhan);', 'const chanHo = null;', 1)], r'✗ E2-xoá'),
  ('BV-DON-HO-KHAC-DEN', M, [(DM, 'const ho = await congHo.xacNhanHoDon({ query }, order_id, req.user, req.body);', 'const ho = {};', 1), (DM, 'const chanHo = await congHo.kiemHoDon(tx, order, req.user, ho.daXacNhan);', 'const chanHo = null;', 1)], r'✗ E3-đền'),
  ('BV-DON-HO-KHAC-HOAN-THANG', M, [(HR, 'const lamHo = !hoKhac || duocLam(req.user, QT_DON_HO_KHAC);', 'const lamHo = true;', 1), (HD, 'lamThang ? await congHo.kiemHoDon(tx, o, user, true) : null', 'null', 1)], r'✗ E4-hoàn'),
  ('BV-DON-HO-KHAC-HOAN-XIN', M, [(HD, 'user.username, nguoiDuyet, hoKhac ? QT_DON_HO_KHAC : null)', 'user.username, nguoiDuyet)', 1)], r'✗ E4b '),
  ('BV-NGUOI-DUYET-HOAN', M, [(HD, 'user.username, hoKhac ? QT_DON_HO_KHAC : null), ho_khac', 'user.username), ho_khac', 1)], r'✗ E4a'),
  ('BV-DON-HO-KHAC-HOAN-VI-GUI', M, [(RF, 'const ho = await congHo.xacNhanHoDon({ query }, order_id, req.user, req.body);', 'const ho = {};', 1), (RF, 'const chanHo = await congHo.kiemHoDon(tx, order, req.user, ho.daXacNhan);', 'const chanHo = null;', 1)], r'✗ E7-hoàn ví \(gửi\)'),
  ('BV-DON-HO-KHAC-HOAN-VI-DUYET', M, [(RF, 'const ho = await congHo.xacNhanHoDon({ query }, yc?.order_id ?? null, req.user, req.body);', 'const ho = {};', 1), (RF, "await congHo.kiemHoDon(tx, await tx.queryOne('SELECT id, ho_id FROM pos_orders WHERE id = ?', [refund.order_id]), req.user, ho.daXacNhan)", 'null', 1)], r'✗ E7c-hoàn ví \(duyệt\)'),
  ('BV-DON-HO-KHAC-KET-THUC-GOI', M, [(PK, 'const ho = await congHo.xacNhanHoDon({ query }, goi?.order_id ?? null, req.user, req.body);', 'const ho = {};', 1), (PK, "await congHo.kiemHoDon(tx, cp.order_id == null ? null : await tx.queryOne('SELECT id, ho_id FROM pos_orders WHERE id = ?', [cp.order_id]), req.user, ho.daXacNhan)", 'null', 1)], r'✗ E8-kết thúc gói'),
  ('BV-DON-HO-KHAC-XIN-HUY', M, [(VT, "khoaAiDuyet: 'ql', quyenThem: 'qt_don_ho_khac',", "khoaAiDuyet: 'ql',", 1)], r'✗ E9a '),
  ('BV-DON-HO-KHAC-QUYEN', M, [(CO, 'const duoc = duocLam(user, QT_DON_HO_KHAC);', 'const duoc = true;', 2)], r'✗ E1-huỷ'),
  ('VS-HO-KHAC-HOI-NHAM-PIN', M, [(CO, "user?.role === 'owner' ? 'pin' : 'mat_khau'", "'pin'", 1)], r'✗ E1-huỷ'),
  ('BV-DON-HO-KHAC-PIN', M, [(CO, "(!daCoPin && String(pin ?? '').trim() === '')", 'false', 1), (CO, 'const sai = daCoPin ? null : await xacNhanNguoiDuyet(user, body);', 'const sai = null;', 1)], r'✗ E1-huỷ'),
  ('BV-DON-HO-KHAC-TRONG-GIAO-DICH', M, [(CO, 'if (!duoc || daXacNhan !== true) return loiHoKhac(k, duoc, user);', '', 1)], r'✗ E11 '),
  ('VS-HO-KHAC-SO-HO-1', M, [(CO, 'const dangBan = await duLieu.hoLuc(q, getNow());', 'const dangBan = 1;', 1)], r'✗ E1-huỷ'),
  ('BV-NHAT-KY-HO-KHAC', M, [(CO, '  await ghiHoKhac(tx, order.id, k, user.username);\n  return null;', '  return null;', 1)], r'✗ E1c '),
  ('BV-NHAT-KY-DUYET-HOAN', M, [(VD, "    await require('../ho/cong').ghiDuyetTuXa(tx, y.doi_tuong_id, nguoi);", '    void 0;', 1)], r'✗ E4c '),
  ('BV-XIN-HUY-LY-DO-SAN', M, [(VD, 'docLyDoHuy(body, donSan ? LY_DO_DON_SAN : undefined)', 'docLyDoHuy(body)', 1)], r'✗ E9g '),
  ('VS-XIN-HUY-SAN-MAT-BO-DI', M, [(VD, "donSan && body.do_da_pha === 'bo_di' ? 'bo_di' : null", 'null', 1)], r'✗ E9g '),
  ('BV-LOI-LY-DO-SAN', M, [(VD, 'R.docLyDoHuy(thanHuy(y), R.LY_DO_DON_SAN)', 'R.docLyDoHuy(thanHuy(y))', 1)], r'✗ E9h '),
  # ── màn ──
  ('VS-TONG-CHU-MO', U, [(TG, '--nut-tren: #2f76bd;', '--nut-tren: #7fb0dd;', 1)], r'✗ T1 xanh_thien_thanh'),
  ('VS-TONG-DOI-MAU-CANH-BAO', U, [(TG, '--ton-chu: #065a3c;', '--ton-chu: #065a3c; --do: #065a3c;', 1)], r'✗ T2 xanh_ngoc'),
  ('VS-TONG-TAB-KHACH', U, [('client/src/pages/Khach/khach.css', 'linear-gradient(180deg, var(--nut-tren), var(--nut-duoi))', 'linear-gradient(180deg, #c42020, #a51b1b)', 1)], r'✗ T6 '),
  ('BV-DAI-QUAN-MOT-HO', U, [(DH, '  if (!ho.nhieu_ho) return null;\n', '', 1), (DH, 'tenDai(ho.dang_ban.ten)', 'tenDai(ho.dang_ban?.ten)', 1)], r'✗ N1 '),
  ('BV-GO-TONG', U, [(DH, '    return () => { delete document.documentElement.dataset.tong; };\n', '', 1)], r'✗ N6 '),
  ('VS-DAI-VANG-LUON-HIEN', U, [(HQ, 'r?.cho_doi?.qua_tran', 'r?.cho_doi', 1)], r'✗ N3 '),
  ('VS-DAI-LAP-CHU-HO', U, [('client/src/utils/tenHo.js', r'/^hộ kinh doanh(\s|$)/i.test(t) ? t : ', '', 1)], r'✗ N3 '),
  ('BV-NHIP-NOI-DUOI', U, [(HQ, 'chuoi = chuoi.then(async () => {', 'chuoi = Promise.resolve().then(async () => {', 1)], r'✗ N7 '),
  ('BV-NHIP-CHI-KHI-DOI', U, [(HQ, '  if (co === coGio) return;\n', '', 1)], r'✗ N7 '),
  ('VS-NHIP-LOI-VE-MOT-HO', U, [(HQ, "} catch { /* mất mạng", "} catch { dat(CHUA_BIET); /* mất mạng", 1)], r'✗ N5 '),
  ('VS-PIN-DUYET-GUI-NHAM', U, [(DK, 'laChu ? { pin } : { pin_duyet: pin }', '{ pin }', 1)], r'✗ P4 '),
  ('BV-HO-KHAC-DUOC-LAM', U, [(DK, "if (!laHoKhac(e) || !e.ho_khac.duoc_lam) throw e;", 'if (!laHoKhac(e)) throw e;', 1)], r'✗ P5 '),
  ('BV-DONG-O-PIN', U, [(DK, "        setTimeout(() => hong(new Error('Chưa làm gì — bạn đã đóng ô PIN')));\n", '        void hong;\n', 1)], r'✗ P7 '),
  ('VS-DONG-O-PIN-DE-KET-QUA', U, [(DK, "setTimeout(() => hong(new Error('Chưa làm gì — bạn đã đóng ô PIN')));", "hong(new Error('Chưa làm gì — bạn đã đóng ô PIN'));", 1), (DK, 'chay={async (pin) => hoi.xong({', 'chay={async (pin) => setTimeout(hoi.xong, 0, {', 1)], r'✗ P7b '),
  ('BV-NHAC-KHAY', U, [(DK, '(ten && tienMat > 0 ?', '(false ?', 1)], r'✗ P8 '),
  ('BV-HOP-HUY-GUI-DUYET', U, [(HH, '    if (laHoKhac(e) && !e.ho_khac.duoc_lam) setHoXin(e.ho_khac.ten);\n', '', 1)], r'✗ P9 '),
  ('VS-GUI-DUYET-LOAI-CU', U, [(HH, "...(hoXin ? { loai: 'huy_ho_khac' } : {}), ", '', 1)], r'✗ P10 '),
  ('BV-GUI-DUYET-DO-DA-PHA', U, [(HH, 'du && !(cach?.chon_do && !doDaPha);', 'du;', 1)], r'✗ P11 '),
  ('VS-GUI-DUYET-MAT-DO-DA-PHA', U, [(HH, 'thanHuy(doDaPha ? { do_da_pha: doDaPha } : {})', 'thanHuy({})', 1)], r'✗ P12 '),
  ('VS-GUI-DUYET-MAT-CACH-HOAN', U, [(HH, "const than = nhanh === 'hoan_ngoai_may' ? thanHoan({}) :", 'const than =', 1)], r'✗ P14 '),
  ('BV-MAN-GUI-KHAY', U, [(KM, 'khay: k.ho, ', '', 1)], r'✗ K3 '),
  ('BV-MAN-SAU-DEM', U, [(KM, 'k.sau_dem !== null && !rut && ', 'false && ', 1)], r'✗ K9 '),
  ('BV-MAN-SAU-DEM-HAI-LAN', U, [(KM, 'k.sau_dem !== null && !rut && ', 'k.sau_dem !== null && ', 1)], r'✗ K10 '),
  ('BV-MAN-DEM-BU', U, [(KM, 'k.dang_ban || rut || !homNay', 'k.dang_ban || rut', 1)], r'✗ K14 '),
  ('BV-MAN-DA-DEM-TRUOC', U, [(KM, 'const daDemTruoc = rut && !rut.cho_dem && !k.cac_ca.length;', 'const daDemTruoc = false;', 1)], r'✗ K11 '),
  ('BV-MAN-XOA-O-SAU-LUU', U, [(KM, 'if (await luu(soTien, deLai)) setO(TRONG);', 'await luu(soTien, deLai);', 1)], r'✗ K13 '),
  ('BV-KHAY-RUT-CHI-HOM-NAY', U, [(KM, 'const rut = homNay ? ', 'const rut = true ? ', 1)], r'✗ K5 '),
  ('BV-KET-QUYEN-GHI', U, [(KM, '{duocGhi && (k.dang_ban', '{(k.dang_ban', 1)], r'✗ K6 '),
  ('VS-TONG-SAI-HO', U, [(TC, '{ ho: h.id, ...than, pin: p }', '{ ho: 1, ...than, pin: p }', 1)], r'✗ S2 '),
  ('BV-BAO-THIEU-O', U, [(TC, 'd.dong_bill ? d.ho.filter((h) => h.dang_dung && oThieu(h)) : []', '[]', 1)], r'✗ S5 '),
  ('BV-CANH-BAO-CHUYEN-KHOAN', U, [(HK, "    if (r.canh_bao) baoLoi('Hộ này chưa nhận được chuyển khoản', r.canh_bao);\n", '', 1)], r'✗ S7 '),
  ('BV-HOI-GIO-DO', U, [(HK, 'gioDo = (await hoApi.tai()).co_gio_do', 'gioDo = false', 1)], r'✗ S8 '),
  ('BV-DONG-HO-CHI-KHI-GUI', U, [('client/src/utils/hoaDon.js', '...(hd?.quan?.dong_ho ? { dong_ho: hd.quan.dong_ho } : {}),', 'dong_ho: hd?.quan?.dong_ho,', 1)], r'✗ B4 '),
  ('VS-DONG-HO-CAT-CHU', U, [('client/src/components/InvoicePreview.jsx', "{ fontSize: '0.9em', overflowWrap: 'anywhere' }", "{ fontSize: '0.9em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }", 1)], r'✗ B2 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + bài thử ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_donvi1b_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  for f in CHEP:
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}: {goc[:70]}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip()[-160:])
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:4]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-160:]) + ''.join(' | ' + l.strip()[:140] for l in ra.splitlines() if '✗' in l)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in CHEP:
    if not any(d[1] == bai for d in ds): continue
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)

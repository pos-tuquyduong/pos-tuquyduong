#!/usr/bin/env python3
"""MANKHACH-2c — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/MANKHACH-2c/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/MANKHACH-2c/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/MANKHACH-2c/dot_bien.py --goc <commit> <tệp ra> <bài...>
        (bằng chứng ĐỎ: dựng cây code GỐC từ <commit>, đặt bài thử BẢN MỚI lên, chạy từng bài, ghi đầu ra vào <tệp ra>)

Khuôn viec/MANKHACH-2b/dot_bien.py: chép server/ + cong_cu/ + client/src + ban_mau_pos/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao. BẮT = thoát ≠ 0 VÀ có dòng
hỏng (`✗` hoặc `[HỎNG]`) khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile, tarfile, io
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PM, MK, RT = 'server/utils/pinManKhach.js', 'server/utils/manKhach.js', 'server/routes/man-khach.js'
TH, MP, BH = 'client/src/pages/BanHang/tinh.js', 'client/src/pages/BanHang/ManPin.jsx', 'client/src/pages/BanHang/BanHangMoi.jsx'
BP, MT, MG, API = 'client/src/pages/ManKhach/BanPhimPin.jsx', 'client/src/pages/ManKhach/ManThu.jsx', 'client/src/pages/ManKhach/MaGhep.jsx', 'client/src/utils/api.js'
MC, NM = 'client/src/pages/ManKhach/ManChay.jsx', 'server/utils/nhipManKhach.js'
BM = 'ban_mau_pos/ban_mau_pos.html'
B, BB, BQ = 'cong_cu/thu_MANKHACH2c.js', 'ban_mau_pos/thu/thu_mankhach.js', 'cong_cu/thu_QUET2b.js'

DIEU_KIEN_GHI = "if (!R || R.da_lay || R.huy || R.pin || typeof than?.ma_luot !== 'string' || than.ma_luot !== R.ma_luot) {"
HEN = "  R.hen = setTimeout(() => boPin(R), HAN_PIN_GIAY * 1000);\n  R.hen.unref?.();\n"
LAY_KIEM = "if (!R || typeof luot !== 'string' || R.luot !== luot || R.nguoi !== nguoi) return { het: true };"
DONG_KIEM = "if (R && typeof luot === 'string' && R.luot === luot && R.nguoi === nguoi) xoa(quayId);"
P_MOI = "  if (P) return { ...goc, che_do: 'thu', thu: { ...(B?.cach === 'tai_khoan' ? await dungBuocThu(B) : { cach: 'tai_khoan' }), nhap_pin: P } };\n"
CAM_ON = "  if (p && p.trang_thai === 'da_thu' && p.luc_chot && epoch(bay) - epoch(p.luc_chot) <= CAM_ON_GIAY) return { ...goc, che_do: 'cam_on', cam_on: await dungCamOn(p) };\n"
NHAN = "if (viec === 'nhan') { nhan(r.kq.pin); h = setTimeout(sauNhan, nhip * 2); return; }"
CHO_GUI = "    if (dangGui()) { h = setTimeout(sauNhan, nhip); return; }\n"
SONG = "(R.da_lay ? HAN_PIN_GIAY : SONG_GIAY)"
MP_TAY = "const tay = !manKhach || dat || !!nhapTay;"
XN = "disabled={dang || pin.length !== DO_DAI_PIN} onClick={() => gui({ pin })}>Xác nhận</button>"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng hỏng, bài)
DOT_BIEN = [
  # ── máy chủ: utils/pinManKhach.js ──
  ('VS-PIN-RA-TRANG-THAI', [(PM, "da_gui: !!(R.pin || R.da_lay) }", "da_gui: !!(R.pin || R.da_lay), pin: R.pin }", 1)], r'✗ B8 ', B),
  ('VS-LAY-HAI-LAN', [(PM, "  const pin = R.pin;\n  boPin(R);\n", "  const pin = R.pin;\n", 1)], r'✗ B2 ', B),
  ('VS-KHONG-KIEM-LUOT', [(PM, LAY_KIEM, LAY_KIEM.replace("R.luot !== luot || ", ''), 1)], r'✗ B5 ', B),
  ('VS-KHONG-KIEM-NGUOI', [(PM, LAY_KIEM, LAY_KIEM.replace(" || R.nguoi !== nguoi", ''), 1)], r'✗ G6 ', B),
  ('VS-DONG-KHONG-KIEM-LUOT', [(PM, DONG_KIEM, DONG_KIEM.replace("R.luot === luot && ", ''), 1)], r'✗ G9 ', B),
  ('VS-DONG-KHONG-KIEM-NGUOI', [(PM, DONG_KIEM, DONG_KIEM.replace(" && R.nguoi === nguoi", ''), 1)], r'✗ G6b ', B),
  ('VS-QUAY-TU-MA-LUOT', [(PM, "  const R = laySong(may.quay_id);\n", "  const R = [...boNhoPin.keys()].map(laySong).find((x) => x && x.ma_luot === than?.ma_luot);\n", 1)], r'✗ B4 ', B),
  ('VS-KHONG-KIEM-MA-LUOT', [(PM, DIEU_KIEN_GHI, DIEU_KIEN_GHI.replace(" || typeof than?.ma_luot !== 'string' || than.ma_luot !== R.ma_luot", ''), 1)], r'✗ G7 ', B),
  ('VS-GHI-DE', [(PM, DIEU_KIEN_GHI, DIEU_KIEN_GHI.replace(" || R.pin", ''), 1)], r'✗ B13 ', B),
  ('VS-HUY-SAU-PIN', [(PM, "  const R = laySong(may.quay_id);\n",
                       "  const R = laySong(may.quay_id);\n  if (R && than?.huy === true && than.ma_luot === R.ma_luot) { R.huy = true; return { ok: true }; }\n", 1)], r'✗ G3 ', B),
  ('VS-TRA-PIN-CHO-MAN', [(PM, "  R.hen.unref?.();\n  return { ok: true };", "  R.hen.unref?.();\n  return { ok: true, pin: R.pin };", 1)], r'✗ B1a ', B),
  ('VS-KHONG-KIEM-DANG', [(PM, " || !DANG_PIN.test(than.pin)", '', 1)], r'✗ B12 ', B),
  ('BV-KHONG-NHIP-CHAM', [(PM, "  if (chamQuaNhanh(may.id)) return loi(429, 'CHAM_QUA_NHANH', 'Chạm chậm lại một chút');\n", '', 1)], r'✗ B14 ', B),
  ('VS-NHIP-CHAM-NOI', [(NM, "< NHIP_CHAM_MS) return true;", "< 0) return true;", 1)], r'✗ B14 ', B),
  ('VS-LOG-PIN', [(PM, "  R.pin = than.pin;\n", "  R.pin = than.pin;\n  console.log('PIN man khach', than.pin);\n", 1)], r'✗ B8c ', B),
  ('BV-KHONG-HEN-GIO-XOA', [(PM, HEN, '', 1)], r'✗ B3a ', B),
  ('VS-HUY-KHONG-VE', [(PM, "if (R.huy) { xoa(quayId); return { huy: true }; }", "if (R.huy) { xoa(quayId); return { het: true }; }", 1)], r'✗ C4b ', B),
  ('VS-R-SONG-MAI', [(PM, "if (R && bayMs() - R.luc > " + SONG + " * 1000) {", "if (false) {", 1)], r'✗ F3 ', B),
  ('VS-DA-LAY-CHET-SOM', [(PM, SONG, "SONG_GIAY", 1)], r'✗ C5c ', B),
  ('VS-DA-LAY-SONG-MAI', [(PM, SONG, "(R.da_lay ? 1e9 : SONG_GIAY)", 1)], r'✗ C5c ', B),
  ('BV-QUAY-KHONG-CHO', [(PM, "typeof quayId !== 'string' || !await queryOne('SELECT id FROM pos_man_khach_quay WHERE id = ?', [quayId])", "typeof quayId !== 'string'", 1)], r'✗ B7c ', B),
  ('VS-BUOC-LA', [(PM, "if (!BUOC.includes(buoc))", "if (!buoc)", 1)], r'✗ B7b ', B),
  ('VS-LAI-MAT', [(PM, "lai: lai === true,", "lai: false,", 1)], r'✗ G1d ', B),
  # ── máy chủ: routes/man-khach.js · utils/manKhach.js (thứ tự trạng thái) ──
  ('BV-KHONG-NO-STORE', [(RT, "res.set('Cache-Control', 'no-store'); ", '', 1)], r'✗ B1 ', B),
  ('BV-KHONG-KHOA-MAN', [(RT, "router.post('/pin', canKhoaMan, bao(", "router.post('/pin', bao(", 1)], r'✗ B6 ', B),
  ('BV-QUAY-KHONG-JWT', [(RT, "router.post('/quay/pin-lay', authenticate, ", "router.post('/quay/pin-lay', ", 1)], r'✗ B7 ', B),
  ('VS-QUAY-SAI-NGUOI', [(RT, "pinMk.layPin(req.body?.quay_id, req.body?.luot, req.user.username)", "pinMk.layPin(req.body?.quay_id, req.body?.luot, req.body?.nguoi)", 1)], r'✗ B1 ', B),
  ('BV-PIN-TRANG-THAI', [(MK, P_MOI, '', 1)], r'✗ A1c ', B),
  ('VS-CAM-ON-THANG', [(MK, P_MOI + CAM_ON, CAM_ON + P_MOI, 1)], r'✗ F1 ', B),
  ('VS-R-CHE-QR', [(MK, "  if (dangThu) {\n", "  if (trangThaiPin(quayId)) return { ...goc, che_do: 'thu', thu: { cach: 'tai_khoan', nhap_pin: trangThaiPin(quayId) } };\n  if (dangThu) {\n", 1)],
   r'✗ G5 ', B),
  # ── quầy: tinh.js (vòng chờ) ──
  ('VS-HUY-KHI-GUI', [(TH, "if (r.kq.huy) return dangGui ? 'cho' : 'huy';", "if (r.kq.huy) return 'huy';", 1)], r'✗ G4 ', B),
  ('VS-MAT-MANG-CHO', [(TH, "  if (!r || r.mang || r.loi", "  if (r?.mang) return 'cho';\n  if (!r || r.mang || r.loi", 1)], r'✗ A4 ', B),
  ('VS-LAN-KHONG-TANG', [(TH, "lan: (truoc?.lan || 0) + 1", "lan: 1", 1)], r'✗ G1 ', B),
  ('BV-NHAN-KHONG-MO-LAI', [(TH, NHAN, "if (viec === 'nhan') { nhan(r.kq.pin); return; }", 1)], r'✗ G8 ', B),
  ('VS-NHAN-MO-LAI-KHI-GUI', [(TH, CHO_GUI, "", 1)], r'✗ A6b ', B),
  ('BV-DUNG-KHONG-DONG', [(TH, "return () => { dung = true; clearTimeout(h); dong(); };", "return () => { dung = true; clearTimeout(h); };", 1)], r'✗ A5 ', B),
  ('VS-TAY-MAT-KHI-DUNG-LAI', [(TH, "tay: !!(truoc?.tay || moi.tay), ", "", 1)], r'✗ G10 ', B),
  ('VS-MO-LAI-GIU-LAI', [(TH, "laiNay = false; dong(); mo();", "dong(); mo();", 1)], r'✗ G11 ', B),
  ('VS-HUY-THANH-TAY', [(TH, "if (viec === 'huy') { luot = null; huy(); return; }", "if (viec === 'huy') { luot = null; tay(); return; }", 1)], r'✗ C4 ', B),
  # ── quầy: ManPin.jsx · BanHangMoi.jsx · MaGhep.jsx · api.js ──
  ('BV-MANPIN-KHONG-CHO', [(MP, MP_TAY, "const tay = true;", 1)], r'✗ A2 ', B),
  ('VS-DAT-O-MAN-KHACH', [(MP, MP_TAY, "const tay = !manKhach || !!nhapTay;", 1)], r'✗ A3b ', B),
  # ── vòng soát 1: chỗ nối ManPin (React giả chạy hiệu ứng) · giữ nhập tay · ManThu → ManChay → api ──
  ('BV-MANPIN-KHONG-HIEU-UNG', [(MP, "useEffect(() => (tay ? undefined", "useEffect(() => (true ? undefined", 1)], r'✗ M1 ', B),
  ('VS-NHAN-THANH-BO', [(MP, "nhan: (p) => moi.current.onXong(p)", "nhan: (p) => moi.current.onBo(p)", 1)], r'✗ M1 ', B),
  ('VS-HUY-KHONG-BO', [(MP, "huy: () => moi.current.onBo()", "huy: () => {}", 1)], r'✗ M2 ', B),
  ('BV-TAY-KHONG-BAO-CHA', [(MP, "const chonTay = () => moi.current.onTay();", "const chonTay = () => {};", 1)], r'✗ M3 ', B),
  ('BV-BAT-DAU-TAY', [(MP, MP_TAY, "const tay = !manKhach || dat;", 1)], r'✗ M4 ', B),
  ('BV-NUT-TAY-KHONG-NOI', [(MP, "onClick={chonTay}>Nhập trên máy này</button>", "onClick={() => {}}>Nhập trên máy này</button>", 1)], r'✗ M5 ', B),
  ('BV-BH-KHONG-NHO-TAY', [(BH, "nhapTay={!!hoiPin.tay} ", "", 1)], r'✗ G12 ', B),
  ('BV-DAT-KHONG-TAY', [(BH, ", sai: false, tay: true }));", ", sai: false }));", 1)], r'✗ G12 ', B),
  # ── vòng soát 2: vòng đời ManPin (deps, hàm dọn) · vế "hỏi đều thì sống" · huỷ thôi phím ngay · bước mẹ không mang sai · key bàn phím ──
  ('VS-HIEU-UNG-DEPS-RONG', [(MP, "})), [tay]);", "})), []);", 1)], r'✗ M5 ', B),
  ('BV-KHONG-TRA-HAM-DUNG', [(MP, "useEffect(() => (tay ? undefined", "useEffect(() => void (tay ? undefined", 1)], r'✗ M6 ', B),
  ('BV-LAY-KHONG-LAM-MOI', [(PM, "  R.luc = bayMs();\n  if (R.huy)", "  if (R.huy)", 1)], r'✗ F3c ', B),
  ('VS-HUY-VAN-PHIM', [(PM, "return R && !R.huy ? {", "return R ? {", 1)], r'✗ C4c ', B),
  ('VS-ME-MANG-SAI', [(BH, "i: hoiPin.i + 1, da, loi: '', sai: false }", "i: hoiPin.i + 1, da, loi: '' }", 1)], r'✗ G2b ', B),
  ('BV-BANPHIM-KHONG-KEY', [(MT, "<BanPhimPin key={thu.nhap_pin.ma_luot} ", "<BanPhimPin ", 1)], r'✗ W1b ', B),
  # ── vòng soát 3: không treo sau thu hỏng · lượt mở muộn · dây dangGui của ManPin · deps thừa ──
  ('VS-HEN-MOT-LAN', [(TH, CHO_GUI, "    if (dangGui()) return;\n", 1)], r'✗ G13 ', B),
  ('BV-MO-SAU-DUNG-KHONG-DONG', [(TH, "if (dung) { if (l) mk.dongPin(l); return; }", "if (dung) return;", 1)], r'✗ A5b ', B),
  ('VS-DANGGUI-CU', [(MP, "dangGui: () => moi.current.dangGui", "dangGui: () => dangGui", 1)], r'✗ M7 ', B),
  ('VS-MOI-CHI-LAN-DAU', [(MP, "  moi.current = { onXong, onBo, onTay, dangGui };", "  if (!moi.current.onXong) moi.current = { onXong, onBo, onTay, dangGui };", 1)], r'✗ M7 ', B),
  ('VS-DEPS-THUA', [(MP, "})), [tay]);", "})), [tay, manKhach]);", 1)], r'✗ M8 ', B),
  ('VS-MANTHU-KHONG-NOI', [(MT, "onGui={onGuiPin}", "onGui={async () => {}}", 1)], r'✗ W1 ', B),
  ('BV-MANCHAY-KHONG-GUI', [(MC, "try { await manKhachApi.guiPin(khoa, than); }", "try { await 0; }", 1)], r'✗ W2 ', B),
  ('BV-MANCHAY-MAT-QUYEN', [(MC, "try { await manKhachApi.guiPin(khoa, than); } catch (e) {\n      if (MA_MAT_QUYEN.includes(e.code)) { matQuyen.current(); return; }\n",
                             "try { await manKhachApi.guiPin(khoa, than); } catch (e) {\n", 1)], r'✗ W3 ', B),
  ('BV-KEY-KHONG-LAN', [(BH, "key={`${hoiPin.kieu}-${hoiPin.i}-${hoiPin.lan}`}", "key={`${hoiPin.kieu}-${hoiPin.i}-${hoiPin.loi}`}", 1)], r'✗ G1b ', B),
  ('VS-LAI-SUY-TU-LOI', [(BH, "lai={!!hoiPin.sai}", "lai={!!hoiPin.loi}", 1)], r'✗ G2 ', B),
  ('VS-MAN-KHACH-KHI-KHONG-GHEP', [(BH, "manKhach={coManKhach ? manKhach : null}", "manKhach={manKhach}", 1)], r'✗ F2b ', B),
  ('VS-PIN-TRONG-DUONG', [(API, "guiPin: (khoa, than) => api.request('/man-khach/pin', { method: 'POST', body: JSON.stringify(than), ...tieuDeKhoa(khoa) })",
                           "guiPin: (khoa, than) => api.request(`/man-khach/pin?pin=${than.pin}`, { method: 'POST', body: JSON.stringify(than), ...tieuDeKhoa(khoa) })", 1)],
   r'✗ B8b ', B),
  ('BV-MAGHEP-TRA-PIN', [(MG, "baoThu, moPin, layPin, dongPin };", "baoThu };", 1)], r'✗ N2 ', BQ),   # dòng return do thu_QUET2b N2 canh
  # ── màn khách: BanPhimPin.jsx · ManThu.jsx ──
  ('BV-KHONG-BAN-PHIM', [(MT, "        {thu.nhap_pin\n          ? <BanPhimPin", "        {false\n          ? <BanPhimPin", 1)], r'✗ A1b/C1 ', B),
  ('VS-PHIM-XAO', [(BP, "const PHIM = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];", "const PHIM = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];", 1)], r'✗ A1b/C1 ', B),
  ('VS-TU-GUI', [(BP, XN, XN.replace("disabled={dang || pin.length !== DO_DAI_PIN}", "disabled={dang}"), 1)], r'✗ C3 ', B),
  ('VS-HIEN-SO-GO', [(BP, "{'●'.repeat(pin.length) || ' '}", "{pin || ' '}", 1)], r'✗ C2 ', B),
  ('VS-NHAN-ME', [(BP, "p.buoc === 'me' ? 'Mời nhập PIN tài khoản mẹ'", "p.buoc === 'mẹ' ? 'Mời nhập PIN tài khoản mẹ'", 1)], r'✗ F2 ', B),
  ('BV-LAI-KHONG-HIEN', [(BP, "{p.lai && ", "{false && ", 1)], r'✗ G1c ', B),
  ('VS-DA-GUI-VAN-PHIM', [(BP, "if (p.da_gui) return", "if (false) return", 1)], r'✗ C5 ', B),
  ('VS-HUY-SAI-THAN', [(BP, "gui({ huy: true })", "gui({ huy: 1 })", 1)], r'✗ C2b ', B),
  ('VS-LUU-MAY', [(BP, "const PHIM = [", "const luuMay = (p) => localStorage.setItem('mk_pin', p);\nconst PHIM = [", 1)], r'✗ C8 ', B),
  ('VS-TONG-0', [(MT, "{thu.tong != null && <HoaDon", "{true && <HoaDon", 1)], r'✗ C7 ', B),
  # ── bản mẫu: khung Màn khách ──
  ('VS-BM-PHIM-XAO', [(BM, "'1234567890'.split('')", "'0123456789'.split('')", 1)], r'\[HỎNG\] quầy hỏi PIN', BB),
  ('VS-BM-TU-GUI', [(BM, "${m.pin.length===4?'':'disabled'}", "", 1)], r'\[HỎNG\] gõ 3 số', BB),
  ('VS-BM-HIEN-SO', [(BM, "${'●'.repeat(m.pin.length)||'&nbsp;'}", "${m.pin||'&nbsp;'}", 1)], r'\[HỎNG\] gõ 3 số', BB),
  ('VS-BM-GUI-VAN-PHIM', [(BM, "dau+(m.gui?'<div class=\"mk-to\">Đang kiểm tra PIN…</div>'", "dau+(false?'<div class=\"mk-to\">Đang kiểm tra PIN…</div>'", 1)], r'\[HỎNG\] bấm Xác nhận', BB),
  ('BV-BM-HUY', [(BM, "function mkHuyPin(){ S.mkPin=null; ve(); }", "function mkHuyPin(){ ve(); }", 1)], r'\[HỎNG\] khách bấm Huỷ', BB),
  ('BV-BM-TAY', [(BM, "function mkNhapTay(){ S.mkPin=null; ve(); }", "function mkNhapTay(){ ve(); }", 1)], r'\[HỎNG\] "Nhập trên máy này"', BB),
  ('BV-BM-DAT-LAI', [(BM, "Object.assign(S,{mkPin:null,kenh:null,", "Object.assign(S,{kenh:null,", 1)], r'\[HỎNG\] đặt lại quầy', BB),
  ('VS-BM-ME-TEN', [(BM, "m.buoc==='me'?'Mời nhập PIN tài khoản mẹ'", "m.buoc==='me'?'Mời '+S.khach.ten+' nhập PIN tài khoản mẹ'", 1)], r'\[HỎNG\] bước mẹ', BB),
  ('BV-BM-IN-KHONG-XOA', [(BM, "  S.gio=[]; S.mkPin=null; S.buoc='chon';", "  S.gio=[]; S.buoc='chon';", 1)], r'\[HỎNG\] In xong', BB),
  ('BV-BM-DONG-QUAY', [(BM, "Quầy: Đang chờ khách nhập PIN trên màn khách · ", "Quầy: ", 1)], r'\[HỎNG\] khung có dòng quầy', BB),
]


def _dung_cay(tmp, nguon):
  """nguon = None (cây làm việc) | tarfile của một commit."""
  for d in ('server', 'cong_cu', 'ban_mau_pos'):
    if nguon is None:
      shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  if nguon is None:
    shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
    shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho tinh.js
  else:
    nguon.extractall(tmp)
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src + ban_mau_pos/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_mankhach2c_')
  _dung_cay(tmp, None)
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l or '[HỎNG]' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def goc_do(commit, ra_tep, bai_ds):
  """Bằng chứng đỏ: cây code của <commit> + bài thử BẢN MỚI (cây làm việc) → chạy từng bài, ghi nguyên đầu ra."""
  tar = subprocess.run(['git', '-C', GOC, 'archive', commit, 'server', 'cong_cu', 'ban_mau_pos', 'client/src', 'client/package.json'],
                       capture_output=True, check=True).stdout
  tmp = tempfile.mkdtemp(prefix='goc_mankhach2c_')
  try:
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
      _dung_cay(tmp, t)
    for bai in bai_ds:
      shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    with open(ra_tep, 'w', encoding='utf-8') as f:
      for bai in bai_ds:
        ma, ra = chay_bai(tmp, bai)
        f.write(f'===== {bai} trên code GỐC {commit} (bài bản mới) — mã thoát {ma} =====\n{ra}\n')
        print(f'{bai}: mã thoát {ma} · ' + (re.findall(r'\d+ đạt · \d+ hỏng', ra) or ['không dòng tổng'])[-1])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if sys.argv[1:2] == ['--goc']:
    goc_do(sys.argv[2], sys.argv[3], sys.argv[4:]); sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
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

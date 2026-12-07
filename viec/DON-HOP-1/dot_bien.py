#!/usr/bin/env python3
"""DON-HOP-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá), kèm đối chứng K5 (đổi vô hại → bài PHẢI xanh). Chạy ở GỐC kho:
    python3 viec/DON-HOP-1/dot_bien.py [tên...]        (không tên = chạy hết; ĐỐI CHỨNG trước: bản chưa đột biến phải XANH)
    python3 viec/DON-HOP-1/dot_bien.py --liet-ke       (chỉ in danh sách)
    python3 viec/DON-HOP-1/dot_bien.py --cay-goc <sha> (bằng chứng ĐỎ: cây của commit sha — dist + client/src + bộ kiểm — chạy bài thử HIỆN TẠI)

Khuôn viec/DT-DINH-1/dot_bien.py: chép client/dist + cả cây client/src + bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — không nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_DONHOP1.js --goc <bản sao>` (có --goc thì phần D — Chromium — không chạy; A / B / C / E bắt).
File css build có tên băm → đọc từ dist/index.html ('CSS' bên dưới).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không có dòng SỐ CA) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng client/ thật, server/, data/.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_DONHOP1.js'
KT = 'kiem_tra_truoc_khi_giao.js'
OR = 'client/src/pages/Orders.jsx'
HD = 'client/src/utils/hoaDon.js'

NAV = 'padding:0 0 env(safe-area-inset-bottom);z-index:45;'
NUT_HOP = "{huyDuoc(deleteOrder) && !loiXoa && <button style={nutMoHuy} onClick={moHuyTuHopXoa}>Mở Huỷ đơn</button>}"
NUT_LOI = "{huyDuoc(deleteOrder) && <button style={nutMoHuy} onClick={moHuyTuHopXoa}>Mở Huỷ đơn</button>}"
CATCH = "if (err?.code === 'DON_GIAO_DA_GOI_XE') setLoiXoa(lyDoLoi(err));"
GOC_PHI = "(Number(tien.phi_giao) || 0) + giamShip + giamAha"
TU_DOC = "const { goc: phiGoc, giamAha, giamShip } = phiGiaoCuaHoaDon(hd);"
MODAL = 'max-width:500px;max-height:90vh;max-height:90dvh;overflow-y:auto;'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗ — None = đối chứng ngược, bài phải XANH)
DOT_BIEN = [
  # ── A1 · thanh dưới / lớp phủ (CSS đã build) ──
  ('BV-nav-lai-1000', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:1000;', 1)], r'✗ A1a '),
  ('VS-nav-1001-tren-hop', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:1001;', 1)], r'✗ A1a '),
  ('VS-nav-9600-tren-hop-pin', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:9600;', 1)], r'✗ A1a '),
  ('VS-nav-55-tren-hop-gh-kho', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:55;', 1)], r'✗ A1a '),
  ('VS-nav-50-bang-gh-nen', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:50;', 1)], r'✗ A1a '),
  ('VS-nav-tut-bang-dai-gio-40', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:40;', 1)], r'✗ A1g '),
  ('VS-nav-tut-duoi-the-20', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:20;', 1)], r'✗ A1b '),
  ('VS-lop-phu-ha-44-duoi-nav', [('CSS', 'backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:1000}', 'backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:44}', 1)], r'✗ A1a '),
  ('VS-hop-pin-tut-duoi-hop', [('CSS', '.hoi-pin-nen{position:fixed;inset:0;z-index:9500', '.hoi-pin-nen{position:fixed;inset:0;z-index:990', 1)], r'✗ A1g '),
  ('BV-bo-dvh-modal', [('CSS', MODAL, 'max-width:500px;max-height:90vh;overflow-y:auto;', 1)], r'✗ A1d '),
  ('VS-dvh-dung-truoc-vh', [('CSS', MODAL, 'max-width:500px;max-height:90dvh;max-height:90vh;overflow-y:auto;', 1)], r'✗ A1d '),
  ('VS-modal-chi-dvh-khong-du-phong', [('CSS', MODAL, 'max-width:500px;max-height:90dvh;overflow-y:auto;', 1)], r'✗ A1d '),
  ('BV-bo-lop-hop-vua-man', [('CSS', '.hop-vua-man{max-height:90vh;max-height:90dvh}', '', 1)], r'✗ A1e '),
  ('VS-hop-vua-man-thieu-dvh', [('CSS', '.hop-vua-man{max-height:90vh;max-height:90dvh}', '.hop-vua-man{max-height:90vh}', 1)], r'✗ A1e '),
  ('VS-hop-vua-man-dvh-truoc', [('CSS', '.hop-vua-man{max-height:90vh;max-height:90dvh}', '.hop-vua-man{max-height:90dvh;max-height:90vh}', 1)], r'✗ A1e '),
  ('VS-lop-noi-thanh-luu-ha-100', [('CSS', '.thanh-luu{position:fixed;left:0;right:0;bottom:0;z-index:9000;', '.thanh-luu{position:fixed;left:0;right:0;bottom:0;z-index:100;', 1)], r'✗ A1b '),
  ('VS-noi-dung-song-z-100',[('CSS', NAV, NAV, 1), ('CSS', '.bottom-nav{display:none}', '.bottom-nav{display:none}.main-content{position:relative;z-index:100}', 1)], r'✗ A1b '),
  # ── A1 · Orders.jsx ──
  ('VS-hop-xoa-z-44-duoi-nav', [(OR, "zIndex: 1000, padding: '1rem' }}\n          onClick={() => setShowDeleteModal(false)}>", "zIndex: 44, padding: '1rem' }}\n          onClick={() => setShowDeleteModal(false)}>", 1)], r'✗ A1c '),
  ('BV-bo-lop-hop-chi-tiet', [(OR, '<div className="hop-vua-man" style={{\n            background: \'white\',', "<div style={{\n            background: 'white',", 1)], r'✗ A1f '),
  ('VS-them-lai-maxheight-90vh', [(OR, '<div className="hop-vua-man" style={{ background: \'white\', borderRadius: \'12px\', width: \'100%\', maxWidth: \'450px\', overflow: \'auto\' }}>',
                                   '<div style={{ background: \'white\', borderRadius: \'12px\', width: \'100%\', maxWidth: \'450px\', maxHeight: \'90vh\', overflow: \'auto\' }}>', 1)], r'✗ A1f '),
  # ── A2 · vị từ huyDuoc ──
  ('BV-vi-tu-chep-bieu-thuc', [(OR, '{huyDuoc(selectedOrder) && (', "{selectedOrder.status === 'completed' && !laDonNap(selectedOrder) && hienNutHuy(user, hasPermission, selectedOrder.created_at) && (", 1)], r'✗ B1 '),
  ('VS-vi-tu-bo-don-nap', [(OR, '!laDonNap(o) && ', '', 1)], r'✗ B2h '),
  ('VS-vi-tu-bo-hoan-tat', [(OR, "o?.status === 'completed' && ", '', 1)], r'✗ B2g '),
  ('VS-vi-tu-bo-luat-ngay', [(OR, 'hienNutHuy(user, hasPermission, o.created_at)', 'hasPermission(\'cancel_order\')', 1)], r'✗ B1 '),
  ('VS-don-nap-chi-theo-items', [(OR, 'Number(don?.la_don_nap) > 0 || ', '', 1)], r'✗ B2i '),
  ('VS-la-don-nap-chuoi-0-la-dung', [(OR, 'Number(don?.la_don_nap) > 0 || ', 'don?.la_don_nap || ', 1)], r'✗ B2d '),
  ('VS-vi-tu-chan-oan-don-thuong', [(OR, "o?.status === 'completed' && ", "o?.status === 'completed' && o?.la_don_nap === undefined && ", 1)], r'✗ B2c '),
  # ── A2 · hộp Xoá hẳn ──
  ('BV-bo-nut-mo-huy-khung-xoa', [(OR, NUT_HOP, '', 1)], r'✗ B3 '),
  ('BV-bo-nut-mo-huy-khung-loi', [(OR, NUT_LOI, '', 1)], r'✗ B3 '),
  ('VS-nut-khung-xoa-khong-dieu-kien', [(OR, NUT_HOP, NUT_HOP.replace('huyDuoc(deleteOrder) && ', ''), 1)], r'✗ B3 '),
  ('VS-nut-khung-loi-khong-dieu-kien', [(OR, NUT_LOI, NUT_LOI.replace('huyDuoc(deleteOrder) && ', ''), 1)], r'✗ B3 '),
  ('BV-nut-khong-mo-huy-don', [(OR, 'setShowDeleteModal(false); setHuyDon(deleteOrder);', 'setShowDeleteModal(false);', 1)], r'✗ B3b '),
  ('VS-nut-mo-huy-sai-don', [(OR, 'setShowDeleteModal(false); setHuyDon(deleteOrder);', 'setShowDeleteModal(false); setHuyDon(selectedOrder);', 1)], r'✗ B3b '),
  ('BV-bo-loi-trong-hop', [(OR, CATCH + "   // DON-HOP-1: lời lỗi + nút Mở Huỷ đơn nằm trong hộp (thông báo nổi bị hộp tối che)\n      else baoLoiTu", 'baoLoiTu', 1)], r'✗ B4 '),
  ('VS-loi-khac-bi-nuot', [(OR, "      else baoLoiTu('xóa đơn', err);", '', 1)], r'✗ B4 '),
  ('VS-loi-bat-sai-ma', [(OR, CATCH, "if (err?.code === 'LOI_KHAC') setLoiXoa(lyDoLoi(err));", 1)], r'✗ B4 '),
  # ── A3 · phiGiaoCuaHoaDon + dungHoaDon ──
  ('VS-phi-goc-thieu-giam-aha', [(HD, GOC_PHI, '(Number(tien.phi_giao) || 0) + giamShip', 1)], r'✗ C1b '),
  ('VS-phi-goc-thieu-giam-ship', [(HD, GOC_PHI, '(Number(tien.phi_giao) || 0) + giamAha', 1)], r'✗ C1b '),
  ('VS-phi-goc-chi-phan-khach-tra', [(HD, GOC_PHI, '(Number(tien.phi_giao) || 0)', 1)], r'✗ C1b '),
  ('VS-phi-goc-cong-doi', [(HD, GOC_PHI, '(Number(tien.phi_giao) || 0) + giamShip + giamAha + giamShip', 1)], r'✗ C1b '),
  ('VS-giam-aha-khong-chan-am', [(HD, 'Math.max(0, Number(hd?.giao?.giam_aha) || 0)', 'Number(hd?.giao?.giam_aha) || 0', 1)], r'✗ C1d '),
  ('VS-giam-ship-khong-ep-so', [(HD, 'Math.max(0, Number(tien.giam_ship) || 0)', 'tien.giam_ship || 0', 1)], r'✗ C1d '),
  ('BV-dung-hoa-don-tu-tinh-lai', [(HD, TU_DOC, "const giamShip = Math.max(0, Number(tien.giam_ship) || 0), giamAha = Math.max(0, Number(hd?.giao?.giam_aha) || 0), phiGoc = (tien.phi_giao || 0) + giamShip + giamAha;", 1)], r'✗ C4 '),
  ('VS-to-in-bo-dong-phi-khi-khach-tra-0', [(HD, "if (phiGoc > 0 && hien('phi_giao'))", "if (tien.phi_giao > 0 && hien('phi_giao'))", 1)], r'✗ C3c '),
  ('VS-to-in-bo-dong-ma-ahamove', [(HD, "if (giamAha > 0 && hien('phi_giao'))", "if (false && hien('phi_giao'))", 1)], r'✗ C3 '),
  # ── A3 · Orders.jsx ──
  ('BV-bo-goi-hoa-don-api', [(OR, 'hoaDonApi.lay(order.id).then(', 'Promise.resolve({ hoa_don: null }).then(', 1)], r'✗ C5 '),
  ('VS-tu-cong-shipping-fee', [(OR, 'phiGiao.goc > 0 && (', 'selectedOrder.shipping_fee > 0 && (', 1)], r'✗ C5 '),
  ('BV-dong-phi-luon-hien', [(OR, 'phiGiao.goc > 0 && (', 'true && (', 1)], r'✗ C5b '),
  ('VS-dong-phi-khong-so-id', [(OR, 'phiGiao?.id === selectedOrder.id && phiGiao.goc > 0', 'phiGiao && phiGiao.goc > 0', 1)], r'✗ C5c '),
  ('VS-dong-giam-aha-khong-so-id', [(OR, 'phiGiao?.id === selectedOrder.id && phiGiao.giamAha > 0', 'phiGiao && phiGiao.giamAha > 0', 1)], r'✗ C5c '),
  ('VS-dong-giam-ship-khong-dieu-kien', [(OR, 'phiGiao.giamShip > 0 && (', 'true && (', 1)], r'✗ C5b '),
  # đấu dây hiển thị / nút chết (soát độc lập vòng 1, lỗi 1): bài trước đây xanh với cả năm đột biến này
  ('VS-dong-phi-hien-sai-truong', [(OR, '<span>+{formatPrice(phiGiao.goc)}</span>', '<span>+{formatPrice(phiGiao.giamAha)}</span>', 1)], r'✗ C5d '),
  ('VS-dong-aha-hien-sai-truong', [(OR, '<span>-{formatPrice(phiGiao.giamAha)}</span>', '<span>-{formatPrice(phiGiao.goc)}</span>', 1)], r'✗ C5d '),
  ('VS-dong-giam-ship-sai-dau', [(OR, '<span>-{formatPrice(phiGiao.giamShip)}</span>', '<span>+{formatPrice(phiGiao.giamShip)}</span>', 1)], r'✗ C5d '),
  ('VS-dong-sai-nhan-dieu-kien', [(OR, 'phiGiao.giamAha > 0 && (', 'phiGiao.giamShip > 0 && (', 1)], r'✗ C5e '),
  ('VS-nut-khung-xoa-onclick-undefined', [(OR, NUT_HOP, NUT_HOP.replace('onClick={moHuyTuHopXoa}', 'onClick={undefined}'), 1)], r'✗ B3c '),
  ('VS-nut-khung-loi-onclick-undefined', [(OR, NUT_LOI, NUT_LOI.replace('onClick={moHuyTuHopXoa}', 'onClick={undefined}'), 1)], r'✗ B3c '),
  # phía GHI của đấu dây (soát độc lập vòng 2): bài trước đây xanh với cả chín đột biến này
  ('VS-loi-doi-so-rong', [(OR, 'setLoiXoa(lyDoLoi(err))', "setLoiXoa('')", 1)], r'✗ B4b '),
  ('VS-loi-khong-hien-trong-khung', [(OR, "<div style={{ fontSize: '0.9rem' }}>{loiXoa}</div>", "<div style={{ fontSize: '0.9rem' }}>{''}</div>", 1)], r'✗ B4b '),
  ('BV-bo-reset-loi-khi-mo-hop', [(OR, "setDeleteOrder(order);\n    setLoiXoa('');", 'setDeleteOrder(order);', 1)], r'✗ B4b '),
  ('VS-nut-khung-xoa-bo-dieu-kien-loi', [(OR, NUT_HOP, NUT_HOP.replace('!loiXoa && ', ''), 1)], r'✗ B3d '),
  ('VS-nut-huy-chi-tiet-sai-vi-tu', [(OR, '{huyDuoc(selectedOrder) && (', '{huyDuoc(deleteOrder) && (', 1)], r'✗ B1c '),
  ('VS-nut-huy-chi-tiet-sai-don', [(OR, '<button onClick={() => setHuyDon(selectedOrder)}', '<button onClick={() => setHuyDon(deleteOrder)}', 1)], r'✗ B1c '),
  ('VS-phi-giao-ghi-sai-id', [(OR, 'setPhiGiao({ id: order.id,', 'setPhiGiao({ id: 0,', 1)], r'✗ C5f '),
  ('BV-bo-xoa-so-phi-cu', [(OR, 'setShowDetailModal(true);\n      setPhiGiao(null);', 'setShowDetailModal(true);', 1)], r'✗ C5f '),
  ('VS-lay-hoa-don-sai-don', [(OR, 'hoaDonApi.lay(order.id)', 'hoaDonApi.lay(selectedOrder?.id)', 1)], r'✗ C5f '),
  # ── bộ kiểm ──
  ('BV-bo-chay-bai-khoi-bo-kiem', [(KT, "chayBaiThat('cong_cu/thu_DONHOP1.js', MT_SACH);", "// chayBaiThat('cong_cu/thu_DONHOP1.js', MT_SACH);", 1)], r'✗ E1 '),
  # ── ĐỐI CHỨNG NGƯỢC (K5): đổi vô hại thì bài PHẢI XANH ──
  ('K5-nav-47-giua-dai-gio-va-lop-phu', [('CSS', NAV, 'padding:0 0 env(safe-area-inset-bottom);z-index:47;', 1)], None),
  ('K5-luat-chet-z-cao-khong-lop-dung', [('CSS', '.bottom-nav{display:none}', '.bottom-nav{display:none}.lop-khong-ai-dung{position:relative;z-index:500}', 1)], None),
  ('K5-them-lop-phu-moi-1000', [('CSS', '.hop-vua-man{max-height:90vh;max-height:90dvh}', '.hop-vua-man{max-height:90vh;max-height:90dvh}.lop-moi{position:fixed;inset:0;z-index:1000}', 1)], None),
  ('K5-doi-ten-bien-trong-phi-giao', [(HD, 'return { goc: (Number(tien.phi_giao) || 0) + giamShip + giamAha, giamAha, giamShip };', 'const goc = (Number(tien.phi_giao) || 0) + giamShip + giamAha;\n  return { goc, giamAha, giamShip };', 1)], None),
]


def ban_sao(thay, goc=GOC):
  """Chép client/dist + cả cây client/src + bộ kiểm ra thư mục tạm (bản chép thật), áp thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_donhop1_')
  shutil.copytree(os.path.join(goc, 'client', 'dist'), os.path.join(tmp, 'client', 'dist'))
  shutil.copytree(os.path.join(goc, 'client', 'src'), os.path.join(tmp, 'client', 'src'))   # cả cây src: A1c quét mọi .jsx
  shutil.copy(os.path.join(goc, KT), os.path.join(tmp, KT))
  html = open(os.path.join(tmp, 'client', 'dist', 'index.html'), encoding='utf-8').read()
  css = 'client/dist/assets/' + re.search(r'href="/?assets/([^"]+\.css)"', html).group(1)
  for f, cu, moi, n in thay:
    f = css if f == 'CSS' else f
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != n:
      return tmp, f'{f}: khớp {s.count(cu)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None


def chay(tmp):
  r = subprocess.run(['node', BAI, '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=120)
  return r.returncode, r.stdout + r.stderr


def mot(db):
  ten, thay, mau = db
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    rc, out = chay(tmp)
    if 'SỐ CA' not in out:
      return ten, 'LẠC', 'bài sập / không in dòng SỐ CA'
    if mau is None:   # đối chứng ngược: đổi vô hại, bài phải XANH (không đỏ oan)
      return (ten, 'XANH-ĐÚNG', 'đổi vô hại, bài vẫn xanh') if rc == 0 else (ten, 'ĐỎ-OAN', ' | '.join(x.strip()[:80] for x in out.splitlines() if '✗' in x))
    if rc == 0:
      return ten, 'SỐNG', 'bài xanh trọn dù đã đột biến'
    d = [x for x in out.splitlines() if re.search(mau, x)]
    return (ten, 'BẮT', d[0].strip()[:110]) if d else (ten, 'LẠC', 'đỏ nhưng không khớp mẫu ' + mau)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def main():
  a = sys.argv[1:]
  if a[:1] == ['--liet-ke']:
    print('\n'.join(d[0] for d in DOT_BIEN)); return 0
  if a[:1] == ['--cay-goc']:   # bằng chứng ĐỎ: cây của commit a[1] + bài thử hiện tại
    tmp = tempfile.mkdtemp(prefix='donhop1_goc_')
    subprocess.run(f'git archive {a[1]} client/dist client/src {KT} | tar -x -C {tmp}', shell=True, cwd=GOC, check=True)
    rc, out = chay(tmp)
    print(out, end=''); shutil.rmtree(tmp, ignore_errors=True)
    return 0 if rc != 0 else 1   # trên bản chưa vá bài PHẢI đỏ
  rc, out = chay(GOC)
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if rc == 0 else "ĐỎ — dừng"}  ·  ' + str([x for x in out.splitlines() if 'đạt ·' in x][-1:]))
  if rc != 0:
    print(out); return 1
  dk = [d for d in DOT_BIEN if not a or d[0] in a]
  with ThreadPoolExecutor(4) as ex:
    kq = list(ex.map(mot, dk))
  for ten, tt, ghi in kq:
    print(f'  {tt:5} {ten}  — {ghi}')
  bat = sum(1 for k in kq if k[1] in ('BẮT', 'XANH-ĐÚNG'))
  print(f'\nĐỘT BIẾN: {bat}/{len(kq)} ĐÚNG (BẮT hoặc, với đối chứng ngược K5, XANH-ĐÚNG)')
  return 0 if bat == len(kq) else 1


if __name__ == '__main__':
  sys.exit(main())

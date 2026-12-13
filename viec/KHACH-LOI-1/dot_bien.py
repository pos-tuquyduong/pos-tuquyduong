#!/usr/bin/env python3
"""KHACH-LOI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHACH-LOI-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHACH-LOI-1/dot_bien.py --liet-ke

Khuôn viec/KH-NHANH-POS-1/dot_bien.py: chép server/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (phải khớp
ĐÚNG số lần ghi sẵn), chạy bài thử với --goc <thư mục tạm>. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu. Bài sập / đỏ sai ca = LẠC. Xanh trọn = SỐNG.
Chỗ vá: customers.js GET /:id (2 truy vấn) · customers.js POST / (code nhánh kiểm đầu) · orders.js 3 nhánh 404 (xem / huỷ trong huyDonTrongGiaoDich / xoá).
"""
import os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KH = 'server/routes/customers.js'
DH = 'server/routes/orders.js'
BAI = 'cong_cu/thu_KHACHLOI1.js'

GD = 'FROM pos_balance_transactions \n       WHERE customer_phone = ? \n       ORDER BY created_at DESC \n       LIMIT 10`,\n      [customer.phone]'
DON = 'FROM pos_orders \n       WHERE customer_phone = ? \n       ORDER BY created_at DESC \n       LIMIT 10`,\n      [customer.phone]'
M404 = 'error: "Không tìm thấy đơn hàng", code: "KHONG_TIM_THAY_DON"'
XEM = 'return res.status(404).json({ ' + M404 + ' });\n    }\n\n    const items'
HUY = 'body: { ' + M404 + ' } } };'
XOA = 'await tx.rollback();\n        return res.status(404).json({ ' + M404 + ' });'
CODE = ",\n        code: phone ? 'TEN_TRONG' : 'SDT_KHONG_HOP_LE'   // KHACH-LOI-1: mã theo trường đang thiếu (cùng bộ mã với taoKhach bên dưới)"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── customers.js GET /:id ──
  ('BV-GD-THEO-ID', [(KH, GD, GD.replace('customer_phone', 'customer_id').replace('[customer.phone]', '[customer.id]'), 1)], r'✗ A1 '),
  ('BV-DON-THEO-ID', [(KH, DON, DON.replace('customer_phone', 'customer_id').replace('[customer.phone]', '[customer.id]'), 1)], r'✗ A1 '),
  ('VS-GD-KHONG-LOC-KHACH', [(KH, GD, GD.replace('WHERE customer_phone = ? \n       ORDER BY', 'WHERE customer_phone != ? \n       ORDER BY'), 1)], r'✗ A3 '),
  ('VS-GD-BO-LIMIT', [(KH, GD, GD.replace('\n       LIMIT 10', ''), 1)], r'✗ A3 '),
  ('VS-GD-DAO-THU-TU', [(KH, GD, GD.replace('created_at DESC', 'created_at ASC'), 1)], r'✗ A3 '),
  ('VS-DON-LAN-KHACH', [(KH, DON, DON.replace('WHERE customer_phone = ?', 'WHERE customer_phone != ?'), 1)], r'✗ A4 '),
  ('VS-DON-BO-LIMIT', [(KH, DON, DON.replace('\n       LIMIT 10', ''), 1)], r'✗ A8 '),
  ('VS-DON-DAO-THU-TU', [(KH, DON, DON.replace('created_at DESC', 'created_at ASC'), 1)], r'✗ A8 '),
  ('VS-DON-BO-ORDER-BY', [(KH, DON, DON.replace('\n       ORDER BY created_at DESC ', ''), 1)], r'✗ A8 '),
  ('VS-GD-LAY-THEO-SDT-CHA', [(KH, GD, GD.replace('[customer.phone]', "[customer.parent_phone || 'x']"), 1)], r'✗ A3 '),
  # ── customers.js POST / ──
  ('BV-POST-CODE', [(KH, CODE, '', 1)], r'✗ B[1-4] '),
  ('VS-POST-CODE-MOT-MA', [(KH, "phone ? 'TEN_TRONG' : 'SDT_KHONG_HOP_LE'", "'SDT_KHONG_HOP_LE'", 1)], r'✗ B3 '),
  ('VS-POST-CODE-NGUOC', [(KH, "phone ? 'TEN_TRONG' : 'SDT_KHONG_HOP_LE'", "phone ? 'SDT_KHONG_HOP_LE' : 'TEN_TRONG'", 1)], r'✗ B[13] '),
  # ── orders.js 3 nhánh 404 ──
  ('BV-404-XEM', [(DH, XEM, XEM.replace(', code: "KHONG_TIM_THAY_DON"', ''), 1)], r'✗ C1 '),
  ('BV-404-HUY', [(DH, HUY, HUY.replace(', code: "KHONG_TIM_THAY_DON"', ''), 1)], r'✗ C2 '),
  ('BV-404-XOA', [(DH, XOA, XOA.replace(', code: "KHONG_TIM_THAY_DON"', ''), 1)], r'✗ C3 '),
  ('VS-404-HUY-SAI-MA', [(DH, HUY, HUY.replace('KHONG_TIM_THAY_DON', 'KHONG_THAY_DON'), 1)], r'✗ C2 '),
  ('VS-404-XOA-DOI-STATUS', [(DH, XOA, XOA.replace('status(404)', 'status(400)'), 1)], r'✗ C3 '),
  ('VS-404-XEM-DOI-LOI', [(DH, XEM, XEM.replace('Không tìm thấy đơn hàng', 'Đơn không có'), 1)], r'✗ C4 '),
]


def chay(ten, thays, mau):
    tam = tempfile.mkdtemp(prefix='dotbien_khachloi1_')
    try:
        shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tam, 'server'))
        os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tam, 'node_modules'))
        os.makedirs(os.path.join(tam, 'data'), exist_ok=True)
        if os.path.exists(os.path.join(GOC, 'package.json')):
            shutil.copy(os.path.join(GOC, 'package.json'), tam)
        if thays:
            for f, cu, moi, n in thays:
                p = os.path.join(tam, f)
                s = open(p, encoding='utf-8').read()
                if s.count(cu) != n:
                    return 'HỎNG', f'{ten}: chuỗi khớp {s.count(cu)} lần, cần {n}'
                open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
        r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', tam], cwd=GOC, capture_output=True, text=True, timeout=180)
        ra = r.stdout + r.stderr
        hong = [l for l in ra.splitlines() if '✗' in l]
        if thays is None:
            return ('ĐỐI CHỨNG XANH', '') if r.returncode == 0 else ('ĐỐI CHỨNG ĐỎ', '\n'.join(hong))
        if r.returncode == 0:
            return 'SỐNG', ''
        if any(re.search(mau, l) for l in hong):
            return 'BẮT', ''
        return 'LẠC', '\n'.join(hong) or ra[-300:]
    finally:
        shutil.rmtree(tam, ignore_errors=True)


def main():
    a = sys.argv[1:]
    if '--liet-ke' in a:
        for t, _, _ in DOT_BIEN:
            print(t)
        return 0
    chon = [d for d in DOT_BIEN if not a or d[0] in a]
    kq, tt = chay('ĐỐI CHỨNG', None, ''), 0
    print(f'  {kq[0]}' + (f'\n{kq[1]}' if kq[1] else ''))
    if kq[0] != 'ĐỐI CHỨNG XANH':
        return 2
    for t, th, mau in chon:
        v, ct = chay(t, th, mau)
        print(f'  {v:6} {t}' + (f' — {ct}' if ct else ''))
        if v != 'BẮT':
            tt += 1
    print(f'\n{len(chon) - tt}/{len(chon)} đột biến bị BẮT')
    return 1 if tt else 0


sys.exit(main())

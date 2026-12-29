#!/usr/bin/env python3
"""COMBO-1d — đột biến cho MỖI chỗ vá: BV- (bỏ vá) và VS- (vá sai cách). Chạy ở GỐC kho:
    python3 viec/COMBO-1d/dot_bien.py [tên...]     (không tên = chạy hết, có ĐỐI CHỨNG trước) · --liet-ke
Khuôn viec/COMBO-1b/dot_bien.py: chép thật server/ + cong_cu/ + client/src ra thư mục tạm (node_modules nối symlink), thay chuỗi (khớp ĐÚNG 1 lần), chạy
cong_cu/thu_COMBO1d.js trong bản sao. BẮT = thoát 1, có dòng tổng, có ✗ khớp mẫu. Bài sập / đỏ ca khác = LẠC. Xanh trọn = SỐNG."""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DL, D, T, CB, HD = 'server/kenh/duLieu.js', 'server/kenh/duong.js', 'server/kenh/tinh.js', 'server/utils/combo.js', 'server/routes/hoaDon.js'
KN, CM, KC, CH, BH, CK = ('client/src/pages/BanHang/kenh.js', 'client/src/pages/BanHang/combo.js', 'client/src/utils/hoaDon.js', 'client/src/pages/BanHang/KhungCombo.jsx',
  'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/pages/Kenh/BanTrenSan.jsx')
BC, CD = 'client/src/pages/Kenh/BaoCaoSan.jsx', 'client/src/pages/Kenh/CaiDatKenh.jsx'
DOT_BIEN = [
  # giá sàn
  ('BV-GIA-SAN', T, 'gia: giaRieng != null ? Number(giaRieng) : giaKenh(ct.gia, congPn),', 'gia: ct.gia,', r'B2|A6'),
  ('BV-CHENH-SAN', T, 'chenh: giaKenh(d.chenh, congPn)', 'chenh: d.chenh', r'B7'),
  ('VS-GIA-RIENG-CONG-PT', T, 'gia: giaRieng != null ? Number(giaRieng) :', 'gia: giaRieng != null ? giaKenh(giaRieng, congPn) :', r'B10'),
  ('BV-GIA-RIENG', DL, 'tinh.comboGiaKenh(chupCombo(r), r.gia_san, kenh.cong_pn)', 'tinh.comboGiaKenh(chupCombo(r), null, kenh.cong_pn)', r'B10'),
  ('VS-TOPPING-GIA-QUAY', DL, 'const g = tinh.giaKenh(d.unit_price, kenh.cong_pn);', 'const g = item.combo_so ? d.unit_price : tinh.giaKenh(d.unit_price, kenh.cong_pn);', r'B7'),
  # điều kiện bán
  ('BV-CONG-TAC', DL, 'AND k.kenh_id = ? AND k.ban_san = 1', 'AND k.kenh_id = ?', r'C2'),
  ('VS-CONG-TAC-SAN-KHAC', DL, 'k.chuong_trinh_id = c.id AND k.kenh_id = ? AND', 'k.chuong_trinh_id = c.id AND k.kenh_id >= ? AND', r'C1b'),
  ('BV-DANG-CHAY', DL, "WHERE c.id = ? AND c.kieu = 'combo' AND ${SQL_DANG_CHAY}`, [kenh.id, id, nay, nay]", "WHERE c.id = ? AND c.kieu = 'combo'`, [kenh.id, id]", r'C1'),
  ('VS-XET-KENH-QUAY', DL, "AND c.kieu = 'combo' AND ${SQL_DANG_CHAY}`", "AND c.kieu = 'combo' AND c.kenh <> 'app' AND ${SQL_DANG_CHAY}`", r'C10'),
  # sửa giá
  ('BV-SUA-GIA', DL, "item.combo_so ? suaCb.get(item.combo_so)?.shift() : item.gia_sua", 'item.gia_sua', r'D2'),
  ('VS-SUA-GIA-SAI-COMBO', DL, 'const c = mo.combos[i], phan', 'const c = mo.combos[0], phan', r'D6'),
  ('VS-SUA-CHIA-CONG-CHENH', DL, 'chiaGiaCombo(it.gia_sua, c.le)', 'chiaGiaCombo(it.gia_sua + c.chenh, c.le)', r'D2'),
  ('BV-SUA-SAN-DUOI', DL, 'phan.some((v) => !(v >= 1)) || ', '', r'D5'),
  ('BV-SUA-TRAN', DL, ' || it.gia_sua > GIOI_HAN.GIA_TOI_DA', '', r'D5'),
  ('BV-SUA-SO-COMBO', DL, 'Object.assign(c, { gia: it.gia_sua, chenh: 0, thanh_phan: c.thanh_phan.map((t) => ({ ...t, chenh: 0 })) });', '', r'D4|E7'),
  # ghi
  ('BV-COMBO-SO', DL, 'd.sua_gia_boi, d.combo_so ?? null]);', 'd.sua_gia_boi, null]);', r'B2'),
  ('BV-COMBO-SO-TOPPING', DL, "tich_diem: 0, ...(item.combo_so ? { combo_so: item.combo_so } : {}) });", 'tich_diem: 0 });', r'B7'),
  ('BV-SO-COMBO', DL, '  await ghiSoCombo(tx, orderId, combo, now);\n', '', r'B5'),
  ('VS-SO-TICH-DIEM', DL, '({ ...c, tich_diem: false })', '({ ...c, tich_diem: true })', r'B5'),
  ('VS-SO-CHENH-DOI', CB, 'c.so_luong, c.gia, c.chenh, c.gia_le', 'c.so_luong, c.gia + c.chenh, c.chenh, c.gia_le', r'B9|E7'),
  ('BV-DEM-SUA', DL, "COUNT(DISTINCT COALESCE('c' || i.combo_so, i.id))", 'COUNT(*)', r'E5'),
  # danh sách trắng
  ('BV-KHOA-DONG', D, 'laDongCombo(d) ? KHOA_DONG_COMBO : KHOA_DONG', '[...KHOA_DONG, ...KHOA_DONG_COMBO]', r'C5|C6'),
  ('VS-KHOA-GIA', D, "['combo_id', 'quantity', 'note', 'chon', 'gia_sua']", "['combo_id', 'quantity', 'note', 'chon', 'gia_sua', 'unit_price']", r'C5'),
  # cài đặt
  ('BV-CAI-QUYEN', D, "router.post('/ban-san', authenticate, chiChuQuan,", "router.post('/ban-san', authenticate,", r'A3'),
  ('BV-CAI-PIN', D, "    if (!(await quaPin(req, res))) return undefined;\n    await nk.ghi(req, nkBanSan", "    await nk.ghi(req, nkBanSan", r'A4'),
  ('BV-CAI-SAN-DUOI', D, 'x.gia >= soO', 'x.gia >= 1', r'A5 '),
  ('VS-CAI-SAN-DUOI', D, 'x.gia >= soO', 'x.gia > soO', r'A5b'),
  ('BV-CAI-TRAN', D, ' && x.gia <= GIOI_HAN_COMBO.GIA_TOI_DA', '', r'A5 '),
  ('VS-QUAY-THAY-HET', D, 'chiBat ? { ...bang, combo: bang.combo.filter((c) => c.ban) } : bang', 'bang', r'C1b'),
  # hoá đơn
  ('BV-DONG-SUA-GOM', HD, "const khoa = m.combo_so != null ? `c${m.combo_so}` : m.id;", 'const khoa = m.id;', r'E2'),
  ('BV-KHONG-DIEM-SAN', KC, 'hd.combo, !kenh)', 'hd.combo)', r'E3'),
  # màn
  ('BV-MAN-CHENH', KN, '(cb ? cb.gia + cb.chenh : null)', '(cb ? cb.gia : null)', r'F1'),
  ('BV-MAN-TOPPING', KN, "(laCombo(d) ? d.chon.flatMap((x) => x.topping) : d.topping || [])", '(d.topping || [])', r'F1'),
  ('VS-MAN-GUI-GIA', KN, '{ ...thanCombo(d), ', '{ ...thanCombo(d), unit_price: 1, ', r'F3'),
  ('BV-MAN-GUI-SUA', KN, "...thanCombo(d), ...(d.gia_sua != null ? { gia_sua: d.gia_sua } : {})", '...thanCombo(d)', r'F5'),
  ('BV-MAN-TAT-KHOA', KN, "[laCombo(d) ? 'gia' : 'giaDung']", "['giaDung']", r'F7'),
  ('BV-MAN-GOP-SUA', CM, ' && (m.gia_sua ?? null) === (moi.gia_sua ?? null)', '', r'F8'),
  ('BV-IN-BANG-GIA', KN, '.filter((c) => c.ban && c.dang_chay)', '', r'F9'),
  ('VS-XEM-TIEN-LAP', KN, 'thanh_tien: i === 0 ? giaDung * d.quantity : 0', 'thanh_tien: giaDung * d.quantity', r'F6'),
  ('BV-KHUNG-SAN', CH, 'const cau = kenh ? cauComboKenh(kenh.bang, dongMoi) : dungKhoa ?', 'const cau = dungKhoa ?', r'F10'),
  ('BV-LUOI-SAN', BH, 'const comboHien = kenh ? bang.combo || [] : dsCombo;', 'const comboHien = dsCombo;', r'F13'),
  ('VS-CAI-AI-CUNG-SUA', CK, 'checked={xem(d).ban} disabled={!duocSua}', 'checked={xem(d).ban}', r'F12h'),
  # món: tick bán từng sàn
  ('BV-MON-NGUNG', DL, 'if (!item.combo_so && ngung.has(Number(product.id)))', 'if (false)', r'H3'),
  ('VS-MON-NGUNG-CHAN-COMBO', DL, 'if (!item.combo_so && ngung.has(Number(product.id)))', 'if (ngung.has(Number(product.id)))', r'H6'),
  ('BV-BANG-GIA-NGUNG', DL, 'delete ra.mon[id]; ', '', r'H5'),
  ('BV-BANG-GIA-NGUNG-CO', DL, 'if (k.startsWith(`${id}:`)) delete ra.co[k];', 'if (k === id) delete ra.co[k];', r'H5'),
  ('BV-TICK-LAI', DL, "if (ban) await tx.run('DELETE FROM pos_mon_ngung_kenh WHERE kenh_id = ? AND product_id = ?', [k, id]);\n    else ", "if (!ban) ", r'H8'),
  ('BV-BO-GIA-RIENG', DL, "if (gia === null) await tx.run('DELETE FROM pos_gia_kenh WHERE kenh_id = ? AND product_id = ?', [k, id]);\n    else ", "if (gia !== null) ", r'H8'),
  ('BV-SAN-TRUNG', D, ' || new Set(ds.map((x) => x.kenh_id)).size !== ds.length', '', r'H9'),
  ('BV-SAN-LA', D, "ds.some((x) => !coKenh.has(x.kenh_id)) || ", '', r'H9'),
  ('BV-MON-TRUNG', D, "if (new Set(ds.map((d) => `${d.loai}:${d.id}`)).size !== ds.length)", 'if (false)', r'H9 một món hai lần'),
  ('BV-LOAI-LA', D, "Object.prototype.hasOwnProperty.call(SQL_DOI_TUONG, d.loai) ? SQL_DOI_TUONG[d.loai] : null", "SQL_DOI_TUONG[d.loai] || SQL_DOI_TUONG.mon", r'H9 loại'),
  ('VS-LUU-MOT-MON', D, 'for (const d of ds) await duLieu.ghiBanSan(tx, d.loai, d.id, d.san);', 'await duLieu.ghiBanSan(tx, ds[0].loai, ds[0].id, ds[0].san);', r'H11'),
  ('VS-NHAT-KY-MOT-MON', D, 'for (const d of ds) Object.assign(ra, await nk.chupDong', 'for (const d of ds.slice(0, 1)) Object.assign(ra, await nk.chupDong', r'H11b'),
  # màn "Bán trên sàn"
  ('VS-DS-CHI-SAN-BAT', KN, 'const san = (lay) => (ds || []).map(', 'const san = (lay) => (ds || []).filter((k) => k.bat).map(', r'F12 '),
  ('BV-DS-NHOM-AN', KN, '.filter((p) => p.la_topping || p.nhom_hien_quay !== 0)', '', r'F12a'),
  ('VS-NHOM-LON-THU-TU', KN, '.sort((a, b) => a.tt - b.tt)', '', r'F12d5'),
  ('VS-PT-LAM-TRON', KN, 'Math.abs(x - Math.round(x)) < 1e-9', 'true', r'F12d1'),
  ('BV-PT-TRAN', CK, 'pn != null && pn >= 0 && pn <= PT_TOI_DA ? pn : null', 'pn', r'F12d1'),
  ('VS-PT-GUI-KHONG-DOI', CK, 'if (pn !== k.cong_pn) ra.push', 'ra.push', r'F12d2'),
  ('BV-PT-BAO-LOI', CK, 'if (pn == null) return { loi:', 'if (false) return { loi:', r'F12d2'),
  ('VS-DOI-PT-DOI-GIA-GO', CK, 'r.gia ?? (pn == null ? null : giaSanTuTinh(d.quay, pn))', '(pn == null ? null : giaSanTuTinh(d.quay, pn))', r'F12d3'),
  ('VS-GIA-THEO-PT-CU', CK, 'giaSanTuTinh(d.quay, pn))', 'giaSanTuTinh(d.quay, x.cong_pn))', r'F12d3'),
  ('VS-CHEP-SO-DA-LUU', CK, 'd.san.find((x) => x.kenh_id === tu), sua[d.khoa]?.[tu])', 'd.san.find((x) => x.kenh_id === tu))', r'F12d4'),
  ('VS-CHEP-MAT-SAN-KIA', CK, 'ra[d.khoa] = { ...sua[d.khoa], [sang]:', 'ra[d.khoa] = { [sang]:', r'F12d4'),
  ('BV-O-GIA-THEO-PT-TRONG', CK, "trong === d.khoa ? '' : chuGia(g.gia)", "''", r'F12g2'),
  ('BV-GAT-AI-CUNG-BAM', CK, 'aria-label={`Bật tắt ${k.ten}`} disabled={!duocSua}', 'aria-label={`Bật tắt ${k.ten}`}', r'F12h'),
  ('VS-BC-AI-CUNG-XEM', CK, "...(xemBaoCao ? [['bc', '3. Báo cáo']] : [])", "['bc', '3. Báo cáo']", r'F12e2'),
  ('BV-FORM-SUA-PT', CD, '...(form.id ? {} : { cong_pn: raPn(form.cong) })', 'cong_pn: raPn(form.cong)', r'F12k'),
  ('VS-BC-TUAN-TRUOC', BC, "'tuan', -7]", "'tuan', 0]", r'F14 '),
  ('VS-BC-TU-CONG', BC, '<b>{vnd(d.du_kien_ve)}</b>', '<b>{vnd(d.tong_gia_kenh - d.giam_quan - d.phi - d.thue)}</b>', r'F14b'),
  ('VS-BC-LECH-NGUOC', BC, "d.lech > 0 ? 'thừa' : 'thiếu'", "d.lech < 0 ? 'thừa' : 'thiếu'", r'F14c'),
  # bảng điều khiển: % + bật / tắt đi cùng lần lưu (máy chủ)
  ('BV-SAN-GHI-PT', D, 'SET cong_pn = COALESCE(?, cong_pn), bat = COALESCE(?, bat), luc_sua = ? WHERE id = ?\', [k.cong_pn ?? null, k.bat ?? null,', 'SET cong_pn = COALESCE(cong_pn, ?), bat = COALESCE(?, bat), luc_sua = ? WHERE id = ?\', [k.cong_pn ?? null, k.bat ?? null,', r'H12'),
  ('VS-SAN-PT-KHONG', D, '[k.cong_pn ?? null, k.bat ?? null,', '[k.cong_pn || null, k.bat || null,', r'H12c'),
  ('VS-SAN-GHI-HET', D, 'luc_sua = ? WHERE id = ?\', [k.cong_pn ?? null, k.bat ?? null, getNow(), k.id]', 'luc_sua = ? WHERE id >= ?\', [k.cong_pn ?? null, k.bat ?? null, getNow(), 0]', r'H12'),
  ('BV-SAN-NHAT-KY', D, 'for (const k of kenh) Object.assign(ra, await nk.chupDong', 'for (const k of []) Object.assign(ra, await nk.chupDong', r'H12b'),
  ('BV-SAN-TRAN', D, 'Number.isInteger(k.cong_pn) && k.cong_pn >= 0 && k.cong_pn <= PN_TOI_DA', 'Number.isInteger(k.cong_pn) && k.cong_pn >= 0', r'H13'),
  ('BV-SAN-AM', D, 'Number.isInteger(k.cong_pn) && k.cong_pn >= 0 && ', 'Number.isInteger(k.cong_pn) && ', r'H13'),
  ('BV-SAN-NGUYEN', D, 'Number.isInteger(k.cong_pn) && k.cong_pn >= 0', 'k.cong_pn >= 0', r'H13'),
  ('BV-SAN-BAT-LA', D, 'k.bat !== undefined && k.bat !== 0 && k.bat !== 1', 'false', r'H13'),
  ('BV-SAN-KHOA-LA', D, "khoaLa(k, ['id', 'cong_pn', 'bat']).length || ", '', r'H13'),
  ('BV-SAN-RONG', D, ' || (k.cong_pn === undefined && k.bat === undefined)', '', r'H13'),
  ('BV-KENH-LA', D, 'ds.some((k) => !coKenh.has(k.id)) || ', '', r'H13'),
  ('BV-KENH-TRUNG', D, ' || new Set(ds.map((k) => k.id)).size !== ds.length', '', r'H13'),
  ('VS-DS-MON-NGUNG', KN, '!(b.ngung || []).includes(p.id)', 'true', r'F12c3'),
  ('VS-LUU-CA-KHONG-DOI', CK, 'if (ban !== x.ban || gia !== x.gia_rieng) san.push', 'san.push', r'F12c2'),
  ('VS-LUU-BO-LOI', CK, "if (loi) return { loi: `${d.ten}, ${x.ten}: ${loi}` };", 'if (loi) continue;', r'F12d'),
  ('VS-GIA-TU-TINH-MAN', KN, '(1000 + Number(congPn))) / 1000000) * 1000', '(1000 + Number(congPn))) / 1000)', r'F12f|F12b'),
]
def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_combo1d_')
  for d in ('server', 'cong_cu', 'client'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules', 'dist'))
  for d in ('node_modules', 'client/node_modules'): os.symlink(os.path.realpath(os.path.join(GOC, d)), os.path.join(tmp, d))
  if thay:
    f, cu, moi = thay; p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep): return tmp, 'đích nằm ngoài thư mục tạm'
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != 1: return tmp, f'{f}: khớp {s.count(cu)} lần, cần 1'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None
def chay(ten, thay=None, mau=None):
  tmp, loi = ban_sao(thay)
  try:
    if loi: return ten, 'HỎNG', loi
    r = subprocess.run(['node', 'cong_cu/thu_COMBO1d.js'], cwd=tmp, capture_output=True, text=True, timeout=400)
    do = [l.strip() for l in r.stdout.splitlines() if l.strip().startswith('✗')]; tong = re.search(r'\d+ đạt · \d+ hỏng', r.stdout)
    if not tong: return ten, 'LẠC', 'bài sập: ' + ' '.join(do)[-160:]
    if thay is None: return ten, 'XANH' if r.returncode == 0 and not do else 'ĐỎ', tong.group(0)
    if r.returncode == 0: return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in do if re.search(f'^✗ ({mau})', l)]
    return (ten, 'BẮT', khop[0][:100]) if khop else (ten, 'LẠC', ' | '.join(x[:80] for x in do[:3]))
  finally: shutil.rmtree(tmp, ignore_errors=True)
if __name__ == '__main__':
  if '--liet-ke' in sys.argv: print('\n'.join(t[0] for t in DOT_BIEN)); sys.exit(0)
  ds = [t for t in DOT_BIEN if not sys.argv[1:] or t[0] in sys.argv[1:]]
  dc = chay('ĐỐI CHỨNG'); print(*dc, sep=' · ', flush=True)
  if dc[1] != 'XANH': sys.exit(2)
  hong = 0
  with ThreadPoolExecutor(2) as ex:
    for t, kq, ct in ex.map(lambda x: chay(x[0], x[1:4], x[4]), ds):
      print(f'{kq:5} {t} · {ct}', flush=True); hong += kq != 'BẮT'
  print(f'TỔNG: {len(ds)} đột biến · BẮT {len(ds) - hong} · KHÔNG BẮT {hong}'); sys.exit(1 if hong else 0)

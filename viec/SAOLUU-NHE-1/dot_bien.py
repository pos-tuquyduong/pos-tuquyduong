#!/usr/bin/env python3
"""SAOLUU-NHE-1 — đột biến cho tệp nén, ảnh gửi dần, khôi phục, báo trễ. Chép server/ + client/src/ sang thư mục tạm (không nối vào kho thật), sửa bản chép, chạy bài thử thật bằng --goc.
Chạy ở GỐC kho: python3 viec/SAOLUU-NHE-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
N = 'server/utils/saoLuuNen.js'; B = 'server/routes/backup.js'; K = 'server/utils/khoaSaoLuuPos.js'; T = 'server/thong_bao_nv/tinh.js'; D = 'server/thong_bao_nv/duLieu.js'; API = 'client/src/utils/api.js'
BAI = 'cong_cu/thu_SAOLUUNHE1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-MOC-CUOI', N, "t.key === 'id' ? moc[t.name] : undefined", "undefined", r'✗ M5'),
  ('VS-CHAN-KHOA-CHU', N, "t.key === 'id' ? moc[t.name] : undefined", "moc[t.name]", r'✗ M6'),
  ('VS-QUEN-BO-COT', N, ".filter((c) => !t.boCot.includes(c))", "", r'✗ (M1|C4)'),
  ('BV-KEO-CA-COT-BO', N, "const cot = t.boCot ? (await", "const cot = false ? (await", r'✗ (M1|M4b)'),
  ('VS-LOAI-LA', N, " || !['toan_bo', 'anh'].includes(dau.loai)", "", r'✗ M10'),
  ('VS-KHONG-DOC-IT-LAI', N, "n = Math.max(1, n >> 1)", "n = n", r'✗ M4'),
  ('VS-KHONG-DOC-DAY-LEN', N, "Math.min(DOC.TOI_DA, n * 2)", "n", r'✗ M2'),
  ('VS-SOT-TEP-HONG', N, "    await xong.catch(() => {});\n    await fs.promises.rm(tep, { force: true });", "    await xong.catch(() => {});", r'✗ M8'),
  ('VS-NHI-PHAN-IM-LANG', N, "if (d[c] !== null && typeof d[c] === 'object') throw", "if (false) throw", r'✗ M8'),
  ('BV-DONG-CUOI', N, "if (!het || het.dong !== dem)", "if (false)", r'✗ M10'),
  ('VS-KHONG-DEM-DONG', N, "if (!het || het.dong !== dem)", "if (!het)", r'✗ M10'),
  ('VS-LECH-COT', N, "|| d.length !== cot.length", "", r'✗ M10'),
  ('VS-DONG-SAU-CUOI', N, "if (het) throw", "if (false) throw", r'✗ M10'),
  ('VS-TRUNG-TRANG', N, "if (wb.Sheets[d.trang]) throw", "if (false) throw", r'✗ M10'),
  ('VS-BAN-MOI-HON', N, " || dau.ban !== BAN", "", r'✗ M10'),
  ('VS-SO-DONG', N, "value: trang.length + 1", "value: trang.length", r'✗ (M9|K4)'),
  ('VS-CUNG-GIAY-LO', N, "(luc, b, r) > (?, ?, ?)", "luc > ? AND ? IS NOT NULL AND ? IS NOT NULL", r'✗ A1'),
  ('VS-TAM-LON-KET', N, "(n === 0 || byte", "(byte", r'✗ A4'),
  ('VS-GHI-DE-ANH', N, " WHERE excluded.${bang.luc} > ${bang.name}.${bang.luc}`", "`", r'✗ (A7|A7b) '),
  ('BV-ANH-CU-THANG', N, "DO UPDATE SET ${cot.map((c) => `\"${c}\" = excluded.\"${c}\"`).join(', ')} WHERE excluded.${bang.luc} > ${bang.name}.${bang.luc}`", "DO NOTHING`", r'✗ A7b'),
  ('VS-THIEU-COT', N, "if (![bang.luc, ...bang.khoa.split(', ')].every((c) => cot.includes(c)) || (bang.nhanDang || []).some((c) => !cot.includes(c))) throw", "if (false) throw", r'✗ A7c'),
  ('BV-ANH-PHIEU-SUA', 'server/kho/anhPhieu.js', "SELECT ?, kieu, du_lieu, co, nguoi, ? FROM kho_anh_phieu WHERE phieu_id = ? ORDER BY id`, [moiId, getNow(), cuId]", "SELECT ?, kieu, du_lieu, co, nguoi, tao_luc FROM kho_anh_phieu WHERE phieu_id = ? ORDER BY id`, [moiId, cuId]", r'✗ A10'),
  ('VS-ANH-BANG-LA', N, "const bang = BANG_ANH.find((t) => t.name === wb.Sheets[sheet].bang), dong", "const bang = { name: wb.Sheets[sheet].bang, label: 'x', khoa: 'id', luc: 'id' }, dong", r'✗ A9'),
  ('VS-VUA-GHI-DA-GUI', B, "nen.anhSau(query, sau, truGiay(60))", "nen.anhSau(query, sau, truGiay(-60))", r'✗ A2'),
  ('VS-DEM-CHUNG', B, "cuaKhoa('anh:'", "cuaKhoa(''", r'✗ A6'),
  ('VS-MOC-SAI-QUA', B, "if (!sau) return res.status(400)", "if (!sau) return res.status(204)", r'✗ A5'),
  ('VS-KHOA-NAO-CUNG-QUA', B, "if (!m || !(await khoaTuDong.khoaDung(m[1])))", "if (!m)", r'✗ C6'),
  ('VS-KHOA-VAO-TEP', B, "t.name === 'pos_settings' ? trang.filter", "false ? trang.filter", r'✗ C4'),
  ('VS-EXCEL-CU-MAT', B, "if (dang === 'nen') {", "if (true) {", r'✗ (C2|E2)'),
  ('VS-DANG-LA', B, "if (dang !== undefined && dang !== 'nen')", "if (false)", r'✗ C2'),
  ('VS-QUEN-LAN-LAY', B, "    return t.dang_doi ? undefined : ghiLanLay(khoa, t.co);", "    return undefined;", r'✗ C5'),
  ('BV-GHI-TRUOC-KHI-GUI', B, "  await guiTepXlsx(res, tep);\n", "  await ghiLanLay(khoa, tep.buffer.length); await guiTepXlsx(res, tep);\n", r'✗ C7'),
  ('BV-NHAN-DANG', N, "if (bang.nhanDang) {", "if (false) {", r'✗ A7d'),
  ('VS-NHAN-DANG-BO-TAM', N, "if (Number(r.trung_id)) cs = cot.filter((c) => c !== 'id');", "if (Number(r.trung_id)) continue;", r'✗ A7d'),
  ('BV-DON-TEP-TAM', N, "fs.rmSync(path.join(os.tmpdir(), f), { force: true });", "0;", r'✗ M11'),
  ('VS-DON-TEP-DANG-GUI', N, "process.kill(pid, 0); return true;", "process.kill(pid, 0); return false;", r'✗ M11'),
  ('VS-DANG-DOI-VAN-TINH', B, "return t.dang_doi ? undefined : ghiLanLay(khoa, t.co);", "return ghiLanLay(khoa, t.co);", r'✗ V2'),
  ('VS-SO-PHU-CUNG-KE', B, "const SO_PHAI_YEN = [", "const SO_PHAI_YEN = ['pos_nhat_ky_hoat_dong', ", r'✗ V3'),
  ('VS-CON-ANH-DA-BAO-DU', B, "return con ? undefined : ghiLanLay(khoa, null);", "return ghiLanLay(khoa, null);", r'✗ A1b'),
  ('BV-DUNG-LAI', B, "const LAN_DUNG = 3;", "const LAN_DUNG = 1;", r'✗ V1'),
  ('VS-ANH-KHONG-GHI-LAY', B, "co === null ? khoaTuDong.ghiLanLayAnh(khoa)", "co === null ? Promise.resolve()", r'✗ A11'),
  ('VS-ANH-TRE-MU', K, "(!!d.lay_anh_luc && String(d.lay_anh_luc) < moc)", "false", r'✗ T1b'),
  ('VS-ANH-CHUA-LAY-DA-KEU', K, "(!!d.lay_anh_luc && String(d.lay_anh_luc) < moc)", "String(d.lay_anh_luc || '') < moc", r'✗ T1b'),
  ('VS-SOT-TEP-GUI', B, "} finally { await fs.promises.rm(t.tep, { force: true }); }", "} finally { /* */ }", r'✗ C5'),
  ('BV-NHAT-KY-CAI-DAT', B, ".length ? [NHAT_KY_CAI_DAT] : []", ".length ? [] : []", r'✗ C3'),
  ('BV-DOC-TEP-NEN', B, "(nen.laTepNen(buf) ? nen.docTep(buf) : XLSX.read", "(false ? nen.docTep(buf) : XLSX.read", r'✗ K[123]'),
  ('VS-ANH-DI-DUONG-BANG', B, "    if (wb.loai === 'anh') return await chepTepAnh(req, res, wb);\n", "", r'✗ A7'),
  ('VS-NGUONG-QUA-CAO', B, "EXCEL_TOI_DA_DONG = 20000", "EXCEL_TOI_DA_DONG = 200000", r'✗ E1'),
  ('VS-LUON-NEN', B, "EXCEL_TOI_DA_DONG = 20000", "EXCEL_TOI_DA_DONG = 0", r'✗ E1'),
  ('VS-TRE-35', K, "TRE_GIO = 36", "TRE_GIO = 35", r'✗ T1'),
  ('VS-TRE-37', K, "TRE_GIO = 36", "TRE_GIO = 37", r'✗ T1'),
  ('VS-QUEN-LUC-TAO', K, "String(d.lay_luc || d.tao_luc)", "String(d.lay_luc || '9')", r'✗ T1'),
  ('VS-BAO-DEM', D, "luc.slice(11, 13) >= '08'", "luc.slice(11, 13) >= '07'", r'✗ T2'),
  ('VS-QUAN-LY-NHAN', T, "vaiTro === 'owner' && loaiTin.length > 0", "loaiTin.length > 0", r'✗ T3'),
  ('VS-MAY-DA-TAT', T, "vaiTro === 'owner' && loaiTin.length > 0", "vaiTro === 'owner'", r'✗ T3'),
  ('VS-DUOI-SAI', API, "/gzip/.test(res.headers", "/zzz/.test(res.headers", r'✗ E3'),
]
def chay(kho):
  r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', kho], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, r.stdout + r.stderr
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_slnhe_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(os.path.join(kho, 'client'))
    shutil.copytree(os.path.join(GOC, 'server'), os.path.join(kho, 'server')); shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(kho, 'client', 'src'))
    shutil.copytree(os.path.join(GOC, 'client', 'dist'), os.path.join(kho, 'client', 'dist'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    assert os.path.realpath(os.path.join(kho, B)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
    rc, ra = chay(kho); ok &= rc == 0
    print('ĐỐI CHỨNG:', 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split('\n') if '✗' in x)[:800], flush=True)
    bat = 0
    for ten, tep, a, b, mau in chon:
      f = os.path.join(kho, tep); goc = open(f, encoding='utf8').read()
      assert goc.count(a) >= 1, f'{ten}: mẫu lạc'
      open(f, 'w', encoding='utf8').write(goc.replace(a, b, 1)); rc, ra = chay(kho); open(f, 'w', encoding='utf8').write(goc)
      x = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += x
      print(f"  {'BẮT' if x else 'SỐNG':5} {ten}" + ('' if x else ' — ' + ' | '.join(l.strip()[:120] for l in ra.split('\n') if '✗' in l)[:300]), flush=True)
    print(f'ĐỘT BIẾN SAOLUU-NHE-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)

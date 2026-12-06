#!/usr/bin/env python3
"""LOGO-TAI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LOGO-TAI-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LOGO-TAI-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/LOGO-TAI-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/LOGO-TAI-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/LOGO-CHO-1/dot_bien.py: chép server/ + client/src/ + kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_LOGOTAI1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng cây thật, data/, Turso.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_LOGOTAI1.js'
TN = 'client/src/utils/thuNhoAnh.js'
API = 'client/src/utils/api.js'
IS = 'client/src/pages/InvoiceSettings.jsx'
SV = 'server/routes/settings.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── thuNhoAnh.js: hàm thuần ──
  ('VS-CANH-500', [(TN, 'CANH_DAI_TOI_DA = 400;', 'CANH_DAI_TOI_DA = 500;', 1)], r'✗ A1 (hằng số|ảnh ngang|vuông)'),
  ('VS-PHONG-TO-ANH-NHO', [(TN, 'Math.min(1, canhDai / Math.max(rong, cao))', '(canhDai / Math.max(rong, cao))', 1)], r'✗ A1 ảnh nhỏ hơn 400 KHÔNG bị phóng to'),
  ('VS-CANH-NGAN-LA-CHUAN', [(TN, 'canhDai / Math.max(rong, cao)', 'canhDai / Math.min(rong, cao)', 1)], r'✗ A1 ảnh (ngang|dọc)'),
  ('BV-CANH-NGAN-VE-0', [(TN, 'cao: Math.max(1, Math.round(cao * ti))', 'cao: Math.round(cao * ti)', 1)], r'✗ A1 ảnh dẹt'),
  ('VS-MUC-TIEU-50KB', [(TN, 'MUC_TIEU_BYTE = 40 * 1024', 'MUC_TIEU_BYTE = 50 * 1024', 1)], r'✗ A1 hằng số'),
  ('VS-NGUONG-NHO-HON', [(TN, 'blob.size <= mucTieu', 'blob.size < mucTieu', 1)], r'✗ A1 đúng 40 KB'),
  ('VS-NGUONG-NOI-LONG', [(TN, 'blob.size <= mucTieu', 'blob.size <= mucTieu + 1', 1)], r'✗ A1 40 KB \+ 1 byte'),
  ('BV-BO-MUC-TIEU', [(TN, 'blob && blob.size <= mucTieu', 'blob', 1)], r'✗ A1 (40 KB \+ 1|hết bậc|mục tiêu)'),
  ('VS-MAC-DINH-MUC-TIEU-VO-HAN', [(TN, 'mucTieu = MUC_TIEU_BYTE) {', 'mucTieu = 1e9) {', 1)], r'✗ A1 mục tiêu MẶC ĐỊNH'),
  ('VS-BAC-CHAT-LUONG-TANG', [(TN, '[0.85, 0.7, 0.55, 0.4]', '[0.4, 0.55, 0.7, 0.85]', 1)], r'✗ A1 các bậc chất lượng'),
  ('BV-BO-TRONG-SUOT', [(TN, 'rgba[i] < 255', 'rgba[i] < 0', 1)], r'✗ A1 nền trong suốt'),
  ('VS-TRONG-SUOT-CHI-KHI-HET', [(TN, 'rgba[i] < 255', 'rgba[i] < 254', 1)], r'✗ A1 nền trong suốt'),
  ('VS-BAC-PNG-DAO', [(TN, '[CANH_DAI_TOI_DA, 300, 200]', '[200, 300, CANH_DAI_TOI_DA]', 1)], r'✗ A1 PNG trong suốt'),
  # ── thuNhoAnh.js: taiLogo ──
  ('BV-NUOT-KHONG-SUCCESS', [(TN, "    if (!kq || kq.success !== true) throw new Error('');", '', 1)], r'✗ A2 (JSON hỏng|máy chủ trả \{\}|success:false)'),
  ('VS-SUCCESS-LONG', [(TN, 'kq.success !== true', 'kq.success === undefined', 1)], r'✗ A2 success:false'),
  ('VS-LOI-KY-THUAT-LO', [(TN, 'lyDo: lyDoLoi(e), blob', 'lyDo: e.message, blob', 1)], r'✗ A2 (mạng đứt|JSON hỏng)'),
  ('VS-LOI-KHONG-PHAN-BIET', [(TN, "e?.code === 'QUA_CHI_TIET' ? LOI_QUA_CHI_TIET : LOI_KHONG_DOC", 'LOI_KHONG_DOC', 1)], r'✗ A1 nén hết bậc'),
  ('VS-CAU-QUA-CHI-TIET-SAI', [(TN, "'Ảnh quá chi tiết, chọn ảnh đơn giản hơn'", "'Ảnh quá lớn'", 1)], r'✗ A1 nén hết bậc'),
  ('VS-CAU-KHONG-DOC-SAI', [(TN, "'Chỉ nhận JPG, PNG, GIF'", "'Ảnh lỗi'", 1)], r'✗ A1 ảnh không đọc được'),
  # ── api.js ──
  ('BV-BO-HAN-UPLOAD', [(API, "    const hen = huy && setTimeout(() => huy.abort(), han);\n    let response, data;", "    const hen = huy && setTimeout(() => {}, han);\n    let response, data;", 1)], r'✗ (A2|A4a)'),
  ('BV-BO-SIGNAL-UPLOAD', [(API, "        ...(huy ? { signal: huy.signal } : {})\n      });\n      // POS-1", "      });\n      // POS-1", 1)], r'✗ (A2|A4a)'),
  ('BV-UPLOAD-QUA-HAN-THANH-MANG', [(API, "      data = await readBody(response);\n    } catch (e) {\n      throw huy?.signal.aborted ? loiQuaHan() : e;", "      data = await readBody(response);\n    } catch (e) {\n      throw e;", 1)], r'✗ (A2|A4a)'),
  ('VS-HAN-LOGO-10-PHUT', [(API, 'HAN_LOGO_MS = 20000', 'HAN_LOGO_MS = 600000', 1)], r'✗ A2 hạn MẶC ĐỊNH'),
  ('VS-LOGO-TAI-KHONG-HAN-MAC-DINH', [(API, "tai: (blob, han = HAN_LOGO_MS) =>", "tai: (blob, han) =>", 1)], r'✗ A2 hạn MẶC ĐỊNH'),
  ('BV-XOA-KHONG-HAN', [(API, "api.request('/settings/logo', { method: 'DELETE', han })", "api.request('/settings/logo', { method: 'DELETE' })", 1)], r'✗ A2 (hạn MẶC ĐỊNH|xoá logo cũng có hạn)'),
  ('VS-UPLOAD-GUI-JSON-HEADER', [(API, "f.append('logo', blob,", "f.append('logo_sai', blob,", 1)], r'✗ K5 gửi qua api.js'),
  # ── settings.js: máy chủ ──
  ('VS-TRAN-GOM-60KB', [(SV, 'req.file.size > LOGO_TOI_DA_BYTE', 'req.file.size >= LOGO_TOI_DA_BYTE', 1)], r'✗ A4d đúng trần'),
  ('VS-TRAN-62KB', [(SV, 'LOGO_TOI_DA_BYTE = 60 * 1024', 'LOGO_TOI_DA_BYTE = 62 * 1024', 1)], r'✗ A4d ngay TRÊN trần'),
  ('BV-BO-TRAN-60KB', [(SV, "    if (req.file.size > LOGO_TOI_DA_BYTE) return res.status(413).json(LOI_LOGO_QUA_TO);\n", '', 1)], r'✗ (A4d ngay TRÊN|A3 413)'),
  ('VS-413-THIEU-MA', [(SV, "error: 'Logo quá lớn (tối đa 60 KB) — chọn ảnh đơn giản hơn.', code: 'LOGO_QUA_TO' }", "error: 'Logo quá lớn (tối đa 60 KB) — chọn ảnh đơn giản hơn.' }", 1)], r'✗ A4d ngay TRÊN trần'),
  ('BV-VERIFY-CU-DOC-LAI-CA-DONG', [(SV, '    const daLuu = await queryOne("SELECT length(value) AS n', '    await queryOne("SELECT value FROM pos_settings WHERE key = \'store_logo\'");\n    const daLuu = await queryOne("SELECT length(value) AS n', 1)], r'✗ A3 KHÔNG đọc lại cột value'),
  ('VS-TRA-LAI-BASE64', [(SV, "        mimetype: req.file.mimetype\n", "        mimetype: req.file.mimetype,\n        logo: base64\n", 1)], r'✗ A3 KHÔNG trả base64'),
  ('BV-BO-KIEM-DA-LUU', [(SV, 'if (!daLuu || Number(daLuu.n) !== base64.length) {', 'if (false) {', 1)], r'✗ A3 ghi MẤT'),
  ('VS-KIEM-CHI-HOI-CO-DONG', [(SV, 'if (!daLuu || Number(daLuu.n) !== base64.length) {', 'if (!daLuu) {', 1)], r'✗ A3 ghi MẤT'),
  ('BV-BO-KIEM-QUYEN-LOGO', [(SV, "    if (!['owner', 'manager'].includes(req.user.role)) {\n      return res.status(403).json({ success: false, error: 'Không có quyền upload logo' });", "    if (false) {\n      return res.status(403).json({ success: false, error: 'Không có quyền upload logo' });", 1)], r'✗ A3 nhân viên thường'),
  ('VS-QUYEN-CHO-NHAN-VIEN', [(SV, "    if (!['owner', 'manager'].includes(req.user.role)) {\n      return res.status(403).json({ success: false, error: 'Không có quyền upload logo' });", "    if (!['owner', 'manager', 'staff'].includes(req.user.role)) {\n      return res.status(403).json({ success: false, error: 'Không có quyền upload logo' });", 1)], r'✗ A3 nhân viên thường'),
  ('VS-QUYEN-CHI-CHU', [(SV, "    if (!['owner', 'manager'].includes(req.user.role)) {\n      return res.status(403).json({ success: false, error: 'Không có quyền upload logo' });", "    if (!['owner'].includes(req.user.role)) {\n      return res.status(403).json({ success: false, error: 'Không có quyền upload logo' });", 1)], r'✗ A3 quản lý'),
  ('BV-BO-BOC-MULTER', [(SV, "router.post('/logo', authenticate, nhanLogo,", "router.post('/logo', authenticate, upload.single('logo'),", 1)], r'✗ K5 (loại lạ|tệp > 500)'),
  ('VS-500KB-THANH-400', [(SV, "if (err.code === 'LIMIT_FILE_SIZE') return res.status(413)", "if (err.code === 'LIMIT_FILE_SIZE') return res.status(400)", 1)], r'✗ K5 tệp > 500'),
  ('BV-LOAI-LA-ROI-500', [(SV, "if (err.code === 'LOGO_SAI_LOAI')", 'if (false)', 1)], r'✗ K5 loại lạ'),
  # ── InvoiceSettings.jsx: màn (quét cấu trúc) ──
  ('BV-BO-KHOA-O-CHON-TEP', [(IS, '                            accept="image/*"\n                            disabled={dangTaiLogo}\n', '                            accept="image/*"\n', 1)], r'✗ E2 nút tải KHOÁ'),
  ('BV-BO-CHU-DANG-TAI', [(IS, '{dangTaiLogo ? "Đang tải…" : "Upload"}', '{"Upload"}', 1)], r'✗ E2 hiện chữ'),
  ('BV-MO-KHOA-NGOAI-FINALLY', [(IS, '    } finally {\n      setDangTaiLogo(false);\n    }\n  };', '    } finally {\n    }\n    setDangTaiLogo(false);\n  };', 1)], r'✗ E2 gỡ khoá'),
  ('BV-BO-HOP-LOI', [(IS, '{config.show.logo && loiLogo && (', '{false && (', 1)], r'✗ E2 lỗi → hộp'),
  ('VS-THU-LAI-DOI-CHON-LAI', [(IS, 'taiLogoLen(loiLogo.file, loiLogo.anh)', 'taiLogoLen(loiLogo.file)', 1)], r'✗ E2 "Thử lại" gửi lại ĐÚNG'),
  ('BV-FETCH-TRAN-XOA-LOGO', [(IS, 'await logoApi.xoa();', 'await fetch("/api/pos/settings/logo", { method: "DELETE" });', 1)], r'✗ E[12]'),
  ('VS-CON-CHAN-500KB-GOC', [(IS, 'if (file) taiLogoLen(file);', 'if (file && file.size > 500 * 1024) return;\n    if (file) taiLogoLen(file);', 1)], r'✗ A1 màn không còn chặn'),
  # ── vòng sửa 1 (soát độc lập): hạn phủ cả thân, ca PNG cuối ảnh, Thử lại, ghi lệch, lỗi nội bộ, đăng ký bài ──
  ('BV-READBODY-NGOAI-HAN', [(API, "      data = await readBody(response);\n    } catch (e) {\n      throw huy?.signal.aborted ? loiQuaHan() : e;\n    } finally {\n      clearTimeout(hen);\n    }\n", "    } catch (e) {\n      throw huy?.signal.aborted ? loiQuaHan() : e;\n    } finally {\n      clearTimeout(hen);\n    }\n    data = await readBody(response);\n", 1)], r'✗ A2 máy chủ trả ĐẦU rồi treo'),
  ('VS-TRONG-SUOT-CHI-QUET-DAU', [(TN, 'for (let i = 3; i < rgba.length; i += 4)', 'for (let i = 3; i < Math.min(rgba.length, 8); i += 4)', 1)], r'✗ A1 điểm trong suốt chỉ ở CUỐI'),
  ('VS-THU-LAI-NEN-LAI', [(TN, 'anh = anh || await thuNho(file);', 'anh = await thuNho(file);', 1)], r'✗ A2 "Thử lại" có ảnh đã thu nhỏ sẵn'),
  ('VS-KIEM-LUU-CHI-SO-100', [(SV, 'Number(daLuu.n) !== base64.length', 'Number(daLuu.n) < 100', 1)], r'✗ A3 ghi LỆCH'),
  ('VS-LOI-MULTER-LA-THANH-400', [(SV, "    next(err);\n  });", "    res.status(400).json({ success: false, error: err.message });\n  });", 1)], r'✗ K4 lỗi multer khác'),
  ('BV-CATCH-POST-LO-LOI-NOI-BO', [(SV, "    console.error('Upload logo error:', err);\n    res.status(500).json(loiMayChuLogo(err));", "    console.error('Upload logo error:', err);\n    res.status(500).json({ success: false, error: err.message });", 1)], r'✗ A3 lỗi bất ngờ'),
  ('VS-CATCH-MAT-KET-NOI-KHO', [(SV, "if (err && err.code === 'KHO_MAT_KET_NOI') return", 'if (false) return', 1)], r'✗ A3 mất kết nối kho'),
  ('BV-BO-XOA-HOP-LOI-CU', [(IS, "    setLoiLogo(null);\n    try {\n      const r = await taiLogo", "    try {\n      const r = await taiLogo", 1)], r'✗ E2 taiLogoLen: gỡ hộp lỗi cũ'),
  ('BV-THU-LAI-KHONG-TRUYEN-ANH', [(IS, 'logoApi.tai(blob), anh });', 'logoApi.tai(blob) });', 1)], r'✗ E2 "Thử lại" truyền ảnh'),
  ('VS-HOP-LOI-ANH-NULL', [(IS, 'anh: r.blob ? { blob: r.blob, dataUrl: r.dataUrl } : null', 'anh: null', 1)], r'✗ E2 lỗi → hộp lỗi GIỮ ảnh'),
  ('BV-BO-HIEN-ANH-SAU-TAI', [(IS, '      setLogo(r.dataUrl);\n', '', 1)], r'✗ E2 thành công → hiện ngay ảnh'),
  ('BV-BO-BAO-XONG-LOGO', [(IS, '      baoXong("Đã tải logo lên");\n', '', 1)], r'✗ E2 thành công → hiện ngay ảnh'),
  ('BV-BO-XOA-GIA-TRI-O-CHON-TEP', [(IS, '    e.target.value = "";\n', '', 1)], r'✗ E2 chọn lại CÙNG tệp'),
  ('BV-CATCH-NGOAI-NUOT-LOI', [(IS, 'baoLoiTu("tải logo lên", err);', '', 1)], r'✗ E2 lỗi bất ngờ ngoài taiLogo'),
  ('BV-HUY-DANG-KY-BAI-THU', [('kiem_tra_truoc_khi_giao.js', "chayBaiThat('cong_cu/thu_LOGOTAI1.js');", "", 1)], r'✗ K6 bài thử này được đăng ký'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. node_modules nối symlink (chỉ đọc). Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_logotai1_')
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'))
  shutil.copy(os.path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), os.path.join(tmp, 'kiem_tra_truoc_khi_giao.js'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep) or os.path.realpath(p).startswith(os.path.realpath(GOC) + os.sep + 'node_modules'):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--goc', tmp]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra or 'bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=BAI):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu', 'tram_in'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^(cong_cu|tram_in)/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  tmp = tempfile.mkdtemp(prefix='dotbien_logotai1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if not os.path.exists(os.path.join(tmp, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l or 'ĐO' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:90]: print('   ' + l[:200])
    if len(dong) > 90: print(f'   … (+{len(dong) - 90} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      print(f'SỐ CA {b}: {so_ca((r.stdout or "") + (r.stderr or ""))}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({(d[3] if len(d) > 3 else BAI) for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)

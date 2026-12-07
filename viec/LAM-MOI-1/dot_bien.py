#!/usr/bin/env python3
"""LAM-MOI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LAM-MOI-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LAM-MOI-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/BAN-THU-1/dot_bien.py: chép client/src/ ra thư mục tạm (BẢN CHÉP THẬT), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3),
chạy `node cong_cu/thu_LAMMOI1.js --may-chu <bản sao>/server`. BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu
= LẠC. Xanh trọn = SỐNG. Không đụng client/src/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_LAMMOI1.js'
HK = 'client/src/utils/lamMoiKhiQuayLai.js'
BM = 'client/src/pages/BanHang/BanHangMoi.jsx'
TC = 'client/src/pages/CaiDat/BanKhongKiemKho.jsx'
KHOA_TAI = "(batDau && Date.now() - batDau < nhipMs * HE_SO_HAN_TAI)"
KIEM_AN = "if (" + KHOA_TAI + " || trang?.visibilityState === 'hidden') return;"
RA_CO = " finally { if (luot === ma) batDau = 0; }"
BAO_LOI = "if (!ngam && luot > daGhi) baoLoi(e);"
GHI_KHOA = "      if (luot < daGhi) return;\n      daGhi = luot;\n      const moi = JSON.stringify(ds);\n      if (moi === khoa) return;\n      khoa = moi;\n      datDs(ds);\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── hook: khi nào gọi ──
  ('VS-bo-kiem-tab-an', [(HK, KIEM_AN, "if (" + KHOA_TAI + ") return;", 1)], r'✗ H2|✗ B2'),
  ('BV-bo-chan-goi-chong', [(HK, KIEM_AN, "if (trang?.visibilityState === 'hidden') return;", 1)], r'✗ H4'),
  ('BV-bo-nghe-visibilitychange', [(HK, "    trang?.addEventListener?.('visibilitychange', chay);\n", '', 1)], r'✗ H1|✗ B1'),
  ('BV-bo-nghe-focus', [(HK, "    cuaSo?.addEventListener?.('focus', chay);\n", '', 1)], r'✗ H1|✗ B3'),
  ('VS-nhip-sai', [(HK, 'setInterval(chay, nhipMs)', 'setInterval(chay, 30000)', 1)], r'✗ H3'),
  ('VS-nhip-bo-doi-so', [(HK, 'setInterval(chay, nhipMs)', 'setInterval(chay, CHU_KY_LAM_MOI_MS)', 1)], r'✗ H3b'),
  ('VS-hang-so-nhip-sai', [(HK, 'CHU_KY_LAM_MOI_MS = 60000', 'CHU_KY_LAM_MOI_MS = 30000', 1)], r'✗ H0|✗ H3|✗ B4'),
  # ── hook: dọn khi rời màn ──
  ('BV-bo-don-nhip', [(HK, 'clearInterval(h); ', '', 1)], r'✗ H5|✗ B5'),
  ('VS-quen-go-visibilitychange', [(HK, "trang?.removeEventListener?.('visibilitychange', chay); ", '', 1)], r'✗ H5|✗ B5'),
  ('VS-quen-go-focus', [(HK, "cuaSo?.removeEventListener?.('focus', chay); ", '', 1)], r'✗ H5|✗ B5'),
  ('VS-khong-dung-lai-khi-doi-ham', [(HK, '}, [lamMoi, nhipMs]);', '}, []);', 1)], r'✗ H7'),
  # ── hook: lỗi / treo không kẹt, lượt cũ không mở khoá lượt mới ──
  ('VS-ket-co-dang-tai', [(HK, RA_CO, '', 1)], r'✗ H4|✗ H6'),
  ('VS-khong-het-han-tai', [(HK, KHOA_TAI, 'batDau', 1)], r'✗ H8'),
  ('VS-het-han-qua-ngan', [(HK, 'HE_SO_HAN_TAI = 2;', 'HE_SO_HAN_TAI = 1;', 1)], r'✗ H8'),
  ('VS-het-han-qua-dai', [(HK, 'HE_SO_HAN_TAI = 2;', 'HE_SO_HAN_TAI = 3;', 1)], r'✗ H8'),
  ('VS-luot-cu-mo-khoa-luot-moi', [(HK, RA_CO, ' finally { batDau = 0; }', 1)], r'✗ H9'),
  # ── taoBoNap: so nội dung, lỗi ngầm, bản về muộn, khoá không lùi ──
  ('VS-luon-coi-la-doi', [(HK, "      if (moi === khoa) return;\n", '', 1)], r'✗ D2'),
  ('VS-so-theo-so-luong-mon', [(HK, 'const moi = JSON.stringify(ds);', 'const moi = String(ds.length);', 1)], r'✗ D3'),
  ('VS-loi-ngam-van-bao', [(HK, BAO_LOI, "if (luot > daGhi) baoLoi(e);", 1)], r'✗ D4'),
  ('VS-loi-dau-khong-bao', [(HK, BAO_LOI, "if (false) baoLoi(e);", 1)], r'✗ D5'),
  ('VS-ngam-mac-dinh-true', [(HK, 'async (ngam = false)', 'async (ngam = true)', 1)], r'✗ D5'),
  ('BV-bo-ban-ve-muon', [(HK, "      if (luot < daGhi) return;\n", '', 1)], r'✗ D6'),
  ('VS-quen-dat-da-ghi', [(HK, "      daGhi = luot;\n", '', 1)], r'✗ D6'),
  ('VS-da-ghi-chi-khi-doi', [(HK, "      daGhi = luot;\n      const moi = JSON.stringify(ds);\n      if (moi === khoa) return;\n      khoa = moi;\n",
    "      const moi = JSON.stringify(ds);\n      if (moi === khoa) return;\n      daGhi = luot;\n      khoa = moi;\n", 1)], r'✗ D13'),   # lỗi lần soát 3: daGhi chỉ tăng khi nội dung đổi
  ('VS-bo-theo-luot-bat-dau', [(HK, "if (luot < daGhi) return;", "if (luot !== soLuot) return;", 1)], r'✗ D10|✗ D11'),   # đúng LỖI CŨ lần soát 2: so với lượt đã BẮT ĐẦU
  ('VS-loi-theo-luot-bat-dau', [(HK, "luot > daGhi) baoLoi(e);", "luot === soLuot) baoLoi(e);", 1)], r'✗ D12'),
  ('VS-loi-muon-van-bao', [(HK, BAO_LOI, "if (!ngam) baoLoi(e);", 1)], r'✗ D8'),
  ('VS-ghi-khoa-luot-bo', [(HK, GHI_KHOA, "      const moi = JSON.stringify(ds);\n      if (moi === khoa) return;\n      khoa = moi;\n      if (luot < daGhi) return;\n      daGhi = luot;\n      datDs(ds);\n", 1)], r'✗ D9'),   # đúng LỖI CŨ lần soát 1: lượt bị bỏ vẫn ghi khoá
  # ── dải vàng ──
  ('BV-dai-bo-hook', [(TC, "  useLamMoiKhiQuayLai(doc);", '', 1)], r'✗ B1|✗ W8'),
  ('VS-dai-nhip-rieng', [(TC, "  useLamMoiKhiQuayLai(doc);", "  useEffect(() => { const h = setInterval(doc, 60000); return () => clearInterval(h); }, []);", 1)], r'✗ B1|✗ W7|✗ W8'),
  # ── màn Bán hàng ──
  ('BV-bm-bo-hook', [(BM, "  useLamMoiKhiQuayLai(lamMoiNgam);\n", '', 1)], r'✗ W1'),
  ('VS-bm-thieu-flash', [(BM, 'Promise.all([napSanPham(true), napFlash()])', 'Promise.all([napSanPham(true)])', 1)], r'✗ W4'),
  ('VS-bm-lam-moi-co-bao-loi', [(BM, 'Promise.all([napSanPham(true), napFlash()])', 'Promise.all([napSanPham(), napFlash()])', 1)], r'✗ W4'),
  ('VS-bm-flash-nhip-rieng', [(BM, "  }, [napSanPham, napFlash]);\n  const lamMoiNgam", "    const h = setInterval(napFlash, 60000);\n    return () => clearInterval(h);\n  }, [napSanPham, napFlash]);\n  const lamMoiNgam", 1)], r'✗ W4|✗ W7'),
  ('BV-bm-khong-datsp', [(BM, 'datDs: setSp,', 'datDs: () => {},', 1)], r'✗ W2'),
  ('BV-bm-bo-nap-qua-bo', [(BM, "  const napSanPham = useCallback((ngam = false) => boNapSp.current(ngam), []);",
    "  const napSanPham = useCallback(async () => { setSp(await productsApi.list({ with_stock: 'true' })); }, []);", 1)], r'✗ W2'),
  ('VS-bm-lam-moi-xoa-gio', [(BM, "const napSanPham = useCallback((ngam = false) => boNapSp.current(ngam), []);",
    "const napSanPham = useCallback((ngam = false) => { setGio([]); return boNapSp.current(ngam); }, []);", 1)], r'✗ W2|✗ W3'),
  ('VS-bm-lan-dau-ngam', [(BM, "    napSanPham();\n    napFlash();", "    napSanPham(true);\n    napFlash();", 1)], r'✗ W5'),
  ('VS-bm-hoan-tat-khong-lam-moi-ngam', [(BM, 'setGiao(null); napSanPham(true);', 'setGiao(null); napSanPham();', 1)], r'✗ W6'),
  ('BV-bm-hoan-tat-khong-lam-moi', [(BM, 'setGiao(null); napSanPham(true);', 'setGiao(null);', 1)], r'✗ W6'),
]


def ban_sao(thay):
  """Chép client/src/ ra thư mục tạm (+ thư mục server rỗng cho cờ --may-chu), áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_lammoi1_')
  os.makedirs(os.path.join(tmp, 'server'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
  return ['node', os.path.join(GOC, BAI), '--may-chu', os.path.join(tmp, 'server')]


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'LỖI CHẠY BÀI' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      if not re.search(r'\d+ đạt · 0 hỏng', ra):
        return ten, 'LẠC', 'thoát 0 mà không in dòng tổng — bài treo, không phải SỐNG'   # K3: bài sập / treo ≠ BẮT, ≠ SỐNG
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
    ra = (r.stdout or '') + (r.stderr or '')
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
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
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)

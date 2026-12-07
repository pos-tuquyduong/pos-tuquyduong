#!/usr/bin/env python3
"""NHAN-RO-1 — đột biến cho MỖI chỗ đổi chữ: VS- (đổi sai cách) và BV- (bỏ đổi). Chạy ở GỐC kho:
    python3 viec/NHAN-RO-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/NHAN-RO-1/dot_bien.py --liet-ke           (chỉ in danh sách)
    python3 viec/NHAN-RO-1/dot_bien.py --cay-goc <sha>     (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài; --het in mọi dòng ✗;
                                                          --gia-nhanh: chạy bài với cờ --nhanh-viec — cây không lịch sử thì N7 phải đỏ)

Khuôn viec/THONG-TIN-MON-1/dot_bien.py: chép client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_NHANRO1.js --may-chu <bản sao>/server` (bài đọc <bản sao>/client/src).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_NHANRO1.js'
KH, F, NG = 'client/src/pages/Kho/ThongTinKhach.jsx', 'client/src/components/ThongTinMon.jsx', 'client/src/pages/CaiDat/NhomGiaBan.jsx'
CP, TM, SP = 'client/src/pages/Kho/KhoiCachPha.jsx', 'client/src/pages/Kho/ToppingMon.jsx', 'client/src/pages/Kho/SanPham.jsx'
TT, NC, CT, ST = 'client/src/pages/CaiDat/ToppingToiDa.jsx', 'client/src/pages/CaiDat/NhuCau.jsx', 'client/src/pages/CaiDat/ChuongTrinh.jsx', 'client/src/pages/Settings.jsx'
ANH = '      <span className="kho-nho">Ảnh hiện ở quầy và trên App</span>\n'
TD = """<div className="card-title" style={{ marginBottom: '0.5rem' }}>Topping — số phần tối đa mỗi loại / ly</div>"""

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── khối trang món Kho ──
  ('BV-TIEU-DE-H3', [(KH, '<h3 className="card-title">Mô tả hiển thị trên web</h3>', '<h3 className="card-title">Thông tin cho khách (App)</h3>', 1)], r'✗ N1a '),
  ('BV-TIEU-DE-NUT', [(KH, "          Mô tả hiển thị trên web {mo ? '▾' : '▸'}", "          Thông tin cho khách (App) {mo ? '▾' : '▸'}", 1)], r'✗ N2a '),
  ('VS-TIEU-DE-NUT-APP', [(KH, "          Mô tả hiển thị trên web {mo ? '▾' : '▸'}", "          Mô tả hiển thị trên App {mo ? '▾' : '▸'}", 1)], r'✗ N2a '),
  ('BV-DONG-NHO-MON-MOI', [(KH, '        <div className="kho-nho">{DONG_NHO}</div>\n', '', 1)], r'✗ N1b '),
  ('VS-DONG-NHO-CHI-KHI-MO', [(KH, '<div className="kho-nho" style={{ marginTop: 4 }}>{DONG_NHO}</div>', '{mo && <div className="kho-nho" style={{ marginTop: 4 }}>{DONG_NHO}</div>}', 1)], r'✗ N2b '),
  ('BV-LUU-MON-TRUOC', [(KH, 'để nhập mô tả hiển thị trên web.</div>', 'để nhập mô tả, giới thiệu, video cho App.</div>', 1)], r'✗ N6 pages/Kho/ThongTinKhach.jsx: "Lưu món trước'),
  ('BV-LOI-TAI', [(KH, "baoLoiTu('tải mô tả hiển thị trên web', e)", "baoLoiTu('tải thông tin cho khách', e)", 1)], r"✗ N6 pages/Kho/ThongTinKhach.jsx: \"baoLoiTu"),
  ('VS-TEN-CU-TRONG-TITLE', [(KH, 'aria-expanded={mo} onClick={moKhoi}>', 'aria-expanded={mo} title="Thông tin cho khách (App)" onClick={moKhoi}>', 1)], r'✗ N5a '),
  # ── gợi ý từng ô (FormThongTinMon) ──
  ('BV-GOI-Y-O-CHU', [(F, "ký tự</span>\n      {goiY(cot)}\n", "ký tự</span>\n", 1)], r'✗ N3 ô mo_ta'),
  ('BV-GOI-Y-NHOM', [(F, "      {goiY(o)}\n", "", 1)], r'✗ N3 ô nhu_cau'),
  ('BV-GOI-Y-YOUTUBE', [(F, "        {goiY('youtube')}\n", "", 1)], r'✗ N3 ô youtube'),
  ('VS-GOI-Y-GIOI-THIEU-CO-QUAY', [(F, "gioi_thieu: 'Chỉ trên web — đoạn giới thiệu, giữ xuống dòng'", "gioi_thieu: WEB_QUAY", 1)], r'✗ N3 ô gioi_thieu'),
  ('VS-GOI-Y-NGOAI-O', [(F, "    <div data-o={o} style={{ marginBottom: 6 }}>\n      <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{tieuDe}</div>\n      {goiY(o)}\n",
     "    <>{goiY(o)}<div data-o={o} style={{ marginBottom: 6 }}>\n      <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{tieuDe}</div>\n", 1),
    (F, "' (đang ẩn trên web)' : ''}</button>)}\n    </div>\n  );", "' (đang ẩn trên web)' : ''}</button>)}\n    </div></>\n  );", 1)], r'✗ N3 ô nhu_cau'),
  ('BV-AN-TREN-WEB', [(F, "' (đang ẩn trên web)'", "' (ẩn ở App)'", 1)], r'✗ N4 '),
  # ── bảng rà soát (A2 / A3) — vòng sửa 2: chữ mới theo cách gọi sẵn có của màn ("App") ──
  ('BV-NHOMGIA', [(NG, '>Mô tả hiển thị trên web sửa ở Kho', '>Thông tin cho khách sửa ở Kho', 1)], r'✗ N6 pages/CaiDat/NhomGiaBan'),
  ('BV-CACH-PHA', [(CP, 'Cách pha — chỉ nhân viên thấy</h3>', 'Cách pha</h3>', 1)], r'✗ N9b '),
  ('BV-GHI-CHU-NHANH', [(TM, '>Ghi chú nhanh — nút chọn khi gọi món (quầy và App)</h3>', '>Ghi chú nhanh</h3>', 1)], r'✗ N6 pages/Kho/ToppingMon'),
  ('BV-ANH-MON-MOI', [(SP, "Bỏ ảnh</button>}\n" + ANH, "Bỏ ảnh</button>}\n", 1)], r'✗ N6 pages/Kho/SanPham'),
  ('BV-ANH-MON-SUA', [(SP, ANH + "      <span className=\"kho-nho\">{co ?", "      <span className=\"kho-nho\">{co ?", 1)], r'✗ N6 pages/Kho/SanPham'),
  ('BV-TOPPING-TOI-DA', [(TT, '>Topping — số phần tối đa mỗi loại / ly</div>', '>Topping</div>', 1)], r'✗ N9a '),
  ('VS-TOPPING-NGHIA-CU', [(TT, '>Topping — số phần tối đa mỗi loại / ly</div>', '>Topping — số phần tối đa mỗi ly</div>', 1)], r'✗ N9a '),   # soát lần 3: đúng lỗi cũ
  ('BV-GAN-NHU-CAU', [(NC, '>Gắn nhu cầu cho món — hiển thị trên App + thẻ ⓘ ở quầy</div>', '>Gắn nhu cầu cho món</div>', 1)], r'✗ N6 pages/CaiDat/NhuCau.jsx: ">Gắn nhu cầu'),
  ('VS-GAN-NHU-CAU-THIEU-QUAY', [(NC, '>Gắn nhu cầu cho món — hiển thị trên App + thẻ ⓘ ở quầy</div>', '>Gắn nhu cầu cho món — hiển thị trên App</div>', 1)], r'✗ N6 pages/CaiDat/NhuCau.jsx: ">Gắn nhu cầu'),   # soát lần 1
  ('BV-CHUONG-TRINH', [(CT, '/> Chương trình đặc biệt — hiển thị trên App</div>', '/> Chương trình</div>', 1)], r'✗ N6 pages/CaiDat/ChuongTrinh'),
  ('BV-DIEM-THUONG', [(ST, 'Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', 'Các con số dưới đây lưu trong cài đặt, không nằm trong code. Chỉnh xong bấm Lưu là áp dụng ngay.', 1)], r'✗ N6 pages/Settings'),
  ('VS-DIEM-CAU-CU-SAI-CHO', [(ST, 'Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', 'Khách có số điện thoại được cộng điểm khi mua, dùng điểm đổi quà ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', 1)], r'✗ N6 pages/Settings'),   # soát lần 1: đúng lỗi cũ
  ('VS-DIEM-NOI-DOI-QUA', [(ST, 'Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', 'Cách khách được cộng điểm khi mua. Khách đổi điểm lấy quà ở quầy hoặc trên web — danh sách quà ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', 1)], r'✗ N6 pages/Settings'),   # soát lần 2: đúng lỗi cũ
  # ── soát lần 1: chữ mới bị đưa vào chú thích (dò chuỗi phải bỏ chú thích) ──
  ('VS-ANH-CHU-THICH', [(SP, ANH, '      {/* <span className="kho-nho">Ảnh hiện ở quầy và trên App</span> */}\n', 2)], r'✗ N6 pages/Kho/SanPham'),
  ('VS-DIEM-CHU-THICH', [(ST, 'Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', '{/* Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay. */}', 1)], r'✗ N6 pages/Settings'),
  # ── soát lần 2: chữ mới nằm trong nhánh KHÔNG BAO GIỜ vẽ ({false && …}) ──
  ('VS-TOPPING-DEAD', [(TT, TD, '{false && ' + TD + '}<div className="card-title">Tp</div>', 1)], r'✗ N9a '),
  # ── soát lần 3: nhánh không vẽ dạng khác — hai thành phần nhỏ nay DỰNG thật (N9) ──
  ('VS-TOPPING-TRA-NULL', [(TT, '  return (\n', '  if (true) return null;\n  return (\n', 1)], r'✗ N9a '),
  ('VS-TOPPING-BA-NGOI', [(TT, TD, '{false ? ' + TD + ' : <div className="card-title">Tp</div>}', 1)], r'✗ N9a '),
  ('VS-CACH-PHA-PHU-DINH', [(CP, '<h3 className="card-title">Cách pha — chỉ nhân viên thấy</h3>', '{!1 && <h3 className="card-title">Cách pha — chỉ nhân viên thấy</h3>}<h3 className="card-title">Cp</h3>', 1)], r'✗ N9b '),
  ('VS-DIEM-DEAD', [(ST, 'Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', "{false && 'Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.'}", 1)], r'✗ N6 pages/Settings'),
  ('VS-ANH-DEAD', [(SP, ANH, '      {false && <span className="kho-nho">Ảnh hiện ở quầy và trên App</span>}\n', 2)], r'✗ N6 pages/Kho/SanPham'),
  # ── soát lần 2: một màn một cách gọi — màn gọi "App" không được lẫn "web" (N8; đúng lỗi vòng sửa 1 trở lại) ──
  ('VS-WEB-TOPPING-BAN-RIENG', [(TM, '(quầy và App), không cần kèm ly', '(quầy và web), không cần kèm ly', 1)], r'✗ N8 pages/Kho/ToppingMon'),
  ('VS-WEB-SANPHAM-DANG-BAN', [(SP, 'Tắt = ẩn khỏi quầy và App', 'Tắt = ẩn khỏi quầy và web', 1)], r'✗ N8 pages/Kho/SanPham'),
  ('VS-WEB-TOPPING-TOI-DA', [(TT, 'lẫn App khách.', 'lẫn web khách.', 1)], r'✗ N8 pages/CaiDat/ToppingToiDa'),
  ('VS-WEB-NHU-CAU-AN', [(NC, ' Muốn App tạm không hiện', ' Muốn web tạm không hiện', 1)], r'✗ N8 pages/CaiDat/NhuCau'),
  ('VS-WEB-CHUONG-TRINH-MO-TA', [(CT, 'Mô tả ngắn (hiện trên App)', 'Mô tả ngắn (hiện trên web)', 1)], r'✗ N8 pages/CaiDat/ChuongTrinh'),
  # ── không đụng màn đã chốt (N7a so nội dung với gốc; N7b đoạn thẻ ⓘ NutThongTin trong file dùng chung) ──
  ('VS-SUA-MAN-CHOT', [('client/src/pages/BanHang/tinh.js', ' * BanHang/tinh.js — phép tính THUẦN', ' * BanHang/tinh.js — sửa nhầm màn đã chốt — phép tính THUẦN', 1)], r'✗ N7a '),
  ('VS-NUT-DUNG', [(F, 'const dung = (e) => e.stopPropagation();', 'const dung = () => {};', 1)], r'✗ N7b '),   # soát lần 4: hàm phụ ngoài đoạn cũ
  ('VS-NUT-THONG-TIN-DOI-CHU', [(F, '<DongThongTin ten="Thể chất hợp"', '<DongThongTin ten="Thể chất hợp (web)"', 1)], r'✗ N7b '),
  # soát lần 2: thành phần dùng chung của màn chốt (In, Khách hàng)
  ('VS-SUA-IN-PHIEU', [('client/src/components/InPhieu.jsx', ' * InPhieu.jsx — vẽ và in tem cốc', ' * InPhieu.jsx — sửa nhầm — vẽ và in tem cốc', 1)], r'✗ N7a .*InPhieu'),
  ('VS-SUA-GIFTCARD', [('client/src/components/GiftCardKhach.jsx', ' * QUA-TANG-1 · M2', ' * QUA-TANG-1 — sửa nhầm · M2', 1)], r'✗ N7a .*GiftCardKhach'),   # soát lần 3: danh sách TRẮNG
  ('VS-SUA-HO-SO-KHACH', [('client/src/components/HoSoKhach.jsx', ' * HO-SO-2 — khối "Hồ sơ"', ' * HO-SO-2 — sửa nhầm — khối "Hồ sơ"', 1)], r'✗ N7a .*HoSoKhach'),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_nhanro1_')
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


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=120)
  return r.returncode, sach((r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if ma == 2 or 'BÀI SẬP' in ra or not re.search(r'TỔNG: \d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập: ' + (hong[-1][:160] if hong else ra.strip()[-160:])
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  tmp = tempfile.mkdtemp(prefix='dotbien_nhanro1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    them = ['--nhanh-viec'] if '--gia-nhanh' in sys.argv else []   # soát lần 4: cờ argv — "đang ở nhánh việc" ở cây KHÔNG có lịch sử → N7 phải ĐỎ
    r = subprocess.run(['node', bai, *them], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    toi = len(dong) if '--het' in sys.argv else 8
    for l in dong[:toi]: print('   ' + l[:200])
    if len(dong) > toi: print(f'   … (+{len(dong) - toi} dòng)')
    tong = re.findall(r'\d+ đạt · \d+ hỏng', ra)
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else [BAI, 'cong_cu/thu_THONGTINMON1.js']
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)
  tong = re.findall(r'\d+ đạt · \d+ hỏng', ra)
  ok = ma == 0 and bool(tong) and tong[-1].endswith(' 0 hỏng')
  print(f'ĐỐI CHỨNG {BAI} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {tong[-1] if tong else ra[-200:]}')
  if not ok:
    sys.exit(1)
  kq = [chay(*d) for d in ds]
  for ten, tt, ghi in kq:
    print(f'{tt:5} {ten}: {ghi}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\n{bat}/{len(kq)} đột biến bị BẮT')
  sys.exit(0 if bat == len(kq) else 1)

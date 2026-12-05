P = '/home/user/pos-tuquyduong/cong_cu/gia_lap/chay.js'
s = open(P, encoding='utf-8').read()

def thay(goc, moi):
    global s
    assert s.count(goc) == 1, (goc[:60], s.count(goc))
    s = s.replace(goc, moi)

# 1. điều kiện trong/bằng gọn: cả hai đã realpath → (tam + sep) bắt đầu bằng (kho + sep); --may-chu thiếu giá trị không ném
thay("""  const may = duongThat(path.resolve(thamSo('--may-chu', path.join(GOC, 'server'))));
  const tam = duongThat(duong);
  for (const kho of new Set([path.join(duongThat(GOC), 'data'), path.join(may, '..', 'data')].map(duongThat))) {
    const rel = path.relative(kho, tam);
    if (rel === '' || !(rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel))) return kho;
  }
  return '';
""", """  const may = duongThat(path.resolve(thamSo('--may-chu', '') || path.join(GOC, 'server')));   // thiếu giá trị → như không truyền (main() sập thoát 2 như cũ)
  const tam = duongThat(duong);
  for (const kho of [path.join(duongThat(GOC), 'data'), path.join(may, '..', 'data')].map(duongThat)) {
    if ((tam + path.sep).startsWith(kho + path.sep)) return kho;   // cả hai đã realpath: bằng hoặc bên trong; `data_ke_ben` cạnh data/ không khớp
  }
  return '';
""")

# 2. kho.db có sẵn trong --kho (liên kết về data/pos_thu.db) → kho của cha luôn là thư mục MỚI, chưa có kho.db
thay("""if (KHO && khoTamTrongKhoThat(KHO)) { viet(`Giả lập: TỪ CHỐI chạy — --kho nằm trong data/ của kho thật: ${KHO}`); process.exit(3); }
""", """if (KHO && khoTamTrongKhoThat(KHO)) { viet(`Giả lập: TỪ CHỐI chạy — --kho nằm trong data/ của kho thật: ${KHO}`); process.exit(3); }
if (KHO && fs.lstatSync(path.join(KHO, 'kho.db'), { throwIfNoEntry: false })) { viet(`Giả lập: TỪ CHỐI chạy — --kho đã có kho.db (kho tạm của cha luôn là thư mục mới, rỗng): ${KHO}`); process.exit(3); }
""")

open(P, 'w', encoding='utf-8').write(s)
print('ok')

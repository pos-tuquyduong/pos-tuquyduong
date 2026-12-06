#!/usr/bin/env python3
"""QUYEN-RA-1 A1 — bảng rà "ai được làm gì": sinh TỰ ĐỘNG từ code thật (server/ + client/src/). Không chép tay.

Chạy:  python3 viec/QUYEN-RA-1/ra_quyen.py            → in bảng (markdown) ra màn hình
       python3 viec/QUYEN-RA-1/ra_quyen.py --ghi      → thay khối giữa hai dấu <!-- BANG-RA … --> trong viec/QUYEN-RA-1/ke_hoach.md
       python3 viec/QUYEN-RA-1/ra_quyen.py --json     → in danh sách đường (cho bài thử A8 dùng lại lúc gộp)

Cách dò (giới hạn ghi rõ — K4 TU-CHAY-6):
 - Đường = mọi `router.<get|post|put|patch|delete>('<đường>', …)` trong các tệp đã gắn vào app (server/index.js `app.use`), kể cả bộ con của kho.
 - Cổng ở ĐẦU đường = các tên trong CONG (checkPermission('x'), QUAN_LY, CHU_QUAN, chiChuQuan …) đứng trước thân hàm; `router.use(…)` có cổng
   thì áp cho mọi đường khai báo SAU nó trong cùng tệp.
 - Chặn TRONG THÂN = dòng có so vai trò (`role === / !== 'owner'`, VAI_QUAN_LY, laQuanLy, anGia), quyenKho.co, coQuyen, đọc pos_permissions —
   tính cho đường gần nhất phía trên. KHÔNG theo hàm phụ ở tệp khác: các hàm phụ có chặn được liệt kê riêng ở HAM_PHU (dò bằng grep).
 - Nút client = tệp trong client/src/ có chuỗi khớp đường (tham số `:id` khớp `${…}`); quyền client của tệp lấy từ MAN (đọc từ menu.js,
   theCaiDat.js, Kho/index.jsx — số dòng in kèm).
"""
import re, glob, os, sys, json, collections, functools

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
os.chdir(GOC)
doc = functools.lru_cache(maxsize=None)(lambda p: open(p, encoding='utf-8').read())
so_dong = lambda s, i: s.count('\n', 0, i) + 1


def bo_chu_thich(s):
    """Thay chú thích bằng khoảng trắng CÙNG ĐỘ DÀI (giữ vị trí / số dòng). Bỏ qua chuỗi để không cắt nhầm '//' trong URL."""
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c in '\'"`':
            j = i + 1
            while j < n and s[j] != c:
                j += 2 if s[j] == '\\' else 1
            out.append(s[i:j + 1]); i = j + 1
        elif s.startswith('//', i):
            j = s.find('\n', i); j = n if j < 0 else j
            out.append(' ' * (j - i)); i = j
        elif s.startswith('/*', i):
            j = s.find('*/', i + 2); j = n if j < 0 else j + 2
            out.append(re.sub(r'[^\n]', ' ', s[i:j])); i = j
        else:
            out.append(c); i += 1
    return ''.join(out)


# ---------- 1. Tệp nào gắn ở đường nào (server/index.js) ----------
def bang_gan():
    s = doc('server/index.js')
    bien = dict(re.findall(r"const (\w+) = require\('\./([^']+)'\)", s))
    gan = []
    for m in re.finditer(r"app\.use\('(/api/[^']+)',\s*(?:require\('\./([^']+)'\)(\.\w+)?|(\w+))\s*\)", s):
        tien_to, req, thuoc, ten = m.groups()
        tep = req or bien.get(ten)
        if not tep or thuoc:   # .webhook … = đường công khai riêng, không phải cổng nhân viên
            continue
        tep = 'server/' + tep + ('' if tep.endswith('.js') else '.js')
        if os.path.isdir(tep[:-3]):
            tep = tep[:-3] + '/index.js'
        gan.append((tien_to, tep))
    # bộ con của kho: kho/duong.js `router.use(require('./duongX')(…))`
    kho = doc('server/kho/duong.js')
    for m in re.finditer(r"router\.use\(require\('\./(\w+)'\)", kho):
        gan.append(('/api/pos/kho', 'server/kho/%s.js' % m.group(1)))
    return gan


# ---------- 2. Cổng ----------
VAI = {'owner': 'chủ', 'manager': 'quản lý', 'staff': 'nhân viên'}
NGOAI = {   # cổng định nghĩa ở tệp khác (middleware dùng chung)
    'authenticate': ['đăng nhập'], 'xacThucPos': ['đăng nhập'], 'authenticateServiceOrUser': ['đăng nhập / khoá SX'],
    'xacThucTram': ['khoá trạm in'], 'canKhoaMan': ['khoá màn khách'], 'sxDaNgat': ['SX đã ngắt (403 mọi người)'],
}


def ten_vai(ds):
    ds = [v for v in ('owner', 'manager', 'staff') if v in ds]
    return 'vai: ' + ('mọi vai' if len(ds) == 3 else '+'.join(VAI[v] for v in ds))


def cong_trong(expr, bi_danh):
    """Các cổng có trong một đoạn mã (đầu đường, hoặc vế phải của một định nghĩa)."""
    ds = []
    for m in re.finditer(r"checkPermission\(\s*['\"](\w+)['\"]\s*\)|canQuyen\(\s*'(\w+)'[^)]*\)|checkRole\(([^)]*)\)|(role\s*===\s*'owner'\s*\?\s*next|"
                         r"role\s*!==\s*'owner'\)\s*return[^\n]*403)|(laQuanLy\(req\.user\)\s*\?\s*next)|\b(\w+)\b", expr):
        q, nd, vai, chu, ql, ten = m.groups()
        if ql:
            ds.append('vai: chủ+quản lý'); continue
        if q or nd:
            ds.append('quyền ' + (q or nd))
        elif vai is not None:
            ds.append(ten_vai(re.findall(r"'(\w+)'", vai) + (['owner', 'manager'] if 'VAI_QUAN_LY' in vai else [])))
        elif chu:
            ds.append('vai: chủ')
        elif ten in bi_danh:
            ds += bi_danh[ten][0]
        elif ten in NGOAI:
            ds += NGOAI[ten]
    return list(dict.fromkeys(ds))


def dong_cap_cao(k):
    """[(vị trí, tên, vế phải)] mọi `const TÊN = …` / `function TÊN(` ở cột 0 (vế phải kéo tới dòng cột-0 kế tiếp)."""
    ds = []
    for m in re.finditer(r"^(?:const (\w+)\s*=|(?:async )?function (\w+)\s*\()", k, re.M):
        het = re.compile(r"^\S", re.M).search(k, m.end())
        ds.append((m.start(), m.group(1) or m.group(2), k[m.end():het.start() if het else len(k)]))
    return ds


def ngoac_dong(k, i):
    """Vị trí ')' khớp với '(' tại i (k đã bỏ chú thích; bỏ qua chuỗi)."""
    sau, j, n = 0, i, len(k)
    while j < n:
        c = k[j]
        if c in '\'"`':
            e = j + 1
            while e < n and k[e] != c:
                e += 2 if k[e] == '\\' else 1
            j = e
        elif c == '(':
            sau += 1
        elif c == ')':
            sau -= 1
            if sau == 0:
                return j
        j += 1
    return n


THAN_RE = re.compile(r"\.role\s*[!=]==|vaiTro\s*[!=]==|VAI_QUAN_LY\.includes|laQuanLy\(|quyenKho\.co\(|coQuyen\(|pos_permissions")
DUONG_RE = re.compile(r"\brouter\.(get|post|put|patch|delete)\(\s*(['\"`])([^'\"`]*)\2\s*,")
CAT_DAU = re.compile(r"async\s*\(|\(\s*req\b|\breq\s*=>|\(\s*\)\s*=>|\bdoc\(|\bghiKho\(|\bghiPhieu\(|\blam\(|\bboc\(")


def doi_so(cau):
    """Tách các đối số cấp 0 của lời gọi (cau = phần sau đường dẫn)."""
    ds, sau, dau, j, n = [], 0, 0, 0, len(cau)
    while j < n:
        c = cau[j]
        if c in '\'"`':
            e = j + 1
            while e < n and cau[e] != c:
                e += 2 if cau[e] == '\\' else 1
            j = e
        elif c in '([{':
            sau += 1
        elif c in ')]}':
            sau -= 1
        elif c == ',' and sau == 0:
            ds.append(cau[dau:j].strip()); dau = j + 1
        j += 1
    ds.append(cau[dau:].strip())
    return [a for a in ds if a]


def mo_rong(k, m, d):
    """`/${duong}` trong vòng for của kho → các đường thật (đọc danh sách của vòng for; `if (duong === 'x')` chỉ giữ x)."""
    if '${' not in d:
        return [d]
    f = [x for x in re.finditer(r"for \(const \[(\w+)[^\]]*\] of \[(.*?)\]\) \{", k) if x.start() < m.start()][-1]
    ten = re.findall(r"(?:^|\]\s*,\s*)\[\s*'([^']+)'", f.group(2))
    dk = re.search(r"if \(%s === '([^']+)'\)\s*$" % f.group(1), k[k.rfind('\n', 0, m.start()) + 1:m.start()])
    return [d.replace('${%s}' % f.group(1), t) for t in ten if not dk or dk.group(1) == t]


def doc_duong(tep, tien_to, cong_cha=()):
    s = doc(tep)
    k = bo_chu_thich(s)
    dl = s.split('\n')
    bi_danh = {}
    for vt, ten, ve in dong_cap_cao(k):   # tên đặt cho cổng: const X = checkPermission(…) / checkRole(…) / [authenticate, …] / … role owner
        c = cong_trong(ve, bi_danh)
        if c and c != ['đăng nhập']:
            bi_danh[ten] = (c, so_dong(s, vt))
        elif THAN_RE.search(ve):
            bi_danh[ten] = ([], so_dong(s, vt))   # hàm phụ có so vai trò (vd anGia) — chỉ là chặn trong thân
    dung = []
    for m in re.finditer(r"^router\.use\(", k, re.M):
        dau = k[m.end():ngoac_dong(k, m.end() - 1)]
        c = cong_trong(CAT_DAU.split(dau)[0], bi_danh) + (['vai: chủ'] if re.search(r"role === 'owner' \? next", dau) else [])
        if c:
            dung.append((m.start(), c))
    kq = []
    for m in DUONG_RE.finditer(k):
        het = ngoac_dong(k, m.start() + m.group(0).index('('))
        cau = k[m.end():het]
        # đối số cấp 0: tên / lời gọi cổng = CỔNG; hàm viết tại chỗ, doc(…), ghiKho(…) … = THÂN
        dau = ' '.join(a for a in doi_so(cau) if re.match(r"^(\.\.\.)?(checkPermission|canQuyen|checkRole)\(|^(\.\.\.)?\w+(\(|$)", a)
                       and re.match(r"^(\.\.\.)?(\w+)", a).group(2) in set(bi_danh) | set(NGOAI) | {'checkPermission', 'canQuyen', 'checkRole'})
        cg = list(cong_cha) + [c for (vt, cc) in dung if vt < m.start() for c in cc] + cong_trong(re.sub(r"\(async[\s\S]*", '', dau), bi_danh)
        than = []
        for x in THAN_RE.finditer(cau):
            d = so_dong(s, m.end() + x.start())
            than.append((d, dl[d - 1].strip()))
        for ten, (c, d) in bi_danh.items():
            if not c and re.search(r"\b%s\b" % ten, cau):
                than.append((d, 'qua %s: %s' % (ten, dl[d - 1].strip())))
            elif c and re.search(r"\b%s\(req" % ten, cau):
                than.append((d, 'gọi %s trong thân (= %s) khi có điều kiện' % (ten, ', '.join(c))))
        for duong in mo_rong(k, m, m.group(3)):
            kq.append({
                'tep': tep, 'dong': so_dong(s, m.start()), 'pp': m.group(1).upper(),
                'duong': (tien_to.rstrip('/') + ('' if duong == '/' else duong)) or '/', 'cau': cau,
                'cong': list(dict.fromkeys(cg)), 'than': sorted(set(than)), 'het': so_dong(s, het), 'het': so_dong(s, het), 'het': so_dong(s, het), 'het': so_dong(s, het),
            })
    return kq


def ham_phu():
    """Chặn vai trò / quyền nằm trong HÀM PHỤ ở tệp khác (utils/, kho/ không phải duong*): [(tệp, dòng, tên hàm, chữ dòng)]."""
    kq = []
    for tep in sorted(glob.glob('server/utils/*.js') + [p for p in glob.glob('server/kho/*.js') if not os.path.basename(p).startswith('duong')]):
        s = doc(tep); k = bo_chu_thich(s); dl = s.split('\n')
        dinh = dong_cap_cao(k)
        for x in THAN_RE.finditer(k):
            truoc = [d for d in dinh if d[0] <= x.start()]
            d = so_dong(s, x.start())
            if 'chuY:' not in dl[d - 1]:   # ghi "đáng chú ý" vào diễn biến — không chặn ai
                kq.append((tep, d, truoc[-1][1] if truoc else '?', dl[d - 1].strip()))
    return sorted(set(kq))


@functools.lru_cache(maxsize=None)
@functools.lru_cache(maxsize=None)
@functools.lru_cache(maxsize=None)
@functools.lru_cache(maxsize=None)
def tat_ca_duong():
    kq, da = [], set()
    for tien_to, tep in bang_gan():
        if tien_to.startswith('/api/kh') or not os.path.exists(tep) or tep in da:
            continue   # /api/kh = cổng khách (token khách); users.js gắn hai lần (/users và /permissions) — chỉ tính lần đầu
        da.add(tep)
        cha = ['đăng nhập'] if tep.startswith('server/kho/duong') and tep != 'server/kho/duong.js' else []   # bộ con kho: router.use(authenticate) của kho/duong.js
        kq += doc_duong(tep, tien_to, cha)
    for tep, d, ten, chu in ham_phu():   # hàm phụ ở tệp khác → gắn vào đường nào gọi đúng tên hàm đó
        for r in kq:
            if re.search(r"[.\s(]%s\(" % re.escape(ten), r['cau']):
                r['than'].append((d, 'qua %s:%d %s(): %s' % (tep, d, ten, chu)))
    kq.sort(key=lambda r: (r['tep'], r['dong'], r['duong']))
    return kq


if __name__ == '__main__' and '--tho' in sys.argv:
    for r in tat_ca_duong():
        print(r['tep'], r['dong'], r['pp'], r['duong'], r['cong'], [t[1][:100] for t in r['than']])


# ---------- 3. Client: tệp nào gọi đường nào, tệp đó ở màn nào, màn gác bằng gì ----------
CL = 'client/src'
CONG_CL_RE = re.compile(r"hasPermission\(['\"](\w+)['\"]\)|(isAdmin)\b|role\s*[!=]==\s*'(owner|manager)'|vaiTro\s*[!=]==\s*'(owner|manager)'|\b(quanLy|laChu|chuQuan)\b")


def tep_client():
    return sorted(p for p in glob.glob(CL + '/**/*.js*', recursive=True) if p.endswith(('.js', '.jsx')))


def tim_tep(goc_dir, rel):
    dich = os.path.normpath(os.path.join(goc_dir, rel))
    for duoi in ('', '.jsx', '.js', '/index.jsx', '/index.js'):
        if os.path.isfile(dich + duoi):
            return dich + duoi
    return None


@functools.lru_cache(maxsize=None)
def nhap_khau():
    """{tệp: {tệp nó import: tên nó đặt}} — để đi NGƯỢC lên màn chứa nó và đọc cổng ở chỗ vẽ."""
    g = {}
    for p in tep_client():
        g[p] = {}
        for m in re.finditer(r"""import\s+(\w+)?[^'"]*?from\s+['"](\.[^'"]+)['"]""", doc(p)):
            t = tim_tep(os.path.dirname(p), m.group(2))
            if t:
                g[p][t] = m.group(1)
    return g


@functools.lru_cache(maxsize=None)
def bi_danh_cl(tep):
    """Biến đặt tên cho cổng trong một tệp: `const coSua = hasPermission('x')` → {coSua: ['quyền x']};
    prop của thành phần (`function X({ coQuyen, … })`) → {coQuyen: ['prop:coQuyen']} — thay bằng biểu thức ở dòng vẽ của tệp cha."""
    s = doc(tep); kq = {}
    for m in re.finditer(r"const (\w+) = ([^;\n]+)", s):
        if m.group(1) in ('quanLy', 'laChu', 'chuQuan'):
            continue   # đã là tên cổng sẵn
        c = cong_dong(m.group(2), {})
        if c and not re.search(r"\(\s*\w*\s*\)\s*=>|\bapi\.", m.group(2)):
            kq[m.group(1)] = c
    for m in re.finditer(r"(?:function \w+|const \w+ = )\(\{([^}]*)\}\)", s):
        for p in re.findall(r"\b(\w+)\b(?:\s*=\s*[^,]+)?", m.group(1)):
            if re.match(r"(co|duoc|la|quan|chu|vai)", p) and p not in kq:
                kq[p] = ['prop:' + p]
    return kq


def cong_dong(dong, bd=None):
    """Cổng client trên MỘT dòng mã → ['quyền x' | 'vai: chủ' | 'vai: chủ+quản lý' | 'prop:x']."""
    ds = []
    for ten, c in (bd or {}).items():
        if re.search(r"\b%s\b" % ten, dong):
            ds += c
    for m in CONG_CL_RE.finditer(dong):
        q, adm, r1, r2, ten = m.groups()
        if q:
            ds.append('quyền ' + q)
        elif adm or ten in ('laChu', 'chuQuan') or (r1 or r2) == 'owner':
            ds.append('vai: chủ')
        else:
            ds.append('vai: chủ+quản lý')
    return ds


@functools.lru_cache(maxsize=None)
def cong_menu():
    """Cổng của từng màn theo menu (menu.js) + thẻ Cài đặt (theCaiDat.js) — đọc từ code."""
    m = doc(CL + '/pages/QuanLy/menu.js')
    duong = {}
    for x in re.finditer(r"\{ (?:to|ten): [^\n]*?\}", m):
        t = re.search(r"to: '([^'?]+)'", x.group(0)); q = re.search(r"quyen: '(\w+)'", x.group(0))
        if t and '?' not in x.group(0).split("to: '")[1].split("'")[0]:
            duong.setdefault(t.group(1), ('quyền ' + q.group(1)) if q else 'mọi người')
    the = dict(re.findall(r"(\w+): '(\w+)'", doc(CL + '/pages/CaiDat/theCaiDat.js').split('QUYEN_THE = {')[1].split('};')[0]))
    return duong, {k: 'quyền ' + v for k, v in the.items()}


@functools.lru_cache(maxsize=None)
def the_settings():
    """Settings.jsx: dòng → thẻ. Khối vẽ `tab === 'x' ? (` và nhánh `if (tab === 'x')`; hàm `const f = …` thuộc thẻ nào dùng tên f (lan truyền)."""
    s = doc(CL + '/pages/Settings.jsx'); dl = s.split('\n')
    vung = []   # (dòng đầu, dòng cuối, thẻ)
    khoi = [(so_dong(s, m.start()), m.group(1)) for m in re.finditer(r"tab === '(\w+)' \? \(", s)]
    for i, (d, ma) in enumerate(khoi):
        vung.append((d, khoi[i + 1][0] - 1 if i + 1 < len(khoi) else d + 40, ma))
    for m in re.finditer(r"(?:if|else if) \(tab === '(\w+)'\) \{", s):
        d = so_dong(s, m.start()); e = d
        while e < len(dl) and not re.match(r"\s*\}", dl[e]):
            e += 1
        vung.append((d, e + 1, m.group(1)))
    ham = []   # (tên, dòng đầu, dòng cuối)
    dau = [(i + 1, m.group(1)) for i, l in enumerate(dl) for m in [re.match(r"  const (\w+) = (?:async )?(?:\([^)]*\)|\w+) =>", l)] if m]
    for i, (d, ten) in enumerate(dau):
        ham.append((ten, d, dau[i + 1][0] - 1 if i + 1 < len(dau) else len(dl)))
    the_ham = {ten: set() for ten, _, _ in ham}
    for _ in range(6):   # lan truyền: f dùng trong khối thẻ x → f thuộc x; f dùng trong hàm g thuộc x → f thuộc x
        for ten, _, _ in ham:
            for i, l in enumerate(dl):
                if re.search(r"\b%s\b" % ten, l):
                    for a, b, ma in vung:
                        if a <= i + 1 <= b:
                            the_ham[ten].add(ma)
                    for t2, a, b in ham:
                        if t2 != ten and a <= i + 1 <= b:
                            the_ham[ten] |= the_ham[t2]

    def cua(dong):
        kq = {ma for a, b, ma in vung if a <= dong <= b}
        for ten, a, b in ham:
            if a <= dong <= b:
                kq |= the_ham[ten]
        return kq
    return cua, vung


@functools.lru_cache(maxsize=None)
def man_goc():
    """Màn gốc: {tệp: [(màn, cổng màn)]}. Trang trong App.jsx (cổng theo menu.js); thành phần vẽ trong khối thẻ của Settings.jsx (cổng thẻ);
    thành phần vẽ ở tab của Kho/index.jsx (quanLy && → chủ+quản lý; TAB_THIET_LAP có quyen → thêm quyền)."""
    duong, the = cong_menu()
    app = doc(CL + '/App.jsx')
    ten_tep = {ten: tim_tep(CL, rel) for ten, rel in re.findall(r"import (\w+) from '\./([^']+)'", app)}
    goc = collections.defaultdict(list)
    for m in re.finditer(r'<Route (?:path="([^"]*)"|(index))[^\n]*?element=\{(?:<ThanhLoi[^>]*>)?<(\w+)', app):
        p = '/' + (m.group(1) or '').lstrip('/')
        t = ten_tep.get(m.group(3))
        if t:
            goc[t].append(('màn ' + p, duong.get(p, 'mọi người')))
    s = doc(CL + '/pages/Settings.jsx')
    imp = {ten: tim_tep(CL + '/pages', rel) for ten, rel in re.findall(r"import (\w+) from '\./([^']+)'", s)}
    _, vung = the_settings()
    dl = s.split('\n')
    for a, b, ma in vung:
        for i in range(a - 1, min(b, len(dl))):
            for ten in re.findall(r"<(\w+)", dl[i]):
                if imp.get(ten):
                    c = cong_dong(dl[i])
                    goc[imp[ten]].append(('Cài đặt › thẻ ' + ma, ' + '.join([the.get(ma, '?')] + c)))
    k = doc(CL + '/pages/Kho/index.jsx')
    impk = {ten: tim_tep(CL + '/pages/Kho', rel) for ten, rel in re.findall(r"import (\w+)(?:, \{[^}]*\})? from '(\.[^']+)'", k)}
    tl = dict(re.findall(r"\{ ma: '(\w+)', ten: '[^']*', quyen: '(\w+)' \}", k))
    for l in k.split('\n'):
        ma = re.findall(r"tab === '(\w+)'", l); ten = re.search(r"&& <(\w+)", l)
        if ma and ten and impk.get(ten.group(1)):
            for x in ma:
                c = ['vai: chủ+quản lý'] if 'quanLy &&' in l else []
                if x in tl:
                    c.append('quyền ' + tl[x])
                goc[impk[ten.group(1)]].append(('Kho › tab ' + x, ' + '.join(c) or 'mọi người'))
    return goc


def duong_len(tep, g, goc, cong=(), da=()):
    """Mọi đường đi NGƯỢC từ tệp lên màn gốc: [(màn, [cổng gom được: cổng màn + cổng ở dòng vẽ thành phần])]."""
    if tep in da:
        return []
    kq = []
    that = lambda ds: [x for x in ds if not x.startswith('prop:')]
    for man, cm in goc.get(tep, []):
        kq.append((man, [x for x in cm.split(' + ') if x != 'mọi người'] + that(cong)))
    if tep in goc and not tep.endswith('pages/Settings.jsx'):
        return kq
    for cha, con in g.items():
        if tep in con and not cha.endswith(('App.jsx', 'utils/api.js')):
            ten, bd = con[tep], bi_danh_cl(cha)
            for l in doc(cha).split('\n'):
                vt = re.search(r"<%s\b" % ten, l) if ten else None
                if not vt:
                    continue
                moi = cong_dong(l[:vt.start()], bd)   # điều kiện ĐỨNG TRƯỚC thẻ: {x && <C …
                for x in cong:
                    if x.startswith('prop:'):
                        bt = re.search(r"\b%s=\{([^}]*)\}" % x[5:], l[vt.start():])
                        moi += cong_dong(bt.group(1), bd) if bt else []
                    else:
                        moi.append(x)
                kq += duong_len(cha, g, goc, tuple(moi), da + (tep,))
    return kq


def mau_duong(d):
    """'/api/pos/kho/phieu/:id' → regex khớp chuỗi client '/kho/phieu/${id}' (bỏ /api/pos)."""
    d = re.sub(r'^/api/pos', '', d)
    phan = [r'(?:\$\{[^}]*\}|[\w.-]+)' if x.startswith(':') else re.escape(x) for x in d.split('/')]
    return re.compile(r"[`'\"]" + '/'.join(phan) + r"(?=[`'\"?]|\$\{)")


def goi_cua_client(ds_duong):
    """{(tệp server, dòng, đường): [(tệp client, dòng)]}. Chỉ chuỗi đứng NGAY trong lời gọi api.get/post/put/delete/patch/upload(.
    Chuỗi trong utils/api.js (xxxApi.ten: …) → tìm tiếp chỗ gọi `xxxApi.ten(` ở các tệp khác."""
    nd = {p: doc(p) for p in tep_client()}
    mau = [(r, mau_duong(r['duong']), r['duong'].count(':')) for r in ds_duong if r['duong'].startswith('/api/pos')]
    kq = collections.defaultdict(list)
    for p, s in nd.items():
        for m_ in re.finditer(r"\b(?:api|Api)\.(get|post|put|delete|patch|upload)\(\s*([`'\"]/)", s):
            vt = m_.start(2)
            pp = 'POST' if m_.group(1) == 'upload' else m_.group(1).upper()
            khop = [(r, n) for (r, mm, n) in mau if mm.match(s, vt) and pp == r['pp']]
            if not khop:
                continue
            it = min(n for _, n in khop)
            for r, n in khop:
                if n != it:
                    continue
                if p.endswith('utils/api.js'):
                    o = [x for x in re.finditer(r"export const (\w+) = \{", s) if x.start() < vt]
                    khoa = [x for x in re.finditer(r"^  (\w+): ", s, re.M) if x.start() < vt]
                    if o and khoa and khoa[-1].start() > o[-1].start():
                        ten = '%s.%s(' % (o[-1].group(1), khoa[-1].group(1))   # bọc không ai gọi = không có nút
                        kq[(r['tep'], r['dong'], r['duong'])] += [(p2, so_dong(s2, x.start())) for p2, s2 in nd.items() for x in re.finditer(re.escape(ten), s2)]
                        continue
                kq[(r['tep'], r['dong'], r['duong'])].append((p, so_dong(s, vt)))
    return kq


# ---------- 4. So máy chủ ↔ client ----------
def bao_ham(c, s):
    """Điều kiện client c có BẢO ĐẢM cổng máy chủ s không (ai qua c thì qua s). chi_chu_quan = không vai trò nào có = chỉ chủ quán."""
    chu = ('vai: chủ', 'quyền chi_chu_quan')
    if c == s or c in chu:
        return True
    if s.startswith('vai: ') and c.startswith('vai: '):
        tap = lambda x: set(VAI.values()) if x == 'vai: mọi vai' else set(x[5:].split('+'))
        return tap(c) <= tap(s)
    return False


def can_cua(r):
    """Cổng máy chủ của đường (bỏ 'đăng nhập' / 'mọi vai'). Chặn chỉ-chủ-quán trong thân (`role !== 'owner'` … 403) tính như cổng."""
    c = [x for x in r['cong'] if x.startswith(('quyền ', 'vai: ')) and x != 'vai: mọi vai']
    if any(re.search(r"role !== ['\"]owner['\"]\)\s*(return|\{)", t) and 'slice(0, 10)' not in t and 'cancelBuyPkgs' not in t for _, t in r['than']):
        c.append('vai: chủ')
    return list(dict.fromkeys(c))


@functools.lru_cache(maxsize=None)
def cong_quanh(tep, dong):
    """Cổng client bao lời gọi ở tệp:dòng: cổng trên chính dòng đó + cổng chung của MỌI dòng nhắc tới hàm bao quanh (nút gọi hàm)."""
    dl = doc(tep).split('\n'); bd = bi_danh_cl(tep)
    c = cong_dong(dl[dong - 1], bd)
    for i in range(dong - 1, -1, -1):
        m = re.match(r"\s*(?:const|async function|function) (\w+)\s*(?:=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>|\()", dl[i])
        if m:
            if re.match(r"(?:export default )?function [A-Z]|const [A-Z]", dl[i].strip()):
                return c   # tới thân thành phần — không có hàm bao riêng
            nhac = [l for j, l in enumerate(dl) if j != i and re.search(r"\b%s\b" % m.group(1), l)]
            chung = None
            for l in nhac:
                x = set(cong_dong(l, bd))
                chung = x if chung is None else chung & x
            return c + sorted(chung or [])
    return c


def phan_dinh(r, goi, g, goc):
    """→ (chuỗi client, KẾT LUẬN). KHỚP / LỆCH / KHÔNG CÓ NÚT / CÔNG KHAI."""
    s = can_cua(r)
    ds, ket = [], []
    the_cua, _ = the_settings()
    _, the = cong_menu()
    for tep, dong in sorted(set(goi)):
        quanh = cong_quanh(tep, dong)
        that = [x for x in quanh if not x.startswith('prop:')]
        if tep.endswith('pages/Settings.jsx'):
            cac = [('Cài đặt › thẻ ' + ma, [the.get(ma, '?')] + that) for ma in sorted(the_cua(dong))] or [('Cài đặt › ?', that)]
        else:
            cac = duong_len(tep, g, goc, tuple(quanh)) or [('? (không tìm thấy màn)', that)]
        for man, cg in cac:
            dk = cg
            ok = all(any(bao_ham(c, x) for c in dk) for x in s)
            ds.append((tep.replace(CL + '/', '') + ':%d' % dong, man, sorted(set(dk)), ok))
            ket.append(ok)
    if not s:
        return ds, ('CÔNG KHAI' if not r['cong'] else 'KHỚP')
    if not ds:
        return ds, 'KHÔNG CÓ NÚT'
    return ds, 'KHỚP' if all(ket) else 'LỆCH'


def kiem_dem():
    """Tự kiểm của bảng (K3): mọi `checkPermission(` trong server/ phải nằm trong một đường của bảng, hoặc là tên đặt cho cổng mà một đường dùng."""
    ds = tat_ca_duong()
    thieu = []
    for p in sorted(glob.glob('server/**/*.js', recursive=True)):
        if p == 'server/middleware/auth.js':
            continue   # nơi định nghĩa checkPermission
        s = doc(p); k = bo_chu_thich(s)
        for m in re.finditer(r"checkPermission\(\s*['\"]", k):
            d = so_dong(s, m.start())
            if any(r['tep'] == p and r['dong'] <= d <= r['het'] for r in ds):
                continue
            ten = re.match(r"^(?:const|function) (\w+)", s.split('\n')[d - 1])
            if ten and any(re.search(r"\b%s\b" % ten.group(1), r['cau']) for r in ds if r['tep'] == p):
                continue
            thieu.append('%s:%d' % (p, d))
    return thieu


def bang():
    ds = tat_ca_duong()
    goi = goi_cua_client(ds)
    g = nhap_khau(); goc = man_goc()
    kq = []
    for r in ds:
        cl, kl = phan_dinh(r, goi.get((r['tep'], r['dong'], r['duong']), []), g, goc)
        kq.append(dict(r, client=cl, ket=kl, can=can_cua(r)))
    return kq


# ---------- 5. Ghép phần ĐỌC TAY (doc_tay.json) và in bảng ----------
TEP_DOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'doc_tay.json')
khoa_cua = lambda h: '%s %s' % (h['pp'], h['duong'])
co_chan = lambda h: bool(h['can'] or h['than'])


def doc_tay():
    return json.load(open(TEP_DOC, encoding='utf-8')) if os.path.exists(TEP_DOC) else {}


def o_bang(x):
    return str(x).replace('|', '\\|').replace('\n', ' ')


def in_bang():
    hang, dt = bang(), doc_tay()
    chan = [h for h in hang if co_chan(h)]
    mo = [h for h in hang if not co_chan(h)]
    ra = ['<!-- BANG-RA: sinh bởi `python3 viec/QUYEN-RA-1/ra_quyen.py --ghi` — KHÔNG sửa tay khối này -->', '',
          '**%d đường** máy chủ của quầy (bỏ `/api/kh` — cổng khách): **%d** có chặn quyền / vai trò (bảng dưới), **%d** chỉ cần đăng nhập hoặc công khai (cuối mục).' % (
              len(hang), len(chan), len(mo)), '',
          '| # | Chỗ chặn (file:dòng) | Đường | Việc (lời thường) | Máy chủ chặn bằng | Nút / màn client và cổng client | Máy dò | Đọc tay |',
          '|---|---|---|---|---|---|---|---|']
    dem = collections.Counter(); chua = []
    for i, h in enumerate(chan, 1):
        d = dt.get(khoa_cua(h), {})
        if not d:
            chua.append(khoa_cua(h))
        cong = ', '.join(c for c in h['cong'] if c != 'đăng nhập') or 'chỉ đăng nhập'
        if 'vai: chủ' in h['can'] and 'vai: chủ' not in h['cong']:
            cong += ' → chỉ chủ quán (chặn trong thân)'
        if h['than']:
            cong += ' · TRONG THÂN: ' + ' ; '.join('dòng %d `%s`' % (dd, t[:110]) for dd, t in h['than'][:4])
        cl = '; '.join('%s — %s [%s]%s' % (a, b, ', '.join(c) or 'mọi người', '' if ok else ' ✗') for a, b, c, ok in h['client'][:4])
        if len(h['client']) > 4:
            cl += ' … (+%d)' % (len(h['client']) - 4)
        ket_doc = d.get('doc', 'CHƯA ĐỌC')
        dem[ket_doc.split(' ')[0]] += 1
        ra.append('| %d | `%s:%d` | %s `%s` | %s | %s | %s | %s | **%s**%s |' % (
            i, h['tep'], h['dong'], h['pp'], h['duong'], o_bang(d.get('viec', '?')), o_bang(cong), o_bang(cl or '—'), h['ket'],
            o_bang(ket_doc), (' — ' + o_bang(d['chung_cu'])) if d.get('chung_cu') else ''))
    ra += ['', 'Đếm cột "Đọc tay": ' + ' · '.join('%s %d' % kv for kv in sorted(dem.items())), '']
    ra += ['**Chỉ cần đăng nhập / công khai** (không chặn quyền, không chặn vai trò — mọi nhân viên đã đăng nhập gọi được; "công khai" = có khoá riêng hoặc không cần đăng nhập):', '']
    theo_tep = collections.defaultdict(list)
    for h in mo:
        theo_tep[h['tep']].append('%s `%s`%s' % (h['pp'], h['duong'].replace('/api/pos', ''), '' if h['cong'] else ' (công khai)'))
    ra += ['- `%s`: %s' % (t, ' · '.join(v)) for t, v in sorted(theo_tep.items())]
    thieu = kiem_dem()
    ra += ['', 'Tự kiểm của script: mọi `checkPermission(` trong server/ đều nằm trong bảng — %s.' % ('ĐỦ' if not thieu else 'THIẾU ' + ', '.join(thieu)),
           'Dòng chưa đọc tay: %s.' % (', '.join(chua) if chua else 'không còn'), '', '<!-- /BANG-RA -->']
    return '\n'.join(ra), chua, thieu


if __name__ == '__main__':
    if '--tho2' in sys.argv:
        for h in bang():
            if co_chan(h):
                print('%s:%d %s %s | %s | %s | %s' % (h['tep'], h['dong'], h['pp'], h['duong'], ', '.join(h['can']), h['ket'],
                                                    '; '.join('%s %s %s%s' % (a, b, c, '' if d else ' ✗') for a, b, c, d in h['client'])[:400]))
        print('THIẾU:', kiem_dem())
    elif '--ung-vien' in sys.argv:   # danh sách cần đọc tay (cho người đọc), ghi ra tệp ở đối số kế tiếp
        ra = [{'khoa': khoa_cua(h), 'cho': '%s:%d' % (h['tep'], h['dong']), 'cong_may_chu': [c for c in h['cong'] if c != 'đăng nhập'],
               'trong_than': ['dòng %d: %s' % x for x in h['than']], 'client': [{'goi': a, 'man': b, 'cong_do_duoc': c, 'du': ok} for a, b, c, ok in h['client']],
               'may_do': h['ket']} for h in bang() if co_chan(h)]
        json.dump(ra, open(sys.argv[sys.argv.index('--ung-vien') + 1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('ghi', len(ra))
    elif '--json' in sys.argv:
        print(json.dumps([{k: h[k] for k in ('tep', 'dong', 'pp', 'duong', 'cong', 'can')} for h in tat_ca_duong()], ensure_ascii=False, indent=1))
    elif '--ghi' in sys.argv:
        noi_dung, chua, thieu = in_bang()
        p = os.path.join(os.path.dirname(TEP_DOC), 'ke_hoach.md')
        s = open(p, encoding='utf-8').read()
        a, b = s.index('<!-- BANG-RA'), s.index('<!-- /BANG-RA -->') + len('<!-- /BANG-RA -->')
        open(p, 'w', encoding='utf-8').write(s[:a] + noi_dung + s[b:])
        print('đã ghi bảng vào', p, '· chưa đọc tay:', len(chua), '· thiếu:', len(thieu))
        sys.exit(1 if chua or thieu else 0)
    else:
        print(in_bang()[0])

# KHUNG-GIO-2 — đột biến cổng A13 (tu_chay/cong.js) + khoá Q3 / trần. Mỗi đột biến: (tên, file, chuỗi tìm, chuỗi thay, ca thu_cong.js phải bắt).
# Khuôn viec/TU-CHAY-10/dot_bien.py. Cách chạy (cây HEAD giải nén từ `git archive -o <tar> HEAD`, thư mục làm việc ngoài kho):
#   python3 viec/KHUNG-GIO-2/dot_bien.py <head.tar> <thư mục tạm> [tên …]
# Luật (K3): ĐỐI CHỨNG (không đột biến) phải XANH; mỗi đột biến: chuỗi tìm khớp ĐÚNG 1 lần, bài thử ĐỎ VÀ có dòng ✗ của ca phải bắt
# → BẮT; bài sập / không in dòng tổng ≠ BẮT.
import os, re, shutil, subprocess, sys, tarfile

C = 'tu_chay/cong.js'
Y = 'tu_chay/cong_github.yml'
DB = [
    # trần cũ trở lại (hằng số, rồi số viết thẳng ở chỗ chạy lệnh)
    ('BV-TRAN-cu', C, 'const TRAN_LENH_A13_GIAY = 1800;', 'const TRAN_LENH_A13_GIAY = 900;', 'KHUNG-GIO-2 trần A13'),
    ('VS-TRAN-so-cung', C, "{ cwd: thuMuc, timeout: tranA13 * 1000 }", "{ cwd: thuMuc, timeout: 900000 }", 'KHUNG-GIO-2 A13 quá trần'),
    # thông báo rỗng trở lại: bỏ nhánh quá trần (rơi về câu "đỏ:" + đầu ra rỗng)
    ('BV-QUA-TRAN', C, "if (r.error && r.error.code === 'ETIMEDOUT') doLy(", "if (false) doLy(", 'KHUNG-GIO-2 A13 quá trần'),
    ('VS-QUA-TRAN-khong-so', C, "quá trần ${tranA13} s —", "quá trần —", 'KHUNG-GIO-2 A13 quá trần'),
    # bỏ dòng thời gian từng lệnh
    ('BV-GHI-GIO', C, "ghi.push(`A13 \\`${l}\\`: ", "void (`A13 \\`${l}\\`: ", 'KHUNG-GIO-2 A13 ĐẠT'),
    # bỏ chạy trùng: gỡ, và bỏ trùng KHÔNG xét scripts.test (luôn bỏ npm test)
    ('BV-BO-TRUNG', C, "const trung = (x) => CH.lenh_kiem_day_du.includes(", "const trung = (x) => false && CH.lenh_kiem_day_du.includes(",
     'KHUNG-GIO-2 A13 bỏ chạy trùng'),
    ('VS-BO-TRUNG-luon', C, "const trung = (x) => CH.lenh_kiem_day_du.includes(", "const trung = (x) => true || CH.lenh_kiem_day_du.includes(",
     'A13 npm test đỏ'),
    # soát vòng 1: mỗi vế "có pretest / posttest → KHÔNG bỏ trùng" một đột biến
    ('VS-BO-TRUNG-bo-pretest', C, "return x.pretest || x.posttest ? null : x.test;", "return x.posttest ? null : x.test;",
     'KHUNG-GIO-2 A13 bỏ trùng có pretest'),
    ('VS-BO-TRUNG-bo-posttest', C, "return x.pretest || x.posttest ? null : x.test;", "return x.pretest ? null : x.test;",
     'KHUNG-GIO-2 A13 bỏ trùng có posttest'),
    # soát vòng 3: package.json ở head đọc lỗi (nhánh catch) → KHÔNG bỏ trùng
    ('VS-BO-TRUNG-json-hong', C, "x.test; } catch { return null; }", "x.test; } catch { return 'node kiem_tra_truoc_khi_giao.js'; }",
     'KHUNG-GIO-2 A13 package.json đọc lỗi'),
    ('BV-GHI-BO-TRUNG', C, "for (const x of CH.lenh_bai_thu.filter(trung)) ghi.push(", "for (const x of [].filter(trung)) ghi.push(",
     'KHUNG-GIO-2 A13 ĐẠT'),
    # soát vòng 1: congMod gọi envSach() SAU khi xoá môi trường → mất PATH (đột biến trong bài thử, đưa lỗi cũ trở lại)
    ('VS-ENV-sau-xoa', 'tu_chay/thu_cong.js', 'Object.assign(process.env, moi);', 'Object.assign(process.env, envSach());', 'KHUNG-GIO-2 congMod'),
    # job cong-chay về 30 phút
    ('BV-JOB-30', Y, 'timeout-minutes: 45', 'timeout-minutes: 30', 'B1–B4, Q3: kiemYml trên file thật'),
]


KHO = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))


def dung(tar, dich):
    # K5: kiểm đích TRƯỚC khi xoá / giải nén, so với gốc kho
    thuc = os.path.realpath(dich)
    if thuc == KHO or thuc.startswith(KHO + os.sep):
        sys.exit(f'thư mục tạm {thuc} nằm trong kho {KHO} — dừng, không ghi xuyên vào kho thật')
    if os.path.exists(dich):
        shutil.rmtree(dich)
    os.makedirs(dich)
    with tarfile.open(tar) as t:
        t.extractall(dich)


def chay(dich):
    r = subprocess.run(['node', 'tu_chay/thu_cong.js'], cwd=dich, capture_output=True, text=True, timeout=900)
    ra = r.stdout + r.stderr
    return r.returncode, ra, re.search(r'^thu_cong: \d+ phép · \d+ chỗ hỏng', ra, re.M) is not None


def main():
    tar, tam = sys.argv[1], sys.argv[2]
    chon = sys.argv[3:]
    d = os.path.join(tam, 'doi_chung')
    dung(tar, d)
    ma, ra, tong = chay(d)
    print(f'ĐỐI CHỨNG: thoát {ma} → {"XANH" if ma == 0 and tong else "HỎNG — bỏ cả đợt"}')
    if ma != 0 or not tong:
        print(ra[-2000:])
        sys.exit(1)
    song = 0
    for ten, f, tim, thay, ca in DB:
        if chon and ten not in chon:
            continue
        d = os.path.join(tam, ten)
        dung(tar, d)
        p = os.path.join(d, f)
        s = open(p, encoding='utf-8').read()
        if s.count(tim) != 1:
            print(f'{ten}: LẠC — chuỗi tìm khớp {s.count(tim)} lần')
            song += 1
            continue
        open(p, 'w', encoding='utf-8').write(s.replace(tim, thay))
        ma, ra, tong = chay(d)
        bat = ma != 0 and tong and any(l.startswith('  ✗ ' + ca) for l in ra.split('\n'))
        print(f'{ten}: {"BẮT" if bat else "SỐNG"} (thoát {ma}, ca "{ca}")')
        song += 0 if bat else 1
    sys.exit(1 if song else 0)


main()

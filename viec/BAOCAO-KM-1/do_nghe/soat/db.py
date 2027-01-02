import subprocess,re
K='kho/server/bao_cao/khuyenMai.js';L='kho/server/chimai/baoCaoBan.js';R='kho/server/routes/reports.js';G='kho/server/bao_cao/khungGio.js';D='kho/server/bao_cao/duLieu.js';C='kho/client/src/pages/BaoCao/chuKhuyenMai.js';T='kho/server/bao_cao/tinh.js';J='kho/client/src/pages/BaoCao/KhuyenMai.jsx';S='kho/client/src/pages/BaoCao/SuaKhung.jsx';M='kho/client/src/pages/BaoCao/MonNguoiBan.jsx'
m=[('qua dem sai',K,"`(${gio} >= ? OR ${gio} < ?)`","`(${gio} >= ? AND ${gio} < ?)`"),
('dau ca quan bo loc truoc den_luc',K,"(? IS NULL OR created_at < ?)'","(? IS NULL OR ? IS NOT NULL)'"),
('GV an khi chua ban',K,"if (!t.tu || (t.tu > t.den && x.den_luc)) continue;","if (!t.tu) continue;"),
('trang thai true -> truthy',K,"st.flash_enabled === 'true'","!!st.flash_enabled && st.flash_enabled !== 'false'"),
('gioi han 6 lan GV',K,"if (ra.length === SO_DOT_TOI_DA) break;",""),
('dot dang chay toi hom nay',K,"d.den_ngay < homNay ? d.den_ngay : congNgay(homNay, -1)","d.den_ngay"),
('7 phan 10',K,"TI_LE_NGAY_BAN = 0.7","TI_LE_NGAY_BAN = 0.68"),
('90 ngay',K,"SO_NGAY_LUOT = 90","SO_NGAY_LUOT = 92"),
('chay chung bo GV',K,"(x.loai === 'gio_vang' || x.loai === 'dot_giam') && x.tu","(x.loai === 'dot_giam') && x.tu"),
('khach moi chi ho dang ban',K,"FROM main.pos_orders c","FROM pos_orders c"),
('khach moi tinh don huy',K," AND c.status <> 'cancelled' AND"," AND"),
('ds ct khong loc ho',K,"    doc(`SELECT d.chuong_trinh_id","    csdl.query(`SELECT d.chuong_trinh_id"),
('ds vc khong loc ho',K,"    doc(`SELECT g.mau_id","    csdl.query(`SELECT g.mau_id"),
('ly gom topping',K,"WHERE ${DK_LY} AND DATE","WHERE ${DK_LY.replace(' AND oi.dong_cha_id IS NULL','')} AND DATE"),
('hoan khong tru',K,"if (x.mon > 0) ra","if (x.mon > 0 && x.loai !== 'hoan') ra"),
('goi khi lay khong tinh',K,"if (x.mon > 0) ra","if (x.mon > 0 && x.loai !== 'goi') ra"),
('giam GV don huy',K,"SUM(o.flash_discount) AS n FROM pos_orders o WHERE ${DT_O} AND","SUM(o.flash_discount) AS n FROM pos_orders o WHERE"),
('giam dot don huy',K,"ON o.id = oi.order_id WHERE ${DT_O} AND oi.dot_id","ON o.id = oi.order_id WHERE oi.dot_id"),
('ma khung khong khop cai dat KEY',K,"cua = 'cai_dat' AND khoa","khoa"),
('goi y khung cu chuanBi',D,"T.chuanBi({ K, mai","T.chuanBi({ mai"),
('goi y khung cu buoiVang',D,"T.buoiVang({ K, dong","T.buoiVang({ dong"),
('ban-gio khong ngay',L,"AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2, 3`, [tu, den]","GROUP BY 1, 2, 3`, []"),
('LM an ho tat',L,"(await dsHo(csdl)).map","(await dsHo(csdl)).filter((h) => h.dang_dung).map"),
('khong xep khung',G,"ra.sort((a, b) => a.tu - b.tu);",""),
('man khong goi ten buoi nghin',C,"Math.round(v / 1000) * 1000","Math.round(v)"),
('sua khung: Luu gui null',S,"onClick={() => luu(ds.map(({ ten, tu, den }) => ({ ten, tu, den })))}","onClick={() => luu(null)}"),
('man khong ve the KM',M,"<KhuyenMai key={doiHo} />",""),
('man quan ly thay nut sua',M,"role === 'owner'","role !== 'x'"),
('ket man luon tot',J,"<div className={`km-kl ${kl.kieu}`}>","<div className={`km-kl tot`}>"),
]
for t,f,a,b in m:
  g=open(f,encoding='utf8').read();c=g.count(a)
  if c!=1: print('LẠC',c,t);continue
  open(f,'w',encoding='utf8').write(g.replace(a,b))
  kq=[]
  for bai in ('thu_BAOCAOKM1','thu_BAOCAOMON1'):
    r=subprocess.run(['node','kho/cong_cu/'+bai+'.js'],capture_output=True,text=True);kq.append(r.returncode);x=re.findall(r'✗ (\S+)',r.stdout)
    kq.append(','.join(x[:4]))
  open(f,'w',encoding='utf8').write(g)
  print('BẮT ' if kq[0] or kq[2] else 'SỐNG',t,kq,flush=True)

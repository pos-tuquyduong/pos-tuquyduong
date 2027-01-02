import subprocess,re
K='kho/server/bao_cao/khuyenMai.js';L='kho/server/chimai/baoCaoBan.js';R='kho/server/routes/reports.js';G='kho/server/bao_cao/khungGio.js';D='kho/server/bao_cao/duLieu.js';C='kho/client/src/pages/BaoCao/chuKhuyenMai.js';T='kho/server/bao_cao/tinh.js';J='kho/client/src/pages/BaoCao/KhuyenMai.jsx';S='kho/client/src/pages/BaoCao/SuaKhung.jsx';M='kho/client/src/pages/BaoCao/MonNguoiBan.jsx'
m=[('man quan ly thay nut sua',M,"role === 'owner'","role !== 'x'"),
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

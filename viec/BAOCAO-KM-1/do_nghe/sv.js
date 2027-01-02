const S='/home/claude/goc/',D='/home/claude/bt5/';const fs=require('fs');for(const f of fs.readdirSync(D))if(/^k\.db/.test(f))fs.rmSync(D+f);
Object.assign(process.env,{TURSO_DATABASE_URL:'file:'+D+'k.db',NODE_ENV:'production',PORT:'4097',JWT_SECRET:'khoa_thu_bt3_0123456789',KH_JWT_SECRET:'khoa_thu_kh_bt3_01234567'});
require(S+'server/index.js');
(async()=>{const db=require(S+'server/database.js');await new Promise(r=>setTimeout(r,6000));const bc=require(S+'node_modules/bcryptjs'),jwt=require(S+'node_modules/jsonwebtoken');const {getNow}=require(S+'server/utils/helpers.js');
const now=getNow(),h=bc.hashSync('matkhau1',4);
await db.run("INSERT INTO pos_users (id,username,password,display_name,role,is_active) VALUES (9001,'chu',?,'Chủ quán','owner',1),(9002,'mai',?,'Mai','staff',1)",[h,h]);
await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id,pin_bam,sai,khoa_den,dat_boi,dat_luc) VALUES (1,?,0,NULL,'x','2026-10-01T08:00:00')",[bc.hashSync('2468',4)]);
const tk=i=>jwt.sign({userId:i,pv:0},process.env.JWT_SECRET);fs.writeFileSync(D+'ve.txt',tk(9001));
await db.run("UPDATE pos_ho_kd SET ten_ho_kd='Hộ kinh doanh Tứ Quý Đường' WHERE id=1");
const go=async(m,u,b,i=9001)=>{const r=await fetch('http://127.0.0.1:4097/api/pos'+u,{method:m,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tk(i)},body:b&&JSON.stringify(b)});const j=await r.json();if(!r.ok)console.log(m,u,r.status,JSON.stringify(j).slice(0,200));return j};
console.log((await db.query('SELECT id,name,category,nhom_mon_id FROM pos_products').catch(()=>db.query('SELECT id,name,category FROM pos_products'))).map(x=>x.id+':'+x.name+'/'+x.category).join(' | '), JSON.stringify(await db.query('SELECT id,ten FROM pos_nhom_mon')));
const N=['Rau củ quả','Dược liệu','Khác'];for(const [i,t] of N.entries())await db.run('INSERT OR IGNORE INTO kho_nhom_nguyen_lieu (ten,thu_tu) VALUES (?,?)',[t,i]);
const nh=Object.fromEntries((await db.query('SELECT id,ten FROM kho_nhom_nguyen_lieu')).map(x=>[x.ten,x.id]));
for(const t of ['Vườn rau Đà Lạt','Dược liệu Ninh Hiệp','Cà phê Cầu Đất'])await db.run('INSERT OR IGNORE INTO kho_nha_cung_cap (ten) VALUES (?)',[t]);
const ncc=Object.fromEntries((await db.query('SELECT id,ten FROM kho_nha_cung_cap ORDER BY id')).map(x=>[x.ten,x.id]));
const L=[['Cà rốt',0,0,18000,6,2,3],['Củ dền',0,0,22000,4,2,1],['Táo tươi',0,0,45000,5,2,4],['Cần tây',0,0,30000,.4,1,2],['Gừng',0,0,40000,1.5,.5,9],['Chanh',0,0,25000,2,1,5],['Táo đỏ',1,1,120000,3,1,180],['Kỷ tử',1,1,260000,.3,.5,200],['Hoàng kỳ',1,1,210000,2,.5,300],['Đương quy',1,1,380000,1.2,.3,300],['Long nhãn',1,1,240000,1,.5,120],['Cam thảo',1,1,150000,.8,.2,240],['Cà phê hạt',2,2,220000,4,1,60],['Đường phèn',2,1,28000,8,2,300]];
const id={};for(const [t,g,c,gia,ton,tt,han] of L){const r=await db.run("INSERT INTO kho_nguyen_lieu (ten,ten_chuan,nhom_id,nha_cung_cap_id,don_vi_luu,don_vi_hien,he_so_doi,gia_nhap,ton_toi_thieu,han_ngay,tao_luc) VALUES (?,?,?,?,'kg','kg',1,?,?,?,?)",[t,t.toLowerCase(),nh[N[g]],Object.values(ncc)[c],gia,tt,han,now]);id[t]=Number(r.lastInsertRowid)}
const ngay=d=>new Date(Date.now()+7*36e5+d*864e5).toISOString().slice(0,10);
for(const c of [0,1,2]){const ds=L.filter(x=>x[2]===c);await go('POST','/kho/phieu-nhan',{ma_gui:'seed-nhan-000'+c+'abcdefgh',nha_cung_cap_id:Object.values(ncc)[c],dong:ds.map(x=>({nguyen_lieu_id:id[x[0]],luong:x[4],don_gia:x[3],han_dung:ngay(x[6])}))})}
const duLieu=require(S+'server/kho/duLieu.js');const sp=await db.query('SELECT id,name FROM pos_products ORDER BY id');
const tx=await db.beginTransaction();const ct=[['Cà rốt',.2],['Táo tươi',.15],['Gừng',.005]],ct2=[['Táo đỏ',.01],['Kỷ tử',.004],['Hoàng kỳ',.006],['Đường phèn',.01]];
for(const [i,p] of sp.entries()){if(i===sp.length-1)continue;await duLieu.luuSanPham(tx,Number(p.id),/cà phê/i.test(p.name)?'pha_tai_cho':'lam_san',null,(/cà phê/i.test(p.name)?[['Cà phê hạt',.016]]:i<4?ct:ct2).map(([t,l])=>({nguyen_lieu_id:id[t],luong:l})),now);if(i<5)await tx.run('INSERT INTO kho_dinh_muc (san_pham_id,thu,so_luong) VALUES (?,NULL,?)',[p.id,i<3?6:3])}await tx.commit();
await go('POST','/kho/phieu-xuat',{ma_gui:'seed-xuat-0001abcdefgh',mon:sp.slice(3,5).map(p=>({san_pham_id:Number(p.id),so_phan:4}))});
await go('POST','/kho/phieu-dat',{ma_gui:'seed-dat-00001abcdefgh',nha_cung_cap_id:Object.values(ncc)[0],nguyen_lieu:[{nguyen_lieu_id:id['Cần tây'],luong:2},{nguyen_lieu_id:id['Cà rốt'],luong:5}],mon:[]});
await go('POST','/kho/phieu-phat-sinh',{ma_gui:'seed-ps-000001abcdefgh',su_co:'hong',ghi_chu:'Cà rốt dập',muc:[{nguyen_lieu_id:id['Cà rốt'],luong:.3}]},9002);
await go('POST','/kho/viec/hom-nay',{});
console.log('SAN SANG')})();
;(async()=>{await new Promise(r=>setTimeout(r,11000));const db=require(S+'server/database.js');const {getNow}=require(S+'server/utils/helpers.js');const now=getNow();const c=async(b,o)=>Number((await db.run(`INSERT INTO ${b} (${Object.keys(o)}) VALUES (${Object.keys(o).map(()=>'?')})`,Object.values(o))).lastInsertRowid);
const K=[['0911000001','Chị Lan',250000,42],['0911000002','Anh Hải',0,120],['0911000003','Cô Nga',500000,0]];
for(const [p,t,v,d] of K){await c('pos_customers',{phone:p,name:t,created_at:now});if(v){await c('pos_wallets',{phone:p,balance:v,total_topup:v});await c('pos_balance_transactions',{customer_phone:p,type:'topup',amount:v,balance_after:v,payment_method:'cash',created_at:now})}if(d)await c('pos_point_transactions',{customer_phone:p,type:'earn',points:d,created_at:now})}
for(let i=0;i<47;i++){const ck=i%3===0;await c('pos_orders',{code:'ORD-20261225-HD'+String(i+1).padStart(4,'0'),customer_phone:i%5===1?K[i%3][0]:null,customer_name:i%5===1?K[i%3][1]:null,total:45000+i*1000,subtotal:45000+i*1000,payment_method:ck?'transfer':'cash',cash_amount:ck?0:45000+i*1000,transfer_amount:ck?45000+i*1000:0,status:'completed',payment_status:'paid',debt_amount:0,created_at:'2026-12-'+String(10+i%20).padStart(2,'0')+'T09:'+String(i).padStart(2,'0')+':00'})}
console.log('DU LIEU XONG')})();

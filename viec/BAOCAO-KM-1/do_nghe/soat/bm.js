(async()=>{const n=await require('./nen')();const{db,chen,cn,nay,goi,out,G,q}=n;await db.run('PRAGMA foreign_keys=OFF');
const N=x=>cn(nay,-x);const ng=async r=>Number((await db.run("INSERT INTO pos_users (username,password,display_name,role,is_active) VALUES (?,'x',?,?,1)",['u'+r,r,r])).lastInsertRowid);const ql=await ng('manager'),nv=await ng('staff');
await db.run("DELETE FROM pos_permissions WHERE role IN ('manager','staff')");for(const p of['view_reports','manage_settings'])await chen('pos_permissions',{role:'manager',permission:p,allowed:1});
const K='bao_cao_khung_gio',co=async()=>(await q('SELECT value FROM pos_settings WHERE key=?',[K]))[0]?.value;
const P=async(t,o)=>{const r=await goi(o.u||'/api/pos/reports/khung-gio',o);out(t,r.status,JSON.stringify(r.j).slice(0,170),'| khoá:',await co())};
const H=(a)=>({than:{khung:a}});
await P('1 buổi 0–24',H([{ten:'Cả ngày',tu:0,den:24}]));
await P('zero-width',H([{ten:'\u200b',tu:0,den:24}]));
await P('bidi/HTML',H([{ten:'\u202e<img src=x>',tu:0,den:24}]));
await P('xuống dòng+điều khiển',H([{ten:'a\u0000\u0007b',tu:0,den:24}]));
await P('emoji 20 chữ ghép',H([{ten:'👨‍👩‍👧‍👦'.repeat(3),tu:0,den:24}]));
await P('NFD trùng',H([{ten:'Sáng'.normalize('NFD'),tu:0,den:4},{ten:'SÁNG',tu:5,den:6}]));
await P('trường lạ',H([{ten:'A',tu:0,den:4,ma:'x',__proto__:{z:1},constructor:1}]));
await P('tên số',H([{ten:5,tu:0,den:4}]));await P('-0 / 1e0',H([{ten:'A',tu:-0,den:1e0}]));
await P('mảng lồng',H([[1]]));await P('object có length',H({length:1,0:{ten:'A',tu:0,den:1}}));await P('null phần tử',H([null]));await P('chuỗi',H('[{"ten":"A","tu":0,"den":1}]'));await P('0',H(0));await P('false',H(false));
await P('thân mảng',{than:[1]});await P('dài 90k',H([{ten:'x'.repeat(90000),tu:0,den:1}]));
await P('quản lý qua /settings',{u:'/api/pos/settings',id:ql,than:{settings:{[K]:'[]'}}});
await P('quản lý khoá hoa',{u:'/api/pos/settings',id:ql,than:{settings:{'BAO_CAO_KHUNG_GIO':'[]'}}});
await P('quản lý khoá có dấu cách',{u:'/api/pos/settings',id:ql,than:{settings:{' bao_cao_khung_gio':'[]'}}});
await P('chủ quán settings dạng mảng/ proto',{u:'/api/pos/settings',id:ql,than:JSON.parse('{"settings":{"__proto__":{"bao_cao_khung_gio":"[]"}}}')});
const d=(await q("SELECT id,cu,moi FROM pos_nhat_ky_cai_dat WHERE khoa=? AND cu IS NOT NULL LIMIT 1",[K]))[0];
await P('khôi phục nhật ký bởi quản lý qua /settings',{u:'/api/pos/settings',id:ql,than:{settings:{[K]:d.cu},khoi_phuc_tu:d.id,pin:'1234'}});
await P('khôi phục nhật ký bởi chủ quán qua /settings',{u:'/api/pos/settings',than:{settings:{[K]:d.cu},khoi_phuc_tu:d.id,pin:'1234'}});
await P('không đăng nhập',{id:null,than:{khung:null}});
// SQLi & kiểu lạ cho ma
for(const u of["?ma='%3BDROP TABLE pos_orders--","?ma[]=1&ma[]=2","?ma[a]=1","?ma="+'x'.repeat(5000)]){const r=await goi('/api/pos/reports/khuyen-mai'+u);out('ma',u.slice(0,30),r.status,JSON.stringify(r.j))}
// Linh Mai
const khoa=await require(G+'/server/chimai/khoa.js').taoKhoa(db,'chu').catch(e=>e.message);
for(const c of['/khung-gio','/ban-gio','/khuyen-mai']){const s=[];for(const[u,o]of[[c,{id:null}],[c,{}],[c,{khoa:khoa+'x'}],[c+'?tu='+N(3)+'&den='+nay,{khoa}],[c,{khoa}],[c+'?trang=0',{khoa}],[c+'?trang=2&tu='+nay+'&den='+nay,{khoa}],[c+'/',{khoa}],[c+"?tu=2020-01-01&den=2026-01-01",{khoa}]]){const r=await goi('/api/chimai'+u,o);s.push(r.status+(r.j?.code?':'+r.j.code:''))}for(const pt of['POST','PUT','DELETE'])s.push(pt+(await goi('/api/chimai'+c,{khoa,pt,than:{}})).status);out(c,s.join(' '))}
let m=0,r;do{r=await goi('/api/chimai/khung-gio',{khoa});m++}while(r.status!==429&&m<80);out('429 sau tổng',m);
n.xong()})().catch(e=>{process.stdout.write(e.stack);process.exit(1)})

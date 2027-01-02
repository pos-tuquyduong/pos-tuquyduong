(async()=>{const n=await require('./nen')();const{db,chen,cn,nay,goi,out,G,q}=n;await db.run('PRAGMA foreign_keys=OFF');const N=x=>cn(nay,-x);const C=await import('file://'+G+'/client/src/pages/BaoCao/chuKhuyenMai.js');
const m=await chen('pos_products',{code:'X',name:'T',category:'tra',price:30000,is_active:1});let so=0;
const don=async(luc,sl,g,fl,o={})=>{const t=sl*(fl||g);const id=await chen('pos_orders',{code:'K'+(++so),subtotal:sl*g,total:t,flash_discount:fl?sl*(g-fl):0,payment_method:'cash',cash_amount:t,status:'completed',payment_status:'paid',created_at:luc,...o});await chen('pos_order_items',{order_id:id,product_id:m,product_code:'X',product_name:'T',quantity:sl,unit_price:g,total_price:sl*g,flash_unit_price:fl||null});return id};
const xem=async t=>{const r=(await goi('/api/pos/reports/khuyen-mai')).j;const c=r.chon;out('##',t,r.ds.map(x=>x.ma+'→'+x.den),c&&[c.ly_do,c.da_giam,c.kieu==='ngay'&&C.cauKetLuan(c).chu])};
await db.run("UPDATE pos_settings SET value='[]' WHERE key='flash_product_keys'");for(const[k,v]of[['flash_enabled','true'],['flash_start','14:00'],['flash_end','17:00']])await db.run('UPDATE pos_settings SET value=? WHERE key=?',[v,k]);
await chen('pos_nhat_ky_cai_dat',{luc:N(14)+'T07:00:00',man:'x',cua:'cai_dat',doi_tuong:'f',khoa:'flash_enabled',cu:'false',moi:'true'});
for(let i=1;i<=28;i++)await don(N(i)+'T15:00:00',i<=14?6:4,30000);await xem('GV bật, KHÔNG món nào được giảm (da_giam 0)');
// cùng ngày: lần cũ 8-11 tắt 12:00, lần mới 14-17 bật 13:00
await db.run('DELETE FROM pos_orders');await db.run('DELETE FROM pos_order_items');await db.run('DELETE FROM pos_nhat_ky_cai_dat');
await chen('pos_nhat_ky_cai_dat',{luc:N(20)+'T07:00:00',man:'x',cua:'cai_dat',doi_tuong:'f',khoa:'flash_enabled',cu:'false',moi:'true'});for(const[k,v]of[['flash_start','08:00'],['flash_end','11:00']])await chen('pos_nhat_ky_cai_dat',{luc:N(10)+'T13:00:00',man:'x',cua:'cai_dat',doi_tuong:k,khoa:k,cu:v,moi:'x'});
await don(N(10)+'T09:00:00',1,30000,20000);await don(N(10)+'T15:00:00',1,30000,25000);const a=(await goi('/api/pos/reports/khuyen-mai')).j;for(const x of a.ds)out(x.ma,(await goi('/api/pos/reports/khuyen-mai?ma='+encodeURIComponent(x.ma))).j.chon.da_giam,'(tổng thật cả hai lần 15000)');
// đơn App: phiên tạo 16:58 giá GV, chốt 17:03
// khung sửa khi khoảng không có đơn: màn có nút?
const src=require('fs').readFileSync(G+'/client/src/pages/BaoCao/MonNguoiBan.jsx','utf8');out('nút Sửa giờ nằm sau nhánh d.mon.length===0:',src.indexOf('d.mon.length === 0 ?')<src.indexOf('Sửa giờ'));
// 13 cửa cũ: danh sách + trường như gốc
const A=require('/home/claude/goc/server/chimai/tinh.js').CUA,B=require(G+'/server/chimai/tinh.js').CUA;out('13 cửa cũ y nguyên',A.length,B.length,JSON.stringify(A)===JSON.stringify(B.slice(0,13)));
n.xong()})().catch(e=>{process.stdout.write(e.stack);process.exit(1)})

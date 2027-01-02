(async()=>{const n=await require('./nen')();const{db,chen,cn,nay,goi,out,G}=n;await db.run('PRAGMA foreign_keys=OFF');
const KM=require(G+'/server/bao_cao/khuyenMai.js');const C=await import('file://'+G+'/client/src/pages/BaoCao/chuKhuyenMai.js');
const N=x=>cn(nay,-x);const m=await chen('pos_products',{code:'X',name:'Tra',category:'tra',price:30000,is_active:1});let so=0;
const xoa=async()=>{for(const t of['pos_orders','pos_order_items','pos_hoan_tien','pos_nhat_ky_cai_dat','pos_dot_giam','pos_dot_giam_mon','pos_don_ct'])await db.run('DELETE FROM '+t)};
const don=async(luc,sl,g,fl,o={})=>{const t=sl*(fl||g);const id=await chen('pos_orders',{code:'K'+(++so),subtotal:sl*g,total:t,flash_discount:fl?sl*(g-fl):0,payment_method:'cash',cash_amount:t,status:'completed',payment_status:'paid',created_at:luc,...o});await chen('pos_order_items',{order_id:id,product_id:m,product_code:'X',product_name:'Tra',quantity:sl,unit_price:g,total_price:sl*g,flash_unit_price:fl||null});return id};
const gv=async(s,e,on='true')=>{for(const[k,v]of[['flash_enabled',on],['flash_start',s],['flash_end',e]])await db.run('UPDATE pos_settings SET value=? WHERE key=?',[v,k])};
const nk=(luc,khoa,cu)=>chen('pos_nhat_ky_cai_dat',{luc,man:'x',cua:'cai_dat',doi_tuong:khoa,khoa,cu,moi:'x'});
const xem=async(t,ma='')=>{const r=(await goi('/api/pos/reports/khuyen-mai?ma='+encodeURIComponent(ma))).j;out('\n## '+t+'\n ds',r.ds.map(x=>C.tenNut(x,r.ds)+' ['+x.tu+'→'+x.den+(x.dang_chay?' đang':'')+']').join(' | '));if(r.chon){const c=r.chon,k=c.kieu==='ngay'?C.cauKetLuan(c):C.cauLuot(c);out(' chọn',c.ma,c.ly_do,'ly',c.ly,'lyNgay',c.ly_ngay,'tien',c.tien_ngay,'giam',c.da_giam,'chung',c.chay_chung,'so_ngay',c.so_ngay,c.truoc,c.sau,c.kieu==='luot'?[c.so_don,c.khach_tra,c.da_giam]:'');out(' =>',k.dau,'|',k.chu)}return r};
// S1 GV 28 ngày hiệu quả; hôm N8 bấm nhầm giờ kết thúc 5 phút rồi sửa lại
const nen=async(l)=>{for(let i=1;i<=l*2;i++){await don(N(i)+'T10:00:00',4,30000);await don(N(i)+'T15:00:00',i<=l?4:1,30000,i<=l?20000:0)}};
await gv('14:00','17:00');await nen(28);await nk(N(28)+'T07:00:00','flash_enabled','false');await xem('S1a: chạy liền 28 ngày');
await nk(N(14)+'T09:00:00','flash_end','17:00');await nk(N(14)+'T09:05:00','flash_end','18:00');const r1=await xem('S1b: y vậy, sáng ngày 14 sửa nhầm giờ kết thúc 5 phút rồi sửa lại (ngoài giờ GV)');
// S9 tắt mỗi tối bật mỗi sáng
await xoa();await nen(20);for(let i=20;i>=1;i--){await nk(N(i)+'T07:00:00','flash_enabled','false');await nk(N(i)+'T21:00:00','flash_enabled','true')}await nk(nay+'T00:00:01','flash_enabled','false');await xem('S9: tối tắt, sáng bật suốt 20 ngày');
// S3 đơn thử / đơn huỷ làm mốc đầu khi nhật ký rỗng
await xoa();await gv('14:00','17:00');for(let i=1;i<=40;i++)await don(N(i)+'T15:00:00',3,30000,i<=14?20000:0);await don(N(35)+'T15:00:00',1,30000,20000,{status:'cancelled',huy_ly_do_ma:'don_thu'});await xem('S3: nhật ký rỗng, GV thật 14 ngày, 1 đơn THỬ GV ngày 35');
// S3b nhật ký có dòng nhưng trước đó GV khác khung
// S5
await xoa();await nk(N(14)+'T07:00:00','flash_enabled','false');for(let i=1;i<=28;i++){await don(N(i)+'T10:00:00',30,30000);await don(N(i)+'T15:00:00',i<=14?24:20,30000,i<=14?15000:0)}await xem('S5a: giờ khác giữ nguyên 30 ly/ngày; khung 20→24 ly, giảm nửa giá');
await xoa();await nk(N(14)+'T07:00:00','flash_enabled','false');for(let i=1;i<=28;i++){await don(N(i)+'T10:00:00',i<=14?40:20,30000);await don(N(i)+'T15:00:00',(i<=14&&i===3||i===5)?12:10,30000,i<=14?25000:0)}await xem('S5b: khung 10→10,2 ly; sáng 20→40 ly');
// S6 chương trình: đơn hoàn hết
await xoa();await gv('14:00','17:00','false');const ct=(await n.q1('SELECT id FROM pos_chuong_trinh LIMIT 1')).id;
for(let i=1;i<=2;i++){const id=await don(N(i)+'T10:00:00',1,30000,0,{giam_ct:10000,total:20000,cash_amount:20000,customer_phone:'090000000'+i,status:i===1?'refunded':'completed'});await chen('pos_don_ct',{order_id:id,chuong_trinh_id:ct,ten_ct:'HSG',sdt:'x',ky:'1',luc:'x'});if(i===1)await chen('pos_hoan_tien',{order_id:id,yeu_cau_id:1,so_tien:20000,cach:'tien_mat',nguoi:'a',luc:N(1)+'T11:00:00'})}await xem('S6: 2 đơn chương trình 20.000đ, một đơn đã HOÀN HẾT');
await xoa();{const id=await don(N(1)+'T10:00:00',1,30000,0,{giam_ct:30000,total:0,cash_amount:0});await chen('pos_don_ct',{order_id:id,chuong_trinh_id:ct,ten_ct:'HSG',sdt:'x',ky:'1',luc:'x'})}await xem('S6b: chương trình tặng hết món');
// S4 đợt 3 ngày đã xong
await xoa();for(let i=1;i<=40;i++)await don(N(i)+'T10:00:00',5,30000);await chen('pos_dot_giam',{ten:'Trung thu',tu_ngay:N(20),den_ngay:N(18),bat:1,tao_luc:'x'});await xem('S4: đợt 3 ngày, xong từ 18 ngày trước');
await xoa();for(let i=1;i<=40;i++)await don(N(i)+'T10:00:00',5,30000);for(let j=0;j<6;j++)await chen('pos_dot_giam',{ten:'Nháp '+j,tu_ngay:N(5+j),den_ngay:N(2),bat:0,tao_luc:'x'});await chen('pos_dot_giam',{ten:'Đợt thật',tu_ngay:N(30),den_ngay:N(20),bat:1,tao_luc:'x'});await xem('S10: 6 đợt nháp đã tắt mới hơn một đợt thật');
// S8 lần trước cùng khung liền sát
await xoa();await gv('14:00','17:00');await nen(40);await nk(N(40)+'T07:00:00','flash_enabled','false');await nk(N(15)+'T07:00:00','flash_enabled','true');await nk(N(14)+'T07:00:00','flash_enabled','false');await xem('S8: GV chạy 40 ngày, nghỉ đúng 1 ngày (ngày 15)');
await xoa();await gv('14:00','17:00');await nen(28);await xem('S11: GV đang bật, không chọn món (danh sách rỗng)?');
n.xong()})().catch(e=>{process.stdout.write(e.stack);process.exit(1)})

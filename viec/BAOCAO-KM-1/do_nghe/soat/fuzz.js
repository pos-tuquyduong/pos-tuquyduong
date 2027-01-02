(async()=>{
const n=await require('./nen')();const{db,q,chen,cn,nay,goi,out}=n;
let seed=Number(process.argv[2]||1);const R=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};const I=(a,b)=>a+Math.floor(R()*(b-a+1));const P=p=>R()<p;
const mon=[];for(let i=0;i<8;i++)mon.push(await chen('pos_products',{code:'X'+i,name:'Mon '+i,category:'tra',price:30000,is_active:1,la_topping:i>=6?1:0}));
await chen('pos_kenh',{ten:'Grab',tien_to:'GRX',mau:'#000'}).catch(()=>{});const kenh=Number((await n.q1('SELECT id FROM pos_kenh LIMIT 1')).id);
await db.run('PRAGMA foreign_keys=OFF');const vong=Number(process.argv[3]||40);let sai=0,tongCa=0,kq={};
const base=()=>({});
for(let v=0;v<vong;v++){
 for(const t of['pos_orders','pos_order_items','pos_hoan_tien','pos_customer_packages','pos_don_kenh','pos_nhat_ky_cai_dat','pos_dot_giam','pos_dot_giam_mon','pos_ho_kd','pos_don_ct','pos_voucher_grants','pos_mau_voucher'])await db.run('DELETE FROM '+t);
 const haiHo=P(.5);if(haiHo)await chen('pos_ho_kd',{id:2,ten_ho_kd:'B',tao_luc:'x'});
 // giờ vàng đang chạy L ngày
 const L=I(5,35),qd0=P(.2),s=qd0?'21:00':['08:00','14:30','10:15'][I(0,2)],e=qd0?'01:30':['12:00','17:30','16:00'][I(0,2)],qd=s>e;
 for(const[k,val]of[['flash_enabled','true'],['flash_start',s],['flash_end',e]])await db.run('UPDATE pos_settings SET value=? WHERE key=?',[val,k]);
 await chen('pos_nhat_ky_cai_dat',{luc:cn(nay,-L)+'T07:00:00',man:'x',cua:'cai_dat',doi_tuong:'f',khoa:'flash_enabled',cu:'false',moi:'true'});
 const dTu=cn(nay,-I(10,30)),dDen=cn(dTu,I(3,25)),dmon=mon.filter(()=>P(.4));
 const dot=await chen('pos_dot_giam',{ten:'D',tu_ngay:dTu,den_ngay:dDen,bat:1,tao_luc:'x'});for(const m of dmon)await chen('pos_dot_giam_mon',{dot_id:dot,product_id:m,pt:20});
 const ct=(await n.q1('SELECT id FROM pos_chuong_trinh LIMIT 1')).id,mau=await chen('pos_mau_voucher',{ten:'V',kieu:'tien',gia_tri:5000,han_ngay:30,tao_luc:'x'});
 const DON=[];const tx=[];let so=0;
 const gieo=async(o,ds)=>{ // ds dòng {id,sl,g,flash,dot,hang,ct,cha}
  const goc=ds.reduce((t,x)=>t+x.sl*x.g,0),gia=x=>x.flash||x.hang||(x.ct??x.g);
  const sau=ds.reduce((t,x)=>t+x.sl*gia(x),0),flash=ds.reduce((t,x)=>t+(x.flash?x.sl*(x.g-x.flash):0),0);
  const monT=ds.filter(x=>x.id>0).reduce((t,x)=>t+x.sl*gia(x),0);let giam=o.giam?Math.min(o.giam,o.mt?monT:sau):0;
  const total=sau-giam+(o.ship||0)+(o.tron||0);
  const id=await chen('pos_orders',{code:`F${v}-${++so}`,subtotal:goc,discount:goc-sau+giam,total,shipping_fee:o.ship||0,flash_discount:flash,giam_ct:ds.some(x=>x.ct!=null)?ds.reduce((t,x)=>t+(x.ct!=null?x.sl*(x.g-x.ct):0),0):null,giam_mon_thuong:o.mt?1:0,lam_tron:o.tron||null,payment_method:'cash',cash_amount:o.no?0:total,debt_amount:o.no?total:0,status:o.tt||'completed',huy_ly_do_ma:o.ly||null,payment_status:o.no?'pending':'paid',customer_phone:o.sdt||null,customer_package_id:o.cp||null,created_by:'a',created_at:o.luc,ho_id:o.ho||null});
  const ids=[];for(const x of ds)ids.push(await chen('pos_order_items',{order_id:id,product_id:x.id,product_code:'c',product_name:'c',quantity:x.sl,unit_price:x.g,total_price:x.sl*x.g,flash_unit_price:x.flash||null,dot_unit_price:x.dot||null,dot_id:x.dot?dot:null,tier_unit_price:x.hang||null,gia_ct:x.ct??null,combo_so:x.combo||null,dong_cha_id:x.cha!=null?ids[x.cha]:null}));
  if(o.san)await chen('pos_don_kenh',{order_id:id,kenh_id:kenh,ma_san:'s'+id,ma_san_chuan:'s'+id,tong_gia_kenh:total,phi_pn:0,thue_pn:0,phi:0,thue:0,du_kien_ve:'x',luc:'x'});
  const d={id,o,ds,total,sau,giam,monT,flash,gia,ho:o.ho||1,DT:o.tt==='completed'||!o.tt};DON.push(d);return d;};
 const goiMua=[];
 for(let i=0;i<=75;i++){ if(P(.08))continue;const ng=cn(nay,-i);
  for(let c=I(1,4);c--;){const luc=`${ng}T${String(I(0,23)).padStart(2,'0')}:${String(I(0,59)).padStart(2,'0')}:${String(I(0,59)).padStart(2,'0')}`,ho=haiHo?[null,1,2][I(0,2)]:null,hm=luc.slice(11,16);if(luc.slice(0,10)===nay&&hm>'00:30')continue;
   const gv=qd?(hm>=s||hm<e):(hm>=s&&hm<e),loai=R(),o={luc,ho,sdt:P(.5)?'09'+I(10000000,10000030):null,tt:P(.08)?'cancelled':'completed',ship:P(.2)?I(1,30)*1000:0,giam:P(.25)?I(1,40)*997:0,mt:P(.5),no:P(.05),san:P(.15)};
   if(o.tt==='cancelled'&&P(.4))o.ly='don_thu';if(P(.1))o.tron=-I(1,499);
   if(loai<.06){await gieo({...o,giam:0,tron:0},[{id:-2000000-I(0,5),sl:1,g:200000}]);continue}
   const ds=[];if(loai>.94)ds.push({id:-1000000-3,sl:1,g:150000});
   if(loai>.85&&loai<.94){ds.push({id:-7,sl:I(1,2),g:301000})}
   for(let k=I(ds.length?0:1,3);k--;){const m=mon[I(0,5)],x={id:m,sl:I(1,3),g:I(20,45)*1000};if(gv&&ng>=cn(nay,-L)&&P(.6))x.flash=x.g-I(1,15)*1000;else if(dmon.includes(m)&&ng>=dTu&&ng<=dDen&&P(.8)){x.dot=x.g-4000;x.hang=P(.3)?x.dot-1500:x.dot}else if(P(.15))x.ct=P(.3)?0:x.g-5000;if(P(.15))x.combo=1;ds.push(x);if(P(.3))ds.push({id:mon[I(6,7)],sl:x.sl,g:5000,cha:ds.length-1});}
   const d=await gieo(o,ds);
   if(ds.some(x=>x.ct!=null)){await chen('pos_don_ct',{order_id:d.id,chuong_trinh_id:ct,ten_ct:'CT',sdt:o.sdt,ky:'1',luc});d.ct=1}
   if(d.giam&&P(.5)){const m=P(.3)?2:1;d.vc=0;for(let j=0;j<m;j++){const t=Math.floor(d.giam/m);d.vc+=t;await chen('pos_voucher_grants',{code:`v${d.id}-${j}`,customer_phone:o.sdt||'0999',status:o.tt==='completed'?'used':'available',used_order_id:o.tt==='completed'?d.id:null,used_at:luc,mau_id:mau,so_tien_giam:t})}}
   const g=ds.find(x=>x.id===-7);if(g){for(let j=0;j<g.sl;j++){const cp=await chen('pos_customer_packages',{customer_phone:'09',package_id:7,order_id:d.id,total_qty:30,delivered_qty:0,status:'active',created_at:luc,updated_at:luc});goiMua.push({cp,d,j,g,luot:[],luc})}}
  }}
 for(const g of goiMua){if(g.d.o.tt==='cancelled')continue;let t=0,ng=g.luc.slice(0,10);for(let k=I(0,8);k--;){ng=cn(ng,I(1,6));if(ng>=nay)break;const sl=I(1,3);if(t+sl>30)break;t+=sl;const ho=haiHo?I(1,2):null;const m=mon[I(0,5)];const d=await gieo({luc:ng+'T'+String(I(7,21)).padStart(2,'0')+':10:00',ho,cp:g.cp,tt:'completed'},[{id:m,sl,g:0}]);g.luot.push({ng,sl,ho:ho||1})}
  let st='active',het=null;if(P(.2)&&ng<nay){st='cancelled';het=ng+'T22:00:00'}await db.run('UPDATE pos_customer_packages SET delivered_qty=?,status=?,updated_at=? WHERE id=?',[t,st,het||g.luc,g.cp]);}
 // hoàn
 const HOAN=[];for(const d of DON){if(d.o.cp||d.o.tt==='cancelled'&&P(.7)||d.total<=0||d.ds.some(x=>x.id<0))continue;if(!P(.12))continue;let con=d.total;for(let k=I(1,3);k--&&con>0;){const t=k===0&&P(.4)?con:I(1,con);con-=t;let ng=cn(d.o.luc.slice(0,10),I(0,5));if(ng>nay)ng=nay;await chen('pos_hoan_tien',{order_id:d.id,yeu_cau_id:++so+v*100000,so_tien:t,cach:'tien_mat',nguoi:'a',luc:ng+'T23:00:00'});HOAN.push({d,t,ng})}
  if(con===0&&d.o.tt==='completed'){await db.run("UPDATE pos_orders SET status='refunded' WHERE id=?",[d.id])}}
 // ── tính độc lập
 const hoXem=haiHo?1:null,cua=d=>hoXem===null||d.ho===hoXem;
 const monCua=d=>{const coGoi=d.ds.filter(x=>x.id<0).reduce((t,x)=>t+x.sl*d.gia(x),0);const tra=Math.min(d.sau,Math.max(0,d.total-(d.o.ship||0)+Math.min(0,d.o.tron||0)));return d.sau===0?0:d.o.mt?Math.max(0,tra-coGoi):tra*(d.monT/d.sau)};
 const tien=(a,b)=>{let t=0,tol=1;for(const d of DON){const ng=d.o.luc.slice(0,10);if(!cua(d)||!d.DT||d.ds.some(x=>x.id<=-2000000))continue;if(ng>=a&&ng<=b){t+=monCua(d);tol+=d.ds.length}}
  for(const h of HOAN){if(!cua(h.d)||!h.d.DT||h.ng<a||h.ng>b)continue;const phanDuong=[monCua(h.d),h.d.total-monCua(h.d)];t-=h.t*Math.max(0,phanDuong[0])/h.d.total;tol+=h.d.ds.length+1}
  for(const g of goiMua){if(!g.d.DT)continue;const dong=(g.d.o.mt?g.g.sl*g.g.g:(Math.min(g.d.sau,Math.max(0,g.d.total-(g.d.o.ship||0)+Math.min(0,g.d.o.tron||0)))*g.g.sl*g.g.g/g.d.sau))/g.g.sl;for(const l of g.luot)if(l.ng>=a&&l.ng<=b&&(hoXem===null||l.ho===hoXem)){t+=dong*l.sl/30;tol+=2}}
  return[t,tol]};
 const lyN=(a,b,f)=>{const ngs=new Set();let ly=0,p=0;for(const d of DON){const ng=d.o.luc.slice(0,10);if(!cua(d)||!d.DT||ng<a||ng>b)continue;for(const x of d.ds)if(x.id>0&&x.cha==null){ly+=x.sl;ngs.add(ng);if(f(d,x))p+=x.sl}}return{ly,p,n:ngs.size}};
 const lst=(await goi('/api/pos/reports/khuyen-mai')).j;
 for(const km of lst.ds){const r=(await goi('/api/pos/reports/khuyen-mai?ma='+encodeURIComponent(km.ma))).j.chon;tongCa++;kq[r.ly_do||r.loai]=(kq[r.ly_do||r.loai]||0)+1;const bao=(m,...a)=>{sai++;if(sai<15)out('SAI',v,km.ma,m,JSON.stringify(a))};
  if(r.kieu==='ngay'){const f=km.loai==='gio_vang'?(d=>{const h=d.o.luc.slice(11,16);return qd?(h>=s||h<e):(h>=s&&h<e)}):((d,x)=>dmon.includes(x.id));
   if(r.ly){for(const[i,b]of[[0,r.truoc],[1,r.sau]]){const l=lyN(b.tu,b.den,f),[t,tol]=tien(b.tu,b.den);if(Math.abs(r.ly[i]-Math.round(l.p/l.n*10)/10)>1e-9)bao('ly',i,r.ly[i],l.p/l.n);if(Math.abs(r.ly_ngay[i]-Math.round(l.ly/l.n*10)/10)>1e-9)bao('lyngay',i,r.ly_ngay[i],l.ly/l.n);if(Math.abs(r.tien_ngay[i]-t/l.n)>tol/l.n+1)bao('tien',i,r.tien_ngay[i],t/l.n,tol/l.n)}}
   const den=r.dang_chay?nay:r.den;let g=0;for(const d of DON){const ng=d.o.luc.slice(0,10);if(cua(d)&&d.DT&&ng>=r.tu&&ng<=den)for(const x of d.ds)g+=km.loai==='gio_vang'?(x.flash?x.sl*(x.g-x.flash):0):(x.dot?x.sl*(x.g-x.dot):0)}if(Math.round(g)!==r.da_giam)bao('dagiam',r.da_giam,g);
  }else{const C=DON.filter(d=>cua(d)&&d.DT&&(km.loai==='voucher'?d.vc!=null:d.ct));const tr=C.reduce((t,d)=>t+d.total-(d.o.ship||0),0);if(C.length!==r.so_don||tr!==r.khach_tra)bao('luot',r,C.length,tr);}
 }}
out('ca',tongCa,'sai',sai,JSON.stringify(kq));n.xong();
})().catch(e=>{process.stdout.write(e.stack+'\n');process.exit(1)})

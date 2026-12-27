// COMBO-1b — combo ở quầy: ô Combo, khung chọn, giỏ một dòng, tự gỡ mã / voucher %, bill / tem / phiếu pha chế / màn khách / làm lại.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
eval(js+';global.VE=ve;global.A={S,KHACH,COMBO,them,moCb,cbDoi,cbTp,cbSl,luuKhungCb,suaCb,xoaCb,tongGio,phaiTra,temCua,billGiay,temGiay,inVaGhi,xemTruoc,latVoucher,moLamLai,chonLL,lyLL,inLamLai,doi,soLy,monGio,tpCan};');
const app=()=>nut['app'].innerHTML, mk=()=>nut['mankhach'].innerHTML;
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};
const G=i=>A.S.gio[i], K=()=>A.S.khungCb, bao=()=>(A.S.bao||{}).chu||'';
const batDau=()=>Object.assign(A.S,{man:'ban',gio:[],khungTp:null,khungCb:null,tab:'tatca',bao:null,buoc:'chon',ve:'moi',khach:null,vc:[],vcLoi:{},maKM:'',maGo:'',kenh:null,ll:null,chon:null,moTM:false});
const lan=A.KHACH.find(z=>z.ten==='Chị Lan'), hanh=A.KHACH.find(z=>z.ten==='Cô Hạnh');

console.log('\n── ô nhóm Combo ──');
batDau(); VE();
k('có ô nhóm "Combo"', app().includes('id="tab-combo"'));
A.S.tab='cb'; VE();
k('ô combo: tên, món mặc định nối " + ", giá lẻ gạch 70.000đ, giá combo 59.000đ', app().includes('Combo Sáng An Lành') && app().includes('Trà Dưỡng Nhan + Bánh hạt sen') && app().includes('<span class="gia-gach">70.000đ</span>59.000đ'));
k('combo hết hàng: mờ, ghi "Hết hàng"', /class="sp cb het" onclick="moCb\(3\)"><span class="bg b0">Hết hàng/.test(app()));
A.moCb(3); k('chạm combo hết hàng → không mở khung', !K());
A.S.kenh=2; VE(); k('COMBO-1d: sàn chưa bật combo nào (ShopeeFood) → không có ô Combo', !app().includes('id="tab-combo"'));
A.moCb(1); k('sàn chưa bật combo → không mở được combo', !K());

console.log('\n── khung chọn ──');
batDau(); A.moCb(1); VE();
k('mỗi ô chọn sẵn món mặc định, có chữ "mặc định"', K().chon.map(c=>c.ma).join()==='TDN,BHS' && app().includes('<small>mặc định</small>'));
k('món đổi: "đổi miễn phí" và "+10.000đ"', app().includes('Dưỡng Nhan Lộ<small>đổi miễn phí') && app().includes('Ngọc Thanh Lộ<small>+10.000đ'));
k('topping hiện dưới món đang chọn (Trà Dưỡng Nhan)', app().includes("cbTp(0,'NC',1)") && !app().includes("cbTp(1,"));
A.cbTp(0,'NC',1); A.cbDoi(0,'NTL'); VE();
k('đổi món → topping của món cũ bỏ', K().chon[0].ma==='NTL' && K().chon[0].tps.length===0 && !app().includes('cbTp(0,'));
k('dòng xanh: combo 59.000đ + chênh 10.000đ → 69.000đ (khách lẻ)', app().includes('Combo 59.000đ + chênh 10.000đ → <b>69.000đ</b>'));
A.S.khach=hanh; VE();
k('dòng xanh có hạng: − hạng Vàng 5% → 65.550đ', app().includes('Combo 59.000đ + chênh 10.000đ − hạng Vàng 5% → <b>65.550đ</b>'));
A.cbDoi(0,'CF01'); k('món ngoài danh sách đã cài → không đổi', K().chon[0].ma==='NTL');
batDau(); A.moCb(2); VE(); k('ô không có món đổi ghi "(cố định)"', app().includes('(cố định)'));
batDau(); A.moCb(1); ['','','',''].forEach(()=>A.cbTp(0,'NC',1)); k('topping trong combo cũng tối đa 3 phần', K().chon[0].tps[0].so===3);

console.log('\n── giỏ ──');
batDau(); A.moCb(1); A.cbTp(0,'NC',1); A.luuKhungCb(); VE();
k('giỏ có MỘT dòng combo, tổng 59.000 + 10.000 topping', A.S.gio.length===1 && A.tongGio()===69000);
k('dòng nhỏ: món bên trong + topping', app().includes('<div class="dong-cb">· Trà Dưỡng Nhan + Nếp cẩm 10.000đ</div>') && app().includes('<div class="dong-cb">· Bánh hạt sen</div>'));
A.moCb(1); A.cbTp(0,'NC',1); A.luuKhungCb(); k('cùng combo cùng lựa chọn → cộng số lượng', A.S.gio.length===1 && G(0).sl===2);
A.moCb(1); A.luuKhungCb(); k('khác topping → dòng riêng', A.S.gio.length===2);
A.suaCb(G(1).k); k('chạm dòng combo → mở lại đúng lựa chọn', K().sua===G(1).k && K().chon[0].ma==='TDN' && K().sl===1);
A.cbTp(0,'NC',1); A.luuKhungCb(); k('sửa thành giống dòng kia → nhập một dòng', A.S.gio.length===1 && G(0).sl===3);
k('topping trong combo tính vào tồn topping của cả giỏ (3)', A.tpCan('NC')===3);
A.them('CF01'); k('mua kèm = món lẻ thường, giá thường', A.S.gio.length===2 && G(1).ma==='CF01' && !G(1).cb && G(1).gia===19000);
A.suaCb(G(0).k); A.xoaCb(); k('Xoá trong khung → bỏ dòng combo', A.S.gio.length===1 && !G(0).cb);

console.log('\n── voucher / mã % tự gỡ ──');
batDau(); A.S.khach=lan; A.them('DNL'); A.latVoucher('VP8H2C'); A.latVoucher('VT7K2M'); VE();
k('giỏ thường: voucher % + voucher tiền đều nhận', A.S.vc.length===2);
A.moCb(1); A.luuKhungCb(); VE();
k('thêm combo → voucher % tự gỡ, voucher tiền giữ', A.S.vc.join()==='VT7K2M');
k('báo rõ gỡ mã nào, vì sao, chưa tính là đã dùng', bao().includes('Đã gỡ VP8H2C') && bao().includes('Đơn có combo chỉ dùng được voucher giảm tiền') && bao().includes('chưa bị tính là đã dùng'));
batDau(); A.S.maKM='KM10PT'; A.S.maGo='KM10PT'; A.them('DNL'); VE(); k('mã % ở giỏ thường vẫn áp (30.000 → 27.000)', A.phaiTra()===27000 && A.S.maKM==='KM10PT');
A.moCb(1); A.luuKhungCb(); VE(); k('thêm combo → mã % tự gỡ, giá về đủ', A.S.maKM==='' && A.phaiTra()===89000 && bao().includes('Đã gỡ KM10PT'));
batDau(); A.S.maKM='KM10K'; A.moCb(1); A.luuKhungCb(); VE(); k('mã TIỀN giữ nguyên khi có combo', A.S.maKM==='KM10K' && A.phaiTra()===49000);

console.log('\n── ghi đơn, bill, tem, phiếu pha chế ──');
batDau(); A.S.khach=hanh; A.moCb(1); A.cbDoi(0,'NTL'); A.cbSl(1); A.luuKhungCb(); A.them('CF01');
k('đếm ly: 2 combo × 1 ly + 1 cà phê = 3 (bánh không phải ly)', A.soLy(A.S.gio)===3);
A.xemTruoc('transfer'); A.inVaGhi(); const D=A.S.don[0], B=A.billGiay(D,'khach');
k('bill: combo MỘT dòng ×2 = 131.100đ, giá chụp lúc bán', B.includes('<span>Combo Sáng An Lành ×2</span><span>131.100đ</span>'));
k('bill: món bên trong thụt vào, không ghi tiền, có chênh', B.includes('<div class="d cb-in"><span>· Ngọc Thanh Lộ (+10.000đ)</span></div>') && B.includes('<div class="d cb-in"><span>· Bánh hạt sen</span></div>'));
k('in lại có "IN LẠI · LẦN 2"', A.billGiay(D,'khach',2).includes('IN LẠI · LẦN 2'));
const T=A.temCua(D);
k('tem: 3 tem (2 ly trong combo + 1 cà phê), bánh không in tem', T.length===3 && T.every(z=>z.tong===3) && !T.some(z=>z.ten==='Bánh hạt sen'));
k('tem ly trong combo ghi tên combo; ly lẻ không ghi', A.temGiay(T[0]).includes('<div class="cb-tem">Combo Sáng An Lành</div>') && !A.temGiay(T[2]).includes('cb-tem'));
k('phiếu pha chế ghi món thật trong combo', A.billGiay(D,'pc').includes('2 × Ngọc Thanh Lộ') && A.billGiay(D,'pc').includes('trong Combo Sáng An Lành'));
batDau(); A.moCb(2); A.luuKhungCb(); A.xemTruoc('transfer'); A.inVaGhi();
k('combo tắt tích điểm: dòng "KHÔNG TÍCH ĐIỂM" ngay dưới dòng combo, đơn không có mã nhận điểm', /Combo Chiều ×1<\/span><span>60\.000đ<\/span><\/div><div class="gc cb-in">ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM/.test(A.billGiay(A.S.don[0],'khach')) && !A.S.don[0].ma);

console.log('\n── màn khách, 📦 Đơn, làm lại ──');
batDau(); A.moCb(1); A.luuKhungCb(); VE();
k('màn khách: một dòng combo có tiền, món bên trong không ghi tiền', mk().includes('<span>1 × Combo Sáng An Lành</span><span>59.000đ</span>') && mk().includes('data-mk="con" style="padding-left:16px">· Bánh hạt sen</div>'));
batDau(); A.S.man='ls'; VE();
k('📦 Đơn: cột Món ghi tên combo kèm món bên trong', app().includes('Combo Sáng An Lành×2 (Ngọc Thanh Lộ + Bánh hạt sen), CF01×1'));
A.S.chon=D.so; A.moLamLai(D.so); VE();
k('làm lại: từng món, món trong combo có nhãn "trong combo"', nut['ngan'].innerHTML.includes('<b>Bánh hạt sen</b> ×2 <small class="trong-cb">trong combo</small>') && nut['ngan'].innerHTML.includes('<b>Cà Phê Đen</b> ×1</label>'));
A.chonLL(0); A.lyLL(0,'pha_nham'); const tr=D.tong; A.S.lenh=[]; A.inLamLai();
k('làm lại 1 ly trong combo → 1 phiếu + 1 tem, tiền đơn không đổi', A.S.lenh.length===2 && A.S.lenh.filter(l=>l.giay.loai==='tem').length===1 && D.tong===tr);

console.log(`\n  → ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

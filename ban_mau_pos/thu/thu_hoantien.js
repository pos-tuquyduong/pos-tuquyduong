// HOAN-TIEN-2b — nút "↩ Hoàn tiền" ở chân ngăn đơn (màn 📦 Đơn): đơn đã thu, không phải đơn sàn, còn hoàn được (số máy chủ) · hộp: số tiền "25.000",
// lý do, cách theo khách (khách lẻ không "Vào tài khoản"), CK bắt số TK + ngân hàng · nhân viên chọn người duyệt / chủ quán gõ PIN · vượt trần = lời máy chủ ·
// tổng đơn KHÔNG đổi · khoản đã hoàn + In phiếu chi (lần 2 "IN LẠI · LẦN 2") · ảnh biên lai CK chỉ người được phép · không bao giờ hiện số TK ở dòng khoản.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
// Hàm chưa có trên bản mẫu gốc → undefined (bài chạy hết, in đủ ca HỎNG — không sập)
const TEN=['S','them','xemTruoc','inVaGhi','moHoan','doiHoan','guiHoan','duyetHoanGia','inPhieuChi','ganAnhGia','coHoan','phieuChiGiay'];
eval(js+`;global.VE=ve;global.A={${TEN.map(n=>`${n}:typeof ${n}==='undefined'?undefined:${n}`).join(',')}};`);
const ng=()=>nut['ngan'].innerHTML;
const chu=()=>ng().replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};
const goi=(f,...a)=>{ try{ return A[f]?A[f](...a):undefined; }catch(e){ return undefined; } };
const dh=()=>don.daHoan||[];
const khoa=()=>/<button[^>]*id="gui-hoan"[^>]*disabled/.test(ng());
const mo=()=>/<button[^>]*id="gui-hoan"/.test(ng()) && !khoa();
const xem=(so)=>{ A.S.man='ls'; A.S.chon=so; VE(); };

console.log('\n── nút ở chân ngăn đơn ──');
A.them('DNL'); A.them('CF01'); A.xemTruoc('cash'); A.inVaGhi();              // đơn đã thu tiền mặt, khách lẻ
const don=A.S.don[0], tong=don.tong;
xem(don.so);
k('đơn đã thu: có nút "↩ Hoàn tiền" mở hộp (không còn nút giữ chỗ "đã có trong POS")', /onclick="moHoan\(/.test(ng()) && !/đã có trong POS/.test(ng()));
A.them('CF01'); A.xemTruoc('cho'); A.inVaGhi(); const cho=A.S.don[0]; xem(cho.so);
k('bill chưa thu → KHÔNG có nút Hoàn tiền', ng()!=='' && !/onclick="moHoan\(/.test(ng()));
k('đơn sàn → KHÔNG hoàn ở quầy (coHoan false); đơn đã thu tại quầy → có', A.coHoan && A.coHoan({...don,nguon:'san'})===false && A.coHoan(don)===true);

console.log('\n── hộp hoàn ──');
xem(don.so); goi('moHoan',don.so); VE();
k(`hộp mở, hiện "tối đa ${tong.toLocaleString('vi-VN')}đ" (số máy chủ)`, /id="hop-hoan"/.test(ng()) && chu().includes(`tối đa ${tong.toLocaleString('vi-VN')}đ`));
k('khách lẻ: chỉ Tiền mặt + Chuyển khoản, KHÔNG "Vào tài khoản"', chu().includes('Tiền mặt') && chu().includes('Chuyển khoản') && !chu().includes('Vào tài khoản'));
k('chưa gõ số tiền → nút gửi khoá', khoa());
goi('doiHoan','so','25.000'); goi('doiHoan','ly','Khách trả ly'); VE();
k('nhân viên + số "25.000" + lý do → chọn người duyệt + "Gửi duyệt", không ô PIN', /id="nguoi-duyet-hoan"/.test(ng()) && chu().includes('Gửi duyệt') && !/PIN chủ quán/.test(ng()) && mo());
goi('doiHoan','cach','chuyen_khoan',1);
k('chọn Chuyển khoản → ô "Số tài khoản khách" + "Ngân hàng"; còn trống → nút khoá', /Số tài khoản khách/.test(ng()) && /Ngân hàng/.test(ng()) && khoa());
goi('doiHoan','tk','0123456789'); goi('doiHoan','nh','VCB'); VE();
k('đủ số TK + ngân hàng → nút mở', mo());
goi('doiHoan','cach','tien_mat',1);
A.S.vaiHoan='chu'; VE();
k('chủ quán → ô PIN chủ quán + "Hoàn ngay", không chọn người duyệt; chưa PIN → khoá',
  /aria-label="PIN chủ quán"/.test(ng()) && chu().includes('Hoàn ngay') && !/id="nguoi-duyet-hoan"/.test(ng()) && khoa());
goi('doiHoan','pin','2468'); goi('doiHoan','so',(tong+1).toLocaleString('vi-VN')); goi('guiHoan');
k(`gõ quá trần → lời máy chủ "Chỉ hoàn được tối đa ${tong.toLocaleString('vi-VN')}đ", KHÔNG ghi khoản (màn không tự chặn)`,
  chu().includes(`Chỉ hoàn được tối đa ${tong.toLocaleString('vi-VN')}đ`) && !dh().length);

console.log('\n── chủ quán hoàn ngay ──');
const nk=don.nk.length; goi('doiHoan','so','25.000'); goi('guiHoan');
k('chủ + PIN hoàn 25.000 tiền mặt → MỘT khoản, hộp đóng', dh().length===1 && dh()[0].so===25000 && A.S.hoan===null);
k('nhật ký đơn một dòng "Hoàn 25.000đ tiền mặt"', don.nk.length===nk+1 && /Hoàn 25\.000đ tiền mặt/.test(don.nk[don.nk.length-1].viec));
k('tổng đơn KHÔNG đổi (hoàn trừ ở ngày hoàn), không thêm đơn', don.tong===tong && A.S.don.filter(y=>y.so===don.so).length===1);
goi('guiHoan');
k('bấm gửi lần hai (hộp đã đóng) → không thêm khoản', dh().length===1);
VE();
k('dòng khoản "· Tiền mặt · 25.000đ · duyệt: Chủ quán" + nút "In phiếu chi"', /Tiền mặt · 25\.000đ · duyệt: Chủ quán/.test(chu()) && /onclick="inPhieuChi\(/.test(ng()));
goi('moHoan',don.so); VE();
k(`mở lại: tối đa ${(tong-25000).toLocaleString('vi-VN')}đ (đã trừ khoản vừa hoàn)`, chu().includes(`tối đa ${(tong-25000).toLocaleString('vi-VN')}đ`));
A.S.hoan=null;

console.log('\n── phiếu chi ──');
goi('inPhieuChi',don.so,0); VE();
const p1=(ng().match(/<div id="phieu-chi"[\s\S]*$/)||[''])[0];
k('lần 1: tờ PHIẾU CHI · số tiền · Tiền mặt · người duyệt · ký "Khách nhận" / "Nhân viên chi", KHÔNG "IN LẠI"',
  /PHIẾU CHI/.test(p1) && /25\.000đ/.test(p1) && /Chủ quán/.test(p1) && /Khách nhận/.test(p1) && /Nhân viên chi/.test(p1) && !/IN LẠI/.test(p1));
goi('inPhieuChi',don.so,0); VE();
k('lần 2: "IN LẠI · LẦN 2"', /IN LẠI · LẦN 2/.test(ng()));

console.log('\n── nhân viên xin, người khác duyệt (chuyển khoản) ──');
A.S.vaiHoan='nv'; A.S.phieuChi=null; goi('moHoan',don.so);
goi('doiHoan','so','10.000'); goi('doiHoan','ly','Thiếu topping'); goi('doiHoan','cach','chuyen_khoan',1); goi('doiHoan','tk','0123456789'); goi('doiHoan','nh','VCB');
goi('doiHoan','duyet','Quản lý Minh'); goi('guiHoan'); VE();
k('gửi duyệt: CHƯA ra tiền (vẫn 1 khoản), nhật ký "Gửi duyệt hoàn 10.000đ … chờ Quản lý Minh duyệt"',
  dh().length===1 && /Gửi duyệt hoàn 10\.000đ.*chờ Quản lý Minh duyệt/.test(don.nk[don.nk.length-1].viec));
goi('duyetHoanGia',don.so); VE();
k('duyệt xong → khoản chuyển khoản 10.000đ; dòng khoản KHÔNG hiện số tài khoản', dh().length===2 && /Chuyển khoản · 10\.000đ · duyệt: Quản lý Minh/.test(chu()) && !ng().includes('0123456789'));
k('nhân viên (không duyệt khoản) → KHÔNG nút ảnh biên lai; khoản CK không có "In phiếu chi" riêng', !/Gắn ảnh biên lai/.test(ng()) && (ng().match(/onclick="inPhieuChi\(/g)||[]).length===1);
A.S.vaiHoan='chu'; VE();
k('chủ quán → "📷 Gắn ảnh biên lai"', /Gắn ảnh biên lai/.test(ng()));
goi('ganAnhGia',don.so,1); VE();
k('gắn xong → "Xem ảnh", hết nút gắn (ảnh gắn một lần)', /Xem ảnh/.test(ng()) && !/Gắn ảnh biên lai/.test(ng()));

console.log('\n── hoàn hết ──');
goi('moHoan',don.so); goi('doiHoan','so',(tong-35000).toLocaleString('vi-VN')); goi('doiHoan','ly','Huỷ món'); goi('doiHoan','pin','2468'); goi('guiHoan'); VE();
k('hoàn hết phần còn lại → hết nút "↩ Hoàn tiền"', dh().length===3 && !/onclick="moHoan\(/.test(ng()));
k('phieuChiGiay thoát chữ người gõ (lý do "<b>x</b>" không thành thẻ)', !!A.phieuChiGiay && !A.phieuChiGiay(don,{...dh()[0],ly:'<b>x</b>'},1).includes('<b>x</b>'));

console.log(`\n  ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

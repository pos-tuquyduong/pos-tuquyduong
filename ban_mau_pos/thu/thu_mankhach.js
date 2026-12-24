// MANKHACH-2b — khung "Màn khách" của bản mẫu: giỏ (tổng chưa tròn) → mở tiền mặt / xem trước (phải trả ĐÃ tròn, khách đưa, trả lại) →
// chuyển khoản (QR, không làm tròn) → In → "Cảm ơn" (tiền thừa + hạn mã, không mã). Không SĐT / điểm / số dư; chữ "Trả lại", không "thối".
// MANKHACH-2c — giả lập "Quầy hỏi PIN khách": bàn phím CỐ ĐỊNH 1–9, 0 (Q1) · chấm thay số · "Xác nhận" khi đủ 4 số, không tự gửi (Q4) ·
// bước mẹ "Mời nhập PIN tài khoản mẹ", không tên (Q3) · Huỷ / "Nhập trên máy này" → hết bàn phím.
// MANKHACH-3 — giỏ: chào tên + hạng (khi bật), "Đơn này bạn được N điểm" (công tắc), gợi ý ăn kèm ≤ 3 (món hết ẩn, không nút), thông điệp (trống = ẩn);
// cảm ơn: khách thành viên điểm đã cộng; khách lẻ KHÔNG tiền thừa → QR <địa chỉ App>/?ma=<mã> + mã số (tắt QR → còn mã); CÒN tiền thừa → không mã (C2 a).
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
eval(js+";global.VE=ve;global.A={S,them,xemTruoc,quayLai,inVaGhi,datLai,t};"
  +"global.P={};for(const f of ['hoiPinMk','mkPhim','mkGuiPin','mkHuyPin','mkNhapTay'])try{global.P[f]=eval(f);}catch(e){global.P[f]=()=>{};}"
  +"try{global.MKC=eval('MK');}catch(e){global.MKC=null;}");   // MANKHACH-3: bản mẫu chưa có MK → ca đỏ riêng, không sập   // MANKHACH-2c: bản mẫu chưa có → ca đỏ riêng, không sập
const mk=()=>el('mankhach').innerHTML;   // bản mẫu chưa có khung → chuỗi rỗng: từng ca đỏ riêng, bài không sập (K3)
let d=0,x=0; const k=(ten,c,ghi)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${ten}${c||ghi===undefined?'':' — '+ghi}`); c?d++:x++;};
const KHACH_THU={ten:'Anh Thử Bí Mật',sdt:'0900000001',diem:77,vi:31337,hang:null,qr:'TQD-THU',vc:[]};
function gio(gia,khach){ A.datLai(); A.S.khach=khach||null; A.them('DNL'); A.S.gio[0].gia=gia; VE(); }
const khongLo=()=>!mk().includes('0900000001')&&!mk().includes('0900 000 001')&&!mk().includes('Bí Mật')&&!/31\.337|31337|điểm|số dư/i.test(mk())&&!/thối/i.test(mk());

console.log('\n── rảnh · giỏ ──');
A.datLai(); A.S.camOn=null; VE();
k('chưa có giỏ → màn rảnh (không hoá đơn)', /Tứ Quý Đường/.test(mk()) && !/Phải trả|Tổng/.test(mk()), mk().slice(0,160));
gio(42750);
k('giỏ 42.750 vãng lai → "Tổng 42.750đ", CHƯA hứa làm tròn (không 43.000, không "Làm tròn")', /Tổng<\/span><span>42\.750đ/.test(mk()) && !mk().includes('43.000đ') && !/Làm tròn/.test(mk()), mk().slice(0,300));

console.log('\n── tiền mặt vãng lai 42.750 ──');
A.S.moTM=true; VE();
k('mở tiền mặt → "Thanh toán tiền mặt" 43.000đ + "Làm tròn (tiền mặt) +250đ" + tiền thừa 250đ (nhận bằng mã), chưa có khách đưa',
  /data-mk="tien_mat"/.test(mk()) && /mk-tien">43\.000đ/.test(mk()) && /Làm tròn \(tiền mặt\)<\/span><span>\+250đ/.test(mk())
    && /Tiền thừa 250đ — nhận bằng mã trên bill trong App/.test(mk()) && !/Khách đưa/.test(mk()), mk().slice(0,400));
A.xemTruoc('cash',50000);
k('xem trước, khách đưa 50.000 → "Khách đưa 50.000đ" · "Trả lại 7.000đ"; không chữ "thối"', /Khách đưa 50\.000đ/.test(mk()) && /Trả lại 7\.000đ/.test(mk()) && khongLo(), mk().slice(0,400));
A.quayLai();
k('quay lại (chưa mở tiền mặt) → về giỏ 42.750 (luật 1: chưa ghi gì)', /Tổng<\/span><span>42\.750đ/.test(mk()) && !/Thanh toán tiền mặt/.test(mk()), mk().slice(0,200));
A.xemTruoc('cash',50000); A.inVaGhi(); VE();
const v1=A.S.don[0];
k('In → "Cảm ơn quý khách" · đã nhận 43.000 · khách đưa 50.000 · trả lại 7.000', /data-mk="cam_on"/.test(mk()) && /Đã nhận 43\.000đ/.test(mk()) && /Khách đưa 50\.000đ/.test(mk()) && /Trả lại 7\.000đ/.test(mk()), mk().slice(0,400));
k('Cảm ơn vãng lai: "Tiền thừa 250đ — nhập mã trên bill trong App trước HH:mm dd/mm" — KHÔNG có mã bill', /data-mk="thua">Tiền thừa 250đ — nhập mã trên bill trong App trước \d{2}:\d{2} \d{2}\/\d{2}</.test(mk())
  && !!v1.ma && !mk().includes(v1.ma), `${v1.ma} | ${mk().slice(0,400)}`);
if(A.S.camOn) A.S.camOn.luc-=9000; VE();
k('quá 8 giây → về rảnh', !/Cảm ơn/.test(mk()) && /Tứ Quý Đường/.test(mk()));

console.log('\n── 42.250 vãng lai · khách có tài khoản · chuyển khoản ──');
gio(42250); A.S.moTM=true; VE();
k('vãng lai 42.250 → phải trả 42.000, "Làm tròn (tiền mặt) −250đ", không tiền thừa', /mk-tien">42\.000đ/.test(mk()) && /Làm tròn \(tiền mặt\)<\/span><span>−250đ/.test(mk()) && !/Tiền thừa/.test(mk()), mk().slice(0,400));
gio(42250,KHACH_THU); A.S.moTM=true; VE();
k('khách có TK 42.250 → phải trả 43.000, "+750đ · cộng vào tài khoản", không tiền thừa', /mk-tien">43\.000đ/.test(mk()) && /Làm tròn \(tiền mặt\) · cộng vào tài khoản<\/span><span>\+750đ/.test(mk()) && !/Tiền thừa/.test(mk()), mk().slice(0,400));
k('khách có TK: không lộ SĐT / tên / điểm / số dư', khongLo(), mk().slice(0,400));
gio(42750); A.xemTruoc('transfer');
k('chuyển khoản 42.750 → QR "Cần thanh toán 42.750đ", không dòng làm tròn', /data-mk="qr"/.test(mk()) && /Cần thanh toán<\/span><span>42\.750đ/.test(mk()) && !/Làm tròn|43\.000/.test(mk()), mk().slice(0,400));
A.inVaGhi(); VE();
k('In chuyển khoản → Cảm ơn "Đã nhận 42.750đ", không khách đưa / tiền thừa', /Đã nhận 42\.750đ/.test(mk()) && !/Khách đưa|Tiền thừa/.test(mk()), mk().slice(0,300));

console.log('\n── MANKHACH-2c: khách gõ PIN trên màn khách ──');
const phimSo=()=>[...mk().matchAll(/<button[^>]*>(\d)<\/button>/g)].map(m=>m[1]).join('');
const nutXN=()=>(mk().match(/<button[^>]*>Xác nhận<\/button>/)||[''])[0];
gio(42750,KHACH_THU); P.hoiPinMk('khach'); VE();
k('quầy hỏi PIN → màn khách "Mời quý khách nhập PIN" · phím CỐ ĐỊNH 1…9, 0 · Xoá · Huỷ · "Xác nhận" TẮT', /Mời quý khách nhập PIN/.test(mk()) && phimSo()==='1234567890'
  && /Xoá/.test(mk()) && /Huỷ/.test(mk()) && /disabled/.test(nutXN()), phimSo()+' | '+mk().slice(0,300));
k('khung có dòng quầy "Đang chờ khách nhập PIN trên màn khách" + nút "Nhập trên máy này"', /Đang chờ khách nhập PIN trên màn khách/.test(mk()) && /Nhập trên máy này/.test(mk()), mk().slice(-300));
P.mkPhim('7'); P.mkPhim('3'); P.mkPhim('9'); VE();
k('gõ 3 số → "●●●", không hiện chữ số đã gõ · "Xác nhận" vẫn TẮT (không tự gửi)', mk().includes('●●●') && !mk().includes('739') && /disabled/.test(nutXN()), nutXN());
P.mkPhim('1'); VE();
k('đủ 4 số → "Xác nhận" BẬT, chưa gửi (Q4)', nutXN()!=='' && !/disabled/.test(nutXN()) && !/Đang kiểm tra PIN/.test(mk()), nutXN());
k('đang hỏi PIN: không lộ SĐT / tên / điểm / số dư', khongLo(), mk().slice(0,400));
P.mkGuiPin(); VE();
k('bấm Xác nhận → "Đang kiểm tra PIN…", hết phím', /Đang kiểm tra PIN…/.test(mk()) && phimSo()==='', mk().slice(0,300));
P.hoiPinMk('khach'); P.mkHuyPin(); VE();
k('khách bấm Huỷ → về giỏ "Tổng 42.750đ", hết bàn phím', /Tổng<\/span><span>42\.750đ/.test(mk()) && phimSo()==='' && !/Mời quý khách nhập PIN/.test(mk()), mk().slice(0,300));
P.hoiPinMk('khach'); P.mkNhapTay(); VE();
k('"Nhập trên máy này" → màn khách hết bàn phím (quầy nhập như cũ)', phimSo()==='' && !/Mời quý khách nhập PIN/.test(mk()) && /Tổng/.test(mk()), mk().slice(0,300));
P.hoiPinMk('me'); VE();
k('bước mẹ → "Mời nhập PIN tài khoản mẹ", không tên ai', /Mời nhập PIN tài khoản mẹ/.test(mk()) && !/Mời quý khách nhập PIN/.test(mk()) && khongLo(), mk().slice(0,300));
A.datLai(); A.them('DNL'); VE();
k('đặt lại quầy rồi bán đơn mới → không còn lượt PIN cũ trên màn khách', phimSo()==='' && !/nhập PIN/.test(mk()) && /Tổng/.test(mk()), mk().slice(0,200));
gio(42750); P.hoiPinMk('khach'); A.xemTruoc('cash',50000); A.inVaGhi(); A.S.camOn=null; A.them('DNL'); VE();
k('In xong rồi bán đơn mới → không còn lượt PIN của đơn trước', phimSo()==='' && !/nhập PIN/.test(mk()) && /Tổng/.test(mk()), mk().slice(0,200));

console.log('\n── MANKHACH-3: chào · điểm · gợi ý · thông điệp · cảm ơn QR ──');
const M=global.MKC||{};   // bản mẫu chưa có cài đặt màn khách → đối tượng rỗng: các ca dưới đỏ riêng
const goiY=()=>(mk().match(/data-mk="goi_y">.*?<\/div>/)||[''])[0];
const goc={...M};
gio(42750);
k('M1 khách lẻ, giỏ từ món đầu: khối gợi ý có Trà Dưỡng Nhan + Cà Phê Đen; món HẾT (Hồng Tân Sinh) ẩn; khối gợi ý KHÔNG có nút',
  /Trà Dưỡng Nhan/.test(goiY()) && /Cà Phê Đen/.test(goiY()) && !/Hồng Tân Sinh/.test(goiY()) && !/<button/.test(goiY()), goiY() || mk().slice(0,300));
k('M2 khách lẻ: không chào, không dòng điểm; thông điệp hiện', !/data-mk="chao"/.test(mk()) && !/data-mk="diem"/.test(mk()) && /data-mk="thong_diep">Trà ấm mùa đông/.test(mk()), mk().slice(-300));
M.thongDiep='   '; VE();
k('M3 thông điệp chỉ có khoảng trắng → không hiện khối thông điệp', !/thong_diep/.test(mk()) && /data-mk="goi_y"/.test(mk()), mk().slice(-200));
M.thongDiep=goc.thongDiep;
gio(42750,KHACH_THU);
k('M4 có khách, "Chào tên + hạng" TẮT (mặc định) → không tên; "Đơn này bạn được 4 điểm" (42.750đ → 4, số chính xác, không "khoảng"); không SĐT / số dư',
  !/data-mk="chao"/.test(mk()) && /data-mk="diem">★ Đơn này bạn được 4 điểm</.test(mk()) && !/khoảng/.test(mk()) && !mk().includes('Bí Mật') && !mk().includes('0900000001') && !/31\.337|31337|số dư/i.test(mk()),
  mk().slice(0,400));
M.hienTen=true; gio(42750,{...KHACH_THU,hang:'Vàng'});
k('M5 bật "Chào tên + hạng" → "Chào Anh Thử Bí Mật · hạng Vàng"; vẫn không SĐT / số dư', /data-mk="chao">Chào Anh Thử Bí Mật · hạng Vàng</.test(mk())
  && !mk().includes('0900000001') && !/31\.337|31337|số dư/i.test(mk()), mk().slice(0,300));
M.hienDiem=false; VE();
k('M6 tắt "Hiện điểm" → không dòng điểm (chào vẫn còn)', !/data-mk="diem"/.test(mk()) && /data-mk="chao"/.test(mk()), mk().slice(0,300));
M.hienTen=goc.hienTen; M.hienDiem=goc.hienDiem;
M.goiY=['TDN','CF01','DNL','NTL']; gio(42750);
k('M7 gợi ý tối đa 3 — món thứ 4 (Ngọc Thanh Lộ) không hiện', (goiY().match(/<span>/g)||[]).length===3 && !/Ngọc Thanh Lộ/.test(goiY()), goiY());
M.goiY=[]; VE();
k('M7b danh sách gợi ý trống → không khối gợi ý', !/data-mk="goi_y"/.test(mk()) && /Tổng/.test(mk()), mk().slice(-200));
M.goiY=goc.goiY;
gio(42250); A.xemTruoc('cash',50000); A.inVaGhi(); VE();
const v8=A.S.don[0];
k('M8 khách lẻ 42.250 (tròn xuống, KHÔNG tiền thừa) → QR "<địa chỉ App>/?ma=<mã>" + "Hoặc nhập mã <mã> trong App · hạn 24 giờ"',
  !!v8.ma && /data-mk="qr_nhan"/.test(mk()) && mk().includes(`${M.diaChi}/?ma=${v8.ma}`) && mk().includes(`data-mk="ma">Hoặc nhập mã ${v8.ma} trong App · hạn 24 giờ`) && !/Tiền thừa/.test(mk()),
  `${v8.ma} | ${mk().slice(0,400)}`);
M.qrCamOn=false; VE();
k('M9 tắt QR cảm ơn → còn mã số, không QR', !/qr_nhan/.test(mk()) && !!v8.ma && mk().includes(`Hoặc nhập mã ${v8.ma}`), mk().slice(0,300));
M.qrCamOn=goc.qrCamOn;
gio(42750); A.xemTruoc('cash',50000); A.inVaGhi(); VE();
const v10=A.S.don[0];
k('M10 khách lẻ CÒN tiền thừa 250đ → KHÔNG mã, không QR, chỉ câu tiền thừa (C2 a)', /data-mk="thua"/.test(mk()) && !/qr_nhan|data-mk="ma"/.test(mk()) && !!v10.ma && !mk().includes(v10.ma),
  `${v10.ma} | ${mk().slice(0,400)}`);
gio(42750,{...KHACH_THU}); A.xemTruoc('cash',50000); A.inVaGhi(); VE();
k('M11 khách thành viên → "Đã cộng 4 điểm vào tài khoản"; không mã / QR; không SĐT / số dư', /data-mk="diem">★ Đã cộng 4 điểm vào tài khoản</.test(mk())
  && !/qr_nhan|data-mk="ma"/.test(mk()) && !mk().includes('0900000001') && !/31\.337|31337|số dư/i.test(mk()), mk().slice(0,400));

console.log(`\n${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

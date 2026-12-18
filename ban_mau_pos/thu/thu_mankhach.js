// MANKHACH-2b — khung "Màn khách" của bản mẫu: giỏ (tổng chưa tròn) → mở tiền mặt / xem trước (phải trả ĐÃ tròn, khách đưa, trả lại) →
// chuyển khoản (QR, không làm tròn) → In → "Cảm ơn" (tiền thừa + hạn mã, không mã). Không SĐT / điểm / số dư; chữ "Trả lại", không "thối".
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
eval(js+";global.VE=ve;global.A={S,them,xemTruoc,quayLai,inVaGhi,datLai,t};");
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

console.log(`\n${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

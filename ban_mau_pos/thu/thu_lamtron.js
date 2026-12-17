// LAM-TRON-1 — tiền mặt làm tròn tới 1.000đ: bảng luật (cùng bảng viết tay của cong_cu/thu_LAMTRON1.js), màn chọn tờ theo số đã tròn,
// tờ bill có "Làm tròn (tiền mặt)" + "THANH TOÁN" + tiền lẻ vào ví / tiền thừa, két = tiền thật thu. Chuyển khoản và đơn tròn sẵn không có dòng nào.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
// bản mẫu chưa có hàm làm tròn → thay bằng hàm trả NaN: từng ca đỏ riêng, bài không sập (K3: bài sập ≠ bắt)
eval(js+";global.VE=ve;global.A={S,them,xemTruoc,inVaGhi,phaiTra,billGiay,datLai,t,lamTron:typeof lamTron==='function'?lamTron:()=>NaN,tienMatThu:typeof tienMatThu==='function'?tienMatThu:()=>NaN};");
const app=()=>nut['app'].innerHTML;
let d=0,x=0; const k=(ten,c,ghi)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${ten}${c||ghi===undefined?'':' — '+ghi}`); c?d++:x++;};

console.log('\n── luật làm tròn = bảng viết tay ──');
const BANG=[[42750,true,250],[42250,true,750],[42500,true,500],[42501,true,499],[999,true,1],[42000,true,0],[1000,true,0],
  [42750,false,250],[42250,false,-250],[42500,false,-500],[42501,false,499],[42499,false,-499],[999,false,1],[500,false,-500],[501,false,499],[1,false,-1],[42000,false,0],[1000,false,0]];
const sai=BANG.filter(([T,tk,lt])=>A.lamTron(T,tk)!==lt);
k(`${BANG.length} ca (ngưỡng 500 / 501, 999, 1.000, tròn sẵn): có TK luôn lên, vãng lai ≤ 500 xuống / ≥ 501 lên`, sai.length===0, JSON.stringify(sai));

// giỏ một ly giá cho sẵn (vãng lai hoặc khách thử không hạng, không voucher)
const KHACH_THU={ten:'Anh Thử',sdt:'0900000001',diem:0,vi:0,hang:null,qr:'TQD-THU',vc:[]};
function gio(gia,khach){ A.datLai(); A.S.khach=khach||null; A.them('DNL'); A.S.gio[0].gia=gia; VE(); }
const bill=()=>A.S.don[0]?A.billGiay(A.S.don[0],'khach',1):'';

console.log('\n── vãng lai 42.750 → +250 (tiền thừa chờ nhận) ──');
gio(42750);
k('phải trả 42.750, tiền mặt thu 43.000', A.phaiTra()===42750 && A.tienMatThu()===43000, `${A.phaiTra()} · ${A.tienMatThu()}`);
A.S.moTM=true; VE();
k('ô tiền mặt: "Tiền mặt: 43.000đ (làm tròn +250đ · tiền thừa chờ nhận)"', /id="tm-tron">Tiền mặt: <b>43\.000đ<\/b> \(làm tròn \+250đ · tiền thừa chờ nhận\)/.test(app()), (app().match(/id="tm-tron">[^\n]{0,90}/)||[''])[0]);
k('nút "Đúng tiền" ghi 43.000đ; không có nút 42.750đ', /Đúng tiền<br><small[^>]*>43\.000đ/.test(app()) && !app().includes("xemTruoc('cash',42750)"));
A.xemTruoc('cash',42750);
k('khách đưa 42.750 (thiếu so với 43.000) → không sang xem trước', A.S.buoc==='chon');
A.xemTruoc('cash',50000);
k('khách đưa 50.000 → sang xem trước', A.S.buoc==='xem');
A.inVaGhi();
const v1=A.S.don[0];
k('đơn ghi: tổng 42.750 (tiền hàng), lamTron +250', v1.tong===42750 && v1.lamTron===250, JSON.stringify([v1.tong,v1.lamTron]));
k('bill: TỔNG 42.750đ → "Làm tròn (tiền mặt) +250đ" → "THANH TOÁN 43.000đ"', /TỔNG<\/span><span>42\.750đ/.test(bill()) && /data-lt="dong"><span>Làm tròn \(tiền mặt\)<\/span><span>\+250đ/.test(bill()) && /data-lt="tt"><span>THANH TOÁN<\/span><span>43\.000đ/.test(bill()));
k('bill: tiền thối 7.000đ (50.000 − 43.000)', /Tiền thối<\/span><span>7\.000đ/.test(bill()));
k('bill vãng lai: dòng "Tiền thừa +250đ — nhập mã bill trong App trước HH:mm dd/mm", không chữ voucher, không dòng ví (LAM-TRON-1b)',
  /data-lt="thua">Tiền thừa \+250đ — nhập mã bill trong App trước \d{2}:\d{2} \d{2}\/\d{2}</.test(bill()) && !/voucher/i.test(bill()) && !bill().includes('data-lt="vi"'));
k('bill vãng lai: ô mã "Quét để tải App" + "Nhập mã trong App trước …" + tiền thừa (LAM-TRON-1b)', !!v1.ma
  && bill().includes(`>${v1.ma}<`) && /data-ma="han">Quét để tải App Tứ Quý Đường<br>Nhập mã trong App trước \d{2}:\d{2} \d{2}\/\d{2}<br>[^<]*<b>\d+ điểm<\/b>[^<]*\+ tiền thừa 250đ/.test(bill()), v1.ma);
A.S.man='ls'; A.S.chon=null; VE();
k('két "Tiền mặt đã thu" = 43.000đ (tiền thật, gồm làm tròn)', /Tiền mặt đã thu<\/small><b[^>]*>43\.000đ/.test(app()));
A.S.man='ban'; VE();

console.log('\n── vãng lai 42.250 → −250 (quán bớt) ──');
gio(42250); A.S.moTM=true; VE();
k('tiền mặt thu 42.000; ô ghi "(làm tròn −250đ)", nút Đúng tiền 42.000đ', A.tienMatThu()===42000 && /làm tròn −250đ\)/.test(app()) && /Đúng tiền<br><small[^>]*>42\.000đ/.test(app()));
A.xemTruoc('cash',42000); A.inVaGhi();
k('bill: "Làm tròn (tiền mặt) −250đ", "THANH TOÁN 42.000đ", không dòng tiền thừa / ví', /Làm tròn \(tiền mặt\)<\/span><span>−250đ/.test(bill()) && /THANH TOÁN<\/span><span>42\.000đ/.test(bill()) && !/data-lt="(thua|vi)"/.test(bill()));

console.log('\n── khách có tài khoản → luôn tròn lên, phần lẻ vào ví ──');
gio(42250,KHACH_THU);
const T=A.phaiTra(), le=T%1000, len=le?1000-le:0;
k('khách có TK: tiền mặt thu = phải trả tròn LÊN tới 1.000 (kể cả lẻ ≤ 500)', le>0 && A.tienMatThu()===T+len, `${T} → ${A.tienMatThu()}`);
A.S.moTM=true; VE();
k('ô tiền mặt ghi "· vào ví khách"', /id="tm-tron">[^<]*<b>[^<]*<\/b> \(làm tròn \+[\d.]+đ · vào ví khách\)/.test(app()));
A.xemTruoc('cash',T+len); A.inVaGhi();
k('bill: dòng "Tiền lẻ cộng vào ví +…", không dòng tiền thừa', bill().includes(`data-lt="vi"><span>Tiền lẻ cộng vào ví</span><span>+${A.t(len)}`) && !bill().includes('data-lt="thua"'));

console.log('\n── (K5) không làm tròn: chuyển khoản, tròn sẵn — phải giữ như cũ ──');
gio(42750); A.xemTruoc('transfer'); A.inVaGhi();
k('chuyển khoản 42.750: không làm tròn, bill không dòng làm tròn / THANH TOÁN', !A.S.don[0].lamTron && !/data-lt=/.test(bill()));
gio(42000); A.S.moTM=true; VE();
k('tròn sẵn 42.000: không ô "Tiền mặt (làm tròn)", Đúng tiền 42.000đ', !app().includes('id="tm-tron"') && /Đúng tiền<br><small[^>]*>42\.000đ/.test(app()));
A.xemTruoc('cash',42000); A.inVaGhi();
k('tròn sẵn: bill không dòng làm tròn', !A.S.don[0].lamTron && !/data-lt=/.test(bill()));

console.log(`\n${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

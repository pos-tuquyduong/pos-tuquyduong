// CT-1c — chương trình đặc biệt ở quầy: nút, hỏi giấy tờ, giỏ hai phần, đảo món, khoá thu, mọi đường bỏ, bill, màn Đơn, màn khách.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
eval(js+';global.VE=ve;global.A={S,KHACH,CT,them,tpThem,luuKhungTp,moCb,luuKhungCb,themRieng,bamCt,batCt,ctLenDau,tongGio,tongGoc,phaiTra,billGiay,inVaGhi,xemTruoc,khungXem,doi,doiKenh,chonKhach,datLai,oKhach};');
const app=()=>nut['app'].innerHTML, mk=()=>nut['mankhach'].innerHTML;
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};
const batDau=()=>{ A.datLai(); Object.assign(A.S,{man:'ban',tab:'tatca',khach:null,giao:null,khungTp:null,khungCb:null,moTM:false}); };
const bat=id=>{ A.bamCt(id); if(A.S.hoiCt) A.batCt(id); };
const tdn=(tp=[])=>{ A.them('TDN'); tp.forEach(A.tpThem); A.luuKhungTp(); };
const khoa=()=>/<button class="nutto" style="background:var\(--luc\)" disabled/.test(app());
const lan=A.KHACH.find(z=>z.ten==='Chị Lan'), hanh=A.KHACH.find(z=>z.ten==='Cô Hạnh');

console.log('\n── nút chương trình ──');
batDau(); VE();
k('mỗi chương trình một nút', app().includes('id="ct-1"')&&app().includes('id="ct-2"'));
A.bamCt(1); VE(); k('bấm Học sinh giỏi → hỏi "Đã xem giấy khen?", CHƯA bật', app().includes('Đã xem giấy khen?')&&!A.S.ct);
A.batCt(1); VE(); k('xác nhận → bật', A.S.ct===1&&app().includes('đang bật'));
A.bamCt(1); k('bấm lại → bỏ', !A.S.ct);
A.bamCt(2); k('chương trình không cần giấy → bật ngay, không hỏi', A.S.ct===2&&!A.S.hoiCt);
A.bamCt(1); A.batCt(1); k('bấm chương trình khác → thay', A.S.ct===1);
batDau(); A.S.kenh=1; VE(); k('đơn sàn → nút mờ + lý do', /id="ct-1" disabled/.test(app())&&app().includes('Đơn sàn không dùng chương trình')); A.bamCt(1); k('đơn sàn → bấm không ăn', !A.S.ct&&!A.S.hoiCt);
batDau(); A.S.khach=lan; A.them('DNL'); A.S.giao={chu:''}; VE(); k('đơn giao → nút mờ + lý do', /id="ct-1" disabled/.test(app())&&app().includes('Đơn giao không dùng chương trình'));
batDau(); A.moCb(1); A.luuKhungCb(); VE(); k('có combo → nút mờ + lý do', /id="ct-1" disabled/.test(app())&&app().includes('Đơn có combo'));
batDau(); bat(1); VE(); k('đang bật → không có ô Combo', !app().includes('id="tab-combo"')); A.moCb(1); k('đang bật → không mở được combo', !A.S.khungCb);
{ const hang=()=>{ const s=app(), i=s.indexOf('id="hang-ct"'); return s.slice(i, s.indexOf('class="luoi"',i)); };   // BH-GON-1
  batDau(); VE(); let h=hang(); k('BH-GON-1: nút chương trình CÙNG hàng nhóm món, đứng sau nhóm', h.indexOf('Tất cả')>=0&&h.indexOf('Tất cả')<h.indexOf('id="ct-1"')&&h.indexOf('id="ct-1"')<h.indexOf('id="ct-2"')&&app().split('id="ct-1"').length===2);
  bat(1); VE(); h=hang(); k('BH-GON-1: đang bật → nhảy lên ĐẦU hàng', h.indexOf('id="ct-1"')>=0&&h.indexOf('id="ct-1"')<h.indexOf('Tất cả')&&h.indexOf('Tất cả')<h.indexOf('id="ct-2"')&&app().split('id="ct-1"').length===2); A.bamCt(1); }
const luu=A.CT.splice(0); batDau(); VE(); k('không có chương trình nào → không vẽ hàng nút', !app().includes('hang-ct')); A.CT.push(...luu);

console.log('\n── giỏ hai phần ──');
batDau(); bat(1); VE();
k('chưa đủ món miễn → món không hợp lệ mờ, bấm không vào giỏ', /class="sp het" onclick="them\('CF01'\)/.test(app())); A.them('CF01'); k('… giỏ vẫn trống', !A.S.gio.length);
A.themRieng('NC'); k('topping bán riêng cũng không làm món miễn', !A.S.gio.length);
A.them('DNL'); VE();
k('món đầu = món miễn: 30.000đ gạch → 0đ', app().includes('Học sinh — miễn 1 món')&&app().includes('<span class="gia-gach">30.000đ</span>0đ')&&A.phaiTra()===0);
k('một món → chưa có phần người đi cùng', !app().includes('Người đi cùng'));
A.them('NTL'); VE();
k('món hai giảm 50%: 35.000đ (giá thường, không cộng đợt) → 14.000đ', A.S.gio.length===2&&app().includes('Người đi cùng — giảm 50%')&&A.phaiTra()===14000);
A.them('CF01'); k('món "không cho vào chương trình" → giá thường 19.000đ', A.phaiTra()===33000);
batDau(); bat(1); A.them('DNL'); A.them('DNL'); k('thêm món trùng món miễn → dòng riêng ở phần giảm (0 + 15.000)', A.S.gio.length===2&&A.phaiTra()===15000);
A.them('DNL'); k('… lần nữa thì gộp vào dòng phần giảm', A.S.gio.length===2&&A.phaiTra()===30000);
A.doi(A.S.gio[0].k,-1); k('xoá món miễn → món kế lên thay (0 + 15.000)', A.S.gio.length===1&&A.phaiTra()===15000);
VE(); k('dòng 2 ly vắt ngang → hiện ở cả hai phần', app().includes('Học sinh — miễn')&&app().includes('Người đi cùng —'));
batDau(); bat(1); tdn(['NC']); k('topping trên món miễn: 45.000 hết giá tối đa → topping trả đủ 10.000', A.phaiTra()===10000);
batDau(); bat(1); A.them('DNL'); tdn(['TH']); k('topping trên món giảm: 45.000 → 22.500, 7.500 → 3.750', A.phaiTra()===26250);

console.log('\n── món đầu không hợp lệ ──');
batDau(); A.them('CF01'); A.them('DNL'); bat(1); VE();
k('nhãn đỏ + khoá thu + nút "↑ Món học sinh"', app().includes('Món này không được miễn')&&khoa()&&app().includes('↑ Món học sinh'));
A.xemTruoc('transfer'); k('gọi thẳng cũng không qua xem trước', A.S.buoc==='chon');
A.ctLenDau(A.S.gio[1].k); VE(); k('đưa lên đầu → hết đỏ, hết khoá, 0 + 19.000', A.S.gio[0].ma==='DNL'&&!khoa()&&!app().includes('↑ Món')&&A.phaiTra()===19000);

console.log('\n── Sinh nhật ──');
batDau(); bat(2); A.them('DNL'); A.them('CF01'); VE();
k('một phần "Giảm 50% cả đơn"; món loại trừ giá thường', app().includes('Giảm 50% cả đơn')&&!app().includes('Người đi cùng')&&A.phaiTra()===34000);

console.log('\n── bỏ chương trình ──');
const moi=()=>{ batDau(); A.S.khach=lan; bat(1); A.them('DNL'); };
moi(); A.bamCt(1); k('bấm lại → giá thường 30.000đ', A.phaiTra()===30000);
moi(); A.doiKenh(1); k('đổi kênh → bỏ', !A.S.ct);
moi(); A.chonKhach(hanh.sdt); k('đổi sang khách khác → bỏ', !A.S.ct);
batDau(); bat(1); A.chonKhach(lan.sdt); k('khách lẻ rồi mới chọn khách → giữ', A.S.ct===1);
moi(); k('nút ✕ bỏ khách có bỏ chương trình', /S\.khach=null;boCt\(\)/.test(A.oKhach()));
moi(); A.S.vc=[lan.vc[0].ma]; A.S.maKM='KM10K'; A.bamCt(1); A.S.vc=[lan.vc[0].ma]; A.S.maKM='KM10K'; bat(1); VE(); k('bật → bỏ mã, voucher; ẩn ô mã', !A.S.vc.length&&!A.S.maKM&&!app().includes('id="o-ma"'));

console.log('\n── bill, màn Đơn, màn khách ──');
batDau(); A.S.khach=lan; bat(1); A.them('DNL'); A.them('NTL'); VE();
k('màn khách: dòng giảm mang tên chương trình, tổng như giỏ', mk().includes('Học sinh giỏi')&&mk().includes('−44.000đ')&&mk().includes('14.000đ'));
const diem0=lan.diem; A.xemTruoc('cash',14000); const xem=A.khungXem(); A.inVaGhi(); const o=A.S.don[0], b=A.billGiay(o,'khach');
k('bán xong → bỏ chương trình', !A.S.ct);
k('bill: ô chương trình + đã xem giấy tờ', b.includes('CHƯƠNG TRÌNH: Học sinh giỏi')&&b.includes('Đã xem giấy khen · NV Thu ngân'));
k('bill: hai tiêu đề phần', b.includes('HỌC SINH — MIỄN 1 MÓN')&&b.includes('NGƯỜI ĐI CÙNG — GIẢM 50%'));
k('bill: giá gạch → giá trả', b.includes('30.000đ</s> 0đ')&&b.includes('28.000đ</s> 14.000đ'));
k('bill: Giá gốc 58.000 → −30.000 → −14.000 → TỔNG 14.000', /Giá gốc<\/span><span>58\.000đ[\s\S]*Miễn 1 món \(Học sinh\)<\/span><span>−30\.000đ[\s\S]*Giảm 50% các món còn lại<\/span><span>−14\.000đ[\s\S]*TỔNG<\/span><span>14\.000đ/.test(b));
k('bill: "không tích điểm", không khối điểm; điểm khách không đổi', b.includes('ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM')&&!b.includes('Điểm đơn này')&&lan.diem===diem0);
k('bản xem trước cùng tiêu đề, cùng tổng', xem.includes('HỌC SINH — MIỄN 1 MÓN')&&/TỔNG<\/span><span>14\.000đ/.test(xem));
A.S.man='ls'; VE(); k('màn Đơn có tên chương trình', app().includes('🎓 Học sinh giỏi · DNL×1'));
batDau(); bat(2); A.them('DNL'); A.xemTruoc('cash',15000); A.inVaGhi(); const s=A.billGiay(A.S.don[0],'khach');
k('bill Sinh nhật: một tiêu đề, một dòng tiền, không dòng giấy tờ, không ô mã điểm', s.split('GIẢM 50% CẢ ĐƠN').length===3&&!s.includes('MIỄN')&&!s.includes('Đã xem')&&!s.includes('MÃ NHẬN ĐIỂM'));
batDau(); bat(1); A.them('DNL'); tdn(['TH','TH','TH']); A.xemTruoc('cash',34000); A.inVaGhi(); const r=A.billGiay(A.S.don[0],'khach');
k('khách lẻ có tiền thừa → vẫn in ô mã TIỀN THỪA, không hứa điểm', r.includes('MÃ NHẬN TIỀN THỪA')&&r.includes('33.750đ')&&r.includes('250đ')&&!r.includes('điểm</b>'));
batDau(); A.them('DNL'); A.xemTruoc('cash',30000); A.inVaGhi(); const n=A.billGiay(A.S.don[0],'khach');
k('đơn thường: bill không dòng chương trình nào', !/CHƯƠNG TRÌNH|MIỄN|Giá gốc/.test(n)&&n.includes('MÃ NHẬN ĐIỂM'));
console.log(`\n  ${d} đạt · ${x} hỏng`);

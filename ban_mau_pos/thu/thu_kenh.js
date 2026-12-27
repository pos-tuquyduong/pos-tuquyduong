// KENH-1 (chủ quán 01–02.11 + trả lời demo 13.12 14:38; chat bàn 51 duyệt kế hoạch 16.12) — bán theo kênh GrabFood · ShopeeFood · beFood · Xanh SM Ngon.
// Hàng chip kênh ngay TRÊN ô "Tìm khách"; giá kênh = giá quầy × (1 + %), tròn 1.000đ; ✎ sửa giá CHỈ dòng đơn sàn; mã đơn sàn bắt buộc, không trùng;
// bill gắn túi + bill nội bộ + phiếu pha chế + tem có ô số tiền tố kênh; bấm In mới ghi; 📦 Đơn lọc 🛍 Sàn; huỷ "Sàn huỷ" không hoàn tiền.
// Số mong đợi viết TAY (không tính lại bằng hàm của bản mẫu). Bấm bằng ĐÚNG chuỗi onclick trong HTML khi có thể.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
eval(js+';global.VE=ve;global.BAM=c=>eval(c);global.A={S,KENH,them,xemTruoc,quayLai,inVaGhiSan,inVaGhi,datGiaSua,goMaSan,goGiam,batKenh,datRieng,moHuyDon,xacNhanHuyDon,demNguon};');
const app=()=>nut['app'].innerHTML, ng=()=>nut['ngan'].innerHTML;
let d=0,x=0; const k=(t,c,them)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}${!c&&them!==undefined?'  — '+String(them).slice(0,300):''}`); c?d++:x++;};
const onclick=id=>{ const m=new RegExp(`id="${id}"[^>]*onclick="([^"]*)"`).exec(app())||new RegExp(`onclick="([^"]*)"[^>]*id="${id}"`).exec(app()); return m?m[1]:null; };
const bam=id=>{ const c=onclick(id); if(c===null) return false; BAM(c); VE(); return true; };
const chu=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const gioPhai=()=>{ const i=app().indexOf('<div class="khung">'); return i<0?'':app().slice(i); };
const luoi=()=>{ const i=app().indexOf('<div class="luoi">'); return app().slice(i,app().indexOf('<div class="cotphai">')); };
const oMon=ma=>{ const l=luoi(), i=l.indexOf(`>${ma}</div>`); return i<0?'':chu(l.slice(l.lastIndexOf('<div class="sp',i),l.indexOf('</div></div>',i)+12)); };
const KIEU=_h.split('<style>')[1].split('</style>')[0];
const S=A.S; const datMa=v=>{ A.goMaSan(v); VE(); };

console.log('\n── hàng chip kênh: chỉ kênh BẬT, ngay TRÊN ô Tìm khách ──');
S.man='ban'; VE();
k('K1 hàng chip: 🏪 Tại quầy + GrabFood + ShopeeFood (kênh bật) — KHÔNG beFood / Xanh SM Ngon (đang tắt)', /id="hang-kenh"/.test(app()) && /id="kenh-0"[^>]*>🏪 Tại quầy</.test(app()) && /id="kenh-1"[^>]*>GrabFood</.test(app()) && /id="kenh-2"[^>]*>ShopeeFood</.test(app()) && !app().includes('id="kenh-3"') && !app().includes('id="kenh-4"'), app().slice(0,600));
k('K2 hàng chip đứng NGAY TRƯỚC ô khách (kh-tim), trong khung giỏ — không ở hàng trên cùng (.dau)', /<div class="hang-kenh" id="hang-kenh">(<button[^>]*>[^<]*<\/button>)+<\/div>\s*<div class="kh-tim">/.test(gioPhai()) && !app().slice(0,app().indexOf('<div class="cot">')).includes('hang-kenh'), gioPhai().slice(0,500));
k('K2b điện thoại: không luật @media nào ẩn hàng chip / chip kênh (cùng chỗ ở mọi cỡ màn)', !/@media[^{]*\{[^}]*\.(hang-kenh|chip-kenh)/.test(KIEU) && !/\.(hang-kenh|chip-kenh)[^{]*\{[^}]*display:none/.test(KIEU));
A.batKenh(1,false); A.batKenh(2,false); VE();
k('K3 tắt hết kênh → KHÔNG có hàng chip, ô khách vẫn đầu khung giỏ', !app().includes('hang-kenh') && /<div class="khung">\s*<div class="kh-tim">/.test(app()), gioPhai().slice(0,200));
A.batKenh(1,true); A.batKenh(2,true); VE();

console.log('\n── chọn GrabFood: lưới đổi sang giá kênh, ẩn khách / voucher / nút thu ──');
k('K4 bấm chip GrabFood (giỏ trống) → chọn ngay, không hỏi', bam('kenh-1') && S.kenh===1 && !app().includes('hoi-kenh'));
k('K4b lưới giá GrabFood (+25%, tròn 1.000đ): DNL 30.000 → 38.000đ kèm "quầy 30.000đ"; CF01 19.000 → 24.000đ', oMon('DNL').includes('38.000đ') && oMon('DNL').includes('quầy 30.000đ') && oMon('CF01').includes('24.000đ'), oMon('DNL')+' | '+oMon('CF01'));
k('K4c "Giá riêng" GrabFood của TDN = 55.000đ (không phải 56.000đ tự tính)', oMon('TDN').includes('55.000đ') && !oMon('TDN').includes('56.000đ'), oMon('TDN'));
k('K4d món đang có đợt giảm (NTL −20%): ở kênh KHÔNG hiện nhãn đợt, giá kênh từ giá niêm yết 35.000 → 44.000đ', !oMon('NTL').includes('−20%') && oMon('NTL').includes('44.000đ'), oMon('NTL'));
k('K5 chế độ kênh: không ô khách, không ô mã khuyến mãi, không nút Tiền mặt / Chuyển khoản / mang ra bàn', !gioPhai().includes('kh-tim') && !gioPhai().includes('o-ma') && !gioPhai().includes('💵 Tiền mặt') && !gioPhai().includes('Chuyển khoản<small>') && !gioPhai().includes('mang ra bàn'), chu(gioPhai()).slice(0,400));
k('K5b khung đơn sàn: ô Mã đơn GrabFood (bắt buộc) + Tên khách (không bắt buộc) + Giảm quán chịu + "Đã thanh toán qua GrabFood"', /Mã đơn GrabFood \(bắt buộc\)<input id="ma-san"/.test(app()) && /Tên khách \(không bắt buộc\)<input id="ten-san"/.test(app()) && app().includes('id="giam-quan"') && chu(app()).includes('Đã thanh toán qua GrabFood — không thu tiền ở quầy'));
BAM("them('DNL')"); BAM("them('DNL')"); BAM("them('CF01')"); VE();
k('K6 giỏ: DNL ×2 = 76.000đ, CF01 = 24.000đ (giá GrabFood)', /DNL<\/b> Dưỡng Nhan Lộ[^]*?76\.000đ/.test(gioPhai()) && /CF01<\/b> Cà Phê Đen[^]*?24\.000đ/.test(gioPhai()), chu(gioPhai()).slice(0,500));
const tom=()=>{ const m=/id="tom-san"[^>]*>([^]*?)<\/div><\/div>/.exec(app()); return m?chu(m[1]):''; };
k('K6b tóm tắt số TAY: tổng giá GrabFood 100.000 · khách trả 100.000 · phí 25% 25.000 · thuế 4,5% 4.500 · dự kiến về 70.500', ['Tổng giá GrabFood 100.000đ','Khách trả GrabFood 100.000đ','Phí sàn 25% −25.000đ','Thuế sàn trừ 4,5% −4.500đ','Dự kiến về 70.500đ'].every(c=>tom().includes(c)), tom());
k('K7 chưa gõ mã đơn sàn → nút "Xem trước & In" MỜ; xemTruoc("san") không đi tiếp', /id="xem-san"[^>]*disabled/.test(app()) && (A.xemTruoc('san'), S.buoc==='chon'));
A.goGiam('10000'); VE();
k('K8 giảm quán chịu 10.000: khách trả 90.000 · phí 25.000 · thuế 4.500 tính trên tổng giá kênh TRƯỚC giảm · dự kiến về 60.500', ['Giảm quán chịu −10.000đ','Khách trả GrabFood 90.000đ','Phí sàn 25% −25.000đ','Thuế sàn trừ 4,5% −4.500đ','Dự kiến về 60.500đ'].every(c=>tom().includes(c)), tom());
datMa('gf-482 ');
k('K7b gõ mã hợp lệ → nút sáng', /id="xem-san"[^>]*onclick/.test(app()) && !/id="xem-san"[^>]*disabled/.test(app()));
A.goGiam('100001'); VE();
k('K8b giảm 100.001 (> tổng 100.000) → báo lỗi, nút mờ', app().includes('id="giam-loi"') && /id="xem-san"[^>]*disabled/.test(app()));
A.goGiam('100000'); VE();
k('K8c giảm = tổng 100.000 → hợp lệ (khách trả 0đ, nút sáng)', !app().includes('id="giam-loi"') && !/id="xem-san"[^>]*disabled/.test(app()) && tom().includes('Khách trả GrabFood 0đ'), tom());
for(const v of ['-1','1.5','abc']){ A.goGiam(v); VE(); k(`K8d giảm "${v}" → báo lỗi số nguyên ≥ 0, nút mờ`, app().includes('id="giam-loi"') && /id="xem-san"[^>]*disabled/.test(app())); }
// KENH-1b (chủ quán duyệt 17.12): ô tiền nhận dấu ngàn đúng mẫu — "10.000" / "10,000" = 10.000đ; "1,5" / "10.00" / "010.000" báo lỗi (không đoán).
for(const v of ['10.000','10,000']){ A.goGiam(v); VE(); k(`K8e giảm "${v}" → 10.000đ (nhận dấu ngàn), nút sáng`, !app().includes('id="giam-loi"') && tom().includes('Giảm quán chịu −10.000đ') && tom().includes('Dự kiến về 60.500đ'), tom()); }
for(const v of ['1,5','10.00','010.000','10.000,5']){ A.goGiam(v); VE(); k(`K8f giảm "${v}" → báo lỗi, nút mờ`, app().includes('id="giam-loi"') && /id="xem-san"[^>]*disabled/.test(app())); }
A.goGiam('10000'); VE();

console.log('\n── ✎ sửa giá: chỉ dòng đơn sàn, ghi người + giá kênh gốc ──');
const kCF=S.gio.find(g=>g.ma==='CF01').k;
k('K9 dòng đơn sàn có nút "✎ giá"', bam('nut-sua-gia-'+kCF) && app().includes('id="sua-gia-'+kCF+'"'));
A.datGiaSua(kCF,'20000'); VE();
k('K9b sửa CF01 24.000 → 20.000: dòng "đã sửa · giá GrabFood 24.000đ → 20.000đ (Hoa)", tổng giá kênh 96.000', chu(gioPhai()).includes('đã sửa · giá GrabFood 24.000đ → 20.000đ (Hoa)') && tom().includes('Tổng giá GrabFood 96.000đ') && tom().includes('Dự kiến về 57.680đ'), tom());
A.datGiaSua(kCF,'-1'); VE();
k('K9c giá sửa −1 → không nhận, dòng giữ 20.000', S.gio.find(g=>g.k===kCF).giaSua===20000);
A.datGiaSua(kCF,'1500.5'); VE();
k('K9d giá sửa 1500.5 → không nhận', S.gio.find(g=>g.k===kCF).giaSua===20000);
A.datGiaSua(kCF,'21.000'); VE();
k('K9e giá sửa "21.000" → 21.000đ (dấu chấm ngàn, không phải 21đ)', S.gio.find(g=>g.k===kCF).giaSua===21000, S.gio.find(g=>g.k===kCF).giaSua);
A.datGiaSua(kCF,'20,000'); VE();
k('K9f giá sửa "20,000" → 20.000đ (dấu phẩy ngàn)', S.gio.find(g=>g.k===kCF).giaSua===20000, S.gio.find(g=>g.k===kCF).giaSua);
A.datGiaSua(kCF,'1,5'); VE();
k('K9g giá sửa "1,5" → không nhận, dòng giữ 20.000 (không thành 15đ)', S.gio.find(g=>g.k===kCF).giaSua===20000, S.gio.find(g=>g.k===kCF).giaSua);

console.log('\n── đổi kênh khi giỏ có món: hỏi, Thôi giữ, Đổi làm trống ──');
bam('kenh-2');
k('K10 bấm ShopeeFood khi giỏ có món → hỏi, CHƯA đổi', S.kenh===1 && app().includes('id="hoi-kenh"') && chu(app()).includes('Đổi sang ShopeeFood sẽ làm trống giỏ'));
bam('kenh-thoi');
k('K10b Thôi → vẫn GrabFood, giỏ còn 3 ly', S.kenh===1 && S.gio.reduce((a,g)=>a+g.sl,0)===3 && !app().includes('hoi-kenh'));

console.log('\n── xem trước 4 tờ; Quay lại không ghi ──');
k('K11 bấm Xem trước & In → màn xem trước đơn sàn', bam('xem-san') && S.buoc==='xem' && S.kieu==='san' && app().includes('id="chon-in-san"'));
const xem=()=>{ const i=app().indexOf('<div class="xem">'); return app().slice(i,app().indexOf('id="xem-quay-lai"')); };
const to=lop=>{ const i=xem().indexOf(`<div class="bill ${lop}">`); return i<0?'':chu(xem().slice(i,xem().indexOf('<div class="bill',i+10)<0?undefined:xem().indexOf('<div class="bill',i+10))); };
k('K11b bill gắn túi: ô "GF GF-482" (tiền tố + mã sàn), TỔNG 86.000đ, "ĐÃ THANH TOÁN QUA GRABFOOD", giá dòng sửa 20.000đ', /<div class="bill tui">[^]*?<span class="o-so-kenh">GF GF-482<\/span>/.test(xem()) && to('tui').includes('TỔNG 86.000đ') && to('tui').includes('ĐÃ THANH TOÁN QUA GRABFOOD') && to('tui').includes('Cà Phê Đen ×1 20.000đ'), to('tui'));
k('K11c bill gắn túi KHÔNG phí / thuế / dự kiến về, KHÔNG mã nhận điểm; CÓ QR App + "quà chào mừng"', !/Phí|Thuế|DỰ KIẾN|Dự kiến/.test(to('tui')) && !to('tui').includes('MÃ NHẬN ĐIỂM') && to('tui').includes('QR App quán') && to('tui').includes('quà chào mừng'), to('tui'));
k('K11d bill nội bộ "KHÔNG ĐƯA KHÁCH": tổng giá 96.000 · giảm 10.000 · khách trả 86.000 · phí 24.000 · thuế 4.320 · DỰ KIẾN VỀ 57.680 · dòng sửa giá (sửa: Hoa)', ['BILL NỘI BỘ — KHÔNG ĐƯA KHÁCH','Tổng giá GrabFood 96.000đ','Giảm quán chịu −10.000đ','Khách trả GrabFood 86.000đ','Phí sàn 25% −24.000đ','Thuế sàn trừ 4,5% −4.320đ','DỰ KIẾN VỀ 57.680đ','Giá GrabFood 24.000đ → 20.000đ (sửa: Hoa)'].every(c=>to('nb').includes(c)), to('nb'));
BAM("S.inPC=true"); VE();   // phiếu pha chế theo Cài đặt in (mặc định tắt như đơn quầy) — tick ở màn xem trước
k('K11e phiếu pha chế + tem: ô số "GF GF-482" (không phải số #…)', /<div class="bill pc">[^]*?<div class="to"><span class="o-so-kenh">GF GF-482<\/span><\/div>/.test(xem()) && (xem().match(/<div class="h"><b>GF GF-482<\/b>/g)||[]).length===3, (xem().match(/<div class="h"><b>[^<]*/g)||[]).join(','));
const noiBo=(/Mã GrabFood: GF-482 · (GF\d{4})/.exec(to('nb'))||[])[1];
k('K11f tem (3) + phiếu pha chế (1) đơn sàn in thêm SỐ NỘI BỘ nhỏ dưới ô số — đúng số trên bill nội bộ (Q6, chủ quán duyệt 17.12)', !!noiBo
  && (xem().match(new RegExp(`<div class="so-noi-bo"[^>]*>${noiBo}</div>`,'g'))||[]).length===4
  && new RegExp(`<div class="bill pc">[^]*?<div class="to"><span class="o-so-kenh">GF GF-482</span></div><div class="so-noi-bo"[^>]*>${noiBo}</div>`).test(xem()), `${noiBo} · ${(xem().match(/so-noi-bo[^<]*/g)||[]).join(',')}`);
const temQuay=BAM("temCua({so:7,mon:[{ma:'CF01',ten:'Cà Phê Đen',sl:2,tps:[]}],tao:Date.now()})");
k('K11g tem đơn QUẦY không có số nội bộ (noiBo null, giấy không có so-noi-bo)', temQuay.length===2 && temQuay.every(x=>x.noiBo===null) && !temQuay.map(x=>BAM('temGiay')(x)).join('').includes('so-noi-bo'), JSON.stringify(temQuay[0]));
const soDon=S.don.length;
bam('xem-quay-lai');
k('K12 ← Quay lại: KHÔNG ghi đơn, giỏ còn nguyên, vẫn GrabFood + mã đã gõ', S.don.length===soDon && S.buoc==='chon' && S.kenh===1 && S.gio.length===2 && S.maSan==='gf-482 ');

console.log('\n── bấm In mới ghi: không điểm, không mã, về Tại quầy ──');
bam('xem-san'); const lenhTruoc=S.lenh.length;
k('K13 bấm In → đúng 1 đơn sàn mới, mã chuẩn "GF-482"', bam('in-san') && S.don.length===soDon+1 && S.don[0].nguon==='san' && S.don[0].maSan==='GF-482');
const gf=S.don[0];
k('K13b đơn sàn: không khách, không mã nhận điểm, tiền đã chốt (tổng 86.000, về 57.680)', !gf.khach && !gf.ma && gf.tong===86000 && gf.ve===57680 && gf.cach==='san');
k('K13c lệnh in theo Cài đặt in (phiếu pha chế mặc định tắt): bill túi + bill nội bộ (máy quầy) + 3 tem', S.lenh.length-lenhTruoc===5 && S.lenh.some(l=>l.so===gf.so&&l.giay.loai==='khach'&&l.m==='quay') && S.lenh.some(l=>l.so===gf.so&&l.giay.loai==='nb'&&l.m==='quay') && S.lenh.some(l=>l.so===gf.so&&l.giay.loai==='nb') && S.lenh.filter(l=>l.so===gf.so&&l.giay.loai==='tem').length===3, S.lenh.slice(0,6).map(l=>l.giay.loai).join(','));
k('K13d in xong → về "Tại quầy", giỏ trống, hiện lại ô khách', S.kenh===null && S.gio.length===0 && gioPhai().includes('kh-tim'));
k('K13e đơn quầy: KHÔNG có nút "✎ giá"', (BAM("them('DNL')"),VE(),!gioPhai().includes('✎ giá')) && (BAM("S.gio=[]"),true));

console.log('\n── mã đơn sàn không trùng (cùng kênh) ──');
bam('kenh-1'); BAM("them('CF01')"); datMa(' gf-482'); bam('xem-san'); bam('in-san');
k('K14 nhập lại "gf-482" (khác hoa thường / khoảng trắng) cùng GrabFood → báo trùng, ở lại xem trước, KHÔNG thêm đơn', S.don.length===soDon+1 && S.buoc==='xem' && /id="loi-san"[^>]*>✗ Mã đơn GrabFood GF-482 đã nhập lúc/.test(app()), chu(app()).slice(-600));
bam('xem-quay-lai'); bam('kenh-2'); bam('kenh-dong-y'); BAM("them('CF01')"); datMa('GF-482'); bam('xem-san'); bam('in-san');
k('K14b cùng mã ở kênh KHÁC (ShopeeFood) → được', S.don.length===soDon+2 && S.don[0].kenh.ten==='ShopeeFood');
k('K14c ShopeeFood phí 23%: CF01 24.000 → phí 5.520 · thuế 1.080 · về 17.400', S.don[0].phi===5520 && S.don[0].thue===1080 && S.don[0].ve===17400, JSON.stringify([S.don[0].phi,S.don[0].thue,S.don[0].ve]));

console.log('\n── 📦 Đơn: lọc 🛍 Sàn, không vào két ──');
BAM("them('DNL')"); A.xemTruoc('transfer'); A.inVaGhi(); const quay=S.don[0];
S.man='ls'; S.chon=null; VE();
k('K15 thanh lọc có "🛍 Sàn (2)"; "🏪 Quầy (1)" không đếm đơn sàn', app().includes('🛍 Sàn (2)') && app().includes('🏪 Quầy (1)'), (app().match(/>[^<>]*\(\d\)</g)||[]).join(''));
k('K15b dòng đơn sàn có chip màu kênh "GF GF-482", cột Bước "🛍 Qua GrabFood"', /<span class="chip-nho" style="background:#00a64f;color:#fff">GF GF-482<\/span>/.test(app()) && app().includes('🛍 Qua GrabFood'));
k('K15c ô tiền mặt / chuyển khoản KHÔNG cộng đơn sàn (CK = 30.000 của đơn quầy); dòng "Đơn sàn (sàn trả sau): 2 đơn · 110.000đ"', /Chuyển khoản đã thu<\/small><b[^>]*>30\.000đ/.test(app()) && /Tiền mặt đã thu<\/small><b[^>]*>0đ/.test(app()) && chu(app()).includes('Đơn sàn (sàn trả sau): 2 đơn · 110.000đ'), chu(app()).slice(0,400));
S.nguon='san'; VE();
k('K15d lọc 🛍 Sàn: chỉ 2 đơn sàn, không đơn quầy', A.demNguon(S.don,'san')===2 && !app().includes('#'+String(quay.so).padStart(3,'0')+'</td>') && (app().match(/class="chip-nho" style="background/g)||[]).length===2);

console.log('\n── ngăn đơn sàn: không đổi cách trả, không hoàn tiền; huỷ "Sàn huỷ" ──');
S.chon=gf.so; VE();
k('K16 ngăn đơn sàn: "🛍 Đã thanh toán qua GrabFood", mã đơn + dự kiến về; KHÔNG ⇄ Đổi cách trả, KHÔNG ↩ Hoàn tiền', ng().includes('🛍 Đã thanh toán qua GrabFood') && ng().includes('mã đơn <b>GF-482</b>') && !ng().includes('Đổi cách trả') && !ng().includes('Hoàn tiền'), chu(ng()).slice(0,500));
A.moHuyDon(gf.so); VE();
k('K16b hộp huỷ đơn sàn: có lý do "Sàn huỷ" + hỏi "Đã pha chưa?"; báo "không hoàn tiền (sàn giữ tiền)"', ng().includes('>Sàn huỷ<') && ng().includes('id="da-pha"') && chu(ng()).includes('không hoàn tiền (sàn giữ tiền)'), chu(ng()).slice(-500));
BAM("S.lyDoHuy='san_huy'"); A.xacNhanHuyDon(); VE();
k('K17 Sàn huỷ (chưa pha) → đơn huỷ, nhật ký "Sàn huỷ · không hoàn tiền … · trả hàng về kho"', gf.tt==='huy' && gf.nk.some(n=>/Sàn huỷ · không hoàn tiền \(sàn giữ tiền\).* · trả hàng về kho/.test(n.viec)), gf.nk.map(n=>n.viec).join(' | '));
S.chon=quay.so; A.moHuyDon(quay.so); VE();
k('K17b hộp huỷ đơn QUẦY: KHÔNG có "Sàn huỷ", không hỏi đã pha', !ng().includes('Sàn huỷ') && !ng().includes('id="da-pha"'));
const sf=S.don.find(o=>o.nguon==='san'&&o.tt==='da'); S.chon=sf.so; A.moHuyDon(sf.so); BAM("S.lyDoHuy='bam_nham';S.daPha=true"); A.xacNhanHuyDon();
k('K17c đơn sàn huỷ "Bấm nhầm" + Đã pha → "đồ đã pha bỏ đi (hao hụt)", KHÔNG trả kho', sf.tt==='huy' && sf.nk.some(n=>n.viec.includes('đồ đã pha bỏ đi (hao hụt)')) && !sf.nk.some(n=>n.viec.includes('trả hàng về kho')));

console.log('\n── Cài đặt › Kênh bán ──');
S.man='kenh'; S.chon=null; S.bsTab='gia'; VE();
const batO=id=>{ S.bsSan=id; VE(); return new RegExp(`id="bat-${id}" checked`).test(app()); };
k('K18 bốn kênh, tiền tố GF / SF / BE / XS; công tắc: GrabFood bật, beFood + Xanh SM Ngon chưa bật', ['GF','SF','BE','XS'].every(t=>app().includes(`<td>${t}</td>`)) && !batO(3) && !batO(4) && batO(1));
k('K18b mức giá GrabFood: DNL 30.000 → ô giá có sẵn 38000; TDN giá tự gõ 55000; có nút "🖨 In bảng giá kênh"', /id="bs-gia-mon-DNL"[^>]*value="38000"/.test(app()) && /id="bs-gia-mon-TDN"[^>]*value="55000"/.test(app()) && app().includes('id="in-bang-gia"'));
A.datRieng(1,'DNL','33000'); S.man='ban'; VE(); bam('kenh-1');
k('K18c đặt Giá riêng DNL 33.000 → lưới GrabFood hiện 33.000đ', oMon('DNL').includes('33.000đ'), oMon('DNL'));
A.batKenh(1,false); VE();
k('K18d tắt GrabFood lúc đang chọn → về Tại quầy, chip GrabFood biến mất', S.kenh===null && !app().includes('id="kenh-1"') && app().includes('id="kenh-2"'));

console.log(`\n  ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

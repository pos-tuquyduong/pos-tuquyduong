// DON-GOP-1 — mục "📦 Đơn": đơn quầy + đơn App + đơn giao MỘT danh sách; lọc nguồn chồng nhau; cột Bước đúng như POS ghi; nút Nhận; ngăn phải có giờ từng bước + 🛵 theo dõi.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
eval(js+';global.VE=ve;global.A={S,them,xemTruoc,inVaGhi,donApp,donGiao,nhanDon,xongApp,buocGiaoKe,buocCua,dangCho,choNhan,demNguon,mo};');
const app=()=>nut['app'].innerHTML, ng=()=>nut['ngan'].innerHTML;
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};
const so3=n=>'#'+String(n).padStart(3,'0');
const hang=h=>{ const i=app().indexOf(so3(h.so)+'</td>')<0?app().indexOf('>'+so3(h.so)):app().indexOf(so3(h.so)+'</td>'); return i<0?'':app().slice(app().lastIndexOf('<tr',i),app().indexOf('</tr>',i)); };
const dongTong=()=>/id="tong-don"[^>]*>([^<]*)/.exec(app())[1];

console.log('\n── một danh sách: quầy + App + giao ──');
A.them('DNL'); A.xemTruoc('transfer'); A.inVaGhi();           // đơn quầy đã thu
const quay=A.S.don[0];
A.donApp(); const appLay=A.S.don[0];                           // App đến lấy
A.donGiao(true); const appGiao=A.S.don[0];                     // App giao
A.donGiao(false); const quayGiao=A.S.don[0];                   // quầy giao
A.them('CF01'); A.xemTruoc('cho'); A.inVaGhi(); const cho=A.S.don[0];   // bill chưa thu (dữ liệu cũ)
A.S.man='ls'; A.S.chon=null; VE();
k('tiêu đề màn là "📦 Đơn", không còn "Lịch sử đơn"', app().includes('<h1>📦 Đơn</h1>') && !app().includes('<h1>📜'));
k('menu bên trái ghi "📦 Đơn" (mục m-ls)', _h.includes('id="m-ls"') && /id="m-ls"[^>]*>📦 Đơn/.test(_h));
k('đủ 5 đơn trong MỘT danh sách', A.S.don.length===5 && [quay,appLay,appGiao,quayGiao,cho].every(o=>app().includes(so3(o.so))));
k('thanh lọc đủ 4 nút Tất cả · 🏪 Quầy · 📱 App · 🛵 Giao, mỗi nút có số đơn', ['Tất cả (5)','🏪 Quầy (3)','📱 App (2)','🛵 Giao (2)'].every(c=>app().includes(c)), app().match(/>[^<>]*\(\d\)</g));
k('lọc nguồn CHỒNG NHAU: App giao nằm cả ở App lẫn Giao; quầy giao nằm ở Quầy lẫn Giao', A.demNguon(A.S.don,'app')===2 && A.demNguon(A.S.don,'giao')===2 && A.demNguon(A.S.don,'quay')===3);
A.S.nguon='app'; VE();
k('lọc 📱 App: hiện App lấy + App giao, KHÔNG hiện đơn quầy', app().includes(so3(appLay.so)) && app().includes(so3(appGiao.so)) && !app().includes(so3(quay.so)+'</td>') && !app().includes(so3(quayGiao.so)+'</td>'));
A.S.nguon='giao'; VE();
k('lọc 🛵 Giao: App giao + quầy giao', app().includes(so3(appGiao.so)) && app().includes(so3(quayGiao.so)) && !app().includes(so3(appLay.so)+'</td>'));
A.S.nguon='quay'; VE();
k('lọc 🏪 Quầy: đơn quầy (cả quầy giao), KHÔNG có đơn App', app().includes(so3(quay.so)) && app().includes(so3(quayGiao.so)) && !app().includes(so3(appLay.so)+'</td>'));
A.S.nguon='tatca'; A.S.chiCho=true; VE();
k('"Chỉ đơn đang chờ": ẩn đơn quầy đã thu, giữ App chờ + giao + bill chưa thu', !app().includes(so3(quay.so)+'</td>') && app().includes(so3(appLay.so)) && app().includes(so3(appGiao.so)) && app().includes(so3(cho.so)));
A.S.chiCho=false; A.S.tim='0912345678'; VE();
k('ô tìm theo SĐT khách: chỉ đơn có khách đó', app().includes(so3(appLay.so)) && !app().includes(so3(quay.so)+'</td>'));
A.S.tim=''; VE();

console.log('\n── cột Bước đúng như POS ghi ──');
k('App đến lấy: 3 bước Chờ quầy làm → Đang làm → Xong', A.buocCua(appLay).nhan==='Chờ quầy làm' && A.buocCua(appLay).n===3);
k('App giao: 6 bước, bắt đầu Chờ quán nhận', A.buocCua(appGiao).nhan==='Chờ quán nhận' && A.buocCua(appGiao).n===6);
k('quầy giao: bắt đầu ở Đang pha (không có bước nhận)', A.buocCua(quayGiao).nhan==='Đang pha' && !A.choNhan(quayGiao));
k('đơn quầy thường: chỉ nhãn Đã thu, KHÔNG thanh bước', A.buocCua(quay).nhan==='Đã thu' && A.buocCua(quay).n===0 && !hang(quay).includes('tbuoc'));
k('bill chưa thu: nhãn Chưa thu', A.buocCua(cho).nhan==='Chưa thu');
const huy={...quay,tt:'huy'}; k('đơn huỷ: chữ "Đã huỷ" xám', A.buocCua(huy).nhan==='Đã huỷ' && !A.dangCho(huy));
k('App giao đi đủ 6 nhãn: Chờ quán nhận · Đang pha · Tìm tài xế · Có tài xế · Đang giao · Đã giao', (()=>{ const t=[A.buocCua(appGiao).nhan]; A.nhanDon(appGiao.so); t.push(A.buocCua(appGiao).nhan); for(let i=0;i<4;i++){ A.buocGiaoKe(appGiao.so); t.push(A.buocCua(appGiao).nhan); } return t.join('|')==='Chờ quán nhận|Đang pha|Tìm tài xế|Có tài xế|Đang giao|Đã giao'; })());

console.log('\n── nút Nhận ──');
A.S.nguon='tatca'; A.S.tamDungApp=false; VE();
k('đơn App chờ nhận: dòng tô đỏ nhạt + nút "Nhận + In"', hang(appLay).includes('cho-nhan') && hang(appLay).includes('Nhận + In'));
A.S.tamDungApp=true; VE();
k('Trạm in tạm dừng đơn App: nút chỉ "Nhận" + dòng nhỏ "Đang tạm dừng in đơn App (Trạm in)"', !hang(appLay).includes('Nhận + In') && hang(appLay).includes('>Nhận<') && hang(appLay).includes('Đang tạm dừng in đơn App (Trạm in)'));
A.S.tamDungApp=false;
k('số đỏ cạnh "Đơn" = số đơn App chờ nhận (App giao đã nhận ở trên → còn 1)', nut['cn-don'].textContent===1 && nut['cn-don'].style.display==='inline');
A.nhanDon(appLay.so);
k('bấm Nhận → bước Đang làm; nhật ký ghi', A.buocCua(appLay).nhan==='Đang làm' && appLay.nk.some(n=>n.viec.includes('Nhận đơn')));
A.nhanDon(appLay.so);
k('bấm Nhận lần hai → không đổi bước (như 409 của máy chủ)', A.buocCua(appLay).nhan==='Đang làm');
VE();
k('đơn đã nhận → hết tô đỏ, hết nút Nhận; số đỏ về 0 và ẩn (quầy giao không tính)', !hang(appLay).includes('cho-nhan') && nut['cn-don'].textContent===0 && nut['cn-don'].style.display==='none');
k('đơn quầy giao / đơn quầy thường KHÔNG có nút Nhận', !hang(quayGiao).includes('Nhận') && !hang(quay).includes('Nhận'));

console.log('\n── dòng "Chưa thu": không nút thu ──');
k('dòng Chưa thu có "Mở ở Bán hàng"', hang(cho).includes('Mở ở Bán hàng'));
k('dòng Chưa thu KHÔNG có nút thu (không onclick thu/Tiền mặt)', !/onclick="[^"]*\bthu\(/.test(hang(cho)) && !hang(cho).includes('Tiền mặt'));

console.log('\n── ngăn phải ──');
A.S.chon=appLay.so; VE();
k('ngăn App lấy: ba bước kèm GIỜ, bước đang ở tô cam', /xbuoc nay">● Đang làm · <small>/.test(ng()) && ng().includes('✓ Chờ quầy làm'));
k('App lấy ở Đang làm có nút "→ Xong"; bấm → bước Xong', ng().includes('→ Xong') && (A.xongApp(appLay.so),A.buocCua(appLay).nhan==='Xong'));
A.xongApp(appLay.so); k('bấm Xong lần hai: không đổi', A.buocCua(appLay).nhan==='Xong');
A.S.chon=quayGiao.so; VE();
k('đơn giao có thẻ 🛵 Theo dõi giao: "Chưa gọi xe" khi chưa gọi', ng().includes('🛵 Theo dõi giao') && ng().includes('Chưa gọi xe') && !ng().includes('→ Xong'));
A.buocGiaoKe(quayGiao.so); VE(); k('báo bước kế → "Đang tìm tài xế"', ng().includes('Đang tìm tài xế'));
A.buocGiaoKe(quayGiao.so); VE(); k('có tài xế: tên · biển số · SĐT + nút 📞 Gọi tel:', ng().includes('Anh Hùng') && ng().includes('59X1-123.45') && ng().includes('href="tel:0987654321"'));
A.S.chon=cho.so; VE(); k('ngăn bill Chưa thu giữ "Mở ở màn Bán hàng", không có thanh bước', ng().includes('Mở ở màn Bán hàng') && !ng().includes('khung-buoc'));

console.log('\n── dòng tổng ──');
A.S.nguon='tatca'; A.S.chiCho=false; A.S.tim=''; quay.tt='da'; VE();
const truoc=dongTong(); quayGiao.tt='huy'; VE();
k('"N đơn · tiền (không tính đơn huỷ)": đơn huỷ vẫn đếm là đơn nhưng không cộng tiền', /^5 đơn · /.test(truoc) && /^5 đơn · /.test(dongTong()) && truoc!==dongTong() && app().includes('không tính đơn huỷ'));
console.log(`\n  → ${d} đạt · ${x} hỏng\n`);

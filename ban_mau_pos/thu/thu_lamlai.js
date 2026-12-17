// LAM-LAI-1 — nút "↻ Làm lại" ở đầu ngăn đơn (màn 📦 Đơn): tích món · −/+ số ly (trần = số ly − đã làm lại) · lý do từng món (Khác bắt ghi chú) ·
// "In phiếu làm lại" = MỘT phiếu pha chế + mỗi ly một tem có chữ LÀM LẠI · "Không thu thêm tiền" · tiền đơn không đổi · vượt hạn mức → "Gửi quản lý duyệt".
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
// Hàm chưa có trên bản mẫu gốc → undefined (bài chạy hết, in đủ ca HỎNG — không sập)
const TEN=['S','them','xemTruoc','inVaGhi','donApp','nhanDon','moLamLai','chonLL','soLL','lyLL','ghiLL','inLamLai','guiDuyetLL','billGiay','temGiay','LY_DO_LL'];
eval(js+`;global.VE=ve;global.A={${TEN.map(n=>`${n}:typeof ${n}==='undefined'?undefined:${n}`).join(',')}};`);
const ng=()=>nut['ngan'].innerHTML;
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};
const goi=(f,...a)=>{ try{ return A[f]?A[f](...a):undefined; }catch(e){ return undefined; } };
const lenhCua=so=>A.S.lenh.filter(l=>l.so===so);

console.log('\n── nút ở đầu đơn ──');
A.them('DNL'); A.them('DNL'); A.them('CF01'); A.xemTruoc('transfer'); A.inVaGhi();      // đơn đã thu: 2 ly Dưỡng Nhan Lộ + 1 Cà Phê Đen
const don=A.S.don[0], tong=don.tong, nkTruoc=don.nk.length, lenhTruoc=A.S.lenh.length;
A.S.man='ls'; A.S.chon=don.so; VE();
const dau=(ng().match(/<div class="hd">[\s\S]*?<\/div>/)||[''])[0];
k('đơn đã thu: nút "↻ Làm lại" nằm ở ĐẦU ngăn (dòng tiêu đề số đơn)', /↻ Làm lại/.test(dau) && /onclick="moLamLai\(/.test(dau));
A.them('CF01'); A.xemTruoc('cho'); A.inVaGhi(); const cho=A.S.don[0];                  // bill chưa thu (ly đang pha) — chat duyệt Q2
A.S.man='ls'; A.S.chon=cho.so; VE();
k('bill chưa thu (đang pha) cũng có nút Làm lại', /onclick="moLamLai\(/.test(ng()));
A.donApp(); const app=A.S.don[0]; A.S.man='ls'; A.S.chon=app.so; VE();
k('đơn App CHƯA "Nhận" → KHÔNG có nút Làm lại (chưa pha gì)', ng()!=='' && !/onclick="moLamLai\(/.test(ng()));
goi('nhanDon',app.so); VE();
k('đơn App đã "Nhận" → có nút Làm lại', /onclick="moLamLai\(/.test(ng()));

console.log('\n── hộp làm lại ──');
A.S.chon=don.so; goi('moLamLai',don.so); VE();
k('hộp liệt kê MỌI món của đơn (2 dòng: Dưỡng Nhan Lộ ×2, Cà Phê Đen ×1)', /id="hop-lam-lai"/.test(ng()) && ng().includes('Dưỡng Nhan Lộ') && ng().includes('Cà Phê Đen'));
k('chưa tích món nào → nút "In phiếu làm lại" khoá', /<button[^>]*id="in-lam-lai"[^>]*disabled/.test(ng()));
goi('chonLL',0); VE();
k('tích món mà CHƯA chọn lý do → nút vẫn khoá', /<button[^>]*id="in-lam-lai"[^>]*disabled/.test(ng()));
k('đủ bốn lý do: Pha nhầm · Làm đổ · Khách đổi ý · Khác', ['Pha nhầm','Làm đổ','Khách đổi ý','Khác'].every(c=>ng().includes(`>${c}<`)));
goi('soLL',0,+1); goi('soLL',0,+1); goi('soLL',0,+1);
k('món 2 ly: −/+ không vượt quá 2 (bấm + ba lần vẫn 2)', A.S.ll && A.S.ll.chon[0] && A.S.ll.chon[0].sl===2);
goi('soLL',0,-1); goi('soLL',0,-1);
k('− không xuống dưới 1', A.S.ll && A.S.ll.chon[0] && A.S.ll.chon[0].sl===1);
goi('lyLL',0,'khac'); VE();
k('lý do "Khác" mà chưa ghi chú → nút khoá', /<button[^>]*id="in-lam-lai"[^>]*disabled/.test(ng()));
goi('ghiLL',0,'Khách chê nhạt'); VE();
k('Khác + ghi chú → nút mở', /<button[^>]*id="in-lam-lai"/.test(ng()) && !/<button[^>]*id="in-lam-lai"[^>]*disabled/.test(ng()));
goi('chonLL',1); VE();
k('tích thêm món thứ hai chưa lý do → nút khoá lại (mọi món đã tích phải có lý do)', /<button[^>]*id="in-lam-lai"[^>]*disabled/.test(ng()));
goi('lyLL',1,'lam_do'); VE();

console.log('\n── in một lần ──');
goi('inLamLai');
const moi=A.S.lenh.slice(0,A.S.lenh.length-lenhTruoc).filter(l=>l.so===don.so);
const pc=moi.filter(l=>l.giay.loai==='pc'), tem=moi.filter(l=>l.giay.loai==='tem');
k('MỘT phiếu pha chế + mỗi ly một tem (1 + 1 ly = 2 tem), không bill khách', pc.length===1 && tem.length===2 && !moi.some(l=>l.giay.loai==='khach'));
const hpc=pc[0]&&A.billGiay?A.billGiay(pc[0].giay.d,'pc',pc[0].giay.lan):'';
k('phiếu pha chế: chữ LÀM LẠI + người làm + lý do từng món + "Không thu thêm tiền"',
  /LÀM LẠI/.test(hpc) && hpc.includes('Hoa') && hpc.includes('Khác: Khách chê nhạt') && hpc.includes('Làm đổ') && hpc.includes('Không thu thêm tiền'));
k('phiếu pha chế chỉ có các ly làm lại (1 × Dưỡng Nhan Lộ, 1 × Cà Phê Đen)', /1 × Dưỡng Nhan Lộ/.test(hpc) && /1 × Cà Phê Đen/.test(hpc) && !/2 × Dưỡng Nhan Lộ/.test(hpc));
const ht=tem[0]&&A.temGiay?A.temGiay(tem[0].giay.x):'';
k('tem có chữ LÀM LẠI + lý do', /LÀM LẠI/.test(ht) && (ht.includes('Làm đổ')||ht.includes('Khác')));
k('tiền đơn KHÔNG đổi, không thêm đơn', don.tong===tong && A.S.don.filter(x=>x.so===don.so).length===1);
k('nhật ký đơn ghi một dòng "Làm lại 2 ly"', don.nk.length===nkTruoc+1 && /Làm lại 2 ly/.test(don.nk[don.nk.length-1].viec));
const sau=A.S.lenh.length; goi('inLamLai');
k('bấm In lần hai → không thêm lệnh nào (hộp đã đóng)', A.S.lenh.length===sau);
goi('moLamLai',don.so); goi('soLL',0,+1); goi('soLL',0,+1);
k('mở lại: Dưỡng Nhan Lộ đã làm lại 1/2 → trần còn 1 ly', A.S.ll && A.S.ll.chon[0] && A.S.ll.chon[0].sl===1);
goi('chonLL',1);
k('Cà Phê Đen đã làm lại 1/1 → không tích được nữa', A.S.ll && !A.S.ll.chon[1]);

console.log('\n── hạn mức ──');
A.S.ll=null; A.S.hanMucLL=0; goi('moLamLai',don.so); goi('chonLL',0); goi('lyLL',0,'pha_nham'); VE();
k('vượt hạn mức → nút thành "Gửi quản lý duyệt" + chọn người duyệt', /Gửi quản lý duyệt/.test(ng()) && /id="nguoi-duyet-ll"/.test(ng()) && !/id="in-lam-lai"/.test(ng()));
const l2=A.S.lenh.length; goi('guiDuyetLL');
k('gửi duyệt: KHÔNG in, nhật ký ghi "Gửi duyệt làm lại"', A.S.lenh.length===l2 && /Gửi duyệt làm lại/.test(don.nk[don.nk.length-1].viec));
k('LY_DO_LL đúng bốn mã pha_nham · lam_do · doi_y · khac', Array.isArray(A.LY_DO_LL) && A.LY_DO_LL.map(r=>r[0]).join()==='pha_nham,lam_do,doi_y,khac');

console.log(`\n  ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

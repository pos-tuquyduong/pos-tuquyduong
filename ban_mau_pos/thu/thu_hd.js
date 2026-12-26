// HUY-1 — huỷ ĐƠN ĐÃ THU ở chi tiết Lịch sử đơn và thẻ đơn App: 5 lý do, "Khác" phải ghi thêm, hoàn toàn bộ, KHÔNG hoàn tác 5 giây.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
// phần tử giả như DOM thật: gán innerHTML thì mọi id bên trong là phần tử MỚI (cái cũ đã bị gỡ) — focus vào ô lấy TRƯỚC khi vẽ lại thì mất (soát lần 2)
const nut={}; const el=id=>nut[id]||(nut[id]=(()=>{ let h=''; return {get innerHTML(){return h;}, set innerHTML(v){ h=v;
  for(const m of String(v).matchAll(/id="([^"]+)"/g)) if(m[1]!=='app'&&m[1]!=='ngan') delete nut[m[1]]; },
  textContent:'',style:{},className:'',focus(){this.conTro=true;},setSelectionRange(a,b){this.chon=[a,b];}}; })());
global.document={getElementById:el,addEventListener(){}};
const hang=[]; global.setTimeout=(f,ms)=>{ if(ms===5000) hang.push(f); return 1;}; global.clearTimeout=()=>{};
global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={AudioContext:function(){ this.currentTime=0; this.destination={};
  this.createOscillator=()=>({frequency:{},connect(){},start(){},stop(){}});
  this.createGain=()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}); }};
eval(js+';global.VE=ve;global.A={S,them,xemTruoc,inVaGhi,donApp,moHuyDon,xacNhanHuyDon,huyDuoc,donGiao,donGiaoLe,guiDuyetHuy};global.GO=function(s,v){return (function(){return eval(s)}).call({value:v})};');
const app=()=>nut['app'].innerHTML, ng=()=>nut['ngan'].innerHTML;
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};

console.log('\n── huỷ đơn đã thu ở Lịch sử đơn (khách lẻ) ──');
A.them('CF01'); A.xemTruoc('cash',20000); A.inVaGhi();
const b=A.S.don[0];
A.S.man='ls'; A.S.chon=b.so; VE();
k('chi tiết đơn đã thu có nút "✕ Huỷ đơn"', ng().includes('✕ Huỷ đơn') && ng().includes(`moHuyDon(${b.so})`));
A.moHuyDon(b.so); VE();
k('mở hộp huỷ: đủ 5 lý do của phiếu', ['Pha nhầm món','Bấm nhầm','Hết nguyên liệu','Khách đổi ý','Khác'].every(l=>ng().includes(l)));
k('nút Huỷ đơn khoá khi chưa chọn lý do', /id="nut-huy-don" class="nut" style="flex:1.4;background:#dc2626" disabled/.test(ng()));
k('khách lẻ: báo "trả khách … tiền mặt từ két"', ng().includes('tiền mặt từ két'));
A.S.lyDoHuy='khac'; A.S.ghiThemHuy='   '; VE();
k('"Khác" mà ghi thêm toàn dấu cách → vẫn khoá', !A.huyDuoc() && /id="nut-huy-don"[^>]*disabled/.test(ng()));
A.xacNhanHuyDon();
k('bấm khi chưa đủ lý do → không huỷ', b.tt==='da');
A.S.ghiThemHuy='khách gọi lại'; VE();
k('"Khác" + ghi thêm → mở khoá', A.huyDuoc() && !/id="nut-huy-don"[^>]*disabled/.test(ng()));
const soHen=hang.length;
A.xacNhanHuyDon(); VE();
k('huỷ NGAY (không hẹn 5 giây, không nút HOÀN TÁC)', b.tt==='huy' && hang.length===soHen && !app().includes('HOÀN TÁC'));
k('nhật ký ghi "Huỷ đơn · khách gọi lại · trả khách … tiền mặt từ két"', b.nk.some(n=>n.viec.startsWith('Huỷ đơn · khách gọi lại · trả khách') && n.viec.includes('tiền mặt từ két')));
A.S.chon=b.so; VE();
k('đơn đã huỷ không còn nút Huỷ đơn', !ng().includes(`moHuyDon(${b.so})`));

console.log('\n── huỷ đơn App (khách có tài khoản) ──');
A.S.man='ban'; A.donApp(); const ap=A.S.don[0]; A.S.ve=ap.so; VE();
k('thẻ đơn App có nút "✕ Huỷ đơn"', app().includes(`moHuyDon(${ap.so})`));
A.moHuyDon(ap.so); A.S.lyDoHuy='het_nguyen_lieu'; VE();
k('đơn có tài khoản: báo "hoàn … vào tài khoản Chị Lan (app)"', app().includes('vào tài khoản Chị Lan (app)'));
A.xacNhanHuyDon();
k('mã có sẵn, không ghi thêm → lý do = nhãn, đóng thẻ', ap.tt==='huy' && ap.lyDo==='Hết nguyên liệu' && ap.giao===true);

console.log('\n── HUY-LIEN-1: gõ lý do khi CHƯA chọn ô nào → tự chọn "Khác", nút Huỷ đơn sáng ──');
// gõ = chạy ĐÚNG chuỗi oninput của ô #ghi-them-huy đang vẽ ra (khoá cả dây nối), KHÔNG tự vẽ lại: ô "Khác" sáng phải do chính
// oninput vẽ lại; nút bật / tắt không vẽ lại thì đọc thuộc tính disabled oninput vừa gán (xoá trước mỗi lần gõ — phần tử mới)
const go=v=>{ const m=ng().match(/id="ghi-them-huy"[^>]*oninput="([^"]*)"/); delete document.getElementById('nut-huy-don').disabled; GO(m[1],v); };
const sangKhac=()=>/background:#fee2e2;border-color:#dc2626" onclick="S.lyDoHuy='khac';ve\(\)">Khác</.test(ng());
const nutTat=()=>{ const e=document.getElementById('nut-huy-don'); return 'disabled' in e ? !!e.disabled : /id="nut-huy-don"[^>]*disabled/.test(ng()); };
A.S.man='ban'; A.them('CF01'); A.xemTruoc('cash',20000); A.inVaGhi(); const c=A.S.don[0];
A.S.man='ls'; A.S.chon=c.so; A.moHuyDon(c.so); VE();
k('chưa chọn lý do → gợi ý "Ghi lý do (gõ vào đây hoặc chọn ô trên)"', ng().includes('placeholder="Ghi lý do (gõ vào đây hoặc chọn ô trên)"'));
go('   ');
k('chỉ gõ khoảng trắng → không tự chọn, nút vẫn mờ', A.S.lyDoHuy===null && nutTat());
go('đang test');
k('gõ "đang test" (không bấm ô nào) → tự chọn "Khác", ô Khác sáng', A.S.lyDoHuy==='khac' && sangKhac());
const o=el('ghi-them-huy');   // ô SAU khi vẽ lại (phần tử mới) — phải là ô có con trỏ
k('… vẽ lại xong trả con trỏ về ô, cuối chữ (gõ tiếp không mất phím)', o.conTro===true && JSON.stringify(o.chon)==='[9,9]');
k('… nút Huỷ đơn sáng ngay', !nutTat());
go('');
k('xoá hết chữ → vẫn giữ "Khác", nút mờ lại', A.S.lyDoHuy==='khac' && nutTat());
A.moHuyDon(c.so); VE(); go('x');
k('gõ đúng 1 ký tự (ngưỡng ≥ 1 sau khi bỏ khoảng trắng) → đã tự chọn "Khác", nút sáng', A.S.lyDoHuy==='khac' && sangKhac() && !nutTat());
A.moHuyDon(c.so); VE(); go(' x');
k('gõ " x" (khoảng trắng ĐẦU) → con trỏ ở cuối chữ THẬT (2), không ở độ dài đã cắt trắng', A.S.lyDoHuy==='khac' && JSON.stringify(el('ghi-them-huy').chon)==='[2,2]');
A.moHuyDon(c.so); VE(); go('ghi "abc" nhé');
k('chữ có dấu " vẽ lại không mất phần sau dấu (thoát &quot;)', ng().includes('value="ghi &quot;abc&quot; nhé"'));
A.moHuyDon(c.so); A.S.lyDoHuy='bam_nham'; VE(); go('khách gọi lại');
k('đã chọn "Bấm nhầm" rồi gõ → vẫn "Bấm nhầm" (chỉ ghi thêm)', A.S.lyDoHuy==='bam_nham' && !sangKhac() && !nutTat());
A.xacNhanHuyDon();
k('huỷ → lý do "Bấm nhầm · khách gọi lại"', c.tt==='huy' && c.lyDo==='Bấm nhầm · khách gọi lại');

console.log('\n── HUY-LIEN-2 B6 + QUYEN-THEM-2: đơn giao khách CHƯA tài khoản — nhân viên gửi duyệt ĐÍCH DANH ──');
const soGui=(d)=>(JSON.stringify(d.nk).match(/Gửi duyệt huỷ/g)||[]).length;
A.S.vaiHuy='nv'; A.S.man='ls'; A.donGiaoLe(); const g=A.S.don[0]; A.S.chon=g.so;
k('đơn giả lập: giao, khách chưa tài khoản, đã trả, tài xế chưa lấy', !!g.ship && !g.khach && g.tt==='da' && g.ship.b==='pha');
A.moHuyDon(g.so); VE();
k('nhân viên: có "Đã hoàn cho khách bằng" + ô "Gửi ai duyệt" đủ 2 người, mặc định chủ quán',
  ng().includes('id="cach-hoan-nm"') && /id="nguoi-duyet-huy"/.test(ng()) && A.S.duyetHuy==='Chủ quán (chủ quán)' && ng().includes('<option selected>Chủ quán (chủ quán)</option><option >Quản lý Hà</option>'));
k('nút "Gửi duyệt" (chữ "Gửi chủ quán duyệt" đã bỏ), khoá khi chưa đủ', ng().includes('>Gửi duyệt</button>') && !ng().includes('Gửi chủ quán duyệt') && nutTat());
A.S.lyDoHuy='khach_doi_y'; VE();
k('có lý do mà CHƯA chọn cách đã hoàn → vẫn khoá', nutTat());
A.guiDuyetHuy();
k('bấm khi chưa đủ → không gửi', !g.choHuy && soGui(g)===0);
A.S.cachHoanHuy='tien_mat'; VE();
k('đủ lý do + cách đã hoàn → nút sáng', !nutTat());
const oc=ng().match(/id="nguoi-duyet-huy" onchange="([^"]*)"/); GO(oc[1],'Quản lý Hà');   // chọn bằng ĐÚNG onchange đang vẽ
A.xacNhanHuyDon();
k('nhân viên không tự huỷ thẳng được (máy chủ chặn) → đơn chưa huỷ', g.tt==='da');
A.guiDuyetHuy(); VE();
k('gửi → yêu cầu ghi ĐÚNG người được chọn (Quản lý Hà), đơn CHƯA huỷ', !!g.choHuy && g.choHuy.ai==='Quản lý Hà' && g.choHuy.cach==='tien_mat' && g.tt==='da');
k('báo "Đã gửi Quản lý Hà duyệt huỷ đơn …"', !!A.S.bao && A.S.bao.chu.startsWith('Đã gửi Quản lý Hà duyệt huỷ đơn'));
k('hộp hiện "Đã gửi, chờ duyệt (còn 30 phút)", hết ô chọn, hết nút gửi',
  ng().includes('Đã gửi, chờ duyệt (còn 30 phút)') && !ng().includes('nguoi-duyet-huy') && !ng().includes('>Gửi duyệt</button>'));
A.guiDuyetHuy();
k('bấm lại → không gửi thêm (một đơn một yêu cầu)', soGui(g)===1);

console.log('\n── chỉ MỘT người duyệt được (Cài đặt việc "Chỉ chủ quán") → một dòng chữ, không ô chọn ──');
A.S.dsDuyetHuy=['Chủ quán (chủ quán)']; A.donGiaoLe(); const g1=A.S.don[0]; A.S.chon=g1.so; A.moHuyDon(g1.so);
A.S.lyDoHuy='bam_nham'; A.S.cachHoanHuy='chuyen_khoan'; VE();
k('hiện "Gửi Chủ quán (chủ quán) duyệt", KHÔNG có ô chọn', ng().includes('Gửi Chủ quán (chủ quán) duyệt') && !ng().includes('nguoi-duyet-huy'));
A.guiDuyetHuy();
k('gửi → người duyệt = chủ quán', !!g1.choHuy && g1.choHuy.ai==='Chủ quán (chủ quán)');
A.S.dsDuyetHuy=['Chủ quán (chủ quán)','Quản lý Hà'];

console.log('\n── chủ quán: tự huỷ "đã hoàn tiền ngoài máy" như cũ — không có ô chọn ──');
A.S.vaiHuy='chu'; A.donGiaoLe(); const g2=A.S.don[0]; A.S.chon=g2.so; A.moHuyDon(g2.so); VE();
k('chủ quán: nút "Huỷ — đã hoàn tiền ngoài máy", không ô "Gửi ai duyệt"', ng().includes('Huỷ — đã hoàn tiền ngoài máy') && !ng().includes('Gửi ai duyệt') && !ng().includes('>Gửi duyệt</button>'));
A.S.lyDoHuy='khach_doi_y'; A.S.cachHoanHuy='chuyen_khoan'; VE(); A.xacNhanHuyDon();
k('huỷ ngay, báo "đã ghi hoàn … chuyển khoản ngoài máy"', g2.tt==='huy' && !!A.S.bao && A.S.bao.chu.includes('chuyển khoản ngoài máy'));
A.S.vaiHuy='nv';

console.log('\n── đơn giao CÓ tài khoản: hộp như cũ (không hoàn ngoài máy, không chọn người) ──');
A.donGiao(false); const g3=A.S.don[0]; A.S.chon=g3.so; A.moHuyDon(g3.so); VE();
k('không có "Đã hoàn cho khách bằng" / "Gửi ai duyệt", nút "Huỷ đơn"', !ng().includes('cach-hoan-nm') && !ng().includes('Gửi ai duyệt') && ng().includes('>Huỷ đơn</button>'));

console.log(`\n  ${d} đạt · ${x} hỏng`); process.exit(x?1:0);

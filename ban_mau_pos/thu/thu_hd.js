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
eval(js+';global.VE=ve;global.A={S,them,xemTruoc,inVaGhi,donApp,moHuyDon,xacNhanHuyDon,huyDuoc};global.GO=function(s,v){return (function(){return eval(s)}).call({value:v})};');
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

console.log(`\n  ${d} đạt · ${x} hỏng`); process.exit(x?1:0);

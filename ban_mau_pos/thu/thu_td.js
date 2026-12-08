// TAM-DUNG-BH-1 (chủ quán "ok tạm dừng" 08.12 14:42) — nút "⏸ Tạm dừng in đơn App" ngay ở màn Bán hàng, CÙNG chữ / cùng trạng thái với Trạm in.
// Bấm bằng ĐÚNG chuỗi onclick trong HTML (BAM chạy chuỗi trong phạm vi của bản mẫu) — không gọi tắt hàm bên trong.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
global.window={};
eval(js+';global.VE=ve;global.BAM=c=>eval(c);global.A={S,donApp,datLai,choNhan};');
const app=()=>nut['app'].innerHTML;
let d=0,x=0; const k=(t,c,them)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}${!c&&them!==undefined?'  — '+them:''}`); c?d++:x++;};
const so3=n=>'#'+String(n).padStart(3,'0');
const CAU='Đơn App mới sẽ KHÔNG tự in cho tới khi bấm In tiếp';
// onclick của phần tử có id (không có → null): bấm thật thì chạy chuỗi đó
const onclick=id=>{ const m=new RegExp(`id="${id}"[^>]*onclick="([^"]*)"`).exec(app())||new RegExp(`onclick="([^"]*)"[^>]*id="${id}"`).exec(app()); return m?m[1]:null; };
const bam=id=>{ const c=onclick(id); if(c===null) return false; BAM(c); VE(); return true; };
const dau=()=>{ const i=app().indexOf('<div class="dau">'); return i<0?'':app().slice(i,app().indexOf('<div class="cot">')); };
const lenhCua=so=>A.S.lenh.filter(l=>l.so===so);

console.log('\n── nút ở thanh trên màn Bán hàng ──');
A.S.man='ban'; VE();
k('T1 đang in: nút "⏸ Tạm dừng in đơn App" nằm ở thanh trên (.dau) của màn Bán hàng', /id="nut-td"[^>]*>⏸ Tạm dừng in đơn App</.test(dau()), dau().slice(0,200));
k('T1b không chen vào tab nhóm, không nằm trong cột giỏ', !/class="tabs"[^]*id="nut-td"/.test(app().slice(app().indexOf('<div class="cot">'))) && !app().slice(app().indexOf('<div class="cot">')).includes('nut-td'));
k('T1c chưa tạm dừng thì chưa có dải vàng', !app().includes('Đang tạm dừng in đơn App'));

console.log('\n── bấm Tạm dừng: hỏi lại một câu ──');
k('T2 bấm nút được (có onclick)', bam('nut-td'));
k('T2b hiện câu hỏi "'+CAU+'" + nút Tạm dừng / Thôi', dau().includes(CAU) && /id="td-dong-y"[^>]*>Tạm dừng</.test(dau()) && /id="td-thoi"[^>]*>Thôi</.test(dau()));
k('T2c mới hỏi — CHƯA tạm dừng (nút Nhận màn Đơn vẫn "Nhận + In")', A.S.tamDungApp===false);
bam('td-thoi');
k('T3 bấm Thôi → về nút cũ, vẫn đang in', A.S.tamDungApp===false && dau().includes('⏸ Tạm dừng in đơn App') && !dau().includes(CAU));
bam('nut-td'); bam('td-dong-y');
k('T4 đồng ý → dải vàng "Đang tạm dừng in đơn App · 0 đơn chờ" + nút xanh "In tiếp"', /id="dai-td"[^>]*>[^<]*Đang tạm dừng in đơn App · 0 đơn chờ/.test(dau()) && /id="in-tiep"[^>]*>In tiếp</.test(dau()), dau().slice(0,300));
k('T4b hết nút Tạm dừng, hết câu hỏi; trạng thái chung = tạm dừng', !dau().includes('id="nut-td"') && !dau().includes(CAU) && A.S.tamDungApp===true);

console.log('\n── đơn App tới lúc tạm dừng ──');
A.donApp(); const giu=A.S.don[0]; VE();
k('T5 đơn App mới KHÔNG tự in (không lệnh in nào của đơn)', lenhCua(giu.so).length===0, lenhCua(giu.so).length);
k('T5b dải đếm "1 đơn chờ"', dau().includes('Đang tạm dừng in đơn App · 1 đơn chờ'));
A.S.man='ls'; VE();
k('T5c màn Đơn: nút chỉ "Nhận" + dòng "Đang tạm dừng in đơn App (Trạm in)" — cùng trạng thái', A.choNhan(giu) && app().includes('>Nhận<') && !app().includes('Nhận + In') && app().includes('Đang tạm dừng in đơn App (Trạm in)'));
k('T8 ô tích "(giả lập)" tạm dừng ở màn Đơn đã bỏ', !app().includes('Trạm in đang tạm dừng in đơn App (giả lập)') && !_h.includes('(giả lập)</label>'));
A.S.man='ban'; VE();

console.log('\n── In tiếp: không hỏi ──');
k('T6 bấm In tiếp được', bam('in-tiep'));
k('T6b KHÔNG hỏi lại — về ngay trạng thái đang in, nút Tạm dừng trở lại', A.S.tamDungApp===false && !dau().includes(CAU) && dau().includes('⏸ Tạm dừng in đơn App') && !dau().includes('dai-td'));
k('T6c đơn giữ được gửi in (có lệnh, đã in)', lenhCua(giu.so).length>0 && lenhCua(giu.so).every(l=>l.tt==='da'), lenhCua(giu.so).map(l=>l.tt).join(','));
k('T6d nhật ký đơn ghi lần in tiếp', giu.nk.some(n=>n.viec.includes('In tiếp')));

console.log('\n── đối chứng + làm lại ──');
A.donApp(); const thuong=A.S.don[0];
k('T7 không tạm dừng: đơn App in ngay như cũ', lenhCua(thuong.so).length>0 && lenhCua(thuong.so).every(l=>l.tt==='da'));
bam('nut-td'); bam('td-dong-y');
BAM('donGiao(false)'); const qg=A.S.don[0];
k('T10 đang tạm dừng: đơn QUẦY giao (không phải đơn App) vẫn in ngay, không vào hàng chờ', qg.nguon==='quay' && lenhCua(qg.so).length>0 && !(A.S.giuApp||[]).includes(qg.so));
A.donApp();
BAM('datLai()'); VE();
k('T9 ↺ Làm lại: về đang in, không còn đơn giữ, không còn câu hỏi', A.S.tamDungApp===false && (A.S.giuApp||[]).length===0 && dau().includes('⏸ Tạm dừng in đơn App') && !dau().includes(CAU));

console.log(`\n  ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

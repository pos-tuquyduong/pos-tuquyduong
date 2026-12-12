// TAM-DUNG-BH-1 (chủ quán "ok tạm dừng" 08.12 14:42) — nút tạm dừng in đơn App ngay ở màn Bán hàng, CÙNG chữ / cùng trạng thái với Trạm in.
// TAM-DUNG-BH-2 (chủ quán 12.12 18:46, ảnh iPhone): MỘT nút hai dòng chữ — dòng to = ĐANG ở trạng thái nào, dòng nhỏ = bấm để làm gì:
//   đang in → "Đang in" / "bấm để tạm dừng"; đang tạm dừng → "Đang tạm dừng" / "bấm để in" (nền vàng). Chữ giống nhau ở mọi cỡ màn.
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
const CAU='Đơn App mới sẽ KHÔNG tự in cho tới khi bấm lại nút này';
// onclick của phần tử có id (không có → null): bấm thật thì chạy chuỗi đó
const onclick=id=>{ const m=new RegExp(`id="${id}"[^>]*onclick="([^"]*)"`).exec(app())||new RegExp(`onclick="([^"]*)"[^>]*id="${id}"`).exec(app()); return m?m[1]:null; };
const bam=id=>{ const c=onclick(id); if(c===null) return false; BAM(c); VE(); return true; };
const dau=()=>{ const i=app().indexOf('<div class="dau">'); return i<0?'':app().slice(i,app().indexOf('<div class="cot">')); };
// phần tử có id ở thanh trên: thân HTML (the) / chữ đọc được (chu — bỏ thẻ)
const the=id=>{ const m=new RegExp(`<(\\w+)[^>]*id="${id}"[^>]*>([^]*?)</\\1>`).exec(dau()); return m?m[2]:null; };
const chu=id=>{ const t=the(id); return t===null?null:t.replace(/<[^>]+>/g,''); };
// hai dòng chữ của nút: dòng to (td1) / dòng nhỏ (td2); thuộc tính của thẻ nút (title / aria-label / class)
const dong=(id,l)=>{ const m=new RegExp(`<\\w+ class="${l}">([^<]*)<`).exec(the(id)||''); return m?m[1]:null; };
const thuocTinh=(id,a)=>{ const m=new RegExp(`<button[^>]*id="${id}"[^>]*>`).exec(dau()); const n=m&&new RegExp(`\\s${a}="([^"]*)"`).exec(m[0]); return n?n[1]:null; };
const lenhCua=so=>A.S.lenh.filter(l=>l.so===so);
const KIEU=_h.split('<style>')[1].split('</style>')[0].split('\n');
const luatKieu=ten=>KIEU.find(l=>l.includes(ten+'{'))||'';
const nen=l=>(/background:([^;}]+)/.exec(l)||[])[1];

console.log('\n── nút ở thanh trên màn Bán hàng ──');
A.S.man='ban'; VE();
k('T1 đang in: MỘT nút ở thanh trên (.dau) — dòng to "Đang in", dòng nhỏ "bấm để tạm dừng"', dong('nut-td','td1')==='Đang in' && dong('nut-td','td2')==='bấm để tạm dừng', dau().slice(0,300));
k('T1b không chen vào tab nhóm, không nằm trong cột giỏ', !/class="tabs"[^]*id="nut-td"/.test(app().slice(app().indexOf('<div class="cot">'))) && !app().slice(app().indexOf('<div class="cot">')).includes('nut-td'));
k('T1c đang in: không có chữ "Đang tạm dừng", không có chấm số, không có dải vàng cũ', !app().includes('Đang tạm dừng') && !(the('nut-td')||'x so-td').includes('so-td') && !app().includes('dai-td'));
k('T1d title + aria-label đủ câu: "Đang in đơn App. Bấm để tạm dừng."', thuocTinh('nut-td','title')==='Đang in đơn App. Bấm để tạm dừng.' && thuocTinh('nut-td','aria-label')==='Đang in đơn App. Bấm để tạm dừng.', thuocTinh('nut-td','title')+' | '+thuocTinh('nut-td','aria-label'));

console.log('\n── bấm khi đang in: hỏi lại một câu ──');
k('T2 bấm nút được (có onclick)', bam('nut-td'));
k('T2b hiện câu hỏi "'+CAU+'" + nút Tạm dừng / Thôi', dau().includes(CAU) && /id="td-dong-y"[^>]*>Tạm dừng</.test(dau()) && /id="td-thoi"[^>]*>Thôi</.test(dau()));
k('T2c mới hỏi — CHƯA tạm dừng (nút Nhận màn Đơn vẫn "Nhận + In")', A.S.tamDungApp===false);
bam('td-thoi');
k('T3 bấm Thôi → về nút cũ, vẫn đang in', A.S.tamDungApp===false && dong('nut-td','td1')==='Đang in' && !dau().includes(CAU));
bam('nut-td'); bam('td-dong-y');
k('T4 đồng ý → VẪN MỘT nút: dòng to "Đang tạm dừng", dòng nhỏ "bấm để in"', dong('nut-td','td1')==='Đang tạm dừng' && dong('nut-td','td2')==='bấm để in', dau().slice(0,300));
k('T4a chỉ còn đúng một nút cho việc này — hết dải "Đang tạm dừng… · n đơn chờ" và nút "In tiếp" riêng', (dau().match(/id="nut-td"/g)||[]).length===1 && !dau().includes('id="in-tiep"') && !dau().includes('id="dai-td"') && !dau().includes('In tiếp'), dau().slice(0,300));
k('T4c 0 đơn chờ → nút KHÔNG có chấm số', the('nut-td')!==null && !the('nut-td').includes('so-td'), the('nut-td'));
k('T4b hết câu hỏi; trạng thái chung = tạm dừng', !dau().includes(CAU) && A.S.tamDungApp===true);
k('T4d nền vàng cảnh báo, khác hẳn lúc đang in (lớp tam-dung có nền riêng)', /class="nut-td tam-dung"/.test(dau()) && !!nen(luatKieu('.nut-td.tam-dung')) && nen(luatKieu('.nut-td.tam-dung'))!==nen(luatKieu('.nut-td')), luatKieu('.nut-td.tam-dung')+' | '+luatKieu('.nut-td'));
k('T4e title + aria-label đủ câu: "Đang tạm dừng in đơn App. Bấm để in."', thuocTinh('nut-td','title')==='Đang tạm dừng in đơn App. Bấm để in.' && thuocTinh('nut-td','aria-label')==='Đang tạm dừng in đơn App. Bấm để in.', thuocTinh('nut-td','title')+' | '+thuocTinh('nut-td','aria-label'));

console.log('\n── đơn App tới lúc tạm dừng ──');
A.donApp(); const giu=A.S.don[0]; VE();
k('T5 đơn App mới KHÔNG tự in (không lệnh in nào của đơn)', lenhCua(giu.so).length===0, lenhCua(giu.so).length);
k('T5b nút mang chấm số "1" đơn chờ (dòng chữ vẫn "Đang tạm dừng" / "bấm để in")', /<i class="so-td">1<\/i>/.test(the('nut-td')||'') && dong('nut-td','td1')==='Đang tạm dừng' && dong('nut-td','td2')==='bấm để in', the('nut-td'));
k('T5d thông báo đơn App lúc tạm dừng chỉ đường bấm lại nút "Đang tạm dừng", không còn nhắc nút "In tiếp"', /bấm lại nút "Đang tạm dừng" để in/.test((A.S.bao&&A.S.bao.chu)||'') && !/In tiếp/.test((A.S.bao&&A.S.bao.chu)||''), A.S.bao&&A.S.bao.chu);
k('T5e title nêu số đơn chờ: "Đang tạm dừng in đơn App · 1 đơn chờ. Bấm để in."', thuocTinh('nut-td','title')==='Đang tạm dừng in đơn App · 1 đơn chờ. Bấm để in.' && thuocTinh('nut-td','aria-label')===thuocTinh('nut-td','title'), thuocTinh('nut-td','title'));

console.log('\n── chữ giống nhau ở điện thoại / máy tính bảng / máy tính; chấm số luôn hiện ──');
k('T11 đang tạm dừng · 1 đơn chờ: chấm số "1" (class so-td) nằm trong nút', /^<span class="td-chu">[^]*<\/span><i class="so-td">1<\/i>$/.test(the('nut-td')||''), the('nut-td'));
k('T11b không còn khung chữ ẩn ở điện thoại (an-dt) — mọi chữ của nút hiện ở mọi cỡ màn', !_h.includes('an-dt') && !/class="[^"]*\ban-dt\b/.test(app()), 'an-dt còn trong tệp');
k('T11c kiểu: chấm so-td KHÔNG ẩn ở cỡ nào (không display:none, không @media ẩn nút hay chữ của nút)',
  /\.so-td\{[^}]*display:inline-block/.test(luatKieu('.so-td')+luatKieu('.nut-td .so-td')) && !KIEU.some(l=>/\.(so-td|nut-td|td1|td2|td-chu)\b[^{]*\{[^}]*display:none/.test(l)) && !KIEU.some(l=>/@media[^{]*\{[^}]*\.(so-td|nut-td|td1|td2|td-chu)\b/.test(l)));

A.S.man='ls'; VE();
k('T5c màn Đơn: nút chỉ "Nhận" + dòng "Đang tạm dừng in đơn App (Trạm in)" — cùng trạng thái', A.choNhan(giu) && app().includes('>Nhận<') && !app().includes('Nhận + In') && app().includes('Đang tạm dừng in đơn App (Trạm in)'));
k('T8 ô tích "(giả lập)" tạm dừng ở màn Đơn đã bỏ', !app().includes('Trạm in đang tạm dừng in đơn App (giả lập)') && !_h.includes('(giả lập)</label>'));
A.S.man='ban'; VE();

console.log('\n── bấm khi đang tạm dừng: in tiếp ngay, không hỏi ──');
k('T6 bấm nút (lúc đang tạm dừng) được', bam('nut-td'));
k('T6b KHÔNG hỏi lại — về ngay trạng thái đang in: "Đang in" / "bấm để tạm dừng"', A.S.tamDungApp===false && !dau().includes(CAU) && dong('nut-td','td1')==='Đang in' && dong('nut-td','td2')==='bấm để tạm dừng' && !dau().includes('so-td'));
k('T11d chữ nút đang in không còn "⏸" và không có khung ẩn — dòng nhỏ "bấm để tạm dừng" đủ ở mọi cỡ màn', the('nut-td')!==null && !the('nut-td').includes('⏸') && !the('nut-td').includes('an-dt') && dong('nut-td','td2')==='bấm để tạm dừng', the('nut-td'));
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
k('T9 ↺ Làm lại: về đang in, không còn đơn giữ, không còn câu hỏi', A.S.tamDungApp===false && (A.S.giuApp||[]).length===0 && dong('nut-td','td1')==='Đang in' && !dau().includes(CAU));
k('T12 không còn câu nào nhắc "bấm In tiếp" trong bản mẫu (nút cũ đã bỏ)', !/bấm In tiếp/.test(_h), (/.{30}bấm In tiếp.{20}/.exec(_h)||[''])[0]);

console.log(`\n  ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

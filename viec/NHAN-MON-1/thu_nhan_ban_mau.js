// NHAN-MON-1 — chip nhãn món cạnh tên món ở lưới Bán hàng; chạm chip = chạm món.
// BẢN NHÁP chờ Q3 (trang_thai.md): đích là ban_mau_pos/thu/thu_nhan.js (đường dẫn ban_mau_pos.html dưới đây tính từ chỗ đó). Chat thêm đúng tên file
// vào Phạm vi → máy chép sang, DAC_TA §7 thành 240, chay_thu.sh phải 240 đạt · 0 hỏng. Đã thử ngoài kho: bản mẫu mới 5 · 0, bản mẫu gốc 2 · 3.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
eval(js+';global.VE=ve;global.A={S,SP,them};');
const app=()=>nut['app'].innerHTML;
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};
const o=ma=>{const m=app().match(new RegExp(`<div class="sp[^"]*" onclick="them\\('${ma}'\\)">[\\s\\S]*?<div class="gi">`)); return m?m[0]:'';};
A.S.gio=[]; A.S.khungTp=null; A.S.tab='tatca'; A.S.buoc='chon'; A.S.ve='moi'; VE();

console.log('\n── chip nhãn trong ô món ──');
k('món có nhãn (Dưỡng Nhan Lộ · Hot) → chip ngay sau tên món, trong ô món', /<div class="tn">Dưỡng Nhan Lộ<span class="nhan-mon"><span class="chip-nhan"[^>]*>Hot<\/span><\/span><\/div>/.test(o('DNL')));
k('hai nhãn giữ đúng thứ tự máy chủ gửi (Mới trước Bán chạy)', /Trà Dưỡng Nhan<span class="nhan-mon"><span[^>]*>Mới<\/span><span[^>]*>Bán chạy<\/span><\/span>/.test(o('TDN')));
k('món không nhãn (Cà Phê Đen) → không có khối chip', o('CF01')!=='' && !o('CF01').includes('nhan-mon'));
k('chip không có nút riêng (không onclick) — chạm chip là chạm ô món', !/class="chip-nhan"[^>]*onclick/.test(app()) && (app().match(/class="chip-nhan"/g)||[]).length===3);
A.them('DNL');
k('chạm ô món có chip → món vào giỏ như thường', A.S.gio.length===1 && A.S.gio[0].ma==='DNL');

console.log(`\n  ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

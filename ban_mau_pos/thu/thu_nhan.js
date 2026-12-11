// NHAN-MON-1 — chip nhãn món cạnh tên món ở lưới Bán hàng; chạm chip = chạm món; màu chip từ bộ đỏ / vàng / kem của máy chủ.
const fs=require('fs'); const path=require('path'); const _h=fs.readFileSync(path.join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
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

// Bộ màu một nguồn: đọc MAU_NHAN của máy chủ (server/utils/nhanMon.js) — bản mẫu chỉ được dùng đúng cặp nền / chữ trong đó (đỏ / vàng / kem, không đen).
const _m=fs.readFileSync(path.join(__dirname,'..','..','server','utils','nhanMon.js'),'utf8').match(/const MAU_NHAN = \{([^}]*)\}/);
const bo=_m?[..._m[1].matchAll(/(\w+): \['[^']*', '(#[0-9a-f]{6})', '(#[0-9a-f]{6})'\]/g)].map(r=>[r[1],`${r[2]}|${r[3]}`]):[];
const chip=[...app().matchAll(/class="chip-nhan" style="background:([^;]*);color:([^"]*)"/g)].map(r=>`${r[1]}|${r[2]}`);
k('màu chip: đúng bộ đỏ / vàng / kem của máy chủ (MAU_NHAN), mọi chip một cặp nền / chữ trong bộ',
  bo.map(b=>b[0]).join()==='do,vang,kem' && chip.length===3 && chip.every(c=>bo.some(b=>b[1]===c)));

console.log(`\n  ${d} đạt · ${x} hỏng`);
process.exit(x?1:0);

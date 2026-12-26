// DONVI-1b — dòng "tên hộ · MST · địa chỉ" trên bill quầy: công tắc mặc định TẮT; bật thì đứng ngay dưới tên quán, chỉ bill khách.
const fs=require('fs'); const _h=fs.readFileSync(require('path').join(__dirname,'..','ban_mau_pos.html'),'utf8'); const js=_h.split('<script>')[1].split('</script>')[0];
const nut={}; const el=id=>nut[id]||(nut[id]={innerHTML:'',textContent:'',style:{},className:''});
global.document={getElementById:el,addEventListener(){}};
global.setTimeout=()=>1; global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
eval(js+';global.A={S,HO,them,xemTruoc,inVaGhi,billGiay,datLai};');
let d=0,x=0; const k=(t,c)=>{console.log(`  [${c?'ĐẠT':'HỎNG'}] ${t}`); c?d++:x++;};
A.datLai(); A.them('DNL'); A.xemTruoc('cash',30000); A.inVaGhi(); const o=A.S.don[0];
k('mặc định TẮT → bill không có dòng hộ', !A.S.hoTrenBill&&!A.billGiay(o,'khach').includes('dong-ho'));
A.S.hoTrenBill=true; const b=A.billGiay(o,'khach');
k('bật → "tên hộ · MST · địa chỉ" ngay dưới tên quán', /TỨ QUÝ ĐƯỜNG<\/div><div class="dong-ho"[^>]*>Hộ kinh doanh Mẫu · MST 0000000000 · Số 1 phố Mẫu<\/div>/.test(b));
k('phiếu pha chế không có dòng hộ', !A.billGiay(o,'pc').includes('dong-ho'));
A.HO.mst=''; k('hộ chưa có MST → bỏ phần đó, không để dấu thừa', A.billGiay(o,'khach').includes('Hộ kinh doanh Mẫu · Số 1 phố Mẫu'));
console.log(`\n  ${d} đạt · ${x} hỏng`);

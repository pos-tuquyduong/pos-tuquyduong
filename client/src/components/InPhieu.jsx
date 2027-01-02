/**
 * InPhieu.jsx — vẽ và in tem cốc / phiếu pha chế (P16, giai đoạn 1: in qua trình duyệt).
 *
 * Nội dung từng trang do hàm thuần utils/inPhieu.js dựng; file này chỉ VẼ và đưa ra hộp in.
 * Hàng đợi in / chọn máy in là P17 — ở đây mỗi loại một hộp in của trình duyệt (chọn được máy in riêng cho từng loại).
 */
import { useEffect, useState } from 'react';
import { productsApi } from '../utils/api';
import { khoGiayTem, xepTem, dongKhach, gopTopping, GIAN_DONG } from '../utils/inPhieu';

const KHO_GIAY = { '58mm': '58mm auto', '80mm': '80mm auto', a5: 'A5', a4: 'A4' };   // tem: khoGiayTem (khổ do chủ quán cài)
const CHUA_MEP_TEM_MM = 0.5;   // tờ tem thấp hơn khổ giấy chừng này, không thì trình duyệt đẻ thêm một trang trắng

// ─── Nhóm món theo mã (đơn lưu không mang nhóm) ───────────────────────────
const CHO_NHOM_TOI_DA_MS = 4000;   // SX chậm thì thôi chờ: tem in mọi món, không giữ bill đứng đợi
/** Bảng mã → nhóm từ danh sách sản phẩm. */
export const bangNhomTuDanhSach = (ds) => Object.fromEntries((ds || []).filter((p) => p.code && p.category).map((p) => [p.code, p.category]));

/**
 * Trả { nhomTheoMa, sanSang }. `bietSan` = bảng đã có (nơi gọi đang giữ danh sách sản phẩm) → không gọi lại máy chủ.
 * Tải hỏng / quá CHO_NHOM_TOI_DA_MS → bảng rỗng (tem vẫn in, mặc định bật mọi nhóm).
 */
export function useNhomTheoMa(bietSan) {
  const [tai, setTai] = useState(null);
  const [het, setHet] = useState(false);
  useEffect(() => {
    if (bietSan) return undefined;
    let huy = false;
    const hen = setTimeout(() => setHet(true), CHO_NHOM_TOI_DA_MS);
    productsApi.list()
      .then((ds) => { if (!huy) setTai(bangNhomTuDanhSach(ds)); })
      .catch((e) => { console.warn('Không tải được nhóm món để lọc tem (in tem mọi món):', e); if (!huy) setHet(true); });
    return () => { huy = true; clearTimeout(hen); };
  }, [bietSan]);
  return { nhomTheoMa: bietSan || tai || {}, sanSang: !!(bietSan || tai || het) };
}

// ─── Trang tem / phiếu ───────────────────────────────────────────────────
const chuKieu = { fontFamily: 'Arial, sans-serif', color: '#000', boxSizing: 'border-box', overflow: 'hidden', background: '#fff' };
const nhanInLai = (chu = 'IN LẠI') => <b style={{ border: '1px solid #000', padding: '0 1mm', marginLeft: '1mm' }}>{chu}</b>;

const KE = { borderTop: '0.25mm solid #000', margin: '0.5mm 0' };

function Tem({ t }) {
  // TEM-LY-2 (chủ quán duyệt 02.01.2027): số đơn + "Ly 2/3" · khách, cách nhận, ngày giờ · món · ghi chú gạch chân · topping · dòng cuối. Chật thì xepTem gộp / bỏ dòng cuối / thu chữ
  const { so, co, gop, chan, thu } = xepTem(t);
  const b = (pt) => ({ fontSize: `${pt}pt`, fontWeight: 'bold', overflowWrap: 'anywhere' });
  return (
    <div className="trang" style={{ ...chuKieu, width: `${t.rong}mm`, height: `${t.cao - CHUA_MEP_TEM_MM}mm`, padding: '0.8mm 1.5mm', fontSize: `${co.phu}pt`, lineHeight: GIAN_DONG, pageBreakAfter: 'always' }}><div style={{ height: '100%', display: 'flex', flexDirection: 'column', ...(thu < 1 ? { zoom: thu } : {}) }}>
      {t.dau && <div style={{ ...b(7), textAlign: 'center' }}>{t.dau}</div>}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', whiteSpace: 'nowrap' }}>
        <span style={b(so)}>#{t.ma}</span>
        <span style={b(10)}>{t.ly}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1mm' }}>
        <b>{dongKhach({ ...t, soNoiBo: null })}{t.soNoiBo && <> · <span className="so-noi-bo">{t.soNoiBo}</span></>}</b>
        <span style={{ whiteSpace: 'nowrap' }}>{[t.ngay, t.gio].filter(Boolean).join(' ')}</span>
      </div>
      <div style={KE} />
      <div style={b(co.ten)}>{t.ten}</div>
      {t.combo && <div style={{ fontSize: '6pt' }}>{t.combo}</div>}{/* COMBO-1b: chữ nhỏ tên combo */}
      {t.ghiChu && <div style={{ ...b(co.ghi), textDecoration: 'underline', whiteSpace: 'pre-line' }}>{t.ghiChu}</div>}
      {t.topping?.length > 0 && (gop ? [gopTopping(t.topping)] : t.topping).map((x) => <div key={x} style={b(co.tp)}>{x}</div>)}{/* TOPPING-1: "+ Nếp cẩm x2" */}
      {t.inLai && <div style={{ fontSize: '7pt' }}>{nhanInLai(t.chuInLai)}</div>}
      {chan && <div style={{ marginTop: 'auto', fontSize: '6.5pt', textAlign: 'center' }}><div style={KE} />{t.chan}</div>}
    </div></div>
  );
}

function PhieuPhaChe({ p, kho }) {
  return (
    <div className="trang" style={{ ...chuKieu, width: kho === '58mm' ? '52mm' : '72mm', padding: '2mm', fontSize: '11pt', pageBreakAfter: 'always' }}>
      {p.dai && <div style={{ textAlign: 'center', fontWeight: 'bold', border: '1px solid #000', marginBottom: '1mm' }}>{p.dai}</div>}
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '13pt' }}>PHIẾU PHA CHẾ{p.inLai && nhanInLai(p.lan ? `IN LẠI · LẦN ${p.lan}` : undefined)}</div>
      <div style={{ textAlign: 'center', borderBottom: '1px dashed #000', paddingBottom: '1.5mm', marginBottom: '1.5mm' }}>{p.ma} · {p.gio}
        {p.soNoiBo && <div className="so-noi-bo" style={{ fontSize: '8pt' }}>{p.soNoiBo}</div>}</div>
      {p.dong.map((d, i) => (
        <div key={i} style={{ marginBottom: '1mm' }}>
          <b>{d.sl} × {d.ten}</b>{d.combo && <small> ({d.combo})</small>}{(d.topping || []).map((x) => <div key={x} style={{ paddingLeft: '4mm' }}>{x}</div>)}{d.ghiChu &&<div style={{ paddingLeft: '4mm', whiteSpace: 'pre-line' }}>— {d.ghiChu}</div>}
        </div>
      ))}
      {p.chan && <div style={{ textAlign: 'center', borderTop: '1px dashed #000', paddingTop: '1.5mm', marginTop: '1.5mm' }}>{p.chan}</div>}
    </div>
  );
}

/** Các trang của một việc tem / phiếu. `cha` gắn ref vào khối cần lấy innerHTML để in. */
export function VungTrang({ viec, cha }) {
  return (
    <div ref={cha}>
      {viec.trang.map((t, i) => (viec.loai === 'tem' ? <Tem key={i} t={t} /> : <PhieuPhaChe key={i} p={t} kho={viec.kho} />))}
    </div>
  );
}

// ─── Đưa ra hộp in ───────────────────────────────────────────────────────
/** Tài liệu in cho tem / phiếu: lấy innerHTML của VungTrang, khổ giấy theo `kho`. */
export function taiLieuIn(tieuDe, than, kho) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${tieuDe}</title><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    .trang { border: none !important; }
    .trang:last-child { page-break-after: auto !important; }
    @page { size: ${KHO_GIAY[kho] || khoGiayTem(kho) || 'auto'}; margin: ${khoGiayTem(kho) ? '0' : '2mm'}; }
  </style></head><body>${than}</body></html>`;
}

/** In một tài liệu HTML bằng iframe ẩn (không bị chặn popup như window.open sau khi hộp in trước đóng). Xong khi hộp in đóng. */
export function inQuaIframe(taiLieu) {
  return new Promise((xong, loi) => {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(f);
    const dep = () => { f.remove(); xong(); };
    try {
      const w = f.contentWindow;
      w.document.open();
      w.document.write(taiLieu);
      w.document.close();
      const anh = Array.from(w.document.querySelectorAll('img'))
        .map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; })));
      Promise.all(anh).then(() => new Promise((r) => setTimeout(r, 300))).then(() => {
        w.onafterprint = dep;
        w.focus();
        w.print();
        setTimeout(dep, 60000);   // trình duyệt không báo afterprint → không treo chuỗi in
      }).catch((e) => { f.remove(); loi(e); });
    } catch (e) { f.remove(); loi(e); }
  });
}

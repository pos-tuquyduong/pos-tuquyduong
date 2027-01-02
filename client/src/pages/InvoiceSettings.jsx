/**
 * InvoiceSettings.jsx - Trang cài đặt hóa đơn
 * UI 2 cột: Tùy chỉnh bên trái + Preview realtime bên phải
 *
 * FIX 1: Sub-components BÊN NGOÀI để tránh mất focus khi gõ
 * FIX 2: STALE-WHILE-REVALIDATE pattern - 1 API duy nhất + cache
 *
 * ┌─────────────────────────────────────────────────────────┐
 * │ Có cache? → Hiển thị NGAY (0ms), API update ngầm       │
 * │ Không cache? → Hiện loading, chờ API                   │
 * │ Kết quả: Trang mở tức thì như app native!              │
 * └─────────────────────────────────────────────────────────┘
 */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Save, RotateCcw, ChevronDown, ChevronRight, AlignLeft, AlignCenter, AlignRight, AlignJustify, Upload, Trash2, Eye, Settings, FileText, TriangleAlert, Printer, Pencil } from "lucide-react";
import InvoicePreview, { HoaDonTo } from "../components/InvoicePreview";
import NutLui from "../components/NutLui";   // GIAO-DIEN-5
import TieuDeMan from "../components/TieuDeMan";
import { VungTrang, useNhomTheoMa } from "../components/InPhieu";
import { getLogo } from "../utils/logoCache";
import { api as apiChung, fetchCoHan, logoApi } from "../utils/api";   // HAN-CHO-1: lời gọi có hạn · LOGO-TAI-1: tải / xoá logo có hạn, qua api.js
import { taiLogo } from "../utils/thuNhoAnh";   // LOGO-TAI-1: thu nhỏ ở máy + tải, không bao giờ im lặng
import ThuLai from "../components/ThuLai";
import { BamXemAnh, NutTaiAnh } from "../components/XemAnh";   // ANH-XEM-1: bấm logo = xem to + Tải ảnh về
import { baoXong, baoLoi, baoLoiTu } from "../components/thongBaoKho.js";   // BAO-1a
import {
  KHOA_BO_IN, LOAI_IN, NHAN_LOAI, NHAN_NHOM, KHO_BILL, KHO_PHIEU, SO_BAN_TOI_DA, KHO_TEM_HAN,
  DON_MAU, NHOM_MAU, KEM_MAU, docBoIn, dungBoIn, khoHoaDon, kiemKhoTem, kiemGioNgon, soGioNgon,
} from "../utils/inPhieu";
import {
  NHOM_CHU, KHONG_AN, CHU_MAC_DINH, chuMacDinhCuaQuan, GIOI_HAN_CHU, GIOI_HAN_TEM, gioiHanChu, KHOA_DIA_CHI_KH, KHOA_SO_TO,
  MAU_XEM_TRUOC, CAU_NHAC_TEM, caiDatTuChuDangSua, khoaChuGhiKhiReset, docChu, soToTuCaiDat, demChu, dungHoaDon,
} from "../utils/hoaDon";

// ═══════════════════════════════════════════════════════════════════════════
// DEFAULT CONFIG
// ═══════════════════════════════════════════════════════════════════════════
const DEFAULT_CONFIG = {
  text: {
    store_name: "TỨ QUÝ ĐƯỜNG",
    slogan: "Sức khỏe từ thiên nhiên",
    address: "LK4-129 Trương Định, Tương Mai, HN",
    phone: "024 2245 5565",
    email: "",
    thank_you: "Cảm ơn quý khách!",
    policy: "Đổi trả trong 24h",
  },
  show: {
    logo: true,
    store_name: true,
    slogan: true,
    address: true,
    phone: true,
    email: false,
    invoice_number: true,
    order_code: true,
    datetime: true,
    staff: true,
    qr_code: true,
    customer_name: true,
    customer_phone: true,
    customer_address: true,
    customer_balance: true,
    customer_type: false,
    customer_note: false,
    col_stt: true,
    col_product_code: false,
    col_unit: false,
    col_price: true,
    discount_detail: true,
    shipping_fee: true,
    amount_words: false,
    payment_checkbox: true,
    sig_seller: true,
    sig_shipper: true,
    sig_customer: true,
    thank_you: true,
    policy: true,
  },
  align: {
    header: "center",
    order_info: "justify",
    customer: "left",
    totals: "right",
    signatures: "justify",
    footer: "center",
  },
};

const PRESETS = {
  basic: {
    name: "Cơ bản",
    show: {
      logo: true,
      store_name: true,
      slogan: false,
      address: true,
      phone: true,
      email: false,
      invoice_number: true,
      order_code: false,
      datetime: true,
      staff: true,
      qr_code: false,
      customer_name: true,
      customer_phone: true,
      customer_address: false,
      customer_balance: false,
      customer_type: false,
      customer_note: false,
      col_stt: false,
      col_product_code: false,
      col_unit: false,
      col_price: true,
      discount_detail: false,
      shipping_fee: true,
      amount_words: false,
      payment_checkbox: false,
      sig_seller: false,
      sig_shipper: false,
      sig_customer: false,
      thank_you: true,
      policy: false,
    },
  },
  full: {
    name: "Đầy đủ",
    show: {
      logo: true,
      store_name: true,
      slogan: true,
      address: true,
      phone: true,
      email: false,
      invoice_number: true,
      order_code: true,
      datetime: true,
      staff: true,
      qr_code: true,
      customer_name: true,
      customer_phone: true,
      customer_address: true,
      customer_balance: true,
      customer_type: false,
      customer_note: true,
      col_stt: true,
      col_product_code: false,
      col_unit: false,
      col_price: true,
      discount_detail: true,
      shipping_fee: true,
      amount_words: true,
      payment_checkbox: true,
      sig_seller: true,
      sig_shipper: true,
      sig_customer: true,
      thank_you: true,
      policy: true,
    },
  },
  delivery: {
    name: "Giao hàng",
    show: {
      logo: true,
      store_name: true,
      slogan: false,
      address: false,
      phone: true,
      email: false,
      invoice_number: true,
      order_code: true,
      datetime: true,
      staff: true,
      qr_code: true,
      customer_name: true,
      customer_phone: true,
      customer_address: true,
      customer_balance: false,
      customer_type: false,
      customer_note: true,
      col_stt: false,
      col_product_code: false,
      col_unit: false,
      col_price: true,
      discount_detail: true,
      shipping_fee: true,
      amount_words: false,
      payment_checkbox: true,
      sig_seller: true,
      sig_shipper: true,
      sig_customer: true,
      thank_you: true,
      policy: false,
    },
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// SUB-COMPONENTS (định nghĩa BÊN NGOÀI để tránh mất focus)
// ═══════════════════════════════════════════════════════════════════════════

// Alignment button
const AlignButton = ({ section, value, currentAlign, onUpdate }) => {
  const icons = {
    left: AlignLeft,
    center: AlignCenter,
    right: AlignRight,
    justify: AlignJustify,
  };
  const Icon = icons[value];
  const isActive = currentAlign === value;

  return (
    <button
      className={`align-btn ${isActive ? "active" : ""}`}
      onClick={() => onUpdate(section, value)}
      title={
        value === "justify"
          ? "Đều 2 bên"
          : value.charAt(0).toUpperCase() + value.slice(1)
      }
    >
      <Icon size={14} />
    </button>
  );
};

// Toggle field (chỉ toggle, không có input con)
const ToggleOnly = ({ field, label, checked, onToggle }) => (
  <div className="toggle-field">
    <label className="toggle-label">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(field)}
      />
      <span className="toggle-switch"></span>
      <span className="toggle-text">{label}</span>
    </label>
  </div>
);

// Toggle field với input text
const ToggleWithInput = ({
  field,
  label,
  checked,
  onToggle,
  textValue,
  onTextChange,
  placeholder,
  inputType = "text",
}) => (
  <div className="toggle-field">
    <label className="toggle-label">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(field)}
      />
      <span className="toggle-switch"></span>
      <span className="toggle-text">{label}</span>
    </label>
    {checked && (
      <div className="toggle-input">
        <input
          type={inputType}
          value={textValue}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>
    )}
  </div>
);

// Section header
const SectionHeader = ({
  id,
  title,
  alignable,
  expanded,
  onToggle,
  currentAlign,
  onAlignUpdate,
}) => (
  <div className="section-header" onClick={() => onToggle(id)}>
    <div className="section-title">
      {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      {/* IN-CHU-1: đuôi "— in trên bill" không gãy dòng; dấu cách trước "—" để NGOÀI span = chỗ xuống dòng khi hẹp (390 px, 4 nút căn) */}
      <span>{title.split(" — ")[0]}{title.includes(" — ") && <> <span style={{ whiteSpace: "nowrap" }}>— {title.split(" — ")[1]}</span></>}</span>
    </div>
    {alignable && expanded && (
      <div className="align-buttons" onClick={(e) => e.stopPropagation()}>
        <AlignButton
          section={id}
          value="left"
          currentAlign={currentAlign}
          onUpdate={onAlignUpdate}
        />
        <AlignButton
          section={id}
          value="center"
          currentAlign={currentAlign}
          onUpdate={onAlignUpdate}
        />
        <AlignButton
          section={id}
          value="right"
          currentAlign={currentAlign}
          onUpdate={onAlignUpdate}
        />
        {(id === "order_info" || id === "signatures") && (
          <AlignButton
            section={id}
            value="justify"
            currentAlign={currentAlign}
            onUpdate={onAlignUpdate}
          />
        )}
      </div>
    )}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════
// API - 1 API DUY NHẤT + TIMEOUT (pattern giống Customers/Orders)
// ═══════════════════════════════════════════════════════════════════════════
const CACHE_KEY = "pos_invoice_settings_cache";

const api = {
  // Load TẤT CẢ settings trong 1 call
  loadAll: async () => {
    const token = localStorage.getItem("pos_token");
    // HAN-CHO-1: hạn chờ do fetchCoHan lo (20 s, QUA_HAN). Bỏ hạn riêng 10 s — nó cắt TRƯỚC 503 KHO_MAT_KET_NOI của máy chủ (kho quá hạn ≤ 18,2 s — KHO-CHAM-1) và mất mã lỗi.
    const res = await fetchCoHan("/api/pos/settings", { headers: { Authorization: "Bearer " + token } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || `HTTP ${res.status}`), { code: data.code });
    return data;
  },

  saveConfig: async (config, boIn, chuHd) => {
    const token = localStorage.getItem("pos_token");
    const res = await fetchCoHan("/api/pos/settings", {
      method: "PUT",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // boIn null = chưa nạp được từ máy chủ → KHÔNG gửi khoá này (tránh ghi đè cài đặt đã lưu bằng mặc định)
        // KHO-IN-1: khổ hoá đơn khách MỘT nguồn = boIn.bill.kho; invoice_default_size (khoá lệnh in đọc khi chưa có bộ in lưu) ghi cùng giá trị
        settings: { invoice_config: JSON.stringify(config), ...(boIn ? { [KHOA_BO_IN]: JSON.stringify(boIn), invoice_default_size: khoHoaDon(boIn.bill.kho) } : {}), ...(chuHd || {}) },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// HD-1 — KHỐI "CHỮ TRÊN HOÁ ĐƠN & TEM" (ngoài component chính: tránh mất focus)
// Chữ = invoice_chu_<khoá>, ẩn = invoice_an_<khoá>; KHÔNG sửa được số tiền / điểm / số bill; mục trong KHONG_AN không ẩn được.
// ═══════════════════════════════════════════════════════════════════════════
function chuHdThanhCaiDat(c) {
  const out = { [KHOA_SO_TO]: String(c.soTo), [KHOA_DIA_CHI_KH]: c.khUrl.trim() };
  for (const k of Object.keys(CHU_MAC_DINH)) {
    if (c.daSua.includes(k)) out[`invoice_chu_${k}`] = c.chu[k];
    if (!KHONG_AN.includes(k)) out[`invoice_an_${k}`] = c.an[k] ? "true" : "false";
  }
  return out;
}

/**
 * TEM-LY-2 — phần riêng của nhóm "Tem ly": số giờ dùng ngon từng nhóm món (lưu trong bộ in, `gio_ngon`) + xem thử tem bằng đúng mẫu in.
 * Nhóm lấy từ GET /products/nhom; nhóm cố định (Topping) và nhóm không in tem thì không hỏi giờ.
 */
function TemLyCaiDat({ boIn, setBoIn, caiDatChu }) {
  const [nhom, setNhom] = useState(null);
  const [loi, setLoi] = useState(null);
  const tai = () => { setLoi(null); apiChung.get("/products/nhom").then((r) => setNhom((r.data || []).filter((g) => !g.co_dinh))).catch(setLoi); };
  useEffect(tai, []);
  const ds = (nhom || []).filter((g) => !boIn.khong_pha.includes(g.ma));
  const gio = boIn.gio_ngon || {};
  const loiGio = kiemGioNgon(gio);
  const mau = ds.find((g) => soGioNgon(gio[g.ma])) || ds[0];   // tem mẫu thuộc nhóm đã có giờ để thấy câu nhắc
  const viec = dungBoIn(DON_MAU, { ...caiDatChu, [KHOA_BO_IN]: JSON.stringify(boIn) }, { nhomTheoMa: mau ? Object.fromEntries(Object.keys(NHOM_MAU).map((m) => [m, mau.ma])) : {}, loai: ["tem"], kem: KEM_MAU })[0];
  return (
    <div style={{ padding: "0.35rem 0" }}>
      <div><b>Dùng ngon trong bao lâu</b> (giờ). Nhóm để trống thì tem không in câu nhắc.</div>
      {loi && <ThuLai loi={loi} onThuLai={tai} />}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "0.35rem 0" }}>
        {ds.map((g) => (
          <label key={g.ma} style={{ display: "flex", alignItems: "center", gap: 6 }}>{g.ten}
            <input inputMode="decimal" maxLength={4} style={{ width: "4rem", minHeight: 40 }} aria-label={`Giờ dùng ngon ${g.ten}`} value={String(gio[g.ma] ?? "").replace(".", ",")}
              onChange={(e) => setBoIn((b) => ({ ...b, gio_ngon: { ...b.gio_ngon, [g.ma]: e.target.value } }))} />
          </label>
        ))}
      </div>
      {loiGio && <div style={{ color: "var(--do)", fontSize: 13 }}>{loiGio}</div>}
      <small>Dòng cuối tem để trống thì in "{CAU_NHAC_TEM.replace("{gio}", "N")}" cho nhóm đã gõ giờ. Tự viết câu khác: gõ {"{gio}"} vào chỗ số giờ; câu không có {"{gio}"} thì in trên mọi tem.</small>
      {viec && <div style={{ zoom: 1.6, display: "inline-block", boxShadow: "0 0 4px #888", marginTop: 6 }}><VungTrang viec={{ ...viec, trang: viec.trang.slice(0, 1) }} cha={null} /></div>}
    </div>
  );
}

function ChuHoaDon({ c, setC, caiDat, size, boIn, setBoIn }) {
  const [mau, setMau] = useState("quen");
  const [lien, setLien] = useState("khach");
  const sua = (k, v) => setC((x) => ({ ...x, chu: { ...x.chu, [k]: v }, daSua: x.daSua.includes(k) ? x.daSua : [...x.daSua, k] }));
  const an = (k) => setC((x) => ({ ...x, an: { ...x.an, [k]: !x.an[k] } }));
  const settings = caiDatTuChuDangSua(caiDat, c);
  const mauDangXem = MAU_XEM_TRUOC.find((m) => m.khoa === mau) || MAU_XEM_TRUOC[0];
  const to = dungHoaDon(mauDangXem.hd, settings, { lien, inLai: mauDangXem.inLai });
  const coQuaDai = NHOM_CHU.some((n) => n[1].some(([k]) => demChu(c.chu[k], gioiHanChu(k)).qua));
  const chip = (on) => ({ minHeight: 36, padding: "0 12px", borderRadius: 18, border: "1px solid " + (on ? "var(--primary)" : "var(--vien)"), background: on ? "var(--primary)" : "#fff", color: on ? "#fff" : "var(--chu)", cursor: "pointer" });
  return (
    <div className="section" style={{ padding: "0.75rem 1rem" }}>
      <b><FileText className="ic" size="1em" /> Chữ trên hoá đơn &amp; tem</b>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center", padding: "0.35rem 0" }}>
        <label>Số tờ mỗi lần in{" "}
          <select value={c.soTo} onChange={(e) => setC((x) => ({ ...x, soTo: Number(e.target.value) }))}>
            <option value={2}>2 tờ (giao khách + lưu quầy)</option>
            <option value={1}>1 tờ</option>
          </select>
        </label>
      </div>
      <label style={{ display: "block", padding: "0.35rem 0" }}>Địa chỉ đăng ký App KH (in thành QR; {"{ma}"} = mã nhận điểm của khách lẻ){" "}
        <input style={{ width: "100%" }} value={c.khUrl} placeholder="https://<địa-chỉ-app>/?ma={ma}" onChange={(e) => setC((x) => ({ ...x, khUrl: e.target.value }))} />
      </label>
      {!c.khUrl.trim() && <div style={{ color: "var(--do)", fontSize: 13 }}><TriangleAlert className="ic" size="1em" /> Chưa có địa chỉ App KH — hoá đơn sẽ KHÔNG in QR đăng ký.</div>}
      {coQuaDai && <div style={{ color: "var(--do)", fontSize: 13, fontWeight: 700 }}><TriangleAlert className="ic" size="1em" /> Có dòng quá {GIOI_HAN_CHU} ký tự (tem: {GIOI_HAN_TEM}) — giấy 58 mm sẽ bị cắt / xuống dòng.</div>}
      {NHOM_CHU.map(([ten, dong]) => (
        <details key={ten} style={{ margin: "0.4rem 0" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>{ten}</summary>
          {dong.map(([k, nhan]) => {
            const gh = gioiHanChu(k);
            const dem = demChu(c.chu[k], gh);
            return (
              <div key={k} style={{ display: "flex", gap: 8, alignItems: "center", padding: "3px 0", flexWrap: "wrap" }}>
                <span style={{ minWidth: 150 }}>{nhan}</span>
                <input style={{ flex: 1, minWidth: 160 }} value={c.chu[k]} placeholder={k === "tem_chan" ? CAU_NHAC_TEM : undefined} onChange={(e) => sua(k, e.target.value)} />
                <span style={{ fontSize: 11, color: dem.qua ? "var(--do)" : "var(--phu)", fontWeight: dem.qua ? 700 : 400 }}>{dem.dai}{Number.isFinite(gh) ? `/${gh}` : ""}</span>
                {KHONG_AN.includes(k)
                  ? <span style={{ fontSize: 11, color: "var(--phu)", minWidth: 84 }}>luôn hiện</span>
                  : <button type="button" style={chip(!c.an[k])} onClick={() => an(k)}>{c.an[k] ? "Đang ẩn" : "Hiện"}</button>}
              </div>
            );
          })}
          {ten === "Tem ly" && <TemLyCaiDat boIn={boIn} setBoIn={setBoIn} caiDatChu={settings} />}
        </details>
      ))}
      <small>Chữ tự điền: {"{ten_khach} {hang} {phan_tram} {diem} {gio} {lan}"} (mỗi dòng dùng được những chữ hợp với nó). Số tiền, điểm, số bill do máy chủ tính — không sửa ở đây.</small>
      <div style={{ display: "flex", gap: 8, margin: "0.5rem 0", flexWrap: "wrap" }}>
        {MAU_XEM_TRUOC.map((m) => <button key={m.khoa} type="button" style={chip(mau === m.khoa)} onClick={() => setMau(m.khoa)}>{m.nhan}</button>)}
        <button type="button" style={chip(lien === "khach")} onClick={() => setLien("khach")}>Tờ khách</button>
        <button type="button" style={chip(lien === "luu")} onClick={() => setLien("luu")}>Tờ lưu</button>
      </div>
      <div style={{ background: "#e5e7eb", padding: 8, display: "flex", justifyContent: "center", overflow: "auto" }}>
        <HoaDonTo to={to} size={size} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// P16 — KHỐI "BỘ IN SAU THANH TOÁN" (ngoài component chính: tránh mất focus)
// ═══════════════════════════════════════════════════════════════════════════
const KHO_THEO_LOAI = { bill: KHO_BILL, pha_che: KHO_PHIEU };   // tem: khổ cài bằng ba ô số (TRAM-IN-TEM-1), không chọn từ danh sách
const O_KHO_TEM = [['rong', 'rộng'], ['cao', 'cao'], ['khe', 'khe']];

function BoInCaiDat({ boIn, setBoIn, xemBill, caiDatChu }) {
  const [xem, setXem] = useState(null);
  const [xemInLai, setXemInLai] = useState(false);
  const { nhomTheoMa } = useNhomTheoMa();
  const dsNhom = [...new Set(Object.values(nhomTheoMa))];
  const sua = (loai, kv) => setBoIn((b) => ({ ...b, [loai]: { ...b[loai], ...kv } }));
  const viec = xem && xem !== "bill"
    ? dungBoIn(DON_MAU, { ...caiDatChu, [KHOA_BO_IN]: JSON.stringify(boIn) }, { nhomTheoMa: NHOM_MAU, loai: [xem], inLai: xemInLai, kem: KEM_MAU })[0] : null;
  const dong = { display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap", padding: "0.35rem 0" };
  return (
    <div className="section" style={{ padding: "0.75rem 1rem" }}>
      <b><Printer className="ic" size="1em" /> Bộ in sau thanh toán</b>{" "}
      <Link to="/tram-in" style={{ fontSize: 13 }}>Trạm in (in thẳng ra máy, hàng đợi in) →</Link>
      {LOAI_IN.map((l) => (
        <div key={l} style={dong}>
          <label style={{ minWidth: "9rem" }}>
            <input type="checkbox" checked={boIn[l].bat} onChange={(e) => sua(l, { bat: e.target.checked })} /> {NHAN_LOAI[l]}
          </label>
          <label>Số bản{" "}
            <select value={boIn[l].ban} onChange={(e) => sua(l, { ban: Number(e.target.value) })}>
              {Array.from({ length: SO_BAN_TOI_DA }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
            </select>
          </label>
          {l === "tem" ? (
            <span>Khổ tem:{" "}
              {O_KHO_TEM.map(([k, nhan]) => (
                <label key={k} style={{ marginRight: "0.5rem" }}>{nhan}{" "}
                  <input type="number" inputMode="numeric" step={1} min={KHO_TEM_HAN[k][0]} max={KHO_TEM_HAN[k][1]} value={boIn.tem[k]}
                    onChange={(e) => sua("tem", { [k]: e.target.value })} style={{ width: "4rem" }} /> mm
                </label>
              ))}
            </span>
          ) : (
            <label>Khổ{" "}
              <select value={boIn[l].kho} onChange={(e) => sua(l, { kho: e.target.value })}>
                {KHO_THEO_LOAI[l].map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
          )}
          <button type="button" className="btn btn-outline" onClick={() => { setXem(xem === l ? null : l); if (l === "bill") xemBill(); }}>
            <Eye size={14} /> Xem trước
          </button>
        </div>
      ))}
      {dsNhom.length > 0 && (
        <div style={dong}>
          <span>Nhóm món là đồ uống pha (in tem + phiếu pha chế):</span>
          {dsNhom.map((g) => (
            <label key={g}>
              <input type="checkbox" checked={!boIn.khong_pha.includes(g)}
                onChange={(e) => setBoIn((b) => ({ ...b, khong_pha: e.target.checked ? b.khong_pha.filter((x) => x !== g) : [...b.khong_pha, g] }))} /> {NHAN_NHOM[g] || g}
            </label>
          ))}
        </div>
      )}
      <label style={dong}>
        <input type="checkbox" checked={boIn.tu_mo} onChange={(e) => setBoIn((b) => ({ ...b, tu_mo: e.target.checked }))} /> Tự mở in sau thanh toán
      </label>
      {xem === "bill" && <small>Bill: xem ở khung xem trước bên phải.</small>}
      {xem && xem !== "bill" && (
        <label style={dong}><input type="checkbox" checked={xemInLai} onChange={(e) => setXemInLai(e.target.checked)} /> Xem dạng IN LẠI</label>
      )}
      {viec && (
        <div style={{ zoom: 2, display: "inline-block", boxShadow: "0 0 4px #888" }}>
          <VungTrang viec={viec} cha={null} />
        </div>
      )}
      {xem && xem !== "bill" && !viec && <small>Loại này đang không có gì để in với đơn mẫu (kiểm tra nhóm món).</small>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export default function InvoiceSettings() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [boIn, setBoIn] = useState(() => docBoIn({}));   // P16: bộ in sau thanh toán
  const [boInDaNap, setBoInDaNap] = useState(false);     // chỉ true khi đã đọc được từ máy chủ (không có bản nháp trong cache)
  const [chuHd, setChuHd] = useState(() => ({ ...docChu({}), soTo: soToTuCaiDat({}), khUrl: "", daSua: [] }));   // HD-1
  const [chuHdDaNap, setChuHdDaNap] = useState(false);
  const [caiDatTho, setCaiDatTho] = useState({});
  const [logo, setLogo] = useState("");
  const [loading, setLoading] = useState(true);
  const [loiTai, setLoiTai] = useState(null);   // HAN-CHO-1: tải lần đầu hỏng (không bộ nhớ tạm) → Thử lại, KHÔNG mở trình sửa bằng mặc định
  const [saving, setSaving] = useState(false);
  const [dangTaiLogo, setDangTaiLogo] = useState(false);   // LOGO-TAI-1: khoá nút tải lúc đang gửi
  const [loiLogo, setLoiLogo] = useState(null);   // LOGO-TAI-1: { lyDo, file, anh } — hộp lỗi + "Thử lại"
  const [previewSize, setPreviewSize] = useState("80mm");
  const [expandedSections, setExpandedSections] = useState({
    header: true,
    order_info: true,
    customer: true,
    products: true,
    totals: true,
    signatures: true,
    footer: true,
  });
  const [activePreset, setActivePreset] = useState("custom");

  // ═══════════════════════════════════════════════════════════════════════════
  // STALE-WHILE-REVALIDATE: Có cache → hiện ngay, API chạy ngầm
  // ═══════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    let hasCache = false;
    setLoiTai(null);

    // Bước 1: Load từ cache NGAY LẬP TỨC (0ms)
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const { config: cachedConfig, logo: cachedLogo } = JSON.parse(cached);
        if (cachedConfig) {
          setConfig((prev) => mergeConfig(prev, cachedConfig));
          hasCache = true;
        }
        if (cachedLogo) setLogo(cachedLogo);
      }
    } catch (e) {
      console.warn("Cache read error:", e);
    }

    // Bước 2: Chỉ hiện loading nếu KHÔNG có cache
    if (!hasCache) {
      setLoading(true);
    }

    // Bước 3: Load từ API (chạy ngầm nếu có cache)
    try {
      const result = await api.loadAll();

      if (result.success && result.data) {
        const settings = result.data;

        // Parse invoice_config
        let newConfig = DEFAULT_CONFIG;
        if (settings.invoice_config) {
          try {
            const parsed = JSON.parse(settings.invoice_config);
            newConfig = mergeConfig(DEFAULT_CONFIG, parsed);
          } catch (e) {
            console.warn("Parse config error:", e);
          }
        }
        setConfig(newConfig);
        setBoIn(docBoIn(settings));
        setBoInDaNap(true);
        setChuHd({ ...docChu(settings), soTo: soToTuCaiDat(settings), khUrl: String(settings[KHOA_DIA_CHI_KH] || ""), daSua: [] });
        setCaiDatTho(settings);
        setChuHdDaNap(true);

        // Logo: dùng shared helper (cache-first, chỉ gọi API nếu cache trống)
        const newLogo = await getLogo();
        if (newLogo) setLogo(newLogo);

        // Save to cache
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
              config: newConfig,
              logo: newLogo,
              timestamp: Date.now(),
            }),
          );
        } catch (e) { console.warn('Không lưu được cache cấu hình hoá đơn sau khi tải (localStorage đầy/chặn, bỏ qua):', e); }
      }
    } catch (err) {
      console.error("Load settings error:", err);
      if (!hasCache) {
        setLoiTai(err);
        baoLoiTu("tải cài đặt hóa đơn", err);
      }
    } finally {
      setLoading(false);
    }
  };

  const mergeConfig = (defaults, loaded) => ({
    ...defaults,
    ...loaded,
    text: { ...defaults.text, ...(loaded.text || {}) },
    show: { ...defaults.show, ...(loaded.show || {}) },
    align: { ...defaults.align, ...(loaded.align || {}) },
  });

  const handleSave = async () => {
    const loiKhoTem = boInDaNap ? kiemKhoTem(boIn.tem) : null;   // TRAM-IN-TEM-1: khổ tem sai → báo lời, không gửi gì
    if (loiKhoTem) { baoLoi("Chưa lưu được", loiKhoTem); return; }
    const loiGio = boInDaNap ? kiemGioNgon(Object.fromEntries(Object.entries(boIn.gio_ngon || {}).filter(([g]) => !boIn.khong_pha.includes(g)))) : null;   // TEM-LY-2
    if (loiGio) { baoLoi("Chưa lưu được", loiGio); return; }
    setSaving(true);
    try {
      const boInLuu = boInDaNap ? { ...boIn, tem: { ...boIn.tem, rong: Number(boIn.tem.rong), cao: Number(boIn.tem.cao), khe: Number(boIn.tem.khe) },
        gio_ngon: Object.fromEntries(Object.entries(boIn.gio_ngon || {}).map(([g, v]) => [g, soGioNgon(v)]).filter(([, v]) => v)) } : null;   // ô nhập giữ chuỗi → lưu số
      await api.saveConfig(config, boInLuu, chuHdDaNap ? chuHdThanhCaiDat(chuHd) : null);
      // Update cache
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            config,
            logo,
            timestamp: Date.now(),
          }),
        );
      } catch (e) { console.warn('Không lưu được cache sau khi lưu cài đặt (đã lưu server thành công, chỉ cache lỗi):', e); }
      baoXong("Đã lưu cài đặt hóa đơn");
    } catch (err) {
      baoLoiTu("lưu cài đặt hóa đơn", err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm("Bạn có chắc muốn reset về mặc định?")) {
      setConfig(DEFAULT_CONFIG);
      setBoIn(docBoIn({}));
      // Tên quán + địa chỉ/SĐT mặc định là của quán (store_*), không phải hằng số: reset không được xoá địa chỉ / đè tên quán
      setChuHd({ chu: chuMacDinhCuaQuan(caiDatTho), an: Object.fromEntries(Object.keys(CHU_MAC_DINH).map((k) => [k, false])), soTo: soToTuCaiDat({}), khUrl: chuHd.khUrl, daSua: khoaChuGhiKhiReset(caiDatTho) });
      setActivePreset("custom");
      baoXong('Đã reset về mặc định. Nhấn "Lưu cài đặt" để áp dụng.');
    }
  };

  const applyPreset = (key) => {
    if (key === "custom") {
      setActivePreset("custom");
      return;
    }
    const preset = PRESETS[key];
    if (preset) {
      setConfig((prev) => ({
        ...prev,
        show: { ...prev.show, ...preset.show },
      }));
      setActivePreset(key);
      baoXong(`Đã áp dụng mẫu "${preset.name}". Nhấn Lưu để áp dụng.`);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleShow = (field) => {
    setConfig((prev) => ({
      ...prev,
      show: { ...prev.show, [field]: !prev.show[field] },
    }));
    setActivePreset("custom");
  };

  const updateText = (field, value) => {
    setConfig((prev) => ({ ...prev, text: { ...prev.text, [field]: value } }));
  };

  const updateAlign = (section, value) => {
    setConfig((prev) => ({
      ...prev,
      align: { ...prev.align, [section]: value },
    }));
  };

  // LOGO-TAI-1: thu nhỏ ở máy rồi gửi (có hạn 20 giây). Xong → hiện ngay ảnh đã thu nhỏ; lỗi → hộp lỗi + "Thử lại" (gửi lại đúng ảnh đã thu nhỏ).
  const taiLogoLen = async (file, anh) => {
    setDangTaiLogo(true);
    setLoiLogo(null);
    try {
      const r = await taiLogo(file, { gui: (blob) => logoApi.tai(blob), anh });
      if (!r.ok) {
        setLoiLogo({ lyDo: r.lyDo, file, anh: r.blob ? { blob: r.blob, dataUrl: r.dataUrl } : null });
        baoLoi("Chưa tải logo được", r.lyDo);
        return;
      }
      setLogo(r.dataUrl);
      // Cập nhật cache NGAY để Orders / màn Bán hàng dùng được
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ config, logo: r.dataUrl, timestamp: Date.now() }));
      } catch (ce) { console.warn('Không lưu được cache logo sau khi upload (đã lưu server thành công, chỉ cache lỗi):', ce); }
      baoXong("Đã tải logo lên");
    } catch (err) {
      baoLoiTu("tải logo lên", err);   // taiLogo không ném; chỉ còn lỗi bất ngờ ở bước hiện ảnh / ghi cache — vẫn không im lặng
    } finally {
      setDangTaiLogo(false);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (file) taiLogoLen(file);
  };

  if (loading) {
    return (
      <div className="invoice-settings">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Đang tải cài đặt...</p>
        </div>
        <style>{`
          .invoice-settings { padding: 1rem; }
          .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 50vh; gap: 1rem; }
          .spinner { width: 40px; height: 40px; border: 3px solid var(--vien); border-top-color: var(--primary); border-radius: 50%; animation: spin 1s linear infinite; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }
  if (loiTai) return <div className="invoice-settings"><ThuLai loi={loiTai} onThuLai={loadConfig} /></div>;

  return (
    <div className="invoice-settings">
      {/* Header */}
      <div className="settings-header">
        <div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Cài đặt" /><TieuDeMan icon={Settings} ten="In bill & tem" /></div>
        <div className="header-actions">
          <button
            className="btn btn-outline"
            onClick={handleReset}
            disabled={saving}
          >
            <RotateCcw size={16} /> Reset
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={16} /> {saving ? "Đang lưu..." : "Lưu cài đặt"}
          </button>
        </div>
      </div>

      {/* Preset bar */}
      <div className="preset-bar">
        <span className="preset-label">Mẫu nhanh:</span>
        <div className="preset-buttons">
          {Object.entries(PRESETS).map(([key, preset]) => (
            <button
              key={key}
              className={`preset-btn ${activePreset === key ? "active" : ""}`}
              onClick={() => applyPreset(key)}
            >
              {preset.name}
            </button>
          ))}
          <button
            className={`preset-btn ${activePreset === "custom" ? "active" : ""}`}
            onClick={() => setActivePreset("custom")}
          >
            Tùy chỉnh
          </button>
        </div>
        <div className="size-selector">
          <span>Khổ mặc định:</span>
          <select
            disabled={!boInDaNap}   // chưa nạp được bộ in thì không sửa (lưu sẽ không gửi khổ, tránh báo "đã lưu" oan)
            value={khoHoaDon(boIn.bill.kho)}
            onChange={(e) =>
              setBoIn((b) => ({ ...b, bill: { ...b.bill, kho: e.target.value } }))
            }
          >
            <option value="58mm">58mm</option>
            <option value="80mm">80mm</option>
          </select>
        </div>
      </div>

      {/* Main content */}
      <div className="settings-content">
        {/* Left: Settings */}
        <div className="settings-panel">
          <h2><Pencil className="ic" size="1em" /> Tùy chỉnh</h2>

          <fieldset disabled={!boInDaNap} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
            <BoInCaiDat boIn={boIn} setBoIn={setBoIn} xemBill={() => setPreviewSize(boIn.bill.kho)} caiDatChu={caiDatTuChuDangSua(caiDatTho, chuHd)} />
          </fieldset>

          <fieldset disabled={!chuHdDaNap} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
            <ChuHoaDon c={chuHd} setC={setChuHd} caiDat={caiDatTho} size={boIn.bill.kho} boIn={boIn} setBoIn={setBoIn} />
          </fieldset>

          {/* Khối Đầu bill */}
          <div className="section">
            <SectionHeader
              id="header"
              title="Đầu bill — in trên bill"
              alignable
              expanded={expandedSections.header}
              onToggle={toggleSection}
              currentAlign={config.align.header}
              onAlignUpdate={updateAlign}
            />
            {expandedSections.header && (
              <div className="section-content">
                {/* Logo */}
                <div className="toggle-field logo-field">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={config.show.logo}
                      onChange={() => toggleShow("logo")}
                    />
                    <span className="toggle-switch"></span>
                    <span className="toggle-text">Logo</span>
                  </label>
                  {config.show.logo && (
                    <div className="logo-upload">
                      {logo ? (<>
                        <div className="logo-preview">
                          <BamXemAnh anh={logo} ten="Logo quán" tenTep="logo" layTep={apiChung.taiTep} style={{ width: "100%", height: "100%" }}><img src={logo} alt="Logo" /></BamXemAnh>
                          <button
                            className="btn-remove-logo"
                            onClick={async () => {
                              if (!confirm("Bạn có chắc muốn xóa logo?"))
                                return;
                              try {
                                await logoApi.xoa();
                                setLogo("");
                                // Xóa logo khỏi cache
                                try {
                                  const cached =
                                    localStorage.getItem(CACHE_KEY);
                                  const cacheData = cached
                                    ? JSON.parse(cached)
                                    : {};
                                  localStorage.setItem(
                                    CACHE_KEY,
                                    JSON.stringify({
                                      ...cacheData,
                                      logo: "",
                                      timestamp: Date.now(),
                                    }),
                                  );
                                } catch (ce) { console.warn('Không lưu được cache sau khi xoá logo (đã xoá server thành công, chỉ cache lỗi):', ce); }
                                baoXong("Đã xóa logo");
                              } catch (err) {
                                baoLoiTu("xóa logo", err);
                              }
                            }}
                            title="Xóa logo"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <NutTaiAnh anh={logo} tenTep="logo" layTep={apiChung.taiTep} nho />
                      </>) : (
                        <label className="upload-btn">
                          <Upload size={14} />
                          <span>{dangTaiLogo ? "Đang tải…" : "Upload"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={dangTaiLogo}
                            onChange={handleLogoUpload}
                            style={{ display: "none" }}
                          />
                        </label>
                      )}
                    </div>
                  )}
                  {config.show.logo && loiLogo && (
                    <div className="logo-loi" role="alert">
                      <span>{loiLogo.lyDo}</span>
                      {loiLogo.anh && <button type="button" className="upload-btn" disabled={dangTaiLogo} onClick={() => taiLogoLen(loiLogo.file, loiLogo.anh)}>Thử lại</button>}
                      <button type="button" className="upload-btn" onClick={() => setLoiLogo(null)}>Đóng</button>
                    </div>
                  )}
                </div>

                <ToggleWithInput
                  field="store_name"
                  label="Tên cửa hàng"
                  checked={config.show.store_name}
                  onToggle={toggleShow}
                  textValue={config.text.store_name}
                  onTextChange={(v) => updateText("store_name", v)}
                  placeholder="Tên cửa hàng"
                />
                <ToggleWithInput
                  field="slogan"
                  label="Slogan"
                  checked={config.show.slogan}
                  onToggle={toggleShow}
                  textValue={config.text.slogan}
                  onTextChange={(v) => updateText("slogan", v)}
                  placeholder="Slogan"
                />
                <ToggleWithInput
                  field="address"
                  label="Địa chỉ"
                  checked={config.show.address}
                  onToggle={toggleShow}
                  textValue={config.text.address}
                  onTextChange={(v) => updateText("address", v)}
                  placeholder="Địa chỉ"
                />
                <ToggleWithInput
                  field="phone"
                  label="Hotline"
                  checked={config.show.phone}
                  onToggle={toggleShow}
                  textValue={config.text.phone}
                  onTextChange={(v) => updateText("phone", v)}
                  placeholder="Số điện thoại"
                />
                <ToggleWithInput
                  field="email"
                  label="Email"
                  checked={config.show.email}
                  onToggle={toggleShow}
                  textValue={config.text.email}
                  onTextChange={(v) => updateText("email", v)}
                  placeholder="Email"
                  inputType="email"
                />
              </div>
            )}
          </div>

          {/* Khối Đơn hàng */}
          <div className="section">
            <SectionHeader
              id="order_info"
              title="Đơn hàng — in trên bill"
              alignable
              expanded={expandedSections.order_info}
              onToggle={toggleSection}
              currentAlign={config.align.order_info}
              onAlignUpdate={updateAlign}
            />
            {expandedSections.order_info && (
              <div className="section-content">
                <ToggleOnly
                  field="invoice_number"
                  label="Số hóa đơn"
                  checked={config.show.invoice_number}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="order_code"
                  label="Mã đơn hàng"
                  checked={config.show.order_code}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="datetime"
                  label="Ngày giờ"
                  checked={config.show.datetime}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="staff"
                  label="Nhân viên"
                  checked={config.show.staff}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="qr_code"
                  label="QR code tra cứu"
                  checked={config.show.qr_code}
                  onToggle={toggleShow}
                />
              </div>
            )}
          </div>

          {/* Khối Khách hàng */}
          <div className="section">
            <SectionHeader
              id="customer"
              title="Khách hàng — in trên bill"
              alignable
              expanded={expandedSections.customer}
              onToggle={toggleSection}
              currentAlign={config.align.customer}
              onAlignUpdate={updateAlign}
            />
            {expandedSections.customer && (
              <div className="section-content">
                <ToggleOnly
                  field="customer_name"
                  label="Tên khách"
                  checked={config.show.customer_name}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="customer_phone"
                  label="Số điện thoại"
                  checked={config.show.customer_phone}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="customer_address"
                  label="Địa chỉ giao hàng"
                  checked={config.show.customer_address}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="customer_balance"
                  label="Số dư tài khoản"
                  checked={config.show.customer_balance}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="customer_type"
                  label="Hạng Thành viên"
                  checked={config.show.customer_type}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="customer_note"
                  label="Ghi chú"
                  checked={config.show.customer_note}
                  onToggle={toggleShow}
                />
              </div>
            )}
          </div>

          {/* Khối Bảng món */}
          <div className="section">
            <SectionHeader
              id="products"
              title="Bảng món — in trên bill"
              expanded={expandedSections.products}
              onToggle={toggleSection}
            />
            {expandedSections.products && (
              <div className="section-content">
                <ToggleOnly
                  field="col_stt"
                  label="Cột STT"
                  checked={config.show.col_stt}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="col_product_code"
                  label="Cột mã SP"
                  checked={config.show.col_product_code}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="col_unit"
                  label="Cột đơn vị tính"
                  checked={config.show.col_unit}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="col_price"
                  label="Cột đơn giá"
                  checked={config.show.col_price}
                  onToggle={toggleShow}
                />
              </div>
            )}
          </div>

          {/* Khối Thanh toán */}
          <div className="section">
            <SectionHeader
              id="totals"
              title="Thanh toán — in trên bill"
              alignable
              expanded={expandedSections.totals}
              onToggle={toggleSection}
              currentAlign={config.align.totals}
              onAlignUpdate={updateAlign}
            />
            {expandedSections.totals && (
              <div className="section-content">
                <ToggleOnly
                  field="discount_detail"
                  label="Chi tiết chiết khấu"
                  checked={config.show.discount_detail}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="shipping_fee"
                  label="Phí giao hàng"
                  checked={config.show.shipping_fee}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="amount_words"
                  label="Số tiền bằng chữ"
                  checked={config.show.amount_words}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="payment_checkbox"
                  label="Checkbox xác nhận TT"
                  checked={config.show.payment_checkbox}
                  onToggle={toggleShow}
                />
              </div>
            )}
          </div>

          {/* Khối Chữ ký */}
          <div className="section">
            <SectionHeader
              id="signatures"
              title="Chữ ký — in trên bill"
              alignable
              expanded={expandedSections.signatures}
              onToggle={toggleSection}
              currentAlign={config.align.signatures}
              onAlignUpdate={updateAlign}
            />
            {expandedSections.signatures && (
              <div className="section-content">
                <ToggleOnly
                  field="sig_seller"
                  label="NV bán hàng"
                  checked={config.show.sig_seller}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="sig_shipper"
                  label="NV giao hàng"
                  checked={config.show.sig_shipper}
                  onToggle={toggleShow}
                />
                <ToggleOnly
                  field="sig_customer"
                  label="Khách hàng"
                  checked={config.show.sig_customer}
                  onToggle={toggleShow}
                />
              </div>
            )}
          </div>

          {/* Khối Cuối bill */}
          <div className="section">
            <SectionHeader
              id="footer"
              title="Cuối bill — in trên bill"
              alignable
              expanded={expandedSections.footer}
              onToggle={toggleSection}
              currentAlign={config.align.footer}
              onAlignUpdate={updateAlign}
            />
            {expandedSections.footer && (
              <div className="section-content">
                <ToggleWithInput
                  field="thank_you"
                  label="Lời cảm ơn"
                  checked={config.show.thank_you}
                  onToggle={toggleShow}
                  textValue={config.text.thank_you}
                  onTextChange={(v) => updateText("thank_you", v)}
                  placeholder="Lời cảm ơn"
                />
                <ToggleWithInput
                  field="policy"
                  label="Chính sách"
                  checked={config.show.policy}
                  onToggle={toggleShow}
                  textValue={config.text.policy}
                  onTextChange={(v) => updateText("policy", v)}
                  placeholder="Chính sách đổi trả"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Preview */}
        <div className="preview-panel">
          <div className="preview-header">
            <h2>
              <Eye size={18} /> Xem trước
            </h2>
            <div className="preview-size-buttons">
              {KHO_BILL.map((size) => (
                <button
                  key={size}
                  className={`size-btn ${previewSize === size ? "active" : ""}`}
                  onClick={() => setPreviewSize(size)}
                >
                  {size.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="preview-container">
            <InvoicePreview config={config} size={previewSize} logo={logo} />
          </div>
        </div>
      </div>

      <style>{`
        .invoice-settings { padding: 1rem; max-width: 1600px; margin: 0 auto; }
        .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 50vh; gap: 1rem; }
        .spinner { width: 40px; height: 40px; border: 3px solid var(--vien); border-top-color: var(--primary); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        .settings-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 1rem; }
        .settings-header h1 { margin: 0; font-size: 1.5rem; }
        .header-actions { display: flex; gap: 0.5rem; }
        
        
        
        .settings-panel :where(select, input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea) { border: 1px solid var(--vien); border-radius: 8px; padding: 0.3rem 0.5rem; background: #fff; }
        .preset-bar { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1rem; background: var(--kem); border-radius: 8px; margin-bottom: 1rem; flex-wrap: wrap; }
        .preset-label { font-weight: 500; color: var(--phu); }
        .preset-buttons { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .preset-btn { padding: 0.375rem 0.75rem; border: 1px solid var(--vien); border-radius: 8px; background: var(--giay); cursor: pointer; font-size: 0.875rem; transition: all 0.2s; }
        .preset-btn:hover { border-color: var(--primary); color: var(--primary); }
        .preset-btn.active { background: var(--primary); color: white; border-color: var(--primary); }
        .size-selector { margin-left: auto; display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; }
        .size-selector select { padding: 0.375rem 0.5rem; border: 1px solid var(--vien); border-radius: 8px; }
        
        .settings-content { display: grid; grid-template-columns: 380px 1fr; gap: 1.5rem; }
        @media (max-width: 1024px) { .settings-content { grid-template-columns: 1fr; } }
        
        .settings-panel { background: var(--giay); border-radius: 16px; border: 1px solid var(--vien); overflow: hidden; }
        .settings-panel h2 { margin: 0; padding: 1rem; font-size: 1rem; background: var(--kem); border-bottom: 1px solid var(--vien); }
        
        .section { border-bottom: 1px solid var(--vien); }
        .section:last-child { border-bottom: none; }
        .section-header { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; cursor: pointer; background: #fafafa; user-select: none; }
        .section-header:hover { background: var(--kem); }
        .section-title { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; font-size: 0.8rem; color: var(--chu); }
        .align-buttons { display: flex; gap: 2px; }
        .align-btn { padding: 4px 6px; border: 1px solid var(--vien); background: var(--giay); cursor: pointer; color: var(--phu); border-radius: 3px; }
        .align-btn:hover { background: var(--kem); }
        .align-btn.active { background: var(--primary); color: white; border-color: var(--primary); }
        .section-content { padding: 0.5rem 1rem 1rem; }
        
        .toggle-field { margin-bottom: 0.5rem; }
        .toggle-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; padding: 0.25rem 0; }
        .toggle-label input { display: none; }
        .toggle-switch { width: 36px; height: 20px; background: var(--vien); border-radius: 10px; position: relative; transition: background 0.2s; flex-shrink: 0; }
        .toggle-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; background: var(--giay); border-radius: 50%; transition: transform 0.2s; }
        .toggle-label input:checked + .toggle-switch { background: var(--primary); }
        .toggle-label input:checked + .toggle-switch::after { transform: translateX(16px); }
        .toggle-text { font-size: 0.875rem; color: var(--chu); }
        .toggle-input { margin-top: 0.375rem; margin-left: 44px; }
        .toggle-input input { width: 100%; padding: 0.375rem 0.5rem; border: 1px solid var(--vien); border-radius: 8px; font-size: 0.875rem; }
        .toggle-input input:focus { outline: none; border-color: var(--primary); }
        
        .logo-field { display: flex; align-items: center; justify-content: space-between; }
        .logo-upload { display: flex; align-items: center; gap: 12px; }   /* ANH-XEM-1: nút Xoá logo nhô ra 6px — chừa chỗ cho nút Tải ảnh về */
        .logo-preview { position: relative; width: 40px; height: 40px; }
        .logo-preview img { width: 100%; height: 100%; object-fit: contain; border-radius: 8px; border: 1px solid var(--vien); }
        .btn-remove-logo { position: absolute; top: -6px; right: -6px; width: 18px; height: 18px; border-radius: 50%; background: #ef4444; color: white; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .upload-btn { display: flex; align-items: center; gap: 0.25rem; padding: 0.375rem 0.5rem; background: var(--kem); border: 1px dashed var(--vien); border-radius: 8px; cursor: pointer; font-size: 0.75rem; color: var(--phu); }
        .upload-btn:hover { background: var(--dat-nhat); }
        .logo-loi { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: 0.5rem; padding: 0.5rem; background: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; color: #b91c1c; font-size: 0.8rem; }
        
        .preview-panel { background: var(--giay); border-radius: 16px; border: 1px solid var(--vien); overflow: hidden; }
        .preview-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--kem); border-bottom: 1px solid var(--vien); }
        .preview-header h2 { margin: 0; font-size: 1rem; display: flex; align-items: center; gap: 0.5rem; }
        .preview-size-buttons { display: flex; gap: 0.25rem; }
        .size-btn { padding: 0.375rem 0.75rem; border: 1px solid var(--vien); background: var(--giay); cursor: pointer; font-size: 0.75rem; font-weight: 500; border-radius: 8px; }
        .size-btn:hover { background: var(--kem); }
        .size-btn.active { background: var(--primary); color: white; border-color: var(--primary); }
        .preview-container { padding: 1.5rem; background: var(--kem); min-height: 600px; display: flex; justify-content: center; overflow: auto; }
        
        @media (max-width: 640px) {
          .settings-header { flex-direction: column; align-items: stretch; }
          .header-actions { justify-content: flex-end; }
          .preset-bar { flex-direction: column; align-items: stretch; }
          .size-selector { margin-left: 0; }
          .preset-btn, .size-btn, .align-btn { min-height: 44px; min-width: 44px; }   /* GIAO-DIEN-5 B2: vùng chạm ≥ 44 px */
        }
      `}</style>
    </div>
  );
}

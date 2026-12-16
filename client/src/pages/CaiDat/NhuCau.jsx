/**
 * NHU-CAU-1 — Cài đặt quán › Nhu cầu món (ANH-O-2: thẻ riêng /settings?the=nhuCau; chỉ chủ quán ghi; máy chủ kiểm quyền).
 *  1. Danh sách: ↑ ↓ thứ tự · ảnh tròn (bấm → 9 biểu tượng vẽ sẵn / tải ảnh riêng) · tên · số món đang gắn · Ẩn/Hiện · Xoá
 *     (hỏi ngay trong màn, nói số món sẽ bị gỡ, gợi ý Ẩn thay vì xoá). Sửa tên / thứ tự / biểu tượng / ẩn hiện → "Lưu danh sách" (MỘT yêu cầu).
 *     Ảnh riêng và Xoá ghi ngay (đường riêng của máy chủ).
 *  2. Bảng tick: mỗi món một hàng, mỗi nhu cầu một cột (số món đã gắn), trong khung cuộn riêng — đầu cột dính trên, cột tên dính trái (NHU-CAU-BANG-1).
 *     Tìm (không phân biệt dấu) · lọc nhóm · xếp · "chỉ món chưa gắn" (phép tính ở nhuCauBang.js); món tắt bán mờ + "đã ẩn". Món đổi có chấm vàng;
 *     "Lưu" gửi MỘT yêu cầu cho MỌI món đổi (kể cả món đang bị lọc khỏi danh sách); lỗi thì giữ nguyên thay đổi.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Trash2, Check } from 'lucide-react';
import { api, nhuCauApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import BieuTuongNhuCau, { BIEU_TUONG } from '../../components/BieuTuongNhuCau';
import { quenNhuCau } from '../../components/ThongTinMon';
import { thuNhoAnh, ANH_NGUYEN_LIEU } from '../Kho/anh';
import { KIEU_XEP, dsNhom, locXep } from './nhuCauBang.js';
import { BamXemAnh, NutTaiAnh } from '../../components/XemAnh';   // ANH-XEM-1

const TEN_TOI_DA = 24;   // cùng số máy chủ (server/utils/nhuCau.js TEN_TOI_DA)
const ICON_MOI = 'leaf';
const cungTap = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const gon = (ds) => JSON.stringify(ds.map((r) => [r.ma, r.ten.trim(), r.icon, Number(r.hien)]));
const nhan = (ds) => ds.map((r) => ({ ...r, k: r.ma }));   // k = khoá dòng (dòng mới chưa có mã)

export default function NhuCau() {
  const [ds, setDs] = useState(null);       // danh sách đang sửa
  const [goc, setGoc] = useState(null);     // danh sách đã lưu
  const [mon, setMon] = useState([]);       // món + nhu_cau đã lưu
  const [doi, setDoi] = useState({});       // id món → nhu_cau mới (chưa lưu)
  const [moAnh, setMoAnh] = useState(null); // k của dòng đang mở hộp chọn ảnh
  const [hoiXoa, setHoiXoa] = useState(null);
  const [tim, setTim] = useState('');
  const [nhom, setNhom] = useState([]);         // tên + thứ tự nhóm thật (GET /products/nhom)
  const [loiNhom, setLoiNhom] = useState('');
  const [locNhom, setLocNhom] = useState('');   // '' = tất cả nhóm
  const [xep, setXep] = useState('nhom');
  const [chiChuaGan, setChiChuaGan] = useState(false);
  const [tro, setTro] = useState(null);         // ô đang trỏ / chạm { id, ma } → tô hàng + cột
  const [dang, setDang] = useState(false);
  const [loiTai, setLoiTai] = useState('');
  const dem = useRef(0);

  useEffect(() => {
    nhuCauApi.doc().then((r) => { const d = nhan(r.nhu_cau || []); setDs(d); setGoc(d); setMon(r.mon || []); })
      .catch((e) => { setLoiTai(lyDoLoi(e)); baoLoiTu('tải danh sách nhu cầu', e); });
  }, []);
  useEffect(() => {   // hỏng → nhóm hiện theo mã + dòng báo ngay trong dòng công cụ; bảng vẫn tick / lưu được
    api.get('/products/nhom').then((r) => setNhom(r.data || [])).catch((e) => setLoiNhom(lyDoLoi(e)));
  }, []);

  if (!ds) return loiTai ? <p style={{ color: 'var(--do)' }}>Chưa tải được danh sách nhu cầu: {loiTai}</p> : null;

  const viec = async (ten, lam) => {   // một thao tác ghi: khoá MỌI ô sửa trong lúc chờ (sửa lúc này sẽ bị ghi đè khi máy chủ trả lời), lỗi thì báo, KHÔNG đổi gì trên màn
    if (dang) return;
    setDang(true);
    try { await lam(); } catch (e) { baoLoiTu(ten, e); } finally { setDang(false); }
  };
  const suaDong = (k, them) => setDs(ds.map((r) => (r.k === k ? { ...r, ...them } : r)));
  const doiCho = (i, j) => { if (j < 0 || j >= ds.length) return; const d = [...ds]; [d[i], d[j]] = [d[j], d[i]]; setDs(d); };
  const soMon = (ma) => mon.filter((m) => (m.nhu_cau || []).includes(ma)).length;
  const doiAnh = (ma, anh) => { const f = (d) => d.map((r) => (r.ma === ma ? { ...r, anh } : r)); setDs(f(ds)); setGoc(f(goc)); quenNhuCau(); };
  const dsDoi = gon(ds) !== gon(goc);
  const tenSai = ds.some((r) => !r.ten.trim());

  const luuDs = () => viec('lưu danh sách nhu cầu', async () => {
    const r = await nhuCauApi.luu(ds.map(({ ma, ten, icon, hien }) => ({ ma: ma ?? null, ten: ten.trim(), icon, hien: Number(hien) })));
    const d = nhan(r.nhu_cau || []);
    setDs(d); setGoc(d); setMoAnh(null); quenNhuCau();
    baoXong('Đã lưu danh sách nhu cầu');
  });
  const xacNhanXoa = (r) => viec('xoá nhu cầu', async () => {
    const kq = await nhuCauApi.xoa(r.ma);
    const bo = (d) => d.filter((x) => x.ma !== r.ma);
    setDs(bo(ds)); setGoc(bo(goc)); setHoiXoa(null); setMoAnh(null); quenNhuCau();
    setMon(mon.map((m) => ({ ...m, nhu_cau: (m.nhu_cau || []).filter((x) => x !== r.ma) })));
    setDoi(Object.fromEntries(Object.entries(doi).map(([id, nc]) => [id, nc.filter((x) => x !== r.ma)])));
    baoXong(`Đã xoá nhu cầu "${r.ten}" — gỡ khỏi ${kq.so_mon} món`);
  });
  const taiAnh = async (r, e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep) return;
    await viec('lưu ảnh nhu cầu', async () => {
      const khoi = await thuNhoAnh(tep, ANH_NGUYEN_LIEU);
      if (!khoi) throw new Error('Máy này không thu nhỏ được ảnh — thử ảnh khác');
      const kq = await nhuCauApi.guiAnh(r.ma, khoi);
      doiAnh(r.ma, kq.anh); setMoAnh(null);
      baoXong(`Đã lưu ảnh cho "${r.ten}"`);
    });
  };
  const boAnh = (r) => viec('bỏ ảnh nhu cầu', async () => { await nhuCauApi.xoaAnh(r.ma); doiAnh(r.ma, null); baoXong(`"${r.ten}" dùng lại biểu tượng`); });

  // ── Bảng tick ──
  const cot = goc;   // cột = nhu cầu ĐÃ LƯU (dòng mới phải lưu danh sách trước mới tick được)
  const ncCua = (m) => doi[m.id] ?? m.nhu_cau ?? [];
  const monDoi = mon.filter((m) => doi[m.id] && !cungTap(doi[m.id], m.nhu_cau || []));
  const tick = (m, ma) => { const nc = ncCua(m); setDoi({ ...doi, [m.id]: nc.includes(ma) ? nc.filter((x) => x !== ma) : [...nc, ma] }); };
  const luuBang = () => viec('lưu nhu cầu của món', async () => {
    const kq = await nhuCauApi.luuBang(monDoi.map((m) => ({ id: m.id, nhu_cau: doi[m.id] })));
    setMon(mon.map((m) => (doi[m.id] ? { ...m, nhu_cau: doi[m.id] } : m)));
    setDoi({});
    baoXong(`Đã lưu nhu cầu cho ${kq.so_mon} món`);
  });
  const nhomDs = dsNhom(mon, nhom);
  const tenNhom = new Map(nhomDs.map((g) => [g.ma, g.ten]));
  const dong = locXep(mon, nhomDs, ncCua, { tim, locNhom, xep, chiChuaGan });
  const t = tro || {};
  const dongAnh = ds.find((r) => r.k === moAnh);

  return (
    <div className="nc-goc" style={{ marginTop: '1.5rem' }}>   {/* GIAO-DIEN-6: khối cha của khung bảng dính (index.css .nc-goc) */}
      <div className="card-title" style={{ marginBottom: '0.5rem' }}>Nhu cầu món — App khách lọc món theo các nhu cầu này</div>
      {ds.map((r, i) => (
        <div key={r.k}>
          <div className="nc-dong" data-dong-nc={r.ma || ''}>
            <button type="button" className="btn btn-outline nc-nho" data-viec="len" disabled={dang || i === 0} onClick={() => doiCho(i, i - 1)} aria-label="Lên"><ArrowUp size={14} /></button>
            <button type="button" className="btn btn-outline nc-nho" data-viec="xuong" disabled={dang || i === ds.length - 1} onClick={() => doiCho(i, i + 1)} aria-label="Xuống"><ArrowDown size={14} /></button>
            <button type="button" className="nc-anh-tron" data-viec="doi-anh" disabled={dang} onClick={() => setMoAnh(moAnh === r.k ? null : r.k)} aria-label={`Đổi ảnh ${r.ten}`}>
              <BieuTuongNhuCau icon={r.icon} anh={r.anh} co={26} />
            </button>
            <input className="form-input nc-o-ten" data-viec="ten" disabled={dang} value={r.ten} maxLength={TEN_TOI_DA} placeholder="Tên nhu cầu" aria-label="Tên nhu cầu"
              onChange={(e) => suaDong(r.k, { ten: e.target.value })} />
            <span className="nc-so-mon">{r.ma ? <>{soMon(r.ma)} món đang gắn</> : 'Chưa lưu'}</span>
            <button type="button" className="btn btn-outline" data-viec="an-hien" disabled={dang} onClick={() => suaDong(r.k, { hien: Number(r.hien) ? 0 : 1 })}>{Number(r.hien) ? 'Ẩn' : 'Hiện'}</button>
            <button type="button" className="btn btn-outline" data-viec="xoa" disabled={dang} aria-label={`Xoá ${r.ten}`}
              onClick={() => (r.ma ? setHoiXoa(r.k) : setDs(ds.filter((x) => x.k !== r.k)))}><Trash2 size={14} /></button>
          </div>
          {hoiXoa === r.k && (
            <div className="nc-hoi" data-viec="hoi-xoa">
              Xoá nhu cầu &quot;{r.ten}&quot;? Đang gắn ở {soMon(r.ma)} món — xoá sẽ gỡ khỏi cả {soMon(r.ma)} món, không lấy lại được.
              {Number(r.hien) ? ' Muốn App tạm không hiện thì chọn Ẩn.' : ''}
              <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                {!!Number(r.hien) && <button type="button" className="btn btn-outline" data-viec="an-thay-xoa" disabled={dang} onClick={() => { suaDong(r.k, { hien: 0 }); setHoiXoa(null); }}>Ẩn thay vì xoá</button>}
                <button type="button" className="btn btn-danger" data-viec="xac-nhan-xoa" disabled={dang} onClick={() => xacNhanXoa(r)}>Xoá hẳn</button>
                <button type="button" className="btn btn-outline" onClick={() => setHoiXoa(null)}>Thôi</button>
              </div>
            </div>
          )}
        </div>
      ))}
      {dongAnh && (
        <div className="nc-hop-anh">
          <div style={{ marginBottom: 6 }}>Ảnh cho &quot;{dongAnh.ten || 'dòng mới'}&quot;{dongAnh.anh ? ' — đang dùng ảnh riêng (App hiện ảnh này)' : ''}:</div>
          {dongAnh.anh && <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>{/* ANH-XEM-1: ô tròn ở dòng vẫn mở bảng này; xem to + tải ở đây */}
            <BamXemAnh anh={dongAnh.anh} ten={`Ảnh nhu cầu ${dongAnh.ten}`} tenTep={`nhu cau ${dongAnh.ten}`} layTep={api.taiTep}><BieuTuongNhuCau icon={dongAnh.icon} anh={dongAnh.anh} co={48} /></BamXemAnh>
            <NutTaiAnh anh={dongAnh.anh} tenTep={`nhu cau ${dongAnh.ten}`} layTep={api.taiTep} nho /></div>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {BIEU_TUONG.map((ic) => (
              <button key={ic} type="button" data-viec="chon-bieu-tuong" data-icon={ic} disabled={dang} aria-label={ic} aria-pressed={dongAnh.icon === ic}
                className={`nc-anh-tron${dongAnh.icon === ic ? ' bat' : ''}`} onClick={() => { suaDong(dongAnh.k, { icon: ic }); setMoAnh(null); }}>
                <BieuTuongNhuCau icon={ic} co={22} />
              </button>
            ))}
          </div>
          {dongAnh.ma ? (
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <label className="btn btn-outline">{dang ? 'Đang lưu…' : 'Tải ảnh của bạn'}
                <input type="file" data-viec="tai-anh" accept="image/*" disabled={dang} onChange={(e) => taiAnh(dongAnh, e)} style={{ display: 'none' }} />
              </label>
              {dongAnh.anh && <button type="button" className="btn btn-outline" data-viec="bo-anh" disabled={dang} onClick={() => boAnh(dongAnh)}>Bỏ ảnh riêng</button>}
            </div>
          ) : <div className="nc-phu">Lưu danh sách trước rồi mới tải ảnh riêng được.</div>}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-outline" data-viec="them" disabled={dang} onClick={() => setDs([...ds, { ma: null, ten: '', icon: ICON_MOI, anh: null, hien: 1, k: `moi-${++dem.current}` }])}>
          <Plus size={14} /> Thêm nhu cầu
        </button>
        <button type="button" className="btn btn-primary" data-viec="luu-ds" disabled={dang || !dsDoi || tenSai} onClick={luuDs}>Lưu danh sách</button>
        {dsDoi && <span className="nc-phu">{tenSai ? 'Còn dòng chưa có tên' : 'Có thay đổi chưa lưu'}</span>}
      </div>

      <div className="card-title" style={{ margin: '1.5rem 0 0.5rem' }}>Gắn nhu cầu cho món — hiển thị trên App + thẻ ⓘ ở quầy</div>
      <div className="nc-cong-cu">
        <input className="form-input" style={{ maxWidth: 220 }} data-viec="tim" value={tim} placeholder="Tìm món" aria-label="Tìm món" onChange={(e) => setTim(e.target.value)} />
        <select className="form-input" data-viec="loc-nhom" value={locNhom} aria-label="Nhóm" onChange={(e) => setLocNhom(e.target.value)}>
          <option value="">Tất cả nhóm</option>
          {nhomDs.map((g) => <option key={g.ma} value={g.ma}>{g.ten}</option>)}
        </select>
        <select className="form-input" data-viec="xep" value={xep} aria-label="Xếp" onChange={(e) => setXep(e.target.value)}>
          {KIEU_XEP.map(([v, ten]) => <option key={v} value={v}>Xếp: {ten}</option>)}
        </select>
        <label className="nc-tich"><input type="checkbox" data-viec="chi-chua-gan" checked={chiChuaGan} onChange={(e) => setChiChuaGan(e.target.checked)} />Chỉ món chưa gắn nhu cầu</label>
        <span className="nc-phu" data-viec="dem-hien">Đang hiện {dong.filter((d) => d.mon).length} / {mon.length} món</span>
        {loiNhom && <span className="nc-phu" data-viec="loi-nhom">Chưa tải được tên nhóm ({loiNhom}) — nhóm hiện theo mã</span>}
        {monDoi.length > 0 && (
          <>
            <button type="button" className="btn btn-primary" data-viec="luu-bang" disabled={dang} onClick={luuBang}>Lưu ({monDoi.length} món)</button>
            <button type="button" className="btn btn-outline" data-viec="bo-thay-doi" disabled={dang} onClick={() => setDoi({})}>Bỏ thay đổi</button>
          </>
        )}
      </div>
      <div className="nc-bang" onPointerLeave={(e) => e.pointerType === 'mouse' && setTro(null)}>   {/* chạm: nhấc tay cũng phát pointerleave → giữ vệt tô tới ô chạm sau */}
        <table>
          <thead>
            <tr>
              <th>Món</th>
              {cot.map((c) => (
                <th key={c.ma} data-cot={c.ma} className={`${Number(c.hien) ? '' : 'nc-an'}${t.ma === c.ma ? ' nc-tro' : ''}`}>
                  <BieuTuongNhuCau icon={c.icon} anh={c.anh} co={18} /><span>{c.ten}</span>
                  <span className="nc-so-cot">{mon.filter((m) => ncCua(m).includes(c.ma)).length} món</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dong.map(({ nhom: g, mon: m }) => {
              if (g) return <tr key={`nhom-${g.ma}`} className="nc-nhom" data-nhom={g.ma}><th colSpan={cot.length + 1}><span>{g.ten} · {g.so} món</span></th></tr>;
              const nc = ncCua(m);
              const chon = (ma) => () => setTro({ id: m.id, ma });
              return (
                <tr key={m.id} data-mon={m.id} className={`nc-hang${Number(m.is_active) ? '' : ' mo'}${t.id === m.id ? ' nc-tro' : ''}`}>
                  <td className="nc-ten-mon"><div>
                    {monDoi.includes(m) && <span className="nc-cham" data-cham-vang={m.id} title="Chưa lưu" />}{m.name}
                    {!Number(m.is_active) && <span className="nc-phu">· đã ẩn</span>}
                    {xep !== 'nhom' && <span className="nc-nhom-nho">{tenNhom.get(m.category)}</span>}
                  </div></td>
                  {cot.map((c) => {
                    const co = nc.includes(c.ma);
                    return (
                      <td key={c.ma} className={t.ma === c.ma ? 'nc-tro' : undefined}>
                        <button type="button" data-viec="o-tick" data-mon-id={m.id} data-ma={c.ma} aria-label={`${m.name} — ${c.ten}`} aria-pressed={co}
                          className={`nc-o${co ? ' bat' : ''}`} disabled={dang} onClick={() => tick(m, c.ma)} onPointerEnter={chon(c.ma)} onFocus={chon(c.ma)}>
                          {co && <Check size={16} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * KHACH-TQ-1 — cột trái tab Khách: dòng tổng quan, sáu ô (vừa số vừa bộ lọc), danh sách tải từng trang, "Nhắn tin cho N khách này".
 * Số trên ô và danh sách mở ra cùng một điều kiện ở máy chủ (GET /khach/tong-quan, /khach/ds). Người không xem báo cáo: máy chủ không trả tiền, và ô
 * cuối là "Tất cả". props: tim (chữ ô tìm) · chon (SĐT khách đang mở) · onMo(khách) · onThem(số) · lanTai (đổi số = tải lại)
 */
import { useEffect, useRef, useState } from 'react';
import { api } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { dinhDangTien } from '../../utils/hoaDon';
import { baoLoiTu } from '../../components/thongBaoKho.js';
import ThuLai from '../../components/ThuLai';
import MaAppSoMoi from '../../components/MaAppSoMoi';
import TongQuan from './TongQuan';
import SoanTin from './SoanTin';
import { O_KHACH, dongPhu, soDangGo } from './tinh';

const CHO_GO_MS = 250;   // ngừng gõ ngần này mới tìm

export default function DanhSach({ tim, chon, onMo, onThem, lanTai }) {
  const { hasPermission } = useAuth();
  const [tq, setTq] = useState(null);
  const [loiTq, setLoiTq] = useState(null);
  const [o, setO] = useState('');            // mã ô đang chọn; '' = Vừa ghé quán
  const [q, setQ] = useState('');            // chữ tìm đã ngừng gõ
  const [ds, setDs] = useState(null);        // { khach, tong, con, hom_nay? } · null = đang tải
  const [loiDs, setLoiDs] = useState(null);
  const [dangThem, setDangThem] = useState(false);
  const [soan, setSoan] = useState(false);
  const [capMa, setCapMa] = useState('');    // số đang mở ô cấp mã
  const luot = useRef(0);                    // câu trả về muộn của ô / chữ tìm cũ thì bỏ

  useEffect(() => { const h = setTimeout(() => setQ(tim.trim()), tim.trim() ? CHO_GO_MS : 0); return () => clearTimeout(h); }, [tim]);
  const taiTq = () => { setLoiTq(null); api.get('/khach/tong-quan').then(setTq).catch((e) => { setLoiTq(e); baoLoiTu('tải tổng quan khách', e); }); };
  useEffect(taiTq, [lanTai]);

  const tai = async (tu = 0) => {
    const l = ++luot.current;
    setLoiDs(null);
    if (tu) setDangThem(true);
    try {
      const r = await api.get(`/khach/ds?${new URLSearchParams({ ...(q ? { q } : { nhom: o || 'tat_ca' }), tu })}`);
      if (luot.current !== l) return;
      setDs((cu) => {
        if (!tu || !cu) return r;
        const co = new Set(cu.khach.map((k) => k.phone));   // có khách vừa mua giữa hai trang: thứ tự dịch, không hiện trùng
        return { ...r, khach: [...cu.khach, ...r.khach.filter((k) => !co.has(k.phone))] };
      });
    } catch (e) { if (luot.current === l) { setLoiDs(e); baoLoiTu('tải danh sách khách', e); } } finally { if (luot.current === l) setDangThem(false); }
  };
  useEffect(() => { setDs(null); setCapMa(''); }, [o, q]);
  useEffect(() => { tai(); }, [o, q, lanTai]);

  const O = !q && o ? O_KHACH[o] : null;
  const sinhNhat = !!O && ds?.hom_nay !== undefined;
  const soNhan = ds && (sinhNhat ? ds.hom_nay : ds.tong);
  const dong = (k) => (
    <button key={k.phone} type="button" className={`kh-dong${chon === k.phone ? ' on' : ''}`} onClick={() => onMo(k)}>
      <span><b>{k.name || 'Chưa có tên'}</b>{k.hang && <i className="kq-hang">{k.hang}</i>}{k.khoa && <i className="kq-khoa">🔒 đang khoá</i>}
        <small>{q ? `${k.phone} · ` : ''}{dongPhu(k)}</small>
        {k.discount_note && <small className="gc">{k.discount_note}</small>}</span>
      {k.balance > 0 && <span className="vi">{dinhDangTien(k.balance)}</span>}
    </button>
  );
  const nutNhan = O?.gui && soNhan > 0 && hasPermission('gui_thong_bao_khach')
    && <button type="button" className="btn btn-primary kq-gui" onClick={() => setSoan(true)}>Nhắn tin cho {soNhan} khách này</button>;
  const so = soDangGo(q);

  const than = () => {
    if (loiDs && !ds) return <ThuLai loi={loiDs} onThuLai={() => tai()} />;
    if (!ds) return <div className="loading">Đang tải…</div>;
    if (q && !ds.tong) {
      return so ? (
        <div className="kq-trong">Số {so} chưa có trong danh sách.
          <button type="button" className="btn btn-primary" onClick={() => onThem(so)}>Thêm khách này</button>
          {capMa === so ? <MaAppSoMoi key={so} so={so} /> : <button type="button" className="btn btn-outline" onClick={() => setCapMa(so)}>Cấp mã đăng nhập App</button>}
        </div>
      ) : <div className="kq-trong">Không có khách tên “{q}”.</div>;
    }
    const nay = sinhNhat ? ds.khach.filter((k) => k.con_ngay === 0) : [], sau = sinhNhat ? ds.khach.filter((k) => k.con_ngay > 0) : [];
    return (
      <>
        {sinhNhat ? (
          <>
            <div className="kq-dau">Hôm nay: {ds.hom_nay} khách</div>{nutNhan}{nay.map(dong)}
            <div className="kq-dau cach">7 ngày tới: {ds.tong - ds.hom_nay} khách</div>{sau.map(dong)}
          </>
        ) : (
          <><div className="kq-dau">{q ? `Tìm thấy ${ds.tong} khách` : O ? `${ds.tong} ${O.dau}` : 'Vừa ghé quán'}</div>{nutNhan}{ds.khach.map(dong)}</>
        )}
        {loiDs ? <ThuLai loi={loiDs} onThuLai={() => tai(ds.khach.length)} />
          : ds.con && <button type="button" className="btn btn-outline kq-gui" disabled={dangThem} onClick={() => tai(ds.khach.length)}>{dangThem ? 'Đang tải…' : 'Xem thêm'}</button>}
      </>
    );
  };

  return (
    <>
      {!tim.trim() && (loiTq && !tq ? <ThuLai loi={loiTq} onThuLai={taiTq} /> : tq && (
        <>
          <TongQuan so={tq} />
          <div className="kq-o6">
            {tq.o.map((x) => (
              <button key={x.ma} type="button" className={`${O_KHACH[x.ma].nhac ? 'nhac' : ''}${o === x.ma ? ' on' : ''}`} aria-pressed={o === x.ma} onClick={() => setO(o === x.ma ? '' : x.ma)}>
                <b>{x.so}</b><span>{O_KHACH[x.ma].ten}</span>{x.hom_nay !== undefined && <small>{x.hom_nay} hôm nay</small>}
              </button>
            ))}
          </div>
        </>
      ))}
      <div className="card kq-ds">{than()}</div>
      {soan && O && <SoanTin ma={o} guiCho={O.gui} dsGui={O.dsGui} dong={() => setSoan(false)} />}
    </>
  );
}

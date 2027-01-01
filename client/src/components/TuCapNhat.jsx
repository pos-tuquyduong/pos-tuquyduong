/**
 * BAN-MOI-1 — gắn một lần trong App (mọi màn: quầy, đăng nhập, màn khách). Nghe chạm / gõ; vừa đổi màn hoặc màn để yên thì xét tải lại (luật ở utils/banMoi.js). Không vẽ gì.
 * Ngay trước khi tải phải hỏi được máy chủ một câu: mất mạng mà tải lại là mất màn đang hiện, quầy thì bị đăng xuất.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { coBanMoi, dangBan, nenTai, taiBanMoi } from '../utils/banMoi';
import { api } from '../utils/api';
import { coChuaLuu } from './thayDoiKho.js';
import { mayOQuan } from './DonAppNoi';

const NHIP_MS = 30 * 1000;
const CHAM = ['pointerdown', 'keydown', 'input'];
// Hộp của quầy: lớp nền "…-nen" / "modal…" / "bh-lop", hoặc khung cố định viết thẳng kiểu (kể cả khung in ẩn). Ảnh nền của màn khách (img) không phải hộp.
export const HOP = '[role="dialog"], [role="alertdialog"], dialog[open], .modal, .bh-lop, [class$="-nen"]:not(img), [class*="-nen "]:not(img), [style*="position: fixed"]';

export default function TuCapNhat() {
  const { pathname, state } = useLocation();   // chỉ xét đường dẫn: đổi ?the= / ?muc= có khi vẫn ở nguyên màn
  const luc = useRef(Date.now());
  const cham = useRef(false);
  const dangHoi = useRef(false);
  const luot = useRef(0);   // lần chuyển màn thứ mấy: câu hỏi của màn trước về muộn thì bỏ
  const xet = useRef(null);
  xet.current = async (doiMan, kemViec) => {
    const duoc = () => nenTai({ moi: coBanMoi(), ban: dangBan(), chuaLuu: coChuaLuu(), hop: !!document.querySelector(HOP), cham: cham.current, kemViec,
      chuong: mayOQuan(), doiMan, nghi: Date.now() - luc.current, duong: window.location.pathname });
    if (dangHoi.current || !duoc()) return;
    dangHoi.current = true;
    const lan = luot.current;
    try { await api.get(api.getToken() ? '/auth/me' : '/health', { thuLai: false }); } catch { return; } finally { dangHoi.current = false; }   // có phiên thì hỏi đúng câu mà trang mới mở sẽ hỏi: hỏng là bị đăng xuất
    if (lan === luot.current && duoc()) taiBanMoi();
  };
  useEffect(() => {
    const c = () => { luc.current = Date.now(); cham.current = true; };
    const cuon = () => { luc.current = Date.now(); };   // đang đọc: chưa phải làm dở, nhưng không phải bỏ đó
    CHAM.forEach((t) => window.addEventListener(t, c, { capture: true, passive: true }));
    window.addEventListener('wheel', cuon, { capture: true, passive: true });
    const h = setInterval(() => xet.current(false), NHIP_MS);
    return () => { CHAM.forEach((t) => window.removeEventListener(t, c, { capture: true })); window.removeEventListener('wheel', cuon, { capture: true }); clearInterval(h); };
  }, []);
  useEffect(() => {
    cham.current = false; luc.current = Date.now(); luot.current++;
    xet.current(true, !!state);
  }, [pathname]);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

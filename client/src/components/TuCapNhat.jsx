/**
 * BAN-MOI-1 — gắn một lần trong App (mọi màn: quầy, đăng nhập, màn khách). Nghe chạm / gõ, và khi vừa đổi màn hoặc máy rảnh thì xét tải lại (utils/banMoi.js). Không vẽ gì.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { coBanMoi, dangBan, nenTai, taiBanMoi } from '../utils/banMoi';
import { coChuaLuu } from './thayDoiKho.js';
import { mayOQuan } from './DonAppNoi';

const NHIP_MS = 30 * 1000;
const CHAM = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
const HOP = '[role="dialog"], [role="alertdialog"], dialog[open], .modal, [class$="-nen"], [class*="-nen "]';   // mọi hộp của quầy nằm trong một lớp nền tên "…-nen" hoặc "modal…"

export default function TuCapNhat() {
  const { pathname } = useLocation();   // chỉ đường dẫn: đổi ?the= / ?muc= có khi vẫn là màn cũ, còn chữ gõ dở
  const cham = useRef(Date.now());
  const go = useRef(false);
  const xet = useRef(null);
  xet.current = (doiMan) => {
    const luc = Date.now();
    if (nenTai({ moi: coBanMoi(luc), ban: dangBan(), chuaLuu: coChuaLuu(), hop: !!document.querySelector(HOP), go: go.current, chuong: mayOQuan(), doiMan, nghi: luc - cham.current, duong: window.location.pathname })) taiBanMoi(luc);
  };
  useEffect(() => {
    const c = () => { cham.current = Date.now(); };
    const g = () => { cham.current = Date.now(); go.current = true; };
    CHAM.forEach((t) => window.addEventListener(t, c, { capture: true, passive: true }));
    window.addEventListener('input', g, true);
    const h = setInterval(() => xet.current(false), NHIP_MS);
    return () => { CHAM.forEach((t) => window.removeEventListener(t, c, { capture: true })); window.removeEventListener('input', g, true); clearInterval(h); };
  }, []);
  useEffect(() => {
    go.current = false;
    xet.current(true);
  }, [pathname]);
  return null;
}

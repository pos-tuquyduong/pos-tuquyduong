/**
 * Ahamove GIẢ (TU-THU-1) — máy HTTP cục bộ 127.0.0.1 trả đúng dạng server/utils/ahamove.js đọc. Không bao giờ gọi Ahamove thật:
 * dungAhamoveGia() đặt biến môi trường Ahamove của TIẾN TRÌNH tự thử trỏ về máy này (khoá giả). Ghi lại mọi chuyến để kịch bản đối chiếu.
 */
const http = require('http');

const DIA_CHI = { GY0: { label: 'Số 1 Quán tự thử, Ba Đình, Hà Nội', lat: 21.0368, lng: 105.8342 },
  GY1: { label: '12 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', lat: 21.0245, lng: 105.8412 } };

async function dungAhamoveGia() {
  // Biến cổng thanh toán / ngân hàng / Ahamove / gửi mã + khoá App KH của máy thật: xoá khỏi tiến trình trước khi máy chủ nạp (không gì
  // trỏ ra ngoài, không khoá thật nào vào máy tạm; phép A1 của gia_lap đã từ chối biến kho / SX / khoá quầy).
  for (const k of Object.keys(process.env)) if (/^(AHAMOVE_|SEPAY_|TINGEE_|PAYOS_|KH_JWT_|KH_HOST$|CONG_QR$|GUI_MA_KHACH$)/.test(k)) delete process.env[k];
  const A = { chuyen: new Map(), so: 0, phi: 23000 };
  const tra = (res, ma, j) => { res.writeHead(ma, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(j)); };
  const may = http.createServer((req, res) => {
    let than = '';
    req.on('data', (d) => { than += d; });
    req.on('end', () => {
      const u = new URL(req.url, 'http://x');
      const b = (() => { try { return JSON.parse(than || '{}'); } catch { return {}; } })();
      const f = (ma, d) => ({ properties: { ref_id: ma, label: d.label }, geometry: { coordinates: [d.lng, d.lat] } });
      if (u.pathname === '/v3/accounts/token') return tra(res, 200, { token: 'tk_gia' });
      if (u.pathname === '/v3/orders/estimates') {
        const den = b.path?.[1] || {};
        return tra(res, 200, [{ _id: b.services?.[0]?._id, data: { distance: 3.2, total_price: A.phi, path: [b.path?.[0] || {}, { ...den, address: den.address || DIA_CHI.GY1.label }] } }]);
      }
      if (u.pathname === '/v3/orders' && req.method === 'POST') {
        const ma = 'AHA_GIA_' + (++A.so);
        A.chuyen.set(ma, { _id: ma, status: 'ASSIGNING', total_price: A.phi, path: b.path || [] });
        return tra(res, 200, { order_id: ma, order: { total_price: A.phi } });
      }
      const m = u.pathname.match(/^\/v3\/orders\/(?:tracks\/)?([^/]+)$/);
      if (m && req.method === 'GET') { const o = A.chuyen.get(decodeURIComponent(m[1])); return o ? tra(res, 200, o) : tra(res, 404, {}); }
      if (m && req.method === 'DELETE') {
        const o = A.chuyen.get(decodeURIComponent(m[1]));
        if (!o) return tra(res, 404, {});
        Object.assign(o, { status: 'CANCELLED', cancel_by_user: true, cancel_fee: 0 });
        return tra(res, 200, { success: true });
      }
      if (u.pathname === '/dplaces/web/v2/autocomplete') return tra(res, 200, { features: Object.entries(DIA_CHI).map(([ma, d]) => f(ma, d)) });
      if (u.pathname === '/gplaces/web/v2/detail') return DIA_CHI[u.searchParams.get('id')] ? tra(res, 200, { features: [f(u.searchParams.get('id'), DIA_CHI[u.searchParams.get('id')])] }) : tra(res, 404, {});
      return tra(res, 404, {});
    });
  });
  await new Promise((ok) => may.listen(0, '127.0.0.1', ok));
  may.unref();
  A.goc = `http://127.0.0.1:${may.address().port}`;
  const bien = process.env;
  Object.assign(bien, { AHAMOVE_BASE_URL: A.goc, AHAMOVE_DIA_CHI_URL: A.goc, AHAMOVE_DIA_CHI_KHOA: 'gia_tu_thu', AHAMOVE_SDT: '0900000999',
    AHAMOVE_API_KEY: 'gia_tu_thu' });
  return A;
}

module.exports = { dungAhamoveGia, DIA_CHI };

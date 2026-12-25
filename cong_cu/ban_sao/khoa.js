/**
 * BAN-SAO-1 · khoá chung cho MỌI tiến trình của bản sao — nạp bằng `node --require cong_cu/ban_sao/khoa.js …` (tiến trình chính tự gọi lại chính
 * nó qua đường này; tiến trình con tự thử / khớp tiền cũng vậy), nên không tiến trình nào lọt khoá.
 *   · net.Server listen: không host → 127.0.0.1; host khác 127.0.0.1 / localhost → ném BAN_SAO_CHAN_MANG. Nghe xong mà địa chỉ không phải
 *     127.0.0.1 → thoát 3 (tự kiểm). http / https Server dùng chung hàm này.
 *   · net.Socket connect (gốc chung của http, https, tls, fetch, web-push…): đích khác 127.0.0.1 / ::1 / localhost → lỗi BAN_SAO_CHAN_MANG
 *     (bịt chỗ hở "IP viết thẳng" của khoá fetch + dns ở cong_cu/tu_thu/chay.js). Ổ cắm theo đường dẫn tệp (path) vẫn qua.
 * Thêm một lớp, không thay khoá cũ của tự thử / giả lập.
 */
const net = require('net');

const DAU = Symbol.for('ban_sao.khoa');
const NOI_BO = new Set(['127.0.0.1', 'localhost', '::1', '::ffff:127.0.0.1']);
const laNoiBo = (h) => NOI_BO.has(String(h ?? '').toLowerCase());
const loiChan = (dich) => Object.assign(new Error(`bản sao chặn mạng ngoài: ${dich} (chỉ 127.0.0.1)`), { code: 'BAN_SAO_CHAN_MANG' });

if (!global[DAU]) {
  global[DAU] = true;

  const listenGoc = net.Server.prototype.listen;
  net.Server.prototype.listen = function listenKhoa(...a) {
    const dau = a[0];
    if (typeof dau === 'function' || dau === undefined) a = [0, '127.0.0.1', ...a.slice(dau === undefined ? 1 : 0)];
    else if (typeof dau === 'number' || (typeof dau === 'string' && /^\d+$/.test(dau))) {
      if (typeof a[1] === 'string') { if (!laNoiBo(a[1])) throw loiChan(`nghe ${a[1]}`); a[1] = '127.0.0.1'; } else a.splice(1, 0, '127.0.0.1');
    } else if (dau && typeof dau === 'object' && !dau._handle && dau.fd === undefined && !dau.path) {
      if (dau.host !== undefined && !laNoiBo(dau.host)) throw loiChan(`nghe ${dau.host}`);
      a[0] = { ...dau, host: '127.0.0.1' };
    }   // còn lại: đường dẫn ổ cắm tệp / handle — không phải mạng
    this.once('listening', () => {
      const dc = this.address();
      if (dc && typeof dc === 'object' && dc.address !== '127.0.0.1') {
        console.log(`Bản sao: TỪ CHỐI — máy chủ nghe ${dc.address}, không phải 127.0.0.1`);
        process.exit(3);
      }
    });
    return listenGoc.apply(this, a);
  };

  const connectGoc = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function connectKhoa(...a) {
    let o = Array.isArray(a[0]) ? a[0][0] : a[0];   // net.connect gọi với mảng đối số đã chuẩn hoá
    if (typeof o === 'number' || (typeof o === 'string' && /^\d+$/.test(o))) o = { port: o, host: typeof a[1] === 'string' ? a[1] : undefined };
    const laTep = typeof o === 'string' || (o && o.path);
    const dich = o && typeof o === 'object' ? (o.host ?? 'localhost') : null;
    if (!laTep && !laNoiBo(dich)) {
      const loi = loiChan(`nối ${dich}`);
      process.nextTick(() => this.destroy(loi));
      return this;
    }
    return connectGoc.apply(this, a);
  };
}

module.exports = { laNoiBo, DAU };

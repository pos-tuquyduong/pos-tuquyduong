/**
 * FACEID-1 — máy khách GIẢ cho bài thử: sinh khoá P-256 thật và ký thật như điện thoại (WebAuthn), để máy chủ kiểm bằng ĐÚNG thư viện đang chạy.
 * Chỉ dùng trong cong_cu/ — không có trong máy chủ. Trình duyệt thật (Chromium + máy xác thực ảo) thử riêng ở viec/FACEID-1/thu_dau_cuoi.js.
 */
const crypto = require('crypto');

const b64u = (b) => Buffer.from(b).toString('base64url');
const bam = (d) => crypto.createHash('sha256').update(d).digest();
// CBOR tối thiểu: số nguyên, chuỗi byte, chuỗi chữ, Map
function dau(loai, n) {
  if (n < 24) return Buffer.from([(loai << 5) | n]);
  return n < 256 ? Buffer.from([(loai << 5) | 24, n]) : Buffer.from([(loai << 5) | 25, n >> 8, n & 255]);
}
function cbor(v) {
  if (typeof v === 'number') return v >= 0 ? dau(0, v) : dau(1, -1 - v);
  if (Buffer.isBuffer(v)) return Buffer.concat([dau(2, v.length), v]);
  if (typeof v === 'string') return Buffer.concat([dau(3, Buffer.byteLength(v)), Buffer.from(v)]);
  return Buffer.concat([dau(5, v.size), ...[...v].flatMap(([a, b]) => [cbor(a), cbor(b)])]);
}

/** Một khoá trên một máy. `sua` ở tao / vao: { origin, rpId, co (cờ: 1 = có người, 4 = đã xác nhận khuôn mặt / vân tay), thach, loai } để dựng ca sai. */
function mayGia() {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const ma = crypto.randomBytes(20), j = publicKey.export({ format: 'jwk' });
  const cose = new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(j.x, 'base64url')], [-3, Buffer.from(j.y, 'base64url')]]);
  const khach = (loai, tuyChon, sua) => Buffer.from(JSON.stringify({ type: loai, challenge: sua.thach ?? tuyChon.challenge, origin: sua.origin ?? 'https://tuquyduong.com', crossOrigin: false }));
  const dauXt = (sua, co, dem = 0) => { const b = Buffer.alloc(37); bam(sua.rpId ?? 'tuquyduong.com').copy(b); b[32] = co; b.writeUInt32BE(dem, 33); return b; };
  const vo = (response) => ({ id: b64u(ma), rawId: b64u(ma), type: 'public-key', clientExtensionResults: {}, authenticatorAttachment: 'platform', response });
  return {
    ma: b64u(ma),
    tao(tuyChon, sua = {}) {
      const dl = Buffer.concat([dauXt(sua, (sua.co ?? 5) | 0x40), Buffer.alloc(16), Buffer.from([0, ma.length]), ma, cbor(cose)]);
      return vo({ clientDataJSON: b64u(khach(sua.loai ?? 'webauthn.create', tuyChon, sua)),
        attestationObject: b64u(cbor(new Map([['fmt', 'none'], ['attStmt', new Map()], ['authData', dl]]))), transports: ['internal'] });
    },
    vao(tuyChon, sua = {}) {
      const dl = dauXt(sua, sua.co ?? 5, sua.dem ?? 0), kh = khach(sua.loai ?? 'webauthn.get', tuyChon, sua);
      return vo({ clientDataJSON: b64u(kh), authenticatorData: b64u(dl), signature: b64u(crypto.sign('sha256', Buffer.concat([dl, bam(kh)]), sua.khoa ?? privateKey)) });
    },
    khoa: privateKey,
  };
}

module.exports = { mayGia };

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import jsQR from 'jsqr';
import { X } from 'lucide-react';

/**
 * A5: Modal quét QR bằng camera — Quét thẻ thành viên ở màn Bán hàng (BanHang/ThanhKhach.jsx, P15-QR).
 * Hộp tự nó không gọi API; cha quyết định làm gì với text đọc được.
 * Đọc được QR → gọi onResult(text), dừng quét; CHA đóng hộp.
 * Vẽ qua portal ra document.body: cha nằm trong .card (backdrop-filter, z-index riêng) thì position:fixed bị bó trong thẻ (P15-QR).
 * P15-QR: onResult được trả (hoặc hứa trả) một CHUỖI lỗi → hiện lỗi trong hộp, camera quét tiếp,
 * bỏ qua đúng mã vừa lỗi (không gọi lặp mỗi khung hình). Trả undefined → như cũ.
 */
export default function QrScanModal({ onResult, onClose, tieuDe = 'Quét mã QR' }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const doneRef = useRef(false); // chặn bắn kết quả 2 lần nếu 2 frame liền đọc trúng
  const [error, setError] = useState('');
  const [loiQuet, setLoiQuet] = useState('');
  const maLoiRef = useRef(null);
  // Giữ onResult qua ref: cha render lại (hàm mới) không được tắt / mở lại camera.
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) {
          // Component đã bị đóng trong lúc chờ quyền camera → tắt ngay, đừng rò rỉ stream.
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        tick();
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.name === 'NotAllowedError'
              ? 'Chưa được cấp quyền camera. Vào cài đặt trình duyệt để bật quyền, hoặc đóng hộp rồi nhập tay.'
              : 'Không mở được camera. Đóng hộp rồi nhập tay.'
          );
        }
      }
    }

    function tick() {
      if (cancelled || doneRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code && code.data && code.data !== maLoiRef.current) {
          doneRef.current = true;
          Promise.resolve(onResultRef.current(code.data)).then((loi) => {
            if (cancelled || typeof loi !== 'string') return;
            setLoiQuet(loi);
            maLoiRef.current = code.data;
            doneRef.current = false;
            rafRef.current = requestAnimationFrame(tick);
          }).catch(() => { if (!cancelled) setLoiQuet('Lỗi khi đọc mã — đóng hộp rồi quét lại.'); });
          return; // dừng quét; chỉ quét tiếp khi onResult trả chuỗi lỗi (.then trên), còn lại cha đóng hộp → cleanup dừng stream
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    start();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.75)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '360px',
          background: '#fff',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '0.75rem 1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #eee',
          }}
        >
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{tieuDe}</span>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: '1.1rem',
              cursor: 'pointer',
              padding: '0.25rem 0.5rem',
            }}
            aria-label="Đóng"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <div style={{ padding: '1.5rem 1rem', textAlign: 'center', color: '#dc2626', fontSize: '0.85rem' }}>
            {error}
          </div>
        ) : (
          <div style={{ position: 'relative', background: '#000' }}>
            <video
              ref={videoRef}
              playsInline
              muted
              style={{ width: '100%', display: 'block', maxHeight: '70vh' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: '15%',
                border: '2px solid #22c55e',
                borderRadius: '8px',
                pointerEvents: 'none',
              }}
            />
          </div>
        )}
        {loiQuet && (
          <div style={{ margin: '0.75rem', padding: '0.5rem 0.75rem', borderRadius: '8px', background: '#fef2f2', color: '#991b1b', fontSize: '0.8rem' }}>
            <X className="ic" size="1em" aria-hidden="true" /> {loiQuet}
          </div>
        )}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>,
    document.body
  );
}

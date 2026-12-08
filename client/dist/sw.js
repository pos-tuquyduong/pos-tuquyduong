/**
 * POS Tú Quý Đường - Service Worker v1
 * Network-first với cache fallback
 */

const CACHE_NAME = 'pos-tqd-v2';

// Assets cache khi install
const PRECACHE = [
  '/',
  '/manifest.json'
];

// Install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch((err) => console.error('[SW] Install failed:', err))
  );
});

// Activate
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch - Network first
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // Skip non-GET
  if (request.method !== 'GET') return;
  
  // Skip API - luôn lấy từ network
  if (request.url.includes('/api/')) return;
  
  // Skip external
  if (!request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => {
        if (cached) return cached;
        if (request.mode === 'navigate') return caches.match('/');
        return new Response('Offline', { status: 503 });
      }))
  );
});

// THONG-BAO-POS-1 — tin báo về điện thoại nhân viên (máy chủ: server/thong_bao_nv). Thân: { tieu_de, noi_dung, url, tag }.
// tag = mã sự kiện: cùng sự kiện không hiện hai tin. Thân hỏng vẫn hiện một tin chung (trình duyệt phạt push không hiện tin).
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = {}; }
  event.waitUntil(self.registration.showNotification(d.tieu_de || 'POS Tứ Quý Đường', {
    body: d.noi_dung || 'Có việc mới ở quán',
    tag: d.tag || undefined,
    icon: '/icons/icon-192x192.png',
    data: { url: d.url },
  }));
});

// Chạm tin → mở đúng màn. Chỉ đường dẫn CÙNG gốc bắt đầu bằng một "/" (không "//", không javascript:, không trang ngoài) — còn lại mở trang chủ POS.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const u = event.notification.data && event.notification.data.url;
  const dich = self.location.origin + (typeof u === 'string' && u.startsWith('/') && !u.startsWith('//') && !u.includes('\\') ? u : '/');
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ds) => {
    const cua = ds.find((c) => c.url.startsWith(self.location.origin + '/'));
    // navigate bị từ chối khi cửa sổ không do sw điều khiển (tải lại cứng) → mở cửa sổ mới đúng màn.
    if (cua) return cua.focus().then(() => cua.navigate(dich)).catch(() => self.clients.openWindow(dich));
    return self.clients.openWindow(dich);
  }));
});

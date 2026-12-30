/**
 * Logo Cache Helper — Single source of truth
 * Cache-first + TTL 24h: trả cache ngay, tự refresh nền nếu cũ
 * Mọi trang import { getLogo } từ đây
 */
import { dauKho } from './khoQuay.js';   // BAN-THAT-1

const CACHE_KEY = 'pos_invoice_settings_cache';
const TTL = 24 * 60 * 60 * 1000; // 24 giờ
export const HAN_CHO_LOGO_MS = 8000; // LOGO-CHO-1: tải logo kẹt thì bỏ sau 8 giây

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Không đọc được cache logo (localStorage lỗi/dữ liệu hỏng, bỏ qua):', e);
  }
  return null;
}

function writeLogoToCache(logo) {
  try {
    const cached = readCache() || {};
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      ...cached, logo, timestamp: Date.now()
    }));
  } catch (e) {
    console.warn('Không ghi được cache logo (localStorage đầy/chặn, bỏ qua):', e);
  }
}

async function fetchLogoFromAPI(hanMs) {
  // Không bao giờ ném, không bao giờ chờ quá hanMs: lỗi / quá hạn → logo trong bộ nhớ tạm nếu có, không thì ''
  const huy = new AbortController();
  const dongHo = setTimeout(() => huy.abort(), hanMs);
  try {
    const token = localStorage.getItem('pos_token');
    if (!token) return '';
    const res = await fetch('/api/pos/settings/store_logo', {
      headers: { 'Authorization': 'Bearer ' + token, ...dauKho() },
      signal: huy.signal
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data.success && data.data?.value) {
      writeLogoToCache(data.data.value);
      return data.data.value;
    }
    return '';
  } catch (e) {
    console.warn('Không tải được logo (bỏ qua, dùng logo trong bộ nhớ tạm nếu có):', e);
    return readCache()?.logo || '';
  } finally {
    clearTimeout(dongHo);
  }
}

export async function getLogo(hanMs = HAN_CHO_LOGO_MS) {
  const cached = readCache();
  const cachedLogo = cached?.logo || '';
  const age = cached?.timestamp ? Date.now() - cached.timestamp : Infinity;

  // Cache có logo + còn fresh → trả ngay
  if (cachedLogo && age < TTL) return cachedLogo;

  // Cache có logo + cũ → trả ngay, refresh ngầm (hàm không ném)
  if (cachedLogo && age >= TTL) {
    fetchLogoFromAPI(hanMs);
    return cachedLogo;
  }

  // Không có cache → chờ tối đa hanMs rồi thôi (LOGO-CHO-1: không bao giờ treo màn)
  return fetchLogoFromAPI(hanMs);
}

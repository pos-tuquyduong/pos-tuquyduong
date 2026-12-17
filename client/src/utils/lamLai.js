/**
 * LAM-LAI-1 — phép thuần của hộp "Làm lại" (components/HopLamLai.jsx; bản mẫu ban_mau_pos.html khungLamLai). Màn KHÔNG tính giá vốn / hạn mức:
 * máy chủ (server/kho/lamLai.js) là trọng tài — trả 409 VUOT_HAN_MUC thì hộp đổi sang "Gửi quản lý duyệt".
 * `chon` = { [dong_id]: { so_ly, ly_do, ghi_chu } }; `dong` = dòng gốc GET /kho/lam-lai/don/:id ({ dong_id, so_ly, da_lam_lai }).
 */
export const LY_DO_LAM_LAI = [['pha_nham', 'Pha nhầm'], ['lam_do', 'Làm đổ'], ['doi_y', 'Khách đổi ý'], ['khac', 'Khác']];
export const GHI_CHU_TOI_DA = 80;   // = máy chủ cắt (lamLai.GHI_CHU_TOI_DA)

/** Số ly còn làm lại được của một dòng. */
export const conLamLai = (dong) => Math.max(0, Number(dong?.so_ly || 0) - Number(dong?.da_lam_lai || 0));

/** Tích / bỏ tích một dòng (dòng hết ly → không tích được). */
export function doiTich(chon, dong) {
  const { [dong.dong_id]: co, ...con } = chon;
  if (co) return con;
  return conLamLai(dong) > 0 ? { ...chon, [dong.dong_id]: { so_ly: 1, ly_do: null, ghi_chu: '' } } : chon;
}

/** −/+ số ly: trong [1, còn lại]. */
export const doiSoLy = (chon, dong, buoc) => {
  const c = chon[dong.dong_id];
  return c ? { ...chon, [dong.dong_id]: { ...c, so_ly: Math.max(1, Math.min(conLamLai(dong), c.so_ly + buoc)) } } : chon;
};

/** Nút In / Gửi duyệt mở khi: có ít nhất một dòng tích, mọi dòng tích có lý do, "Khác" có ghi chú. */
export const chonHopLe = (chon) => {
  const ds = Object.values(chon || {});
  return ds.length > 0 && ds.every((c) => c.ly_do && (c.ly_do !== 'khac' || !!String(c.ghi_chu || '').trim()));
};

/** Thân POST /kho/lam-lai (ma_gui do api.ghiTien gắn). */
export const thanGui = (orderId, chon, nguoiDuyet = null) => ({
  order_id: orderId,
  dong: Object.entries(chon).map(([id, c]) => ({ dong_id: Number(id), so_ly: c.so_ly, ly_do: c.ly_do,
    ...(c.ly_do === 'khac' ? { ghi_chu: String(c.ghi_chu || '').replace(/\s+/g, ' ').trim().slice(0, GHI_CHU_TOI_DA) } : {}) })),
  ...(nguoiDuyet ? { nguoi_duyet: nguoiDuyet } : {}),
});

/** Nút "In" ở dòng lượt (HopLamLai): lượt ĐÃ LÀM, trạm chưa bật (in trình duyệt) hoặc trạm bật mà lượt chưa có lệnh nào (máy chủ xếp lệnh cho trạm). */
export const coNutIn = (l, tram) => l?.trang_thai === 'da_lam' && (!tram || !!l.chua_in);
export const TEN_TRANG_THAI = { da_lam: 'Đã làm', cho_duyet: 'Chờ duyệt', tu_choi: 'Bị từ chối', het_han: 'Hết hạn' };

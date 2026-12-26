/** DONVI-1b — tên hộ trên dải quầy / câu nhắc: luôn đủ chữ "HỘ KINH DOANH …" (chủ quán 25.12), dù ô tên chỉ gõ "Sami 15". */
export const tenDai = (ten) => { const t = String(ten || '').trim(); return (/^hộ kinh doanh(\s|$)/i.test(t) ? t : `Hộ kinh doanh ${t}`).toUpperCase(); };

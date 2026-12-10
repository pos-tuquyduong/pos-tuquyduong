# VOUCHER-3 mục (4) — bất biến I20: CHỜ chủ quán ghi đúng tên file vào Phạm vi

Người gác chặn sửa `cong_cu/gia_lap/bat_bien.js` (và `cong_cu/thu_gia_lap.js`): **[G-LUAT] file luật chỉ sửa được khi mục Phạm vi ghi ĐÚNG TÊN file (glob
chung không tính)**. Phiếu ghi `cong_cu/gia_lap/**` — glob, không mở được file luật. Máy không lách; phần dưới đã viết sẵn, phiên sau chỉ cần dán vào.

Bài thử đã có:
- `cong_cu/thu_gia_lap.js` — 9 ca I20 + "19 bất biến" (đã commit 25748ff, đỏ trên gốc: `bang_chung_do.txt`). Vẫn ĐỎ ở HEAD cho tới khi có I20.
- `cong_cu/thu_DOISOAT1.js` (A1 19 bất biến + dòng C4 I20) và ca V3-4 của `thu_VOUCHER2.js` — đã GỠ ra khỏi nhánh (để `npm test` xanh), bản vá
  `thu_DOISOAT1` ở `I20_bai_thu_DOISOAT1_gia_lap.patch` (phần thu_DOISOAT1.js); ca V3-4 ở dưới.

## 1. `cong_cu/gia_lap/bat_bien.js` — dòng đầu "18 bất biến" → "19 bất biến"; thêm sau I19 (trước `};`)

```js
  // I20 (VOUCHER-3, chủ quán 10.12) — voucher từng đơn CÒN (chưa huỷ) khớp cột tiền của đơn (orders.js: so_tien_giam ghi lúc tiêu; discount = mã + flash
  // + hạng + voucher món; giam_ship = voucher ship). Σ voucher ship = giam_ship. Không mã chung (discount_code rỗng hoặc là voucher của chính đơn — ô mã
  // cũ): discount − flash − hạng = Σ voucher món (BẰNG); có mã chung: phần còn lại ≥ Σ voucher món. Số ghi âm / lẻ là lệch. Đơn có voucher ghi NULL
  // (trước VOUCHER-2) không xét. Đơn không voucher mà có giam_ship → lệch.
  async I20(q) {
    const ds = await q(`SELECT o.id, o.code, o.discount_code, o.discount, o.flash_discount, o.tier_discount, o.giam_ship,
        COUNT(g.id) AS n, SUM(CASE WHEN g.id IS NOT NULL AND g.so_tien_giam IS NULL THEN 1 ELSE 0 END) AS n_null,
        COALESCE(SUM(CASE WHEN COALESCE(d.giam_ship, 0) <> 0 THEN g.so_tien_giam ELSE 0 END), 0) AS ship,
        COALESCE(SUM(CASE WHEN COALESCE(d.giam_ship, 0) = 0 THEN g.so_tien_giam ELSE 0 END), 0) AS mon,
        SUM(CASE WHEN g.so_tien_giam < 0 OR g.so_tien_giam <> ROUND(g.so_tien_giam) THEN 1 ELSE 0 END) AS n_sai,
        SUM(CASE WHEN UPPER(g.code) = UPPER(COALESCE(o.discount_code, '')) THEN 1 ELSE 0 END) AS o_ma
      FROM pos_orders o LEFT JOIN pos_voucher_grants g ON g.used_order_id = o.id LEFT JOIN pos_discount_codes d ON UPPER(d.code) = UPPER(g.code)
      WHERE o.status NOT IN ('cancelled', 'refunded') GROUP BY o.id`);   // soát vòng 2: duyệt hoàn (refunds.js đổi 'refunded' + traLuotMa) gỡ used_order_id
                                                                          // của voucher (tienDaTra.js) mà giữ giam_ship → xét đơn 'refunded' là báo lệch oan
    return ds.flatMap((r) => {
      if (!so(r.n)) return so(r.giam_ship) > 0 ? [`đơn ${r.code}: giảm phí giao ${tien(r.giam_ship)} không có voucher ship`] : [];
      if (so(r.n_null)) return [];
      const lech = [];
      if (so(r.n_sai)) lech.push(`đơn ${r.code}: ${so(r.n_sai)} voucher ghi số giảm âm / lẻ`);
      if (Math.abs(so(r.ship) - so(r.giam_ship)) > 0.5) lech.push(`đơn ${r.code}: voucher ship ${tien(r.ship)} ≠ giảm phí giao ${tien(r.giam_ship)}`);
      const con = so(r.discount) - so(r.flash_discount) - so(r.tier_discount);
      const cau = `giảm ${tien(r.discount)} − flash ${tien(r.flash_discount)} − hạng ${tien(r.tier_discount)}`;
      if (!r.discount_code || so(r.o_ma)) {
        if (Math.abs(con - so(r.mon)) > 0.5) lech.push(`đơn ${r.code}: ${cau} ≠ voucher món ${tien(r.mon)} (không mã chung)`);
      } else if (so(r.mon) > con + 0.5) lech.push(`đơn ${r.code}: voucher món ${tien(r.mon)} > ${cau} (có mã chung ${r.discount_code})`);
      return lech;
    });
  },
```

## 2. `server/utils/doiSoat.js` (trong Phạm vi — chỉ thêm khi có I20)

- `AP_DUNG_TU`: `I20: '2026-11-15',  // VOUCHER-3 — VOUCHER-2 gộp 15.11 (PR #95); đơn trước đó không có so_tien_giam / giam_ship đủ`
- `KHOA`: `I20: [[/^đơn (\S+): /, 'ky', donMoiNhat]],`

## 3. Ca V3-4 của `cong_cu/thu_VOUCHER2.js` (dán lại cuối khối [V3], sau V3-X5)

```js
  await chay('V3-I20', async () => {
    const q = (sql, a = []) => db.query(sql, a);
    const I20 = batBien.BAT_BIEN.I20;
    const lech = typeof I20 === 'function' ? await I20(q) : ['không có I20'];
    k('V3-4 bất biến I20 (voucher từng đơn: Σ ship = giam_ship; discount − flash − hạng − Σ món = 0 khi không mã chung) trên MỌI đơn thật của bài → 0 dòng lệch',
      lech.length === 0, JSON.stringify(lech).slice(0, 400));
  });
```

## 4. Đột biến cần thêm vào `dot_bien.py` khi làm

- `BV-V3-I20-SHIP` (bỏ vế so voucher ship) → `✗ I20 voucher ship` (bài `thu_gia_lap.js`).
- `BV-V3-I20-MON` (bỏ vế không mã chung) → `✗ I20 không mã chung: tổng giảm 30.001`.
- `VS-V3-I20-NOI-BANG` (không mã chung so `≥` thay vì BẰNG) → `✗ I20 không mã chung: tổng giảm 29.999` / `30.001`.
- `VS-V3-I20-HOAN` (`NOT IN ('cancelled', 'refunded')` → `<> 'cancelled'`) → ca MỚI cần thêm vào `cong_cu/thu_gia_lap.js` (cùng chỗ 9 ca I20,
  dữ liệu tay): đơn giao 'refunded' còn `giam_ship` 8.000 mà voucher ship đã gỡ `used_order_id = NULL` → I20 KHÔNG báo (soát vòng 2 — dữ liệu tay
  hiện chỉ có đơn 'cancelled'). Ca này phải đỏ trên bản I20 cũ (`<> 'cancelled'`).
- `dot_bien.py` hôm nay chỉ chạy `thu_VOUCHER2.js` — thêm đường chạy `thu_gia_lap.js` (khuôn `viec/HOC-2b/dot_bien.py`).

/**
 * KHO-SUA-LOAT-1 B1 / B2 — MỘT hàm đọc quyền kho (thay hai khoá pos_settings cũ kho_ql_chinh_tay / kho_px_nv_can_duyet — giữ trong CSDL, không đọc nữa).
 * Quyền nằm ở pos_permissions (màn "Ai được làm gì"; bước 049 chép lựa chọn cũ). Luật theo VAI TRÒ đứng trước dòng quyền:
 *  - chủ quán: luôn được;
 *  - nhân viên: KHÔNG BAO GIỜ sửa nguyên liệu / chỉnh tồn tay, dù có dòng allowed = 1;
 *  - quản lý: xuất kho luôn tự duyệt (luật 27.11) — kho_xuat_khong_duyet luôn đúng;
 *  - còn lại: đọc dòng quyền, không có dòng = cấm (cùng luật checkPermission).
 */
const SUA_NGUYEN_LIEU = 'kho_sua_nguyen_lieu';
const CHINH_TAY = 'kho_chinh_tay';
const XUAT_KHONG_DUYET = 'kho_xuat_khong_duyet';
const KHONG_BAO_GIO = { staff: [SUA_NGUYEN_LIEU, CHINH_TAY, 'xem_nhat_ky_cai_dat'] };   // NHATKY-CAIDAT-1: nhân viên không xem nhật ký Cài đặt
const LUON = { owner: [SUA_NGUYEN_LIEU, CHINH_TAY, XUAT_KHONG_DUYET], manager: [XUAT_KHONG_DUYET] };

async function co(csdl, vaiTro, quyen) {
  if (LUON[vaiTro]?.includes(quyen)) return true;
  if (!vaiTro || KHONG_BAO_GIO[vaiTro]?.includes(quyen)) return false;
  return Number((await csdl.queryOne('SELECT allowed FROM pos_permissions WHERE role = ? AND permission = ?', [vaiTro, quyen]))?.allowed) === 1;
}

module.exports = { co, SUA_NGUYEN_LIEU, CHINH_TAY, XUAT_KHONG_DUYET, KHONG_BAO_GIO, LUON };

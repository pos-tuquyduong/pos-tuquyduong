/** Bước 138 (BAN-THAT-2): dấu "đã bán thật" — TỐI ĐA một dòng (id = 1). Có dòng rồi thì nút "Bán thật (xoá số liệu thử)" khoá hẳn. tom_tat: JSON số dòng đã xoá / giữ, không tên, không SĐT. */
module.exports.chay = async (tx) => {
  await tx.run('CREATE TABLE IF NOT EXISTS pos_ban_that (id INTEGER PRIMARY KEY CHECK (id = 1), luc TEXT NOT NULL, nguoi TEXT NOT NULL, tom_tat TEXT NOT NULL)');
};

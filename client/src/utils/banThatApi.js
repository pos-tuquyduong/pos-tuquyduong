/** BAN-THAT-1 — lời gọi chế độ test ở quầy (server/ban_that/duong.js). */
import { api } from '../utils/api';   // cùng chữ với các màn (bài thử thay mạng theo chữ này)

export const banThatApi = {
  cheDo: () => api.get('/ban-that/che-do'),
  bat: (than) => api.post('/ban-that/bat', than),
  tat: () => api.post('/ban-that/tat', {}),
  xemXoaThu: () => api.get('/ban-that/xoa-thu'),   // BAN-THAT-2
  xoaThu: (than) => api.post('/ban-that/xoa-thu', than),
};

-- Bảng lượt xem ẩn danh: KHÔNG lưu IP. Chỉ mã quốc gia (do Cloudflare suy ra), trang, ngôn ngữ, nguồn, loại thiết bị, mã khách ngẫu nhiên.
CREATE TABLE IF NOT EXISTS hits (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      INTEGER NOT NULL,            -- mili giây UTC
  day     TEXT    NOT NULL,            -- YYYY-MM-DD theo giờ Việt Nam (UTC+7)
  path    TEXT    NOT NULL,
  lang    TEXT    NOT NULL DEFAULT '',
  country TEXT    NOT NULL DEFAULT 'XX',
  ref     TEXT    NOT NULL DEFAULT '', -- chỉ tên miền nguồn giới thiệu
  device  TEXT    NOT NULL DEFAULT 'desktop',
  vid     TEXT    NOT NULL DEFAULT ''  -- mã ngẫu nhiên do trình duyệt tự sinh (không liên quan IP)
);
CREATE INDEX IF NOT EXISTS idx_hits_ts ON hits(ts);
CREATE INDEX IF NOT EXISTS idx_hits_day ON hits(day);

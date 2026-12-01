-- 006: total rewatches per watchlist item.
-- Idempotent: the column is only added when it does not exist yet.
-- Existing rows get 0 from the column default.

SET @add_rewatches = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE user_anime ADD COLUMN rewatches INT UNSIGNED NOT NULL DEFAULT 0',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'user_anime'
    AND COLUMN_NAME = 'rewatches'
);

PREPARE stmt FROM @add_rewatches;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
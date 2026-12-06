-- 008: profile accent KEY per user (never a color value).
-- Allowed keys are checked by the app (users.validator.mjs).
-- Idempotent: the column is only added when it does not exist yet.
-- Existing rows get 'default' from the column default.

SET @add_accent = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE user_profiles ADD COLUMN accent VARCHAR(20) NOT NULL DEFAULT ''default''',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'user_profiles'
    AND COLUMN_NAME = 'accent'
);

PREPARE stmt FROM @add_accent;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
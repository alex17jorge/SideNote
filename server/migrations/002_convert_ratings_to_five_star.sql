UPDATE books
SET rating = rating / 2
WHERE rating IS NOT NULL;

ALTER TABLE books
    DROP CONSTRAINT IF EXISTS valid_rating;

ALTER TABLE books
    ADD CONSTRAINT valid_rating
    CHECK (rating IS NULL OR (rating >= 0 AND rating <= 5));

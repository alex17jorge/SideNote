ALTER TABLE books
    DROP COLUMN IF EXISTS current_page,
    DROP COLUMN IF EXISTS total_pages;

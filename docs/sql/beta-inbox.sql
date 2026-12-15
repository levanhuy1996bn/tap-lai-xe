-- Chỉ đọc, dành cho quản trị viên trong SQL Editor sau khi chạy 027.
select created_at, left(ticket::text,8) as code, category, build, body, diagnostics
from vdo_private.feedback
order by created_at desc
limit 100;

-- ==============================================================================
-- Supabase Storage RLS Policies for Bucket: 'card_image'
-- ==============================================================================
-- Chạy script này trong Supabase Dashboard -> SQL Editor (nếu chưa cấu hình RLS)
-- 
-- BẢO MẬT: Backend NestJS thực hiện upload và xóa ảnh bằng SUPABASE_KEY 
-- (Service Role Key), mặc định bypass RLS. Do đó, bucket này CHỈ CẦN quyền
-- SELECT công khai cho người dùng và khách xem thiệp.
-- KHÔNG cấp quyền INSERT, UPDATE, DELETE cho PUBLIC/ANON để tránh nguy cơ 
-- ghi đè hoặc xóa hàng loạt ảnh trực tiếp qua Storage API.

-- 1. Đảm bảo bucket 'card_image' tồn tại và được đặt ở chế độ Public để xem ảnh
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('card_image', 'card_image', true, 10485760, ARRAY['image/*'])
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/*'];

-- 2. Cho phép mọi người (Public & Anonymous) đọc và xem ảnh trong bucket card_image
CREATE POLICY "Public Read Access for card_image"
ON storage.objects FOR SELECT
USING (bucket_id = 'card_image');

-- 3. Xóa các policy lỏng lẻo cũ nếu đã từng khởi tạo trên Supabase:
DROP POLICY IF EXISTS "Allow Any User To Upload Wishes" ON storage.objects;
DROP POLICY IF EXISTS "Allow Update Objects in card_image" ON storage.objects;
DROP POLICY IF EXISTS "Allow Delete Objects in card_image" ON storage.objects;

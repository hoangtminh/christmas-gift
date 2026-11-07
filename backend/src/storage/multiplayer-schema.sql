-- ==============================================================================
-- Supabase PostgreSQL Schema Migration: 3D Multiplayer & Tree Access Control
-- ==============================================================================
-- Chạy script này trong Supabase Dashboard -> SQL Editor

-- 1. Bổ sung các cột cấu hình quyền riêng tư và mã truy cập vào bảng trees
ALTER TABLE trees 
ADD COLUMN IF NOT EXISTS access_code VARCHAR(12) UNIQUE,
ADD COLUMN IF NOT EXISTS is_private BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS privacy_mode VARCHAR(20) DEFAULT 'open', -- 'open' | 'approval_required'
ADD COLUMN IF NOT EXISTS max_players INT DEFAULT 16,
ADD COLUMN IF NOT EXISTS require_consent BOOLEAN DEFAULT true;

-- Sinh mã truy cập ngẫu nhiên an toàn bằng pgcrypto (thay vì MD5 tất định)
-- Nếu extension pgcrypto chưa bật:
CREATE EXTENSION IF NOT EXISTS pgcrypto;

UPDATE trees 
SET access_code = UPPER(SUBSTRING(ENCODE(gen_random_bytes(4), 'hex') FROM 1 FOR 4) || '-' || SUBSTRING(ENCODE(gen_random_bytes(4), 'hex') FROM 5 FOR 4))
WHERE access_code IS NULL AND slug != 'community';

-- 2. Bảng lưu trữ Consent và Approval của người chơi
CREATE TABLE IF NOT EXISTS tree_access_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tree_id UUID NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
    consented_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(tree_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_tree_consents_lookup ON tree_access_consents(tree_id, user_id, status);
CREATE INDEX IF NOT EXISTS idx_trees_access_code ON trees(access_code);

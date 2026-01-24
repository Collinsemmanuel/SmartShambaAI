-- =====================================================
-- FIX ALL COURSE IMAGES
-- =====================================================
-- Update ALL courses in database with proper Unsplash images
-- Handles both old courses (from courses.json) and new courses
-- =====================================================

-- Update courses by slug pattern (old courses from courses.json)
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&h=600&fit=crop&q=80'
WHERE slug LIKE '%crop%' OR slug LIKE '%maize%' AND thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c10?w=800&h=600&fit=crop&q=80'
WHERE (slug LIKE '%pest%' OR slug LIKE '%ipm%') AND (thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%');

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=800&h=600&fit=crop&q=80'
WHERE (slug LIKE '%dairy%' OR category = 'livestock') AND (thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%');

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=800&h=600&fit=crop&q=80'
WHERE slug LIKE '%poultry%' AND (thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%');

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=600&fit=crop&q=80'
WHERE (slug LIKE '%seed%' OR slug LIKE '%greenhouse%' OR slug LIKE '%vegetable%') AND (thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%');

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&h=600&fit=crop&q=80'
WHERE slug LIKE '%climate%' AND (thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%');

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&h=600&fit=crop&q=80'
WHERE (slug LIKE '%agribusiness%' OR slug LIKE '%market%' OR slug LIKE '%business%') AND (thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%');

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&h=600&fit=crop&q=80'
WHERE slug LIKE '%bee%' AND (thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%');

-- Set default image for any remaining courses without thumbnails
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=600&fit=crop&q=80'
WHERE thumbnail_url IS NULL OR thumbnail_url LIKE '/images/%';

-- Update specific courses by their known UUIDs (from the new migration)
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&h=600&fit=crop&q=80'
WHERE id = '11111111-1111-1111-1111-111111111111';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=800&h=600&fit=crop&q=80'
WHERE id = '22222222-2222-2222-2222-222222222222';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=800&h=600&fit=crop&q=80'
WHERE id = '33333333-3333-3333-3333-333333333333';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=600&fit=crop&q=80'
WHERE id = '44444444-4444-4444-4444-444444444444';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&h=600&fit=crop&q=80'
WHERE id = '55555555-5555-5555-5555-555555555555';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c10?w=800&h=600&fit=crop&q=80'
WHERE id = '66666666-6666-6666-6666-666666666666';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&h=600&fit=crop&q=80'
WHERE id = '77777777-7777-7777-7777-777777777777';

UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&h=600&fit=crop&q=80'
WHERE id = '88888888-8888-8888-8888-888888888888';

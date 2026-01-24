-- =====================================================
-- ADD COURSE THUMBNAIL IMAGES
-- =====================================================
-- Adds high-quality Unsplash images to all courses
-- Images are selected to match course content
-- Using Unsplash Source API for optimized delivery
-- =====================================================

-- Maize Farming Mastery - Golden maize field
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&h=600&fit=crop&q=80'
WHERE id = '11111111-1111-1111-1111-111111111111';

-- Dairy Farming Essentials - Dairy cows
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=800&h=600&fit=crop&q=80'
WHERE id = '22222222-2222-2222-2222-222222222222';

-- Poultry Business Success - Chickens/Poultry
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=800&h=600&fit=crop&q=80'
WHERE id = '33333333-3333-3333-3333-333333333333';

-- Vegetable Greenhouse Farming - Greenhouse with vegetables
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=600&fit=crop&q=80'
WHERE id = '44444444-4444-4444-4444-444444444444';

-- Climate-Smart Agriculture - Sustainable farming/irrigation
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&h=600&fit=crop&q=80'
WHERE id = '55555555-5555-5555-5555-555555555555';

-- Integrated Pest Management - Crops/pest control
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c10?w=800&h=600&fit=crop&q=80'
WHERE id = '66666666-6666-6666-6666-666666666666';

-- Agribusiness and Marketing - Farm market/business
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&h=600&fit=crop&q=80'
WHERE id = '77777777-7777-7777-7777-777777777777';

-- Beekeeping for Income - Bees/beehive
UPDATE courses SET thumbnail_url = 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&h=600&fit=crop&q=80'
WHERE id = '88888888-8888-8888-8888-888888888888';

-- =====================================================
-- ADD PHOTO URLS TO FACILITIES
-- =====================================================
-- Add example photos to key facilities

UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=800&h=600&fit=crop&q=80'
]
WHERE code = 'ECO-KIP-001';

UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=600&fit=crop&q=80'
]
WHERE code = 'AGG-SIR-001';

-- Add photos to extension offices
UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop&q=80'
]
WHERE type = 'extension_office' AND photo_urls IS NULL;

-- Add photos to veterinary clinics
UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800&h=600&fit=crop&q=80'
]
WHERE type = 'veterinary_clinic' AND photo_urls IS NULL;

-- Add photos to training centers
UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&h=600&fit=crop&q=80'
]
WHERE type = 'training_center' AND photo_urls IS NULL;

-- Add photos to water projects
UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1541252260730-0412e8e2108e?w=800&h=600&fit=crop&q=80'
]
WHERE type = 'water_project' AND photo_urls IS NULL;

-- Add photos to agrovets
UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=600&fit=crop&q=80'
]
WHERE type = 'agrovet' AND photo_urls IS NULL;

-- Add photos to research stations
UPDATE facilities SET photo_urls = ARRAY[
  'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=600&fit=crop&q=80'
]
WHERE type = 'research_station' AND photo_urls IS NULL;

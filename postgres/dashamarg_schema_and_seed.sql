-- ============================================================================
-- Dasha Marg — Complete PostgreSQL Schema & Migrated Data Dump
-- Generated at: 2026-12-17T06:58:56.852Z
-- Import on Ubuntu VPS: psql -U dashamarg_user -d dashamarg -f dashamarg_schema_and_seed.sql
-- ============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS "users" (
    "uid" text PRIMARY KEY NOT NULL,
    "email" text NOT NULL UNIQUE,
    "display_name" text NOT NULL,
    "phone" text NOT NULL DEFAULT '',
    "city" text DEFAULT '',
    "gotra" text DEFAULT '',
    "password_hash" text,
    "auth_provider" text NOT NULL DEFAULT 'email',
    "role" text NOT NULL DEFAULT 'customer',
    "preferred_language" text NOT NULL DEFAULT 'en',
    "status" text NOT NULL DEFAULT 'active',
    "consent_accepted" boolean NOT NULL DEFAULT true,
    "wallet_balance_paise" integer NOT NULL DEFAULT 0,
    "referral_code" text NOT NULL,
    "referral_points" integer DEFAULT 0,
    "referred_by" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "astrologers" (
    "id" text PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "display_name" text NOT NULL,
    "bio" text NOT NULL,
    "image_url" text NOT NULL,
    "specializations" jsonb NOT NULL,
    "languages" jsonb NOT NULL,
    "consultation_formats" jsonb NOT NULL,
    "chat_price_per_min" integer NOT NULL,
    "call_price_per_min" integer NOT NULL,
    "video_price_per_min" integer NOT NULL,
    "is_online" boolean NOT NULL DEFAULT true,
    "is_featured" boolean NOT NULL DEFAULT false,
    "is_active" boolean NOT NULL DEFAULT true,
    "completed_consultations" integer NOT NULL DEFAULT 0,
    "rating_avg" double precision,
    "rating_count" integer NOT NULL DEFAULT 0,
    "commission_percent" integer NOT NULL DEFAULT 70,
    "schedule_note" text NOT NULL DEFAULT '',
    "owner_uid" text,
    "verification_status" text NOT NULL DEFAULT 'verified',
    "verification_notes" text,
    "credentials" text,
    "phone" text,
    "city" text
  );
CREATE TABLE IF NOT EXISTS "products" (
    "id" text PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "name" text NOT NULL,
    "category" text NOT NULL,
    "sku" text NOT NULL,
    "description" text NOT NULL,
    "price_inr" integer NOT NULL,
    "discount_price_inr" integer,
    "stock" integer NOT NULL DEFAULT 0,
    "image_url" text NOT NULL,
    "material" text NOT NULL,
    "origin" text NOT NULL,
    "weight" text NOT NULL,
    "dimensions" text NOT NULL,
    "shipping_info" text NOT NULL,
    "return_policy" text NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true
  );
CREATE TABLE IF NOT EXISTS "consultation_packages" (
    "id" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "subtitle" text,
    "duration_minutes" integer NOT NULL,
    "price_inr" integer NOT NULL,
    "original_price_inr" integer,
    "delivery_mode" text,
    "channels" jsonb,
    "description" text NOT NULL,
    "highlights" jsonb,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );
CREATE TABLE IF NOT EXISTS "spiritual_services" (
    "id" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "category" text NOT NULL,
    "price_inr" integer NOT NULL,
    "original_price_inr" integer,
    "duration" text NOT NULL,
    "delivery_mode" text,
    "description" text NOT NULL,
    "highlights" jsonb,
    "cta_label" text,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );
CREATE TABLE IF NOT EXISTS "question_packages" (
    "code" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "sla" text NOT NULL,
    "question_count" integer,
    "price_inr" integer NOT NULL,
    "original_price_inr" integer,
    "description" text NOT NULL,
    "highlights" jsonb,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );
CREATE TABLE IF NOT EXISTS "hawan_packages" (
    "id" text PRIMARY KEY NOT NULL,
    "category" text NOT NULL,
    "title" text NOT NULL,
    "duration" text NOT NULL,
    "sanskrit_focus" text NOT NULL,
    "traditional_purpose" text NOT NULL,
    "samidha_and_samagri" jsonb NOT NULL,
    "online_price_inr" integer NOT NULL,
    "offline_price_inr" integer NOT NULL,
    "ideal_muhurta" text NOT NULL,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );
CREATE TABLE IF NOT EXISTS "orders" (
    "id" text PRIMARY KEY NOT NULL,
    "order_number" text NOT NULL,
    "user_id" text NOT NULL,
    "customer_name" text NOT NULL,
    "customer_email" text NOT NULL,
    "customer_phone" text NOT NULL,
    "items" jsonb NOT NULL,
    "subtotal_paise" integer NOT NULL,
    "discount_paise" integer NOT NULL DEFAULT 0,
    "tax_paise" integer NOT NULL DEFAULT 0,
    "shipping_paise" integer NOT NULL DEFAULT 0,
    "total_paise" integer NOT NULL,
    "coupon_code" text,
    "shipping_address" text NOT NULL,
    "payment_method" text NOT NULL,
    "payment_status" text NOT NULL,
    "order_status" text NOT NULL,
    "courier_name" text,
    "tracking_number" text,
    "delivery_notes" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "campaigns" (
    "id" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "badge" text NOT NULL,
    "message" text NOT NULL,
    "discount_percent" integer NOT NULL DEFAULT 0,
    "coupon_code" text,
    "cta_label" text NOT NULL,
    "cta_path" text NOT NULL,
    "start_date" text NOT NULL,
    "end_date" text NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "coupons" (
    "id" text PRIMARY KEY NOT NULL,
    "code" text NOT NULL UNIQUE,
    "description" text NOT NULL,
    "discount_type" text NOT NULL,
    "discount_value" integer NOT NULL,
    "min_order_inr" integer NOT NULL DEFAULT 0,
    "max_uses" integer NOT NULL DEFAULT 1000,
    "used_count" integer NOT NULL DEFAULT 0,
    "expires_at" text NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "referral_events" (
    "id" text PRIMARY KEY NOT NULL,
    "referrer_uid" text NOT NULL,
    "referrer_email" text NOT NULL,
    "referee_uid" text NOT NULL,
    "referee_email" text NOT NULL,
    "referral_code" text NOT NULL,
    "reward_inr" integer NOT NULL DEFAULT 0,
    "status" text NOT NULL,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "consultation_sessions" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "user_name" text NOT NULL,
    "user_email" text NOT NULL,
    "astrologer_id" text NOT NULL,
    "astrologer_name" text NOT NULL,
    "channel" text NOT NULL,
    "status" text NOT NULL,
    "rate_per_min_paise" integer NOT NULL,
    "free_intro_seconds" integer NOT NULL,
    "billed_seconds" integer NOT NULL DEFAULT 0,
    "total_charged_paise" integer NOT NULL DEFAULT 0,
    "messages" jsonb,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "consultation_bookings" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "customer_name" text NOT NULL,
    "customer_email" text NOT NULL,
    "astrologer_id" text NOT NULL,
    "astrologer_name" text NOT NULL,
    "package_title" text NOT NULL,
    "channel" text NOT NULL,
    "slot_key" text NOT NULL,
    "scheduled_date" text NOT NULL,
    "scheduled_time" text NOT NULL,
    "duration_minutes" integer NOT NULL,
    "amount_paise" integer NOT NULL,
    "status" text NOT NULL,
    "notes" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "paid_questions" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "customer_name" text NOT NULL,
    "astrologer_id" text NOT NULL,
    "category" text NOT NULL,
    "package_code" text NOT NULL,
    "question_text" text NOT NULL,
    "birth_summary" text,
    "amount_paise" integer NOT NULL,
    "status" text NOT NULL,
    "answer_text" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "hawan_inquiries" (
    "reference_id" text PRIMARY KEY NOT NULL,
    "category" text NOT NULL,
    "ritual_id" text NOT NULL,
    "ritual_title" text NOT NULL,
    "mode" text NOT NULL,
    "yajamana_name" text NOT NULL,
    "phone" text NOT NULL,
    "gotra" text,
    "nakshatra_or_rashi" text,
    "preferred_date" text NOT NULL,
    "city_or_location" text NOT NULL,
    "samagri_by_pandit" boolean DEFAULT true,
    "notes" text,
    "status" text NOT NULL DEFAULT 'new',
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "wallet_ledger" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "type" text NOT NULL,
    "amount_paise" integer NOT NULL,
    "balance_after_paise" integer NOT NULL,
    "reference_id" text NOT NULL,
    "description" text NOT NULL,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "birth_profiles" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "name" text NOT NULL,
    "gender" text NOT NULL DEFAULT 'unspecified',
    "birth_date" text NOT NULL,
    "birth_time" text NOT NULL,
    "place_name" text NOT NULL,
    "latitude" double precision NOT NULL,
    "longitude" double precision NOT NULL,
    "timezone" text NOT NULL,
    "ayanamsa" text NOT NULL,
    "house_system" text NOT NULL,
    "node_mode" text NOT NULL,
    "lagna_sign" text,
    "moon_sign" text,
    "nakshatra" text,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "kundli_reports" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "profile_id" text NOT NULL,
    "title" text NOT NULL,
    "lagna_sign" text NOT NULL,
    "moon_sign" text NOT NULL,
    "nakshatra" text NOT NULL,
    "ayanamsa" text NOT NULL,
    "house_system" text NOT NULL,
    "node_mode" text NOT NULL,
    "summary_json" text NOT NULL,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "wishlists" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "product_id" text NOT NULL,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "reviews" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "author_name" text NOT NULL,
    "target_type" text NOT NULL,
    "target_id" text NOT NULL,
    "rating" integer NOT NULL,
    "comment" text NOT NULL,
    "is_approved" boolean NOT NULL DEFAULT false,
    "created_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "blog_posts" (
    "id" text PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "title" text NOT NULL,
    "category" text NOT NULL,
    "author_name" text NOT NULL,
    "seo_title" text,
    "meta_description" text,
    "excerpt" text NOT NULL,
    "content" text NOT NULL,
    "published" boolean NOT NULL DEFAULT true,
    "published_at" text NOT NULL
  );
CREATE TABLE IF NOT EXISTS "app_config" (
    "key" text PRIMARY KEY NOT NULL,
    "value" jsonb NOT NULL,
    "updated_at" text NOT NULL
  );
-- Seed & Migrated Application Data
INSERT INTO "users" ("uid", "email", "display_name", "phone", "city", "gotra", "password_hash", "auth_provider", "role", "preferred_language", "status", "consent_accepted", "wallet_balance_paise", "referral_code", "referral_points", "referred_by", "created_at", "updated_at") VALUES
  ('admin_maswaeecom', 'maswaeecom@gmail.com', 'Dasha Marg Administrator', '73801-23661', 'India & Worldwide Online', '', '2c3e0889da6153a499b73aaa565b75c6:ad83aca76dcb00fb10163623d51f38dfc66f50f50712b525c54e34c4cf774ea17aa3662c08b205c4cc8ff925510a7ce5a7de41c4f9cc02a08ad4fa8389bb95f5', 'email', 'super_admin', 'en', 'active', TRUE, 0, 'DMADMIN1', 0, NULL, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z')
ON CONFLICT ("uid") DO UPDATE SET
  "email" = EXCLUDED."email",
  "display_name" = EXCLUDED."display_name",
  "phone" = EXCLUDED."phone",
  "city" = EXCLUDED."city",
  "gotra" = EXCLUDED."gotra",
  "password_hash" = EXCLUDED."password_hash",
  "auth_provider" = EXCLUDED."auth_provider",
  "role" = EXCLUDED."role",
  "preferred_language" = EXCLUDED."preferred_language",
  "status" = EXCLUDED."status",
  "consent_accepted" = EXCLUDED."consent_accepted",
  "wallet_balance_paise" = EXCLUDED."wallet_balance_paise",
  "referral_code" = EXCLUDED."referral_code",
  "referral_points" = EXCLUDED."referral_points",
  "referred_by" = EXCLUDED."referred_by",
  "created_at" = EXCLUDED."created_at",
  "updated_at" = EXCLUDED."updated_at";

INSERT INTO "astrologers" ("id", "slug", "display_name", "bio", "image_url", "specializations", "languages", "consultation_formats", "chat_price_per_min", "call_price_per_min", "video_price_per_min", "is_online", "is_featured", "is_active", "completed_consultations", "rating_avg", "rating_count", "commission_percent", "schedule_note", "owner_uid", "verification_status", "verification_notes", "credentials", "phone", "city") VALUES
  ('ms-bala', 'ms-bala', 'Ms. Bala', 'Senior Vedic Jyotish Acharya with over 18 years guiding families across Mohali, Chandigarh, and NRI households worldwide on Parashari Kundli reading, Ashtakoota marriage matching, Navamsa (D9) compatibility, and Tarot intuition.', '/src/assets/images/astrologer_ms_bala_1797346457086.jpg', '["Vedic Kundli","Marriage & Matching","Tarot & Prashna","Gemstone & Remedies"]'::jsonb, '["English","Hindi"]'::jsonb, '["chat","voice","video","in_person"]'::jsonb, 25, 35, 45, TRUE, TRUE, TRUE, 1420, 4.9, 312, 20, 'Mon–Sat · 10:00 AM – 8:00 PM IST (Mohali & Online)', NULL, 'verified', 'Core Dasha Marg practitioner verified.', 'Parashari Jyotish & Drik Ganita practitioner', '73801-23661', 'India & Worldwide (Online + Mohali & Chandigarh)'),
  ('rajesh-kaushik', 'rajesh-kaushik', 'Mr. Rajesh Kaushik', 'Renowned Jyotish, KP Sub-Lord, and Vastu Shastra consultant serving Chandigarh Tricity, Mohali, and global clients. Specializes in Vimshottari Dasha career timing, Ashtakvarga transit strength, residential/commercial Vastu, and Shastric Hawan Muhurta.', '/src/assets/images/astrologer_rajesh_kaushik_1797346459710.jpg', '["KP Astrology","Career & Business","Vastu Shastra","Numerology & Name"]'::jsonb, '["English","Hindi"]'::jsonb, '["chat","voice","video","in_person"]'::jsonb, 30, 40, 55, TRUE, TRUE, TRUE, 1890, 4.9, 418, 20, 'Daily · 9:30 AM – 8:30 PM IST (Chandigarh & Online)', NULL, 'verified', 'Core Dasha Marg practitioner verified.', 'Parashari Jyotish & Drik Ganita practitioner', '73801-23661', 'India & Worldwide (Online + Mohali & Chandigarh)')
ON CONFLICT ("id") DO UPDATE SET
  "slug" = EXCLUDED."slug",
  "display_name" = EXCLUDED."display_name",
  "bio" = EXCLUDED."bio",
  "image_url" = EXCLUDED."image_url",
  "specializations" = EXCLUDED."specializations",
  "languages" = EXCLUDED."languages",
  "consultation_formats" = EXCLUDED."consultation_formats",
  "chat_price_per_min" = EXCLUDED."chat_price_per_min",
  "call_price_per_min" = EXCLUDED."call_price_per_min",
  "video_price_per_min" = EXCLUDED."video_price_per_min",
  "is_online" = EXCLUDED."is_online",
  "is_featured" = EXCLUDED."is_featured",
  "is_active" = EXCLUDED."is_active",
  "completed_consultations" = EXCLUDED."completed_consultations",
  "rating_avg" = EXCLUDED."rating_avg",
  "rating_count" = EXCLUDED."rating_count",
  "commission_percent" = EXCLUDED."commission_percent",
  "schedule_note" = EXCLUDED."schedule_note",
  "owner_uid" = EXCLUDED."owner_uid",
  "verification_status" = EXCLUDED."verification_status",
  "verification_notes" = EXCLUDED."verification_notes",
  "credentials" = EXCLUDED."credentials",
  "phone" = EXCLUDED."phone",
  "city" = EXCLUDED."city";

INSERT INTO "products" ("id", "slug", "name", "category", "sku", "description", "price_inr", "discount_price_inr", "stock", "image_url", "material", "origin", "weight", "dimensions", "shipping_info", "return_policy", "is_active") VALUES
  ('prod_rudraksha_5m', '5-mukhi-nepal-rudraksha-japa-mala', '5 Mukhi Nepal Rudraksha Japa Mala (108+1 Beads)', 'Rudraksha & Malas', 'DM-RUD-5M-108', 'Authentic lab-checked 5 Mukhi Himalayan Nepal Rudraksha Japa Mala (108+1 beads, 7–8 mm) strung traditionally with knotted silk thread for daily Gayatri, Mahamrityunjaya, and Baglamukhi mantra sadhana.', 1850, 1499, 28, '/src/assets/images/product_rudraksha_mala_1797346460799.jpg', 'Natural Elaeocarpus ganitrus (Nepal 5 Mukhi) & knotted silk thread', 'Nepal Himalayas (Packed & Energized in Mohali)', '48g', 'Approx. 82 cm full loop · 7.5 mm bead diameter', 'Dispatched within 24–48 hours across India.', '7-day unopened return with original lab seal.', TRUE),
  ('prod_sri_yantra', 'ashtadhatu-meru-sri-yantra-prana-pratishtha', 'Ashtadhatu Meru Sri Yantra (Energized 3D Sacred Geometry)', 'Yantras & Pooja', 'DM-YAN-SRI-03', 'Precision-cast 3D Ashtadhatu Sri Chakra Meru Yantra energized through Shastric Sri Suktam chanting and Kumkum Archana to harmonize residential Vastu, workplace prosperity, and Venus-Jupiter planetary balance.', 3400, 2890, 15, '/src/assets/images/product_sri_yantra_1797346460535.jpg', 'Traditional Ashtadhatu (Eight-Metal Sacred Alloy)', 'Varanasi Craft · Energized at Dasha Marg, Chandigarh', '320g', '7.5 cm × 7.5 cm × 5.2 cm', 'Insured courier dispatch within 48 hours.', '7-day unused return policy.', TRUE),
  ('prod_pukhraj_ring', 'ceylon-yellow-sapphire-pukhraj-panchdhatu-ring', 'Natural Yellow Sapphire (Pukhraj) Panchdhatu Ring', 'Gemstones & Rings', 'DM-GEM-PUK-425', 'Government-lab-certified unheated Ceylon Yellow Sapphire (Guru Ratna, ~4.25 Ratti) mounted in custom-sized Panchdhatu open-back setting for Jupiter strength, education, wisdom, and marital harmony.', 14500, 12900, 9, '/src/assets/images/product_gemstone_ring_1797346458644.jpg', 'Natural Corundum (Yellow Sapphire) in Panchdhatu', 'Sri Lanka (Ceylon) · Certified in India', '4.25 Ratti stone · ~6.4g total ring', 'Adjustable Ring Size (12–24 Indian)', 'Tamper-proof insured delivery with lab certificate.', '7-day return if seal and lab card remain intact.', TRUE)
ON CONFLICT ("id") DO UPDATE SET
  "slug" = EXCLUDED."slug",
  "name" = EXCLUDED."name",
  "category" = EXCLUDED."category",
  "sku" = EXCLUDED."sku",
  "description" = EXCLUDED."description",
  "price_inr" = EXCLUDED."price_inr",
  "discount_price_inr" = EXCLUDED."discount_price_inr",
  "stock" = EXCLUDED."stock",
  "image_url" = EXCLUDED."image_url",
  "material" = EXCLUDED."material",
  "origin" = EXCLUDED."origin",
  "weight" = EXCLUDED."weight",
  "dimensions" = EXCLUDED."dimensions",
  "shipping_info" = EXCLUDED."shipping_info",
  "return_policy" = EXCLUDED."return_policy",
  "is_active" = EXCLUDED."is_active";

INSERT INTO "consultation_packages" ("id", "title", "subtitle", "duration_minutes", "price_inr", "original_price_inr", "delivery_mode", "channels", "description", "highlights", "is_featured", "is_active", "created_at", "updated_at") VALUES
  ('pkg_15', '15-Minute Focused Kundli Query', 'Urgent Transit & Muhurta Check', 15, 499, NULL, 'Video, Voice, Phone or In-Person', '["video","voice","phone","in_person"]'::jsonb, 'Ideal for one urgent question on career timing, Rahu/Shani transit, or Muhurta check.', '["Single-topic D1 & Gochar review","Practical mantra & charity remedy"]'::jsonb, FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('pkg_30', '30-Minute Complete Chart & Dasha Review', 'Most Popular Personal Session', 30, 999, NULL, 'Video, Voice, Phone or In-Person', '["video","voice","phone","in_person"]'::jsonb, 'Full D1, D9 Navamsa, Vimshottari Dasha, and practical remedy consultation.', '["D1 Lagna + D9 Navamsa examination","Mahadasha / Antardasha timeline","Tailored Vedic Upaya notes"]'::jsonb, TRUE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('pkg_60', '60-Minute Family, Marriage & Vastu Deep-Dive', 'Comprehensive Household & Blueprint Review', 60, 1899, NULL, 'Video, Voice, Phone or In-Person', '["video","voice","phone","in_person"]'::jsonb, 'Detailed couple matching or residential/commercial Vastu blueprint analysis with PDF notes.', '["Full Ashtakoota & Manglik comparison","Multiple family charts or floor plan audit","Summary PDF notes included"]'::jsonb, FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z')
ON CONFLICT ("id") DO UPDATE SET
  "title" = EXCLUDED."title",
  "subtitle" = EXCLUDED."subtitle",
  "duration_minutes" = EXCLUDED."duration_minutes",
  "price_inr" = EXCLUDED."price_inr",
  "original_price_inr" = EXCLUDED."original_price_inr",
  "delivery_mode" = EXCLUDED."delivery_mode",
  "channels" = EXCLUDED."channels",
  "description" = EXCLUDED."description",
  "highlights" = EXCLUDED."highlights",
  "is_featured" = EXCLUDED."is_featured",
  "is_active" = EXCLUDED."is_active",
  "created_at" = EXCLUDED."created_at",
  "updated_at" = EXCLUDED."updated_at";

INSERT INTO "spiritual_services" ("id", "title", "category", "price_inr", "original_price_inr", "duration", "delivery_mode", "description", "highlights", "cta_label", "is_featured", "is_active", "created_at", "updated_at") VALUES
  ('srv_vastu_home', 'Residential & Plot Vastu Consultation', 'Vastu Shastra', 3500, NULL, '60–90 mins', 'Online Floor Plan + On-Site Tricity', 'Directional floor-plan evaluation, entrance Pada check, and non-demolition Vastu balancing across India, Mohali, Chandigarh & online.', '["16-zone Vastu Mandala overlay","Entrance Pada & kitchen/bedroom audit","Non-demolition corrective remedies"]'::jsonb, 'Inquire', TRUE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('srv_muhurta', 'Griha Pravesh, Marriage & Business Muhurta', 'Muhurta', 1100, NULL, 'Written report + call', 'Online Worldwide & On-Site', 'Panchang-verified auspicious date and Lagna windows customized to the family’s Janma Nakshatras.', '["Tarabala & Chandrabala verification","Shortlisted auspicious Lagna windows","15-min follow-up call"]'::jsonb, 'Inquire', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('srv_baby_naming', 'Vedic Baby Naming & Nakshatra Akshara', 'Naming & Akshara', 950, NULL, '24-hr report', 'Written PDF + Call', 'Exact Swiss Ephemeris Janma Nakshatra Pada syllables plus harmonious Chaldean name suggestions.', '["Swiss Ephemeris Nakshatra Pada syllables","15+ curated Vedic & modern names","Chaldean vibration alignment"]'::jsonb, 'Inquire', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('srv_gemstone', 'Gemstone (Ratna) & Rudraksha Suitability Audit', 'Gemstone & Remedies', 750, NULL, '30 mins', 'Video / Voice Consultation', 'Lagna-lord and Yogakaraka verification so you only wear gemstones truly auspicious for your chart.', '["Functional benefic vs malefic test","Exact Ratti weight, metal & finger","Mantra & wearing Muhurta"]'::jsonb, 'Inquire', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z')
ON CONFLICT ("id") DO UPDATE SET
  "title" = EXCLUDED."title",
  "category" = EXCLUDED."category",
  "price_inr" = EXCLUDED."price_inr",
  "original_price_inr" = EXCLUDED."original_price_inr",
  "duration" = EXCLUDED."duration",
  "delivery_mode" = EXCLUDED."delivery_mode",
  "description" = EXCLUDED."description",
  "highlights" = EXCLUDED."highlights",
  "cta_label" = EXCLUDED."cta_label",
  "is_featured" = EXCLUDED."is_featured",
  "is_active" = EXCLUDED."is_active",
  "created_at" = EXCLUDED."created_at",
  "updated_at" = EXCLUDED."updated_at";

INSERT INTO "question_packages" ("code", "title", "sla", "question_count", "price_inr", "original_price_inr", "description", "highlights", "is_featured", "is_active", "created_at", "updated_at") VALUES
  ('Q_SINGLE', 'Single Chart Question', 'Written reply within 24 hours', 1, 299, NULL, 'Detailed written Jyotish answer covering one life question based on your D1 & Dasha.', '["1 specific question answered in writing","D1 Lagna & Vimshottari Dasha check"]'::jsonb, FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('Q_CAREER_FINANCE', 'Career & Dasha Roadmap (2 Questions)', 'Written reply within 24 hours', 2, 549, NULL, 'Two focused questions examining D10 Dashamsha, Antardasha timing, and Ashtakvarga.', '["2 focused career/finance questions","D10 Dashamsha & Ashtakvarga bindus"]'::jsonb, TRUE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('Q_MARRIAGE_DEEP', 'Marriage & Compatibility Report (3 Questions)', 'Priority reply within 12 hours', 3, 799, NULL, 'In-depth written review of Ashtakoota, D9 Navamsa, and Mangal Dosha exceptions.', '["3 detailed relationship/timing questions","Priority 12-hour astrologer turnaround"]'::jsonb, FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z')
ON CONFLICT ("code") DO UPDATE SET
  "title" = EXCLUDED."title",
  "sla" = EXCLUDED."sla",
  "question_count" = EXCLUDED."question_count",
  "price_inr" = EXCLUDED."price_inr",
  "original_price_inr" = EXCLUDED."original_price_inr",
  "description" = EXCLUDED."description",
  "highlights" = EXCLUDED."highlights",
  "is_featured" = EXCLUDED."is_featured",
  "is_active" = EXCLUDED."is_active",
  "created_at" = EXCLUDED."created_at",
  "updated_at" = EXCLUDED."updated_at";

INSERT INTO "hawan_packages" ("id", "category", "title", "duration", "sanskrit_focus", "traditional_purpose", "samidha_and_samagri", "online_price_inr", "offline_price_inr", "ideal_muhurta", "is_featured", "is_active", "created_at", "updated_at") VALUES
  ('hawan_navagraha', 'vedic_hawan', 'Navagraha Shanti Hawan', '2.5 Hours', 'Navagraha Vaidik Mantras (108 Ahutis × 9)', 'Harmonizes planetary imbalances across Sun through Ketu during challenging Vimshottari Mahadasha, Antardasha, or Shani/Rahu Gochar transits.', '["Nine planetary Samidha woods (Ark, Palash, Khadira, Apamarga, Peepal, Udumbar, Shami, Durva, Kusha)","Pure A2 cow ghee, black & white til, Ashtagandha, and Panchameva"]'::jsonb, 5100, 8500, 'Morning Abhijit or Hora aligned to afflicted planet', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('hawan_griha_pravesh', 'vedic_hawan', 'Griha Pravesh & Vastu Shanti Hawan', '3 Hours', 'Vastu Purusha Suktam, Kalash Sthapana & Ganpati Yagya', 'Consecrates new homes, flats, plots, and commercial offices across Mohali, Chandigarh, and worldwide to invoke domestic peace and directional harmony.', '["Copper Kalash, mango leaves, navratna/pancharatna foundation offering, and Guggal","Mango wood, camphor, pure cow ghee, yellow mustard, and Purnahuti coconut"]'::jsonb, 5500, 11000, 'Shubh Nakshatra (Rohini, Pushya, Uttara, Revati) & clean Lagna', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('hawan_mahamrityunjaya', 'vedic_hawan', 'Maha Mrityunjaya Yagya & Rudrabhishek Hawan', '3.5 Hours', 'Tryambakam Yajamaha (1,100–5,100 Ahuti Sankalpa)', 'Dedicated Vedic Agni and Shiva prayer for health recovery, longevity, mental peace, and protection during Marka/8th-house Dasha periods.', '["Belpatra leaves, Bilva Samidha, Giloy (Amrita), Panchamrit & cow ghee","Kesar, white sandalwood, sacred Bhasma, and black sesame"]'::jsonb, 6500, 12500, 'Somavara (Monday), Pradosh, or Masik Shivaratri', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('hawan_chandi_durga', 'vedic_hawan', 'Maa Durga Saptashati & Chandi Path Hawan', '4 Hours', '700 Durga Saptashati Shlokas + Navarna Mantra Ahuti', 'Invokes Shakti protection, obstacle removal, inner fearlessness, and household prosperity during Navratri, Ashtami, or major life transitions.', '["Red hibiscus & rose petals, cloves (Laung), camphor, and honey","Guggal dhoop, Palash/mango wood, and red silk Purnahuti Vastra"]'::jsonb, 7500, 14500, 'Ashtami, Navami, Tuesday or Friday morning', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('hawan_lakshmi_kuber', 'vedic_hawan', 'Shri Suktam & Lakshmi Kuber Samriddhi Hawan', '2.5 Hours', 'Rigveda Shri Suktam (16 Richas × 108) & Kamal Gatta Ahuti', 'Supports business launches, debt relief, ethical financial growth, and Dhan Yoga activation under auspicious Shukra-Guru Muhurtas.', '["108 dried Lotus seeds (Kamal Gatta), saffron (Kesar), and rose water","Pure cow ghee, green cardamom, yellow cowrie shells & dry fruits"]'::jsonb, 5500, 9500, 'Shukravara (Friday), Purnima, Pushya Yoga or Akshaya Tritiya', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('hawan_kal_sarp_pitru', 'vedic_hawan', 'Rahu-Ketu, Kaal Sarp & Pitru Shanti Hawan', '3 Hours', 'Rahu-Ketu Vaidik Sukta & Kusha Til Tarpan Vidhi', 'Pacifies Rahu/Ketu nodal afflictions, Kaal Sarp Yoga restlessness, and ancestral Pitru Dosha noted in the natal Kundli.', '["Durva grass, Kusha Samidha, black sesame (Til), barley (Jau), and sandalwood","Silver/copper Naga-Nagin pair, Panchagavya, and pure cow ghee"]'::jsonb, 6100, 10500, 'Amavasya, Nag Panchami, Saturday, or Ashlesha Nakshatra', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('bagla_11k', 'baglamukhi_hawan', 'Maa Baglamukhi 11,000 Mantra Japa & Pitambara Hawan', '3.5 Hours', '36-Akshara Baglamukhi Moola Mantra (11,000 Japa + Dashansh Ahuti)', 'Essential Stambhana & protection Anushthan for clearing sudden opposition, court/regulatory stress, speech hurdles, and competitive anxiety.', '["Whole dried turmeric fingers (Haridra), yellow mustard (Peela Sarso), and marigold garlands","Pure cow ghee, Palash & Bel Samidha, and yellow Pitambara Vastra"]'::jsonb, 7101, 13500, 'Thursday (Guruvara), Ashtami, Chaturdashi or night Nishitha Muhurta', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:28:41.777Z'),
  ('bagla_36k', 'baglamukhi_hawan', 'Maa Baglamukhi 36,000 Sankalpa & Shatru Stambhana Hawan', 'Full-Day (2 Pandits)', '36,000 Moola Mantra + Baglamukhi Kavach + Hridaya Stotra', 'Intensive multi-Pandit Pitambara Anushthan following Bankhandi Kangra Vidhi for litigation resilience, business protection, and severe Mars–Rahu Dashas.', '["Turmeric powder & roots, Peela Sarso, Chana Dal, yellow Kaner flowers, and saffron","Consecrated Pitambara Yantra, coconut Purnahuti, and pure cow ghee"]'::jsonb, 15100, 24500, 'Thursday, Tuesday, Baglamukhi Jayanti, or Gupta Navratri', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('bagla_sava_lakh', 'baglamukhi_hawan', 'Sava Lakh (1.25 Lakh) Maha Pitambara Anushthan & Yagya', '5–7 Days + Final Purnahuti', '1,25,000 Moola Mantra + 12,500 Hawan Ahutis (Team of 5 Acharyas)', 'Grand classical Maha-Anushthan modeled on Siddha Peeth norms for high-stakes legal cases, corporate crises, chronic health barriers, and deep family protection.', '["5+ kg pure cow ghee, Haridra, Peela Sarso, yellow lotus/marigold, and Ashtagandha","Hand-inscribed Bhojpatra / copper Pitambara Yantra & couriered Vibhuti Prasad"]'::jsonb, 41000, 55000, 'Custom Muhurta aligned to Yajamana Janam Nakshatra & Dasha', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z'),
  ('bagla_mirchi_yagya', 'baglamukhi_hawan', 'Baglamukhi Haridra & Red Mirchi Tantrokta Shanti Hawan', '4 Hours', 'Baglamukhi Ashtottara Shatanam + Special Stambhana Ahuti', 'Traditional protective fire offering specifically for breaking persistent negative malice, business sabotage, or unexplained chronic setbacks.', '["Dried yellow turmeric, Peela Sarso, whole red chilies (handled with Shastric purification)","Pure cow ghee, camphor, white/yellow sesame, and protective Kavach thread"]'::jsonb, 9500, 16500, 'Tuesday or Saturday night / Amavasya / Ashtami', FALSE, TRUE, '2026-12-17T06:06:47.851Z', '2026-12-17T06:06:47.851Z')
ON CONFLICT ("id") DO UPDATE SET
  "category" = EXCLUDED."category",
  "title" = EXCLUDED."title",
  "duration" = EXCLUDED."duration",
  "sanskrit_focus" = EXCLUDED."sanskrit_focus",
  "traditional_purpose" = EXCLUDED."traditional_purpose",
  "samidha_and_samagri" = EXCLUDED."samidha_and_samagri",
  "online_price_inr" = EXCLUDED."online_price_inr",
  "offline_price_inr" = EXCLUDED."offline_price_inr",
  "ideal_muhurta" = EXCLUDED."ideal_muhurta",
  "is_featured" = EXCLUDED."is_featured",
  "is_active" = EXCLUDED."is_active",
  "created_at" = EXCLUDED."created_at",
  "updated_at" = EXCLUDED."updated_at";

INSERT INTO "campaigns" ("id", "title", "badge", "message", "discount_percent", "coupon_code", "cta_label", "cta_path", "start_date", "end_date", "is_active", "created_at") VALUES
  ('camp_navagraha_launch', 'Sacred Remedies & Hawan Privilege', 'FESTIVE OFFER', 'Use code VEDA10 for 10% off Sacred Rudraksha, Yantras & Pooja Samagri orders.', 10, 'VEDA10', 'Explore Sacred Store', '/shop', '2026-01-01', '2027-12-31', TRUE, '2026-12-17T06:06:47.851Z')
ON CONFLICT ("id") DO UPDATE SET
  "title" = EXCLUDED."title",
  "badge" = EXCLUDED."badge",
  "message" = EXCLUDED."message",
  "discount_percent" = EXCLUDED."discount_percent",
  "coupon_code" = EXCLUDED."coupon_code",
  "cta_label" = EXCLUDED."cta_label",
  "cta_path" = EXCLUDED."cta_path",
  "start_date" = EXCLUDED."start_date",
  "end_date" = EXCLUDED."end_date",
  "is_active" = EXCLUDED."is_active",
  "created_at" = EXCLUDED."created_at";

INSERT INTO "coupons" ("id", "code", "description", "discount_type", "discount_value", "min_order_inr", "max_uses", "used_count", "expires_at", "is_active", "created_at") VALUES
  ('coup_veda10', 'VEDA10', '10% off Sacred Store items (Rudraksha, Yantras, Samagri)', 'percent', 10, 400, 1000, 0, '2027-12-31', TRUE, '2026-12-17T06:06:47.851Z'),
  ('coup_welcome100', 'WELCOME100', 'Flat ₹100 off orders above ₹999', 'flat', 100, 999, 500, 0, '2027-12-31', TRUE, '2026-12-17T06:06:47.851Z')
ON CONFLICT ("id") DO UPDATE SET
  "code" = EXCLUDED."code",
  "description" = EXCLUDED."description",
  "discount_type" = EXCLUDED."discount_type",
  "discount_value" = EXCLUDED."discount_value",
  "min_order_inr" = EXCLUDED."min_order_inr",
  "max_uses" = EXCLUDED."max_uses",
  "used_count" = EXCLUDED."used_count",
  "expires_at" = EXCLUDED."expires_at",
  "is_active" = EXCLUDED."is_active",
  "created_at" = EXCLUDED."created_at";

INSERT INTO "blog_posts" ("id", "slug", "title", "category", "author_name", "seo_title", "meta_description", "excerpt", "content", "published", "published_at") VALUES
  ('blog_sweph', 'why-swiss-ephemeris-matters-for-vedic-kundli', 'Why Swiss Ephemeris Matters for Vedic Kundli & Dasha Accuracy', 'Vedic Astronomy', 'Mr. Rajesh Kaushik', 'Why Swiss Ephemeris Matters for Vedic Kundli Accuracy', 'Discover how Swiss Ephemeris, Lahiri Ayanamsa, and Delta-T protect Nakshatra Pada, Navamsa D9, KP Sub-Lords, and Vimshottari Dasha precision.', 'Learn how arcsecond Swiss Ephemeris planetary longitudes, Lahiri Chitrapaksha Ayanamsa, and Delta-T correction prevent Nakshatra Pada and Navamsa (D9) border errors.', 'In classical Vedic Jyotish, a shift of even two arcminutes in the Moon or Ascendant (Lagna) longitude can change a native’s Janma Nakshatra Pada, flip the Navamsa (D9) ascendant sign, or alter the starting Vimshottari Mahadasha balance by several months.

Many consumer horoscope generators rely on simplified polynomial equations that drift by several arcminutes around sunrise, solar ingress (Sankranti), and retrograde stations. By contrast, the Swiss Ephemeris C library—engineered directly from NASA JPL DE431 high-precision ephemerides—calculates geocentric and topocentric planetary positions, true vs. mean lunar nodes (Rahu and Ketu), historical Delta-T terrestrial time corrections, and Chitrapaksha (Lahiri) Ayanamsa down to sub-arcsecond precision.

Why this matters in real readings:
1. D9 Navamsa & D10 Dashamsha Sensitivity: Each Navamsa spans exactly 3°20′ and each Shashtiamsha (D60) spans just 0°30′. Only true ephemeris math preserves exact divisional boundaries.
2. KP 249 Sub-Lord Cusps: Krishnamurti Paddhati predictions rely on minute Sub-Lord divisions and Placidus house cusps, where even slight refraction or timezone errors change the ruling significator.
3. Exact Suryodaya & Muhurta: Daily Panchang calculations for Mohali, Chandigarh, Delhi, or overseas cities compute apparent solar disk sunrise and sunset for your exact latitude and longitude—keeping Abhijit Muhurat, Rahu Kalam, Choghadiya, and 24 Horas accurate to the minute.

At Dasha Marg, every Free Janam Kundli, Ashtakoota matching report, and Panchang query executes natively on our Swiss Ephemeris C engine so your chart matches authoritative temple Panchangs and research-grade Jyotish software.', TRUE, '2026-01-12'),
  ('blog_ashtakoota', 'beyond-36-gun-milan-navamsa-mangal-dosha', 'Beyond 36 Gun Milan: Checking Navamsa (D9) & Mangal Dosha Exceptions', 'Marriage & Matching', 'Ms. Bala', 'Beyond 36 Gun Milan: Navamsa & Mangal Dosha Guide', 'Understand Ashtakoota 36 Gun Milan, Nadi Dosha cancellations, Navamsa D9 verification, and Mangal Dosha exceptions in Vedic marriage matching.', 'Why a 28/36 Ashtakoota score is only the first step, and how Nadi cancellations, 7th-house strength, and Mangal Dosha exceptions work in real marriage matching.', 'Families preparing for marriage matching often look solely at the headline Ashtakoota score out of 36. While Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7), and Nadi (8) capture valuable lunar temperament and physiological harmony, classical Parashari treatises treat Guna Milan as only the opening filter.

What an experienced Vedic astrologer inspects alongside the 36-point table:
1. Nadi Dosha Exceptions: Although Nadi carries 8 points out of 36, classical texts explicitly note cancellations (Nadi Dosha Parihara) when both partners share the same Rashi in different Nakshatras, or the same Nakshatra in different Padas, or when strong Guru/Shukra benefic aspects protect the 7th house.
2. Mangal (Kuja) Dosha Cancellation Rules: Mars placed in the 1st, 2nd (in some North Indian lineages), 4th, 7th, 8th, or 12th house from Lagna or Moon triggers a Mangal Dosha review—not an automatic rejection. Own-sign Aries or Scorpio, Capricorn exaltation, friendly sign Leo/Sagittarius/Pisces placements, benefic Jupiter aspects, or mutual Mars placement in the partner’s chart routinely neutralize harshness.
3. D9 Navamsa & Dasha Synchronization: Evaluating the 7th lord, Venus (for men), Jupiter (for women), and Darakaraka in the D9 Navamsa chart—alongside upcoming Mahadasha and Antardasha timelines—reveals real long-term marital resilience.

Use Dasha Marg’s free 36-point Kundli Matching tool and Mangal Dosha Calculator for instant lunar clarity, then consult Ms. Bala for a calm, non-fear-based Navamsa couple review.', TRUE, '2026-01-24'),
  ('blog_baglamukhi', 'shri-maa-baglamukhi-bankhandi-pitambara-hawan-guide', 'Shri Maa Baglamukhi Temple Bankhandi & Pitambara Hawan Tradition', 'Vedic Hawan & Sadhana', 'Dasha Marg Editorial Desk', 'Maa Baglamukhi Bankhandi Temple & Pitambara Hawan Guide', 'Explore Maa Baglamukhi Mandir Bankhandi heritage, Haridra and Peela Sarso Hawan Vidhi, and online or on-site Sankalpa guidelines.', 'Explore the heritage of Maa Baglamukhi Siddha Peeth at Bankhandi (Kangra, Himachal Pradesh) and the role of Haridra, Peela Sarso, and Sankalpa in Stambhana rituals.', 'Among India’s revered Dashamahavidya shrines, Shri Maa Baglamukhi Mandir at Bankhandi in Kangra district (Himachal Pradesh) holds deep devotion across North India, Punjab, Chandigarh, and Mohali. Revered as Pitambara Devi—the Goddess of Golden Stillness—Maa Baglamukhi embodies stillness of hostile speech, protection from unjust disputes, and steady inner discernment.

Key pillars of authentic Bankhandi-lineage Pitambara Hawan Vidhi:
1. Pitambara Samagri & Color Purity: Everything from the Pandit’s Pitambara Vastra and the Yajman’s Sankalpa cloth to whole dried turmeric rhizomes (Haridra), yellow mustard seeds (Peela Sarso), marigold flowers, Chana Dal, and pure desi cow ghee honors golden-yellow Sattvic and Stambhana resonance.
2. Panchang-Verified Muhurta: Before lighting the Agni Kund, Pandits inspect Nakshatra, Tithi, and Hora alignment while avoiding Rahu Kalam so the Sankalpa remains clean and auspicious.
3. Live Online Sankalpa vs. On-Site Mohali/Chandigarh Hawan: Devotees abroad or outside Tricity participate live via encrypted video Sankalpa with Gotra and Janma Nakshatra recitation, while Tricity families can host verified Pandits directly at home or office.

Above all, authentic Pitambara Sadhana is grounded in truth, humility, and ethical intent—offering protective spiritual steadiness during legal challenges, career crossroads, or Saturn-Rahu transit phases.', TRUE, '2026-02-05'),
  ('blog_sade_sati', 'shani-sade-sati-three-phases-dhaiya-vedic-guide', 'Shani Sade Sati & Dhaiya Explained: Rising, Peak & Setting Phases', 'Planetary Transits', 'Mr. Rajesh Kaushik', 'Shani Sade Sati & Dhaiya Phases Explained | Vedic Guide', 'Understand the Rising, Peak, and Setting phases of Shani Sade Sati, 4th/8th Shani Dhaiya, Ashtakvarga bindu strength, and practical Vedic remedies.', 'Learn how Saturn’s 7.5-year Sade Sati and 2.5-year Dhaiya work from your Janam Chandra Rashi, why Ashtakvarga bindus matter, and calm Vedic practices.', 'Few planetary transits evoke as much curiosity—or unnecessary anxiety—as Shani Sade Sati. Strictly defined, Sade Sati occurs whenever transiting Saturn (Shani) occupies the 12th, 1st (natal Moon sign), or 2nd house from your Janam Chandra Rashi. Because Saturn spends roughly 2.5 years in each sign, crossing those three houses spans approximately 7.5 years.

The three phases carry distinct lessons:
1. Rising Phase (12th from Moon): Prompts restructuring of expenses, sleep routines, and hidden obligations.
2. Peak Phase (1st / Janam Rashi): Brings direct focus onto mental endurance, personal accountability, and long-term career discipline.
3. Setting Phase (2nd from Moon): Stabilizes family responsibilities, speech, and practical financial rebuilding.

Similarly, Shani Dhaiya (Kantaka or Ashtama Shani) activates when Saturn transits the 4th or 8th sign from your natal Moon.

Why Sade Sati is not automatically negative: If Saturn is a functional benefic or Yogakaraka for your Lagna (such as Taurus, Libra, Capricorn, or Aquarius ascendants) or holds 4+ Bhinnashtakvarga bindus in the transited sign, Sade Sati frequently delivers hard-earned promotions, property acquisition, and lasting authority. Check your current phase instantly with our free Shani Sade Sati Calculator.', TRUE, '2026-02-14'),
  ('blog_vimshottari_dasha', 'vimshottari-dasha-mahadasha-antardasha-timing-guide', 'Vimshottari Dasha Guide: How Mahadasha & Antardasha Time Life Events', 'Dasha & Timing', 'Ms. Bala', 'Vimshottari Dasha Mahadasha & Antardasha Timing Guide', 'Learn how the 120-year Vimshottari Dasha cycle calculates birth balance from Moon Nakshatra and how Mahadasha and Antardasha time real events.', 'How the 120-year Parashari Vimshottari Dasha cycle works from your Moon Nakshatra degree, and how to read Mahadasha, Antardasha, and Pratyantardasha together.', 'A static birth chart (D1 Lagna) shows what karmic promises exist in a life, while Dasha systems reveal *when* those promises ripen. Among dozens of classical timing methods, Brihat Parashara Hora Shastra highlights the 120-year Vimshottari Dasha as the premier framework for human life events.

How the cycle is anchored:
Every Nakshatra spans 13°20′ (800 arcminutes) and is ruled by one of nine Grahas in fixed sequence: Ketu (7 yrs), Venus (20 yrs), Sun (6 yrs), Moon (10 yrs), Mars (7 yrs), Rahu (18 yrs), Jupiter (16 yrs), Saturn (19 yrs), and Mercury (17 yrs). The fraction of your Janma Nakshatra already crossed by the Moon at birth determines your exact opening Mahadasha balance down to days.

Reading nested periods cleanly:
- Mahadasha Lord sets the overarching multi-year stage and house themes.
- Antardasha (Bhukti) Lord acts as the catalyst delivering concrete career shifts, marriage windows, or relocation.
- Pratyantardasha refines timing down to specific weeks when paired with live Jupiter and Saturn Gochar.

Compute your complete 120-year Mahadasha, Antardasha, and Yogini Dasha timelines free with our Dasha Calculator or Free Kundli tool.', TRUE, '2026-02-21'),
  ('blog_numerology_loshu', 'vedic-numerology-mulank-bhagyank-lo-shu-grid-guide', 'Vedic Numerology: Mulank, Bhagyank, Chaldean Names & Lo Shu Grid', 'Numerology', 'Mr. Rajesh Kaushik', 'Vedic Numerology: Mulank, Bhagyank & Lo Shu Grid Guide', 'Learn how to calculate Mulank, Bhagyank, Chaldean lucky name compound numbers, and 3x3 Lo Shu Grid Rajayoga planes in Vedic numerology.', 'Master the calculation of Mulank (Driver), Bhagyank (Destiny), Chaldean name compound vibrations, and the 3×3 Lo Shu Grid Rajayoga planes.', 'Indian Anka Jyotish blends seamlessly with Chaldean sound vibrations and the 3×3 Lo Shu magic square to decode everyday numeric patterns across names, birth dates, mobile numbers, and vehicle plates.

Core numbers to calculate first:
1. Mulank (Psychic / Driver Number): Reduce your birth day (1–31) to a single digit 1–9. Mulank reflects natural instinct, first impressions, and ruling planet (1 Sun through 9 Mars).
2. Bhagyank (Destiny / Conductor Number): Sum every digit in your complete DD-MM-YYYY date of birth. Bhagyank reveals long-term career environment and life direction.
3. Chaldean Name Compound: Unlike modern alphabetical 1–9 systems, Chaldean numerology maps A–Z across planetary frequencies 1–8 (reserving 9 as sacred) and evaluates the two-digit compound sum—such as 19, 23, 24, 32, 37, or 46—before single-digit reduction.
4. Lo Shu Grid Planes: Plotting DOB digits alongside Mulank and Bhagyank into the 4-9-2 / 3-5-7 / 8-1-6 matrix reveals complete Mental, Emotional, Practical, Golden (4-5-6), and Silver (2-5-8) planes.

Test any spelling, mobile number, or date instantly with Dasha Marg’s free Numerology, Lucky Name, and Lo Shu Grid calculators.', TRUE, '2026-02-28')
ON CONFLICT ("id") DO UPDATE SET
  "slug" = EXCLUDED."slug",
  "title" = EXCLUDED."title",
  "category" = EXCLUDED."category",
  "author_name" = EXCLUDED."author_name",
  "seo_title" = EXCLUDED."seo_title",
  "meta_description" = EXCLUDED."meta_description",
  "excerpt" = EXCLUDED."excerpt",
  "content" = EXCLUDED."content",
  "published" = EXCLUDED."published",
  "published_at" = EXCLUDED."published_at";

INSERT INTO "app_config" ("key", "value", "updated_at") VALUES
  ('cms_settings', '{"brandName":"Dasha Marg","domain":"dashamarg.com","contactPhone":"73801-23661","serviceArea":"India & Worldwide Online (In-Person in Mohali & Chandigarh)","heroHeadline":"Ancient Vedic Wisdom. Personal Guidance for Your Journey.","heroSubheadline":"Discover your Kundli, understand planetary movements, connect with experienced astrologers and explore the wisdom of Vedic astrology.","freeIntroMinutes":3,"minWalletBalancePaise":5000,"gstPercent":3,"updatedAt":"2026-12-17T06:06:47.851Z"}'::jsonb, '2026-12-17T06:58:56.852Z'),
  ('referral_config', '{"enabled":true,"referrerBonusInr":100,"refereeBonusInr":50,"minQualifyingSpendInr":299,"termsNote":"When a new devotee registers using your referral code, they receive ₹50 welcome wallet credit and you receive ₹100 referral credit & 50 referral points.","pointsPerReferral":50}'::jsonb, '2026-12-17T06:58:56.852Z')
ON CONFLICT ("key") DO UPDATE SET
  "value" = EXCLUDED."value",
  "updated_at" = EXCLUDED."updated_at";

COMMIT;

import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  uid: text('uid').primaryKey(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  phone: text('phone').notNull().default(''),
  city: text('city').default(''),
  gotra: text('gotra').default(''),
  passwordHash: text('password_hash'),
  authProvider: text('auth_provider').notNull().default('email'),
  role: text('role').notNull().default('customer'),
  preferredLanguage: text('preferred_language').notNull().default('en'),
  status: text('status').notNull().default('active'),
  consentAccepted: boolean('consent_accepted').notNull().default(true),
  walletBalancePaise: integer('wallet_balance_paise').notNull().default(0),
  referralCode: text('referral_code').notNull(),
  referralPoints: integer('referral_points').default(0),
  referredBy: text('referred_by'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const astrologers = pgTable('astrologers', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  displayName: text('display_name').notNull(),
  bio: text('bio').notNull(),
  imageUrl: text('image_url').notNull(),
  specializations: jsonb('specializations').$type<string[]>().notNull(),
  languages: jsonb('languages').$type<string[]>().notNull(),
  consultationFormats: jsonb('consultation_formats').$type<string[]>().notNull(),
  chatPricePerMin: integer('chat_price_per_min').notNull(),
  callPricePerMin: integer('call_price_per_min').notNull(),
  videoPricePerMin: integer('video_price_per_min').notNull(),
  isOnline: boolean('is_online').notNull().default(true),
  isFeatured: boolean('is_featured').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  completedConsultations: integer('completed_consultations').notNull().default(0),
  ratingAvg: doublePrecision('rating_avg'),
  ratingCount: integer('rating_count').notNull().default(0),
  commissionPercent: integer('commission_percent').notNull().default(70),
  scheduleNote: text('schedule_note').notNull().default(''),
  ownerUid: text('owner_uid'),
  verificationStatus: text('verification_status').notNull().default('verified'),
  verificationNotes: text('verification_notes'),
  credentials: text('credentials'),
  phone: text('phone'),
  city: text('city'),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  sku: text('sku').notNull(),
  description: text('description').notNull(),
  priceInr: integer('price_inr').notNull(),
  discountPriceInr: integer('discount_price_inr'),
  stock: integer('stock').notNull().default(0),
  imageUrl: text('image_url').notNull(),
  material: text('material').notNull(),
  origin: text('origin').notNull(),
  weight: text('weight').notNull(),
  dimensions: text('dimensions').notNull(),
  shippingInfo: text('shipping_info').notNull(),
  returnPolicy: text('return_policy').notNull(),
  isActive: boolean('is_active').notNull().default(true),
});

export const consultationPackages = pgTable('consultation_packages', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  durationMinutes: integer('duration_minutes').notNull(),
  priceInr: integer('price_inr').notNull(),
  originalPriceInr: integer('original_price_inr'),
  deliveryMode: text('delivery_mode'),
  channels: jsonb('channels').$type<string[]>(),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>(),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const spiritualServices = pgTable('spiritual_services', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  priceInr: integer('price_inr').notNull(),
  originalPriceInr: integer('original_price_inr'),
  duration: text('duration').notNull(),
  deliveryMode: text('delivery_mode'),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>(),
  ctaLabel: text('cta_label'),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const questionPackages = pgTable('question_packages', {
  code: text('code').primaryKey(),
  title: text('title').notNull(),
  sla: text('sla').notNull(),
  questionCount: integer('question_count'),
  priceInr: integer('price_inr').notNull(),
  originalPriceInr: integer('original_price_inr'),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>(),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const hawanPackages = pgTable('hawan_packages', {
  id: text('id').primaryKey(),
  category: text('category').notNull(), // 'vedic_hawan' | 'baglamukhi_hawan'
  title: text('title').notNull(),
  duration: text('duration').notNull(),
  sanskritFocus: text('sanskrit_focus').notNull(),
  traditionalPurpose: text('traditional_purpose').notNull(),
  samidhaAndSamagri: jsonb('samidha_and_samagri').$type<string[]>().notNull(),
  onlinePriceInr: integer('online_price_inr').notNull(),
  offlinePriceInr: integer('offline_price_inr').notNull(),
  idealMuhurta: text('ideal_muhurta').notNull(),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull(),
  userId: text('user_id').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  items: jsonb('items')
    .$type<Array<{ productId: string; name: string; qty: number; unitPricePaise: number }>>()
    .notNull(),
  subtotalPaise: integer('subtotal_paise').notNull(),
  discountPaise: integer('discount_paise').notNull().default(0),
  taxPaise: integer('tax_paise').notNull().default(0),
  shippingPaise: integer('shipping_paise').notNull().default(0),
  totalPaise: integer('total_paise').notNull(),
  couponCode: text('coupon_code'),
  shippingAddress: text('shipping_address').notNull(),
  paymentMethod: text('payment_method').notNull(),
  paymentStatus: text('payment_status').notNull(),
  orderStatus: text('order_status').notNull(),
  courierName: text('courier_name'),
  trackingNumber: text('tracking_number'),
  deliveryNotes: text('delivery_notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const campaigns = pgTable('campaigns', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  badge: text('badge').notNull(),
  message: text('message').notNull(),
  discountPercent: integer('discount_percent').notNull().default(0),
  couponCode: text('coupon_code'),
  ctaLabel: text('cta_label').notNull(),
  ctaPath: text('cta_path').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: text('created_at').notNull(),
});

export const coupons = pgTable('coupons', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull(),
  discountType: text('discount_type').notNull(),
  discountValue: integer('discount_value').notNull(),
  minOrderInr: integer('min_order_inr').notNull().default(0),
  maxUses: integer('max_uses').notNull().default(1000),
  usedCount: integer('used_count').notNull().default(0),
  expiresAt: text('expires_at').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: text('created_at').notNull(),
});

export const referralEvents = pgTable('referral_events', {
  id: text('id').primaryKey(),
  referrerUid: text('referrer_uid').notNull(),
  referrerEmail: text('referrer_email').notNull(),
  refereeUid: text('referee_uid').notNull(),
  refereeEmail: text('referee_email').notNull(),
  referralCode: text('referral_code').notNull(),
  rewardInr: integer('reward_inr').notNull().default(0),
  status: text('status').notNull(),
  createdAt: text('created_at').notNull(),
});

export const consultationSessions = pgTable('consultation_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userEmail: text('user_email').notNull(),
  astrologerId: text('astrologer_id').notNull(),
  astrologerName: text('astrologer_name').notNull(),
  channel: text('channel').notNull(),
  status: text('status').notNull(),
  ratePerMinPaise: integer('rate_per_min_paise').notNull(),
  freeIntroSeconds: integer('free_intro_seconds').notNull(),
  billedSeconds: integer('billed_seconds').notNull().default(0),
  totalChargedPaise: integer('total_charged_paise').notNull().default(0),
  messages: jsonb('messages').$type<
    Array<{
      id: string;
      senderUid: string;
      senderRole: string;
      text: string;
      attachmentName?: string;
      createdAt: string;
    }>
  >(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const consultationBookings = pgTable('consultation_bookings', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  astrologerId: text('astrologer_id').notNull(),
  astrologerName: text('astrologer_name').notNull(),
  packageTitle: text('package_title').notNull(),
  channel: text('channel').notNull(),
  slotKey: text('slot_key').notNull(),
  scheduledDate: text('scheduled_date').notNull(),
  scheduledTime: text('scheduled_time').notNull(),
  durationMinutes: integer('duration_minutes').notNull(),
  amountPaise: integer('amount_paise').notNull(),
  status: text('status').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const paidQuestions = pgTable('paid_questions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  customerName: text('customer_name').notNull(),
  astrologerId: text('astrologer_id').notNull(),
  category: text('category').notNull(),
  packageCode: text('package_code').notNull(),
  questionText: text('question_text').notNull(),
  birthSummary: text('birth_summary'),
  amountPaise: integer('amount_paise').notNull(),
  status: text('status').notNull(),
  answerText: text('answer_text'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const hawanInquiries = pgTable('hawan_inquiries', {
  referenceId: text('reference_id').primaryKey(),
  category: text('category').notNull(),
  ritualId: text('ritual_id').notNull(),
  ritualTitle: text('ritual_title').notNull(),
  mode: text('mode').notNull(),
  yajamanaName: text('yajamana_name').notNull(),
  phone: text('phone').notNull(),
  gotra: text('gotra'),
  nakshatraOrRashi: text('nakshatra_or_rashi'),
  preferredDate: text('preferred_date').notNull(),
  cityOrLocation: text('city_or_location').notNull(),
  samagriByPandit: boolean('samagri_by_pandit').default(true),
  notes: text('notes'),
  status: text('status').notNull().default('new'),
  createdAt: text('created_at').notNull(),
});

export const walletLedger = pgTable('wallet_ledger', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  type: text('type').notNull(),
  amountPaise: integer('amount_paise').notNull(),
  balanceAfterPaise: integer('balance_after_paise').notNull(),
  referenceId: text('reference_id').notNull(),
  description: text('description').notNull(),
  createdAt: text('created_at').notNull(),
});

export const birthProfiles = pgTable('birth_profiles', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  gender: text('gender').notNull().default('unspecified'),
  birthDate: text('birth_date').notNull(),
  birthTime: text('birth_time').notNull(),
  placeName: text('place_name').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  timezone: text('timezone').notNull(),
  ayanamsa: text('ayanamsa').notNull(),
  houseSystem: text('house_system').notNull(),
  nodeMode: text('node_mode').notNull(),
  lagnaSign: text('lagna_sign'),
  moonSign: text('moon_sign'),
  nakshatra: text('nakshatra'),
  createdAt: text('created_at').notNull(),
});

export const kundliReports = pgTable('kundli_reports', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  profileId: text('profile_id').notNull(),
  title: text('title').notNull(),
  lagnaSign: text('lagna_sign').notNull(),
  moonSign: text('moon_sign').notNull(),
  nakshatra: text('nakshatra').notNull(),
  ayanamsa: text('ayanamsa').notNull(),
  houseSystem: text('house_system').notNull(),
  nodeMode: text('node_mode').notNull(),
  summaryJson: text('summary_json').notNull(),
  createdAt: text('created_at').notNull(),
});

export const wishlists = pgTable('wishlists', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  productId: text('product_id').notNull(),
  createdAt: text('created_at').notNull(),
});

export const reviews = pgTable('reviews', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  authorName: text('author_name').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  isApproved: boolean('is_approved').notNull().default(false),
  createdAt: text('created_at').notNull(),
});

export const blogPosts = pgTable('blog_posts', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  authorName: text('author_name').notNull(),
  seoTitle: text('seo_title'),
  metaDescription: text('meta_description'),
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  published: boolean('published').notNull().default(true),
  publishedAt: text('published_at').notNull(),
});

export const appConfig = pgTable('app_config', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});

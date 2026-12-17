import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  CONSULTATION_PACKAGES,
  INITIAL_ASTROLOGERS,
  INITIAL_BLOG_POSTS,
  INITIAL_PRODUCTS,
  QUESTION_PACKAGES,
  SPIRITUAL_SERVICES,
  type AstrologerProfile,
  type ConsultationPackageItem,
  type QuestionPackageItem,
  type SpiritualServiceItem,
  type StoreProduct,
} from '../data/catalog.ts';
import {
  BAGLAMUKHI_HAWAN_PACKAGES,
  VEDIC_HAWAN_PACKAGES,
  type HawanRitualPackage,
} from '../data/hawanCatalog.ts';
import { schedulePostgresSync } from '../db/postgresSync.ts';

export type UserRole =
  | 'customer'
  | 'astrologer'
  | 'admin'
  | 'super_admin'
  | 'shop_manager'
  | 'support'
  | 'finance'
  | 'content_manager';

export interface StoredUser {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  city?: string;
  gotra?: string;
  passwordHash?: string;
  authProvider: 'email' | 'google';
  role: UserRole;
  preferredLanguage: 'en' | 'hi';
  status: 'active' | 'suspended' | 'deletion_requested';
  consentAccepted: boolean;
  walletBalancePaise: number;
  referralCode: string;
  referralPoints?: number;
  referredBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<StoredUser, 'passwordHash'> & {
  isProfileComplete: boolean;
};

export interface ManagedAstrologer extends AstrologerProfile {
  verificationStatus: 'verified' | 'pending' | 'rejected';
  verificationNotes?: string;
  credentials?: string;
  phone?: string;
  city?: string;
}

export interface StoreOrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: Array<{ productId: string; name: string; qty: number; unitPricePaise: number }>;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  totalPaise: number;
  couponCode?: string;
  shippingAddress: string;
  paymentMethod: 'wallet' | 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  courierName?: string;
  trackingNumber?: string;
  deliveryNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromoCampaign {
  id: string;
  title: string;
  badge: string;
  message: string;
  discountPercent: number;
  couponCode?: string;
  ctaLabel: string;
  ctaPath: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface CouponRecord {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  discountValue: number; // % (1-90) or flat INR
  minOrderInr: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
}

export interface ReferralConfig {
  enabled: boolean;
  referrerBonusInr: number;
  refereeBonusInr: number;
  minQualifyingSpendInr: number;
  termsNote: string;
  pointsPerReferral: number;
}

export interface ReferralEvent {
  id: string;
  referrerUid: string;
  referrerEmail: string;
  refereeUid: string;
  refereeEmail: string;
  referralCode: string;
  rewardInr: number;
  status: 'credited' | 'pending';
  createdAt: string;
}

export interface SessionMessageRecord {
  id: string;
  senderUid: string;
  senderRole: string;
  text: string;
  attachmentName?: string;
  createdAt: string;
}

export interface ConsultationSessionRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  astrologerId: string;
  astrologerName: string;
  channel: 'chat' | 'voice' | 'video';
  status: 'requested' | 'active' | 'ended' | 'cancelled' | 'rejected';
  ratePerMinPaise: number;
  freeIntroSeconds: number;
  billedSeconds: number;
  totalChargedPaise: number;
  messages?: SessionMessageRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface ConsultationBookingRecord {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  astrologerId: string;
  astrologerName: string;
  packageTitle: string;
  channel: 'phone' | 'voice' | 'video' | 'in_person';
  slotKey: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  amountPaise: number;
  status: 'confirmed' | 'rescheduled' | 'completed' | 'cancelled' | 'refunded';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaidQuestionRecord {
  id: string;
  userId: string;
  customerName: string;
  astrologerId: string;
  category: string;
  packageCode: string;
  questionText: string;
  birthSummary?: string;
  amountPaise: number;
  status: 'awaiting_payment' | 'paid' | 'submitted' | 'assigned' | 'in_progress' | 'answered' | 'closed' | 'refunded';
  answerText?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HawanInquiryRecord {
  referenceId: string;
  category: 'vedic_hawan' | 'baglamukhi_hawan';
  ritualId: string;
  ritualTitle: string;
  mode: 'online' | 'offline';
  yajamanaName: string;
  phone: string;
  gotra?: string;
  nakshatraOrRashi?: string;
  preferredDate: string;
  cityOrLocation: string;
  samagriByPandit?: boolean;
  notes?: string;
  status: 'new' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface WalletLedgerRecord {
  id: string;
  userId: string;
  type:
    | 'recharge'
    | 'promo_credit'
    | 'referral_credit'
    | 'admin_adjustment'
    | 'chat_debit'
    | 'call_debit'
    | 'video_debit'
    | 'question_debit'
    | 'booking_debit'
    | 'order_debit'
    | 'refund';
  amountPaise: number;
  balanceAfterPaise: number;
  referenceId: string;
  description: string;
  createdAt: string;
}

export interface BirthProfileRecord {
  id: string;
  userId: string;
  name: string;
  gender: 'male' | 'female' | 'other' | 'unspecified';
  birthDate: string;
  birthTime: string;
  placeName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsa: string;
  houseSystem: string;
  nodeMode: string;
  lagnaSign?: string;
  moonSign?: string;
  nakshatra?: string;
  createdAt: string;
}

export interface KundliReportRecord {
  id: string;
  userId: string;
  profileId: string;
  title: string;
  lagnaSign: string;
  moonSign: string;
  nakshatra: string;
  ayanamsa: string;
  houseSystem: string;
  nodeMode: string;
  summaryJson: string;
  createdAt: string;
}

export interface WishlistRecord {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  userId: string;
  authorName: string;
  targetType: 'astrologer' | 'product' | 'consultation';
  targetId: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface CmsSettingsRecord {
  brandName: string;
  domain: string;
  contactPhone: string;
  serviceArea: string;
  heroHeadline: string;
  heroSubheadline: string;
  freeIntroMinutes: number;
  minWalletBalancePaise: number;
  gstPercent: number;
  updatedAt: string;
}

export interface StoreDatabase {
  users: StoredUser[];
  astrologers: ManagedAstrologer[];
  products: StoreProduct[];
  consultationPackages: ConsultationPackageItem[];
  spiritualServices: SpiritualServiceItem[];
  questionPackages: QuestionPackageItem[];
  vedicHawanPackages: HawanRitualPackage[];
  baglamukhiHawanPackages: HawanRitualPackage[];
  orders: StoreOrderRecord[];
  campaigns: PromoCampaign[];
  coupons: CouponRecord[];
  referralConfig: ReferralConfig;
  referralEvents: ReferralEvent[];
  sessions: ConsultationSessionRecord[];
  bookings: ConsultationBookingRecord[];
  paidQuestions: PaidQuestionRecord[];
  hawanInquiries: HawanInquiryRecord[];
  walletLedger: WalletLedgerRecord[];
  birthProfiles: BirthProfileRecord[];
  kundliReports: KundliReportRecord[];
  wishlists: WishlistRecord[];
  reviews: ReviewRecord[];
  blogPosts: typeof INITIAL_BLOG_POSTS;
  cmsSettings: CmsSettingsRecord;
}

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SECRET;
}

export const ADMIN_ALLOWLIST_EMAILS = ['maswaeecom@gmail.com', 'theblocktech@gmail.com'];

export function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL?.trim() || 'maswaeecom@gmail.com').toLowerCase();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

const DEFAULT_ADMIN_HASH = hashPassword('Admin@12345');

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export interface SessionTokenPayload {
  uid: string;
  email: string;
  role: UserRole;
  displayName: string;
  phone: string;
  exp: number;
}

export function issueSessionToken(user: Pick<StoredUser, 'uid' | 'email' | 'role' | 'displayName' | 'phone'>, ttlHours = 72): string {
  const payload: SessionTokenPayload = {
    uid: user.uid,
    email: user.email,
    role: user.role,
    displayName: user.displayName,
    phone: user.phone,
    exp: Date.now() + ttlHours * 3600_000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `dm_${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  if (!token.startsWith('dm_')) return null;
  const body = token.slice(3);
  const dotIdx = body.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = body.slice(0, dotIdx);
  const sig = body.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expected = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed?.uid || !parsed?.email || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function isRegisteredProfileComplete(user: Pick<StoredUser, 'email' | 'displayName' | 'phone'> | null | undefined): boolean {
  if (!user) return false;
  const hasName = typeof user.displayName === 'string' && user.displayName.trim().length >= 2;
  const hasEmail = typeof user.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim());
  const digits = typeof user.phone === 'string' ? user.phone.replace(/\D/g, '') : '';
  return hasName && hasEmail && digits.length >= 7 && digits.length <= 15;
}

export function sanitizePublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _omit, ...rest } = user;
  return {
    ...rest,
    isProfileComplete: isRegisteredProfileComplete(user),
  };
}

export function generateReferralCode(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'DM';
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${clean}${rand}`;
}

export function isAdminRoleOrEmail(role?: string, email?: string): boolean {
  if (role === 'admin' || role === 'super_admin') return true;
  if (email && ADMIN_ALLOWLIST_EMAILS.includes(email.trim().toLowerCase())) return true;
  return false;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'dashamarg-store.json');

function buildInitialStore(): StoreDatabase {
  const now = new Date().toISOString();
  const adminEmail = getConfiguredAdminEmail();
  const adminHash = process.env.ADMIN_PASSCODE_HASH?.trim() || DEFAULT_ADMIN_HASH;

  return {
    users: [
      {
        uid: 'admin_maswaeecom',
        email: adminEmail,
        displayName: 'Dasha Marg Administrator',
        phone: '73801-23661',
        city: 'India & Worldwide Online',
        passwordHash: adminHash,
        authProvider: 'email',
        role: 'super_admin',
        preferredLanguage: 'en',
        status: 'active',
        consentAccepted: true,
        walletBalancePaise: 0,
        referralCode: 'DMADMIN1',
        createdAt: now,
        updatedAt: now,
      },
    ],
    astrologers: INITIAL_ASTROLOGERS.map((a) => ({
      ...a,
      verificationStatus: 'verified',
      verificationNotes: 'Core Dasha Marg practitioner verified.',
      credentials: 'Parashari Jyotish & Drik Ganita practitioner',
      phone: '73801-23661',
      city: 'India & Worldwide (Online + Mohali & Chandigarh)',
    })),
    products: INITIAL_PRODUCTS.map((p) => ({ ...p })),
    consultationPackages: CONSULTATION_PACKAGES.map((c) => ({ ...c, highlights: c.highlights ? [...c.highlights] : [], channels: c.channels ? [...c.channels] : undefined, createdAt: now, updatedAt: now })),
    spiritualServices: SPIRITUAL_SERVICES.map((s) => ({ ...s, highlights: s.highlights ? [...s.highlights] : [], createdAt: now, updatedAt: now })),
    questionPackages: QUESTION_PACKAGES.map((q) => ({ ...q, highlights: q.highlights ? [...q.highlights] : [], createdAt: now, updatedAt: now })),
    vedicHawanPackages: VEDIC_HAWAN_PACKAGES.map((h) => ({ ...h, samidhaAndSamagri: [...h.samidhaAndSamagri], isActive: true, createdAt: now, updatedAt: now })),
    baglamukhiHawanPackages: BAGLAMUKHI_HAWAN_PACKAGES.map((h) => ({ ...h, samidhaAndSamagri: [...h.samidhaAndSamagri], isActive: true, createdAt: now, updatedAt: now })),
    orders: [],
    campaigns: [
      {
        id: 'camp_navagraha_launch',
        title: 'Sacred Remedies & Hawan Privilege',
        badge: 'FESTIVE OFFER',
        message: 'Use code VEDA10 for 10% off Sacred Rudraksha, Yantras & Pooja Samagri orders.',
        discountPercent: 10,
        couponCode: 'VEDA10',
        ctaLabel: 'Explore Sacred Store',
        ctaPath: '/shop',
        startDate: '2026-01-01',
        endDate: '2027-12-31',
        isActive: true,
        createdAt: now,
      },
    ],
    coupons: [
      {
        id: 'coup_veda10',
        code: 'VEDA10',
        description: '10% off Sacred Store items (Rudraksha, Yantras, Samagri)',
        discountType: 'percent',
        discountValue: 10,
        minOrderInr: 400,
        maxUses: 1000,
        usedCount: 0,
        expiresAt: '2027-12-31',
        isActive: true,
        createdAt: now,
      },
      {
        id: 'coup_welcome100',
        code: 'WELCOME100',
        description: 'Flat ₹100 off orders above ₹999',
        discountType: 'flat',
        discountValue: 100,
        minOrderInr: 999,
        maxUses: 500,
        usedCount: 0,
        expiresAt: '2027-12-31',
        isActive: true,
        createdAt: now,
      },
    ],
    referralConfig: {
      enabled: true,
      referrerBonusInr: 100,
      refereeBonusInr: 50,
      minQualifyingSpendInr: 299,
      termsNote: 'When a new devotee registers using your referral code, they receive ₹50 welcome wallet credit and you receive ₹100 referral credit & 50 referral points.',
      pointsPerReferral: 50,
    },
    referralEvents: [],
    sessions: [],
    bookings: [],
    paidQuestions: [],
    hawanInquiries: [],
    walletLedger: [],
    birthProfiles: [],
    kundliReports: [],
    wishlists: [],
    reviews: [],
    blogPosts: [...INITIAL_BLOG_POSTS],
    cmsSettings: {
      brandName: 'Dasha Marg',
      domain: 'dashamarg.com',
      contactPhone: '73801-23661',
      serviceArea: 'India & Worldwide Online (In-Person in Mohali & Chandigarh)',
      heroHeadline: 'Ancient Vedic Wisdom. Personal Guidance for Your Journey.',
      heroSubheadline:
        'Discover your Kundli, understand planetary movements, connect with experienced astrologers and explore the wisdom of Vedic astrology.',
      freeIntroMinutes: 3,
      minWalletBalancePaise: 5000,
      gstPercent: 3,
      updatedAt: now,
    },
  };
}

let cachedDb: StoreDatabase | null = null;

export function getStore(): StoreDatabase {
  if (cachedDb) return cachedDb;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
      const base = buildInitialStore();
      const parsedBlogs = Array.isArray(parsed.blogPosts) ? parsed.blogPosts : [];
      const mergedBlogs = parsedBlogs.map((existing) => {
        const seed = base.blogPosts.find((s) => s.slug === existing.slug);
        if (seed && existing.content.length < 700 && seed.content.length > existing.content.length) {
          return { ...seed };
        }
        return existing;
      });
      for (const seed of base.blogPosts) {
        if (!mergedBlogs.some((b) => b.slug === seed.slug)) {
          mergedBlogs.push({ ...seed });
        }
      }
      const migratedCms = { ...base.cmsSettings, ...(parsed.cmsSettings ?? {}) };
      if (!migratedCms.domain || migratedCms.domain === 'dashamarg.in') {
        migratedCms.domain = 'dashamarg.com';
      }
      if (!migratedCms.contactPhone || migratedCms.contactPhone === '7696901510') {
        migratedCms.contactPhone = '73801-23661';
      }
      if (!migratedCms.serviceArea || migratedCms.serviceArea === 'Mohali and Chandigarh, Punjab, India') {
        migratedCms.serviceArea = 'India & Worldwide Online (In-Person in Mohali & Chandigarh)';
      }
      const migratedAstrologers = Array.isArray(parsed.astrologers)
        ? parsed.astrologers.map((a) => ({
            ...a,
            phone: !a.phone || a.phone === '7696901510' ? '73801-23661' : a.phone,
            city: !a.city || a.city === 'Mohali & Chandigarh' ? 'India & Worldwide (Online + Mohali & Chandigarh)' : a.city,
          }))
        : base.astrologers;
      cachedDb = {
        ...base,
        ...parsed,
        astrologers: migratedAstrologers,
        consultationPackages: Array.isArray(parsed.consultationPackages)
          ? parsed.consultationPackages
          : base.consultationPackages,
        spiritualServices: Array.isArray(parsed.spiritualServices)
          ? parsed.spiritualServices
          : base.spiritualServices,
        questionPackages: Array.isArray(parsed.questionPackages)
          ? parsed.questionPackages
          : base.questionPackages,
        vedicHawanPackages: Array.isArray(parsed.vedicHawanPackages)
          ? parsed.vedicHawanPackages
          : base.vedicHawanPackages,
        baglamukhiHawanPackages: Array.isArray(parsed.baglamukhiHawanPackages)
          ? parsed.baglamukhiHawanPackages
          : base.baglamukhiHawanPackages,
        blogPosts: mergedBlogs,
        kundliReports: Array.isArray(parsed.kundliReports) ? parsed.kundliReports : [],
        wishlists: Array.isArray(parsed.wishlists) ? parsed.wishlists : [],
        referralConfig: { ...base.referralConfig, ...(parsed.referralConfig ?? {}) },
        cmsSettings: migratedCms,
      };
      // Ensure configured admin email has correct password hash and super_admin role
      const adminEmail = getConfiguredAdminEmail();
      const adminHash = process.env.ADMIN_PASSCODE_HASH?.trim() || DEFAULT_ADMIN_HASH;
      let adminUser = cachedDb.users.find((u) => u.email.toLowerCase() === adminEmail);
      if (!adminUser) {
        adminUser = {
          uid: 'admin_maswaeecom',
          email: adminEmail,
          displayName: 'Dasha Marg Administrator',
          phone: '73801-23661',
          city: 'India & Worldwide Online',
          passwordHash: adminHash,
          authProvider: 'email',
          role: 'super_admin',
          preferredLanguage: 'en',
          status: 'active',
          consentAccepted: true,
          walletBalancePaise: 0,
          referralCode: 'DMADMIN1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        cachedDb.users.unshift(adminUser);
      } else {
        adminUser.passwordHash = adminHash;
        if (adminUser.role !== 'super_admin' && adminUser.role !== 'admin') {
          adminUser.role = 'super_admin';
        }
      }
      return cachedDb;
    }
  } catch (err) {
    console.warn('Warning loading store JSON, initializing fresh store:', err);
  }
  cachedDb = buildInitialStore();
  saveStore(cachedDb);
  return cachedDb;
}

export function hydrateStoreCache(nextDb: StoreDatabase): void {
  cachedDb = nextDb;
}

export function saveStore(db: StoreDatabase = getStore()): void {
  cachedDb = db;
  if (process.env.NODE_ENV === 'test') return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist store database:', err);
  }
  schedulePostgresSync(db);
}

export function validateAndComputeCoupon(
  coupons: CouponRecord[],
  rawCode: string,
  subtotalInr: number,
): { valid: boolean; discountInr: number; coupon?: CouponRecord; reason?: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, discountInr: 0, reason: 'Please enter a coupon code.' };
  const coupon = coupons.find((c) => c.code.toUpperCase() === code);
  if (!coupon) return { valid: false, discountInr: 0, reason: 'Coupon code not found.' };
  if (!coupon.isActive) return { valid: false, discountInr: 0, reason: 'This coupon is currently inactive.' };
  const today = new Date().toISOString().slice(0, 10);
  if (coupon.expiresAt && coupon.expiresAt < today) {
    return { valid: false, discountInr: 0, reason: 'This coupon has expired.' };
  }
  if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, discountInr: 0, reason: 'Coupon usage limit reached.' };
  }
  if (subtotalInr < coupon.minOrderInr) {
    return {
      valid: false,
      discountInr: 0,
      reason: `Minimum order value of ₹${coupon.minOrderInr} required for ${coupon.code}.`,
    };
  }
  const discountInr =
    coupon.discountType === 'percent'
      ? Math.min(subtotalInr, Math.round((subtotalInr * coupon.discountValue) / 100))
      : Math.min(subtotalInr, Math.round(coupon.discountValue));

  return { valid: true, discountInr, coupon };
}

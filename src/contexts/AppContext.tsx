import React, { createContext, useContext, useEffect, useState } from 'react';
import { authFetch, SESSION_TOKEN_STORAGE_KEY } from '../lib/authClient';
import { SupportedLanguage, TRANSLATIONS } from '../i18n/translations';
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
} from '../data/catalog';
import {
  BAGLAMUKHI_HAWAN_PACKAGES,
  VEDIC_HAWAN_PACKAGES,
  type HawanRitualPackage,
} from '../data/hawanCatalog';

export interface UserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  city?: string;
  gotra?: string;
  authProvider?: 'email' | 'google';
  role: string;
  preferredLanguage?: SupportedLanguage;
  status: 'active' | 'suspended' | 'deletion_requested';
  consentAccepted?: boolean;
  walletBalancePaise: number;
  referralCode?: string;
  referralPoints?: number;
  referredBy?: string;
  isProfileComplete?: boolean;
}

export interface SiteSettings {
  brandName: string;
  domain: string;
  contactPhone: string;
  serviceArea: string;
  heroHeadline: string;
  heroSubheadline: string;
  freeIntroMinutes: number;
  minWalletBalancePaise: number;
  gstPercent: number;
}

export interface ActiveCampaign {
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
}

export interface ReferralProgramInfo {
  enabled: boolean;
  referrerBonusInr: number;
  refereeBonusInr: number;
  minQualifyingSpendInr: number;
  termsNote: string;
  pointsPerReferral: number;
}

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

export interface RegisterInput {
  displayName: string;
  email: string;
  phone: string;
  password: string;
  city?: string;
  gotra?: string;
  referralCode?: string;
  consentAccepted: boolean;
}

export interface CompleteProfileInput {
  displayName: string;
  phone: string;
  city?: string;
  gotra?: string;
  referralCode?: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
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
};

interface AppContextValue {
  authReady: boolean;
  userDoc: UserProfileDoc | null;
  isAuthenticated: boolean;
  isProfileComplete: boolean;
  isAdmin: boolean;
  isAstrologer: boolean;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  astrologers: AstrologerProfile[];
  setAstrologers: React.Dispatch<React.SetStateAction<AstrologerProfile[]>>;
  products: StoreProduct[];
  setProducts: React.Dispatch<React.SetStateAction<StoreProduct[]>>;
  consultationPackages: ConsultationPackageItem[];
  spiritualServices: SpiritualServiceItem[];
  questionPackages: QuestionPackageItem[];
  vedicHawanPackages: HawanRitualPackage[];
  baglamukhiHawanPackages: HawanRitualPackage[];
  blogPosts: typeof INITIAL_BLOG_POSTS;
  activeCampaigns: ActiveCampaign[];
  referralConfig: ReferralProgramInfo | null;
  refreshCatalog: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: StoreProduct, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  authModalOpen: boolean;
  authModalTab: 'register' | 'login' | 'complete';
  openAuthModal: (tab?: 'register' | 'login' | 'complete') => void;
  closeAuthModal: () => void;
  signIn: () => Promise<void>;
  registerWithEmail: (input: RegisterInput) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  completeUserProfile: (input: CompleteProfileInput) => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshUserDoc: () => Promise<void>;
  debitWalletAtomic: (params: {
    amountPaise: number;
    type: 'chat_debit' | 'call_debit' | 'video_debit' | 'question_debit' | 'booking_debit' | 'order_debit';
    referenceId: string;
    description: string;
  }) => Promise<number>;
  creditWalletAtomic: (params: {
    amountPaise: number;
    type: 'recharge' | 'promo_credit' | 'refund';
    referenceId: string;
    description: string;
  }) => Promise<number>;
  notify: (msg: string, kind?: 'success' | 'error' | 'info') => void;
  toast: { msg: string; kind: 'success' | 'error' | 'info' } | null;
}

const AppContext = createContext<AppContextValue | null>(null);

function checkAdminIdentity(docProfile: UserProfileDoc | null): boolean {
  const email = (docProfile?.email || '').toLowerCase();
  const role = docProfile?.role || '';
  if (role === 'admin' || role === 'super_admin') return true;
  if (email === 'maswaeecom@gmail.com') return true;
  return false;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [userDoc, setUserDoc] = useState<UserProfileDoc | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [astrologers, setAstrologers] = useState<AstrologerProfile[]>(INITIAL_ASTROLOGERS);
  const [products, setProducts] = useState<StoreProduct[]>(INITIAL_PRODUCTS);
  const [consultationPackages, setConsultationPackages] = useState<ConsultationPackageItem[]>(CONSULTATION_PACKAGES);
  const [spiritualServices, setSpiritualServices] = useState<SpiritualServiceItem[]>(SPIRITUAL_SERVICES);
  const [questionPackages, setQuestionPackages] = useState<QuestionPackageItem[]>(QUESTION_PACKAGES);
  const [vedicHawanPackages, setVedicHawanPackages] = useState<HawanRitualPackage[]>(VEDIC_HAWAN_PACKAGES);
  const [baglamukhiHawanPackages, setBaglamukhiHawanPackages] = useState<HawanRitualPackage[]>(BAGLAMUKHI_HAWAN_PACKAGES);
  const [blogPosts, setBlogPosts] = useState(INITIAL_BLOG_POSTS);
  const [activeCampaigns, setActiveCampaigns] = useState<ActiveCampaign[]>([]);
  const [referralConfig, setReferralConfig] = useState<ReferralProgramInfo | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'register' | 'login' | 'complete'>('register');
  const [toast, setToast] = useState<{ msg: string; kind: 'success' | 'error' | 'info' } | null>(null);

  const notify = (msg: string, kind: 'success' | 'error' | 'info' = 'info') => {
    setToast({ msg, kind });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 4500);
  };

  const openAuthModal = (tab: 'register' | 'login' | 'complete' = 'register') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  const refreshCatalog = async () => {
    try {
      const res = await fetch('/api/catalog/public');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.astrologers) && data.astrologers.length > 0) {
          setAstrologers(data.astrologers);
        }
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
        if (Array.isArray(data.consultationPackages)) {
          setConsultationPackages(data.consultationPackages);
        }
        if (Array.isArray(data.spiritualServices)) {
          setSpiritualServices(data.spiritualServices);
        }
        if (Array.isArray(data.questionPackages)) {
          setQuestionPackages(data.questionPackages);
        }
        if (Array.isArray(data.vedicHawanPackages)) {
          setVedicHawanPackages(data.vedicHawanPackages);
        }
        if (Array.isArray(data.baglamukhiHawanPackages)) {
          setBaglamukhiHawanPackages(data.baglamukhiHawanPackages);
        }
        if (Array.isArray(data.campaigns)) {
          setActiveCampaigns(data.campaigns);
        }
        if (Array.isArray(data.blogPosts) && data.blogPosts.length > 0) {
          setBlogPosts(data.blogPosts);
        }
        if (data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
        if (data.referralConfig) {
          setReferralConfig(data.referralConfig);
        }
      }
    } catch {
      // Fallback to bundled catalog if API unavailable
    }
  };

  useEffect(() => {
    refreshCatalog();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initSession = async () => {
      const storedToken = window.localStorage.getItem(SESSION_TOKEN_STORAGE_KEY);
      if (storedToken) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${storedToken}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (!cancelled && data.user) {
              setUserDoc(data.user);
              setIsAdmin(checkAdminIdentity(data.user));
              if (data.user.preferredLanguage) setLanguage(data.user.preferredLanguage);
              setAuthReady(true);
              return;
            }
          } else {
            window.localStorage.removeItem(SESSION_TOKEN_STORAGE_KEY);
          }
        } catch {
          window.localStorage.removeItem(SESSION_TOKEN_STORAGE_KEY);
        }
      }
      if (!cancelled) {
        setAuthReady(true);
      }
    };

    initSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshUserDoc = async () => {
    const storedToken = window.localStorage.getItem(SESSION_TOKEN_STORAGE_KEY);
    if (!storedToken) return;
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${storedToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      setUserDoc(data.user);
      setIsAdmin(checkAdminIdentity(data.user));
    }
  };

  const signIn = async () => {
    openAuthModal('register');
  };

  const registerWithEmail = async (input: RegisterInput) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...input, preferredLanguage: language }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed.');
    }
    window.localStorage.setItem(SESSION_TOKEN_STORAGE_KEY, data.token);
    setUserDoc(data.user);
    setIsAdmin(checkAdminIdentity(data.user));
    setAuthModalOpen(false);
    notify(`Welcome ${data.user.displayName}! Your account is registered and unlocked.`, 'success');
  };

  const loginWithEmail = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Sign-in failed.');
    }
    window.localStorage.setItem(SESSION_TOKEN_STORAGE_KEY, data.token);
    setUserDoc(data.user);
    setIsAdmin(checkAdminIdentity(data.user));
    setAuthModalOpen(false);
    notify(`Welcome back, ${data.user.displayName}.`, 'success');
  };

  const loginAdmin = async (email: string, password: string) => {
    const res = await fetch('/api/auth/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Invalid administrator credentials.');
    }
    window.localStorage.setItem(SESSION_TOKEN_STORAGE_KEY, data.token);
    setUserDoc(data.user);
    setIsAdmin(true);
    setAuthModalOpen(false);
    notify('Administrator console unlocked.', 'success');
  };

  const completeUserProfile = async (input: CompleteProfileInput) => {
    const token = window.localStorage.getItem(SESSION_TOKEN_STORAGE_KEY);
    if (!token) throw new Error('Please sign in first.');

    const res = await fetch('/api/auth/complete-profile', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...input, preferredLanguage: language }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update profile.');
    }
    setUserDoc(data.user);
    setIsAdmin(checkAdminIdentity(data.user));
    setAuthModalOpen(false);
    notify('Profile updated successfully.', 'success');
  };

  const signOutUser = async () => {
    window.localStorage.removeItem(SESSION_TOKEN_STORAGE_KEY);
    setUserDoc(null);
    setIsAdmin(false);
    notify('Signed out safely.', 'info');
  };

  const debitWalletAtomic: AppContextValue['debitWalletAtomic'] = async ({
    amountPaise,
    type,
    referenceId,
    description,
  }) => {
    if (!userDoc) throw new Error('Sign in required.');
    if (amountPaise <= 0) throw new Error('Debit amount must be positive.');
    const res = await authFetch('/api/account/wallet/debit', {
      method: 'POST',
      body: JSON.stringify({ amountPaise, type, referenceId, description }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Insufficient wallet balance. Please recharge your wallet.');
    }
    const nextBalance = Number(data.walletBalancePaise ?? 0);
    setUserDoc((prev) => (prev ? { ...prev, walletBalancePaise: nextBalance } : prev));
    return nextBalance;
  };

  const creditWalletAtomic: AppContextValue['creditWalletAtomic'] = async ({
    amountPaise,
    type,
    referenceId,
    description,
  }) => {
    if (!userDoc) throw new Error('Sign in required.');
    if (amountPaise <= 0) throw new Error('Credit amount must be positive.');
    const res = await authFetch('/api/account/wallet/credit', {
      method: 'POST',
      body: JSON.stringify({ amountPaise, type, referenceId, description }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Wallet credit failed.');
    }
    const nextBalance = Number(data.walletBalancePaise ?? 0);
    setUserDoc((prev) => (prev ? { ...prev, walletBalancePaise: nextBalance } : prev));
    return nextBalance;
  };

  const addToCart = (product: StoreProduct, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: Math.min(product.stock, i.quantity + qty) } : i,
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, qty) }];
    });
    notify(`Added ${product.name} to cart.`, 'success');
    setCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: Math.min(i.product.stock, qty) } : i)),
    );
  };

  const clearCart = () => setCart([]);

  const t = (key: string) => TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? key;

  const isAuthenticated = Boolean(userDoc);
  const isProfileComplete = Boolean(
    userDoc?.isProfileComplete ||
      (userDoc?.email && userDoc?.displayName && userDoc?.phone && userDoc.phone.replace(/\D/g, '').length >= 7),
  );

  const isAstrologer =
    Boolean(userDoc?.role === 'astrologer') ||
    astrologers.some((a) => a.ownerUid && a.ownerUid === userDoc?.uid) ||
    isAdmin;

  return (
    <AppContext.Provider
      value={{
        authReady,
        userDoc,
        isAuthenticated,
        isProfileComplete,
        isAdmin,
        isAstrologer,
        language,
        setLanguage,
        t,
        settings,
        setSettings,
        astrologers,
        setAstrologers,
        products,
        setProducts,
        consultationPackages,
        spiritualServices,
        questionPackages,
        vedicHawanPackages,
        baglamukhiHawanPackages,
        blogPosts,
        activeCampaigns,
        referralConfig,
        refreshCatalog,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartOpen,
        setCartOpen,
        authModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        signIn,
        registerWithEmail,
        loginWithEmail,
        loginAdmin,
        completeUserProfile,
        signOutUser,
        refreshUserDoc,
        debitWalletAtomic,
        creditWalletAtomic,
        notify,
        toast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

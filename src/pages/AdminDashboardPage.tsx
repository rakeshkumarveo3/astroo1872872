import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BadgeCheck,
  Database,
  Download,
  Lock,
  Megaphone,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { authFetch } from '../lib/authClient';
import type {
  CouponRecord,
  ConsultationBookingRecord,
  ConsultationSessionRecord,
  HawanInquiryRecord,
  ManagedAstrologer,
  PaidQuestionRecord,
  PromoCampaign,
  PublicUser,
  ReferralConfig,
  ReferralEvent,
  ReviewRecord,
  StoreOrderRecord,
} from '../server/store';
import type {
  ConsultationPackageItem,
  QuestionPackageItem,
  SpiritualServiceItem,
  StoreProduct,
} from '../data/catalog';
import type { HawanRitualPackage } from '../data/hawanCatalog';
import { AdminServicesManager } from '../components/AdminServicesManager';

type AdminTab =
  | 'overview'
  | 'customers'
  | 'astrologers'
  | 'consultations'
  | 'services'
  | 'campaigns'
  | 'coupons'
  | 'products'
  | 'orders'
  | 'cms';

interface AdminOverviewResponse {
  databaseInfo?: {
    primaryDatabase: string;
    authentication: string;
    serverStore: string;
    ephemerisEngine: string;
  };
  counts?: {
    customers: number;
    totalAccounts: number;
    astrologersVerified: number;
    astrologersPending: number;
    activeSessions: number;
    totalSessions: number;
    bookings: number;
    paidQuestions: number;
    hawanInquiries: number;
    orders: number;
    products: number;
    activeCampaigns: number;
    activeCoupons: number;
    referralsCredited: number;
    pendingReviews: number;
    revenuePaise: number;
  };
  settings?: {
    brandName: string;
    domain: string;
    contactPhone: string;
    serviceArea: string;
    heroHeadline: string;
    gstPercent: number;
    freeIntroMinutes: number;
  };
  reviews?: ReviewRecord[];
}

export const AdminDashboardPage: React.FC = () => {
  const {
    authReady,
    userDoc,
    isAdmin,
    settings,
    setSettings,
    loginAdmin,
    refreshCatalog,
    notify,
  } = useApp();

  // Admin Login Form State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [health, setHealth] = useState<{
    ephemerisVersion?: string;
    razorpayConfigured?: boolean;
    turnConfigured?: boolean;
    databaseEngine?: string;
  }>({});

  // Overview & Reviews
  const [overview, setOverview] = useState<AdminOverviewResponse>({});
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);

  // Customers
  const [customers, setCustomers] = useState<PublicUser[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [walletInputs, setWalletInputs] = useState<Record<string, { amount: string; note: string }>>({});

  // Astrologers
  const [managedAstrologers, setManagedAstrologers] = useState<ManagedAstrologer[]>([]);
  const [astroEdits, setAstroEdits] = useState<
    Record<string, { chat: number; call: number; video: number; commission: number; notes: string }>
  >({});
  const [newAstro, setNewAstro] = useState({
    displayName: '',
    bio: '',
    credentials: '',
    city: 'India & Worldwide Online',
    chatPricePerMin: 25,
    callPricePerMin: 30,
    videoPricePerMin: 40,
    commissionPercent: 70,
  });

  // Consultations & Hawan Inquiries
  const [sessions, setSessions] = useState<ConsultationSessionRecord[]>([]);
  const [bookings, setBookings] = useState<ConsultationBookingRecord[]>([]);
  const [paidQuestions, setPaidQuestions] = useState<PaidQuestionRecord[]>([]);
  const [questionReplies, setQuestionReplies] = useState<Record<string, string>>({});
  const [hawanInquiries, setHawanInquiries] = useState<HawanInquiryRecord[]>([]);

  // Campaigns
  const [campaigns, setCampaigns] = useState<PromoCampaign[]>([]);
  const [newCampaign, setNewCampaign] = useState({
    title: '',
    badge: 'FESTIVE OFFER',
    message: '',
    discountPercent: 10,
    couponCode: '',
    ctaLabel: 'Explore Sacred Store',
    ctaPath: '/shop',
    endDate: '2027-12-31',
  });

  // Coupons & Referrals
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percent' as 'percent' | 'flat',
    discountValue: 10,
    minOrderInr: 499,
    maxUses: 500,
    expiresAt: '2027-12-31',
  });
  const [refConfigForm, setRefConfigForm] = useState<ReferralConfig>({
    enabled: true,
    referrerBonusInr: 100,
    refereeBonusInr: 50,
    minQualifyingSpendInr: 299,
    termsNote: '',
    pointsPerReferral: 50,
  });
  const [referralEvents, setReferralEvents] = useState<ReferralEvent[]>([]);

  // Products
  const [managedProducts, setManagedProducts] = useState<StoreProduct[]>([]);
  const [productEdits, setProductEdits] = useState<Record<string, { priceInr: number; discountPriceInr: string; stock: number }>>({});
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Rudraksha',
    sku: '',
    description: '',
    priceInr: 1100,
    discountPriceInr: '',
    stock: 25,
    material: '',
    origin: 'India',
  });

  // Services & Packages
  const [managedConsultations, setManagedConsultations] = useState<ConsultationPackageItem[]>([]);
  const [managedSpiritual, setManagedSpiritual] = useState<SpiritualServiceItem[]>([]);
  const [managedQuestions, setManagedQuestions] = useState<QuestionPackageItem[]>([]);
  const [managedVedicHawans, setManagedVedicHawans] = useState<HawanRitualPackage[]>([]);
  const [managedBaglamukhiHawans, setManagedBaglamukhiHawans] = useState<HawanRitualPackage[]>([]);

  // Orders & Delivery Tracking
  const [orders, setOrders] = useState<StoreOrderRecord[]>([]);
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [orderEdits, setOrderEdits] = useState<
    Record<
      string,
      {
        orderStatus: StoreOrderRecord['orderStatus'];
        paymentStatus: StoreOrderRecord['paymentStatus'];
        courierName: string;
        trackingNumber: string;
        deliveryNotes: string;
      }
    >
  >({});

  // Brand CMS
  const [cmsForm, setCmsForm] = useState({
    brandName: settings.brandName,
    domain: settings.domain,
    contactPhone: settings.contactPhone,
    serviceArea: settings.serviceArea,
    heroHeadline: settings.heroHeadline,
    gstPercent: settings.gstPercent,
    freeIntroMinutes: settings.freeIntroMinutes,
  });

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : {}))
      .then(setHealth)
      .catch(() => {});
  }, []);

  const loadAllAdminData = async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [ovRes, custRes, astroRes, consRes, svcRes, campRes, coupRes, prodRes, ordRes] = await Promise.all([
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/customers'),
        authFetch('/api/admin/astrologers'),
        authFetch('/api/admin/consultations'),
        authFetch('/api/admin/services'),
        authFetch('/api/admin/campaigns'),
        authFetch('/api/admin/coupons'),
        authFetch('/api/admin/products'),
        authFetch('/api/admin/orders'),
      ]);

      if (ovRes.ok) {
        const ovData: AdminOverviewResponse = await ovRes.json();
        setOverview(ovData);
        setReviews(ovData.reviews || []);
        if (ovData.settings) {
          setCmsForm({
            brandName: ovData.settings.brandName,
            domain: ovData.settings.domain,
            contactPhone: ovData.settings.contactPhone,
            serviceArea: ovData.settings.serviceArea,
            heroHeadline: ovData.settings.heroHeadline,
            gstPercent: ovData.settings.gstPercent,
            freeIntroMinutes: ovData.settings.freeIntroMinutes,
          });
        }
      }
      if (custRes.ok) {
        const d = await custRes.json();
        setCustomers(d.customers || []);
      }
      if (astroRes.ok) {
        const d = await astroRes.json();
        const list: ManagedAstrologer[] = d.astrologers || [];
        setManagedAstrologers(list);
        const edits: typeof astroEdits = {};
        for (const a of list) {
          edits[a.id] = {
            chat: a.chatPricePerMin,
            call: a.callPricePerMin,
            video: a.videoPricePerMin,
            commission: a.commissionPercent,
            notes: a.verificationNotes || '',
          };
        }
        setAstroEdits(edits);
      }
      if (consRes.ok) {
        const d = await consRes.json();
        setSessions(d.sessions || []);
        setBookings(d.bookings || []);
        const qs: PaidQuestionRecord[] = d.paidQuestions || [];
        setPaidQuestions(qs);
        const replies: Record<string, string> = {};
        for (const q of qs) {
          replies[q.id] = q.answerText || '';
        }
        setQuestionReplies(replies);
        setHawanInquiries(d.hawanInquiries || []);
      }
      if (svcRes.ok) {
        const d = await svcRes.json();
        setManagedConsultations(d.consultationPackages || []);
        setManagedSpiritual(d.spiritualServices || []);
        setManagedQuestions(d.questionPackages || []);
        setManagedVedicHawans(d.vedicHawanPackages || []);
        setManagedBaglamukhiHawans(d.baglamukhiHawanPackages || []);
      }
      if (campRes.ok) {
        const d = await campRes.json();
        setCampaigns(d.campaigns || []);
      }
      if (coupRes.ok) {
        const d = await coupRes.json();
        setCoupons(d.coupons || []);
        if (d.referralConfig) setRefConfigForm(d.referralConfig);
        setReferralEvents(d.referralEvents || []);
      }
      if (prodRes.ok) {
        const d = await prodRes.json();
        const list: StoreProduct[] = d.products || [];
        setManagedProducts(list);
        const pe: typeof productEdits = {};
        for (const p of list) {
          pe[p.id] = {
            priceInr: p.priceInr,
            discountPriceInr: p.discountPriceInr ? String(p.discountPriceInr) : '',
            stock: p.stock,
          };
        }
        setProductEdits(pe);
      }
      if (ordRes.ok) {
        const d = await ordRes.json();
        const list: StoreOrderRecord[] = d.orders || [];
        setOrders(list);
        const oe: typeof orderEdits = {};
        for (const o of list) {
          oe[o.id] = {
            orderStatus: o.orderStatus,
            paymentStatus: o.paymentStatus,
            courierName: o.courierName || '',
            trackingNumber: o.trackingNumber || '',
            deliveryNotes: o.deliveryNotes || '',
          };
        }
        setOrderEdits(oe);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not load admin dashboard metrics.', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAllAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, isAdmin]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.displayName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || '').includes(q) ||
        (c.referralCode || '').toLowerCase().includes(q),
    );
  }, [customers, customerSearch]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => o.orderStatus === orderFilter);
  }, [orders, orderFilter]);

  const handleAdminFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    try {
      await loginAdmin(adminEmail.trim(), adminPassword);
      setAdminPassword('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Admin authentication failed.', 'error');
    } finally {
      setLoginBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-[#6B5E54]">
        Verifying session credentials...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-[#E5D5B8] rounded-3xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-[#4A120C] via-[#641E16] to-[#7B241C] px-6 py-5 text-white">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#F39C12]">
              <Lock className="w-3.5 h-3.5" />
              <span>Authorized Business Administration</span>
            </div>
            <h1 className="font-display text-2xl font-bold mt-1">Dasha Marg Admin Console</h1>
            <p className="text-xs text-[#F4DFC4] mt-1">
              Sign in with administrator credentials to manage customers, astrologers, consultations, campaigns, coupons, store inventory, and deliveries.
            </p>
          </div>

          <div className="p-6 space-y-4">
            {userDoc && (
              <div className="p-3 bg-[#FFF8EC] border border-[#F3D5A5] rounded-xl text-xs text-[#641E16]">
                Currently signed in as <span className="font-semibold">{userDoc.email}</span> (role: {userDoc.role}). Sign in below with an administrator account to unlock this console.
              </div>
            )}

            <form onSubmit={handleAdminFormLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="maswaeecom@gmail.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-xl focus:outline-none focus:border-[#641E16]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Admin Password</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-xl focus:outline-none focus:border-[#641E16]"
                />
              </div>
              <button
                type="submit"
                disabled={loginBusy}
                className="w-full py-2.5 bg-[#641E16] hover:bg-[#4A120C] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
              >
                {loginBusy ? 'Authenticating...' : 'Sign In to Admin Console'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ADMIN MUTATION HANDLERS
  // =========================================================================

  const handleDownloadPostgresSql = async () => {
    try {
      const res = await authFetch('/api/admin/postgres/export.sql');
      if (!res.ok) throw new Error('PostgreSQL export failed.');
      const sqlText = await res.text();
      const blob = new Blob([sqlText], { type: 'application/sql' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashamarg_postgres_backup_${new Date().toISOString().slice(0, 10)}.sql`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify('PostgreSQL schema & seed (.sql) downloaded.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'PostgreSQL SQL export failed.', 'error');
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await authFetch('/api/admin/backup');
      if (!res.ok) throw new Error('Backup export failed.');
      const backup = await res.json();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashamarg_full_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify('Full platform JSON backup downloaded.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Export failed.', 'error');
    }
  };

  const handleUpdateCustomer = async (uid: string, payload: Record<string, unknown>, successMsg: string) => {
    try {
      const res = await authFetch(`/api/admin/customers/${uid}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Customer update failed.');
      setCustomers((prev) => prev.map((c) => (c.uid === uid ? data.customer : c)));
      setWalletInputs((prev) => ({ ...prev, [uid]: { amount: '', note: '' } }));
      notify(successMsg, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleCreateAstrologer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/astrologers', {
        method: 'POST',
        body: JSON.stringify({
          ...newAstro,
          verificationStatus: 'verified',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add astrologer.');
      setNewAstro({
        displayName: '',
        bio: '',
        credentials: '',
        city: 'India & Worldwide Online',
        chatPricePerMin: 25,
        callPricePerMin: 30,
        videoPricePerMin: 40,
        commissionPercent: 70,
      });
      await loadAllAdminData();
      await refreshCatalog();
      notify(`Astrologer ${data.astrologer.displayName} created and verified.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Create astrologer failed.', 'error');
    }
  };

  const handleUpdateAstrologer = async (id: string, payload: Record<string, unknown>, msg: string) => {
    try {
      const res = await authFetch(`/api/admin/astrologers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed updating astrologer.');
      setManagedAstrologers((prev) => prev.map((a) => (a.id === id ? data.astrologer : a)));
      await refreshCatalog();
      notify(msg, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed updating astrologer.', 'error');
    }
  };

  const handleSessionStatus = async (id: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/consultations/sessions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Session update failed.');
      setSessions((prev) => prev.map((s) => (s.id === id ? data.session : s)));
      notify(`Session marked ${status}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Session update failed.', 'error');
    }
  };

  const handleBookingStatus = async (id: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/consultations/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking update failed.');
      setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
      notify(`Appointment status updated to ${status}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Booking update failed.', 'error');
    }
  };

  const handleQuestionUpdate = async (id: string, status?: string) => {
    try {
      const res = await authFetch(`/api/admin/consultations/questions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          answerText: questionReplies[id],
          ...(status ? { status } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Question update failed.');
      setPaidQuestions((prev) => prev.map((q) => (q.id === id ? data.question : q)));
      notify('Paid question updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Question update failed.', 'error');
    }
  };

  const handleHawanStatus = async (referenceId: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/consultations/hawans/${referenceId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hawan status update failed.');
      setHawanInquiries((prev) => prev.map((h) => (h.referenceId === referenceId ? data.inquiry : h)));
      notify(`Hawan inquiry ${referenceId} marked ${status}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/campaigns', {
        method: 'POST',
        body: JSON.stringify(newCampaign),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create campaign.');
      setCampaigns((prev) => [data.campaign, ...prev]);
      setNewCampaign({
        title: '',
        badge: 'FESTIVE OFFER',
        message: '',
        discountPercent: 10,
        couponCode: '',
        ctaLabel: 'Explore Sacred Store',
        ctaPath: '/shop',
        endDate: '2027-12-31',
      });
      await refreshCatalog();
      notify('Promotional campaign published.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create campaign.', 'error');
    }
  };

  const handleToggleCampaign = async (c: PromoCampaign) => {
    try {
      const res = await authFetch(`/api/admin/campaigns/${c.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Toggle failed.');
      setCampaigns((prev) => prev.map((x) => (x.id === c.id ? data.campaign : x)));
      await refreshCatalog();
      notify(`Campaign ${data.campaign.isActive ? 'activated' : 'paused'}.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Toggle failed.', 'error');
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/campaigns/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      await refreshCatalog();
      notify('Campaign removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(newCoupon),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Coupon creation failed.');
      setCoupons((prev) => [data.coupon, ...prev]);
      setNewCoupon({
        code: '',
        description: '',
        discountType: 'percent',
        discountValue: 10,
        minOrderInr: 499,
        maxUses: 500,
        expiresAt: '2027-12-31',
      });
      notify(`Coupon ${data.coupon.code} created.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Coupon creation failed.', 'error');
    }
  };

  const handleToggleCoupon = async (coupon: CouponRecord) => {
    try {
      const res = await authFetch(`/api/admin/coupons/${coupon.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Coupon update failed.');
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? data.coupon : c)));
      notify(`Coupon ${coupon.code} ${data.coupon.isActive ? 'activated' : 'paused'}.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Coupon update failed.', 'error');
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Coupon delete failed.');
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      notify('Coupon deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Coupon delete failed.', 'error');
    }
  };

  const handleSaveReferralConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/referrals', {
        method: 'PATCH',
        body: JSON.stringify(refConfigForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Referral update failed.');
      setRefConfigForm(data.referralConfig);
      await refreshCatalog();
      notify('Referral bonus rules saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Referral update failed.', 'error');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProduct,
          priceInr: Number(newProduct.priceInr),
          discountPriceInr: newProduct.discountPriceInr ? Number(newProduct.discountPriceInr) : 0,
          stock: Number(newProduct.stock),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Product creation failed.');
      setNewProduct({
        name: '',
        category: 'Rudraksha',
        sku: '',
        description: '',
        priceInr: 1100,
        discountPriceInr: '',
        stock: 25,
        material: '',
        origin: 'India',
      });
      await loadAllAdminData();
      await refreshCatalog();
      notify(`Product "${data.product.name}" added to catalog.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Product creation failed.', 'error');
    }
  };

  const handleUpdateProduct = async (id: string, payload: Record<string, unknown>, msg: string) => {
    try {
      const res = await authFetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Product update failed.');
      setManagedProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
      await refreshCatalog();
      notify(msg, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Product update failed.', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      setManagedProducts((prev) => prev.filter((p) => p.id !== id));
      await refreshCatalog();
      notify('Product deleted from catalog.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleSaveOrderDelivery = async (orderId: string) => {
    const edit = orderEdits[orderId];
    if (!edit) return;
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify(edit),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order update failed.');
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      notify(`Order ${data.order.orderNumber} delivery & status saved.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Order update failed.', 'error');
    }
  };

  const handleToggleReview = async (rev: ReviewRecord) => {
    try {
      const res = await authFetch(`/api/admin/reviews/${rev.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isApproved: !rev.isApproved }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Review moderation failed.');
      setReviews((prev) => prev.map((r) => (r.id === rev.id ? data.review : r)));
      notify(`Review ${data.review.isApproved ? 'approved' : 'hidden'}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Moderation failed.', 'error');
    }
  };

  const handleSaveCmsSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(cmsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Settings save failed.');
      setSettings((prev) => ({ ...prev, ...data.settings }));
      await refreshCatalog();
      notify('Brand, contact & GST settings published across storefront.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to publish settings.', 'error');
    }
  };

  const counts = overview.counts;
  const dbInfo = overview.databaseInfo;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            RBAC Administration Console · {userDoc?.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
            Business Control Center
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadAllAdminData}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D4C3A8] text-[#641E16] text-xs font-semibold rounded-lg hover:border-[#641E16]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPostgresSql}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D35400] text-white text-xs font-semibold rounded-lg"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Export PostgreSQL (.sql)</span>
          </button>
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#641E16] text-white text-xs font-semibold rounded-lg"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON Backup</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-[#E8DAC3] pb-2">
        {(
          [
            ['overview', 'KPI & Database'],
            ['customers', `Customers (${customers.length})`],
            ['astrologers', `Astrologers (${managedAstrologers.length})`],
            ['consultations', `Live & Bookings (${sessions.length + bookings.length})`],
            [
              'services',
              `Services & Packages (${
                managedConsultations.length +
                managedSpiritual.length +
                managedQuestions.length +
                managedVedicHawans.length +
                managedBaglamukhiHawans.length
              })`,
            ],
            ['campaigns', `Campaigns (${campaigns.length})`],
            ['coupons', `Coupons & Referrals (${coupons.length})`],
            ['products', `Products (${managedProducts.length})`],
            ['orders', `Orders & Delivery (${orders.length})`],
            ['cms', 'CMS, Reviews & Status'],
          ] as Array<[AdminTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              tab === id ? 'bg-[#641E16] text-white' : 'bg-white border border-[#E5D5B8] text-[#4B3F36] hover:border-[#641E16]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW & DATABASE ARCHITECTURE */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Registered Customers', String(counts?.customers ?? customers.length), Users],
              [
                'Astrologers (Verified / Pending)',
                `${counts?.astrologersVerified ?? 0} / ${counts?.astrologersPending ?? 0}`,
                BadgeCheck,
              ],
              ['Live / Total Consultations', `${counts?.activeSessions ?? 0} / ${counts?.totalSessions ?? 0}`, Activity],
              ['Bookings & Paid Questions', `${counts?.bookings ?? 0} / ${counts?.paidQuestions ?? 0}`, ShieldCheck],
              ['Hawan Inquiries', String(counts?.hawanInquiries ?? hawanInquiries.length), Megaphone],
              ['Store Orders', String(counts?.orders ?? orders.length), Truck],
              ['Active Campaigns & Coupons', `${counts?.activeCampaigns ?? 0} / ${counts?.activeCoupons ?? 0}`, Tag],
              [
                'Recorded Revenue',
                `₹${Math.round((counts?.revenuePaise ?? 0) / 100).toLocaleString('en-IN')}`,
                Wallet,
              ],
            ].map(([label, val, IconComp]) => {
              const Icon = IconComp as React.FC<{ className?: string }>;
              return (
                <div key={String(label)} className="bg-white border border-[#E5D5B8] rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs text-[#6B5E54]">
                    <span>{label as string}</span>
                    <Icon className="w-4 h-4 text-[#D35400]" />
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-[#641E16] mt-1.5 tabular-nums">
                    {val as string}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-[#641E16]" />
              <h2 className="font-display text-2xl font-bold text-[#641E16]">System Database & Calculation Stack</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-[#FAF4E8] rounded-xl border border-[#E8DAC3]">
                <div className="font-semibold text-[#641E16]">Primary Relational Database</div>
                <div className="text-[#4B3F36] mt-1">
                  {dbInfo?.primaryDatabase || 'PostgreSQL + Drizzle ORM (Ubuntu VPS / Managed Postgres)'}
                </div>
              </div>
              <div className="p-4 bg-[#FAF4E8] rounded-xl border border-[#E8DAC3]">
                <div className="font-semibold text-[#641E16]">Server-Side Store & Fallback</div>
                <div className="text-[#4B3F36] mt-1">
                  {dbInfo?.serverStore || 'PostgreSQL (with local JSON cache backup)'}
                </div>
              </div>
              <div className="p-4 bg-[#FAF4E8] rounded-xl border border-[#E8DAC3]">
                <div className="font-semibold text-[#641E16]">Authentication & RBAC</div>
                <div className="text-[#4B3F36] mt-1">
                  {dbInfo?.authentication || 'Scrypt Password Hashing + HMAC-SHA256 Sessions'}
                </div>
              </div>
              <div className="p-4 bg-[#FAF4E8] rounded-xl border border-[#E8DAC3]">
                <div className="font-semibold text-[#641E16]">Astronomical Engine</div>
                <div className="text-[#4B3F36] mt-1">
                  {dbInfo?.ephemerisEngine || `Swiss Ephemeris C Library v${health.ephemerisVersion || '2.10.04'}`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CUSTOMER MANAGEMENT */}
      {tab === 'customers' && (
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Customer Directory & Wallet Control</h2>
              <p className="text-xs text-[#6B5E54]">
                Search registered users by name, email, phone number, or referral code; adjust wallet credits or suspend accounts.
              </p>
            </div>
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search name, phone, email, code..."
              className="px-3.5 py-2 text-xs border border-[#D4C3A8] rounded-lg w-full sm:w-64"
            />
          </div>

          <div className="space-y-3">
            {filteredCustomers.length === 0 ? (
              <p className="text-sm text-[#6B5E54]">No customers match your filter.</p>
            ) : (
              filteredCustomers.map((c) => {
                const wi = walletInputs[c.uid] || { amount: '', note: '' };
                return (
                  <div
                    key={c.uid}
                    className="p-4 border border-[#EFE3CE] rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#641E16]">{c.displayName}</span>
                        <span className="px-2 py-0.5 rounded bg-[#FAF4E8] border border-[#E5D5B8] text-[10px] font-semibold uppercase">
                          {c.role} · {c.authProvider}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            c.status === 'active'
                              ? 'bg-[#E9F7EF] text-[#1E6B3A]'
                              : 'bg-[#FDECEA] text-[#922B21]'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                      <div className="text-[#4B3F36]">
                        {c.email} · Phone: <span className="font-mono font-semibold">{c.phone || 'Not provided'}</span>
                        {c.city ? ` · ${c.city}` : ''}
                      </div>
                      <div className="text-[#6B5E54]">
                        Referral Code: <span className="font-mono font-semibold">{c.referralCode}</span>
                        {c.referredBy ? ` · Referred by ${c.referredBy}` : ''} · Points:{' '}
                        <span className="font-mono font-bold text-[#1E6B3A]">{c.referralPoints || 0} pts</span> · Wallet:{' '}
                        <span className="font-mono font-bold text-[#641E16]">
                          ₹{(c.walletBalancePaise / 100).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        placeholder="+/- ₹"
                        value={wi.amount}
                        onChange={(e) =>
                          setWalletInputs((prev) => ({
                            ...prev,
                            [c.uid]: { ...wi, amount: e.target.value },
                          }))
                        }
                        className="w-24 sm:w-20 px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Adjustment note"
                        value={wi.note}
                        onChange={(e) =>
                          setWalletInputs((prev) => ({
                            ...prev,
                            [c.uid]: { ...wi, note: e.target.value },
                          }))
                        }
                        className="flex-1 min-w-[140px] sm:flex-none sm:w-36 px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const amt = Number(wi.amount);
                          if (!amt) return;
                          handleUpdateCustomer(
                            c.uid,
                            { walletAdjustmentInr: amt, adjustmentNote: wi.note || 'Admin wallet adjustment' },
                            `Wallet adjusted by ₹${amt} for ${c.displayName}.`,
                          );
                        }}
                        className="px-3 py-1.5 bg-[#D35400] text-white font-semibold rounded-lg"
                      >
                        Apply Wallet
                      </button>
                      {c.role !== 'super_admin' && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateCustomer(
                              c.uid,
                              { status: c.status === 'active' ? 'suspended' : 'active' },
                              `Account ${c.status === 'active' ? 'suspended' : 'reactivated'}.`,
                            )
                          }
                          className={`px-3 py-1.5 font-semibold rounded-lg border ${
                            c.status === 'active'
                              ? 'border-[#C0392B] text-[#C0392B]'
                              : 'border-[#1E6B3A] text-[#1E6B3A]'
                          }`}
                        >
                          {c.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 3. ASTROLOGER VERIFICATION & APPROVAL */}
      {tab === 'astrologers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateAstrologer} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3 h-fit">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">Add & Verify Astrologer</h2>
            <input
              type="text"
              required
              value={newAstro.displayName}
              onChange={(e) => setNewAstro((p) => ({ ...p, displayName: e.target.value }))}
              placeholder="Astrologer Full Name"
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <input
              type="text"
              value={newAstro.credentials}
              onChange={(e) => setNewAstro((p) => ({ ...p, credentials: e.target.value }))}
              placeholder="Credentials / Lineage (e.g. Jyotish Acharya)"
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <input
              type="text"
              value={newAstro.city}
              onChange={(e) => setNewAstro((p) => ({ ...p, city: e.target.value }))}
              placeholder="City / Location"
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <textarea
              required
              rows={3}
              value={newAstro.bio}
              onChange={(e) => setNewAstro((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Authentic profile bio..."
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[#6B5E54] block mb-1">Chat ₹/min</label>
                <input
                  type="number"
                  min={1}
                  value={newAstro.chatPricePerMin}
                  onChange={(e) => setNewAstro((p) => ({ ...p, chatPricePerMin: Number(e.target.value) }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">Call ₹/min</label>
                <input
                  type="number"
                  min={1}
                  value={newAstro.callPricePerMin}
                  onChange={(e) => setNewAstro((p) => ({ ...p, callPricePerMin: Number(e.target.value) }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">Video ₹/min</label>
                <input
                  type="number"
                  min={1}
                  value={newAstro.videoPricePerMin}
                  onChange={(e) => setNewAstro((p) => ({ ...p, videoPricePerMin: Number(e.target.value) }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">Commission %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={newAstro.commissionPercent}
                  onChange={(e) => setNewAstro((p) => ({ ...p, commissionPercent: Number(e.target.value) }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Create Verified Astrologer</span>
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {managedAstrologers.map((a) => {
              const edit = astroEdits[a.id] || {
                chat: a.chatPricePerMin,
                call: a.callPricePerMin,
                video: a.videoPricePerMin,
                commission: a.commissionPercent,
                notes: a.verificationNotes || '',
              };
              return (
                <div key={a.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-[#641E16]">{a.displayName}</h3>
                        <span
                          className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                            a.verificationStatus === 'verified'
                              ? 'bg-[#E9F7EF] text-[#1E6B3A]'
                              : a.verificationStatus === 'rejected'
                                ? 'bg-[#FDECEA] text-[#922B21]'
                                : 'bg-[#FFF8EC] text-[#B7791F]'
                          }`}
                        >
                          {a.verificationStatus}
                        </span>
                      </div>
                      <p className="text-[#6B5E54] mt-0.5">
                        {a.credentials || a.specializations.join(', ')} · {a.city || 'Mohali & Chandigarh'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['verified', 'pending', 'rejected'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            handleUpdateAstrologer(
                              a.id,
                              { verificationStatus: status, verificationNotes: edit.notes },
                              `${a.displayName} marked ${status}.`,
                            )
                          }
                          className={`px-2.5 py-1 rounded font-semibold capitalize ${
                            a.verificationStatus === status
                              ? 'bg-[#641E16] text-white'
                              : 'bg-[#FAF4E8] text-[#4B3F36] border border-[#E5D5B8]'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="text-[11px] text-[#6B5E54]">Chat ₹/m</label>
                      <input
                        type="number"
                        value={edit.chat}
                        onChange={(e) =>
                          setAstroEdits((prev) => ({
                            ...prev,
                            [a.id]: { ...edit, chat: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 border border-[#D4C3A8] rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#6B5E54]">Call ₹/m</label>
                      <input
                        type="number"
                        value={edit.call}
                        onChange={(e) =>
                          setAstroEdits((prev) => ({
                            ...prev,
                            [a.id]: { ...edit, call: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 border border-[#D4C3A8] rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#6B5E54]">Video ₹/m</label>
                      <input
                        type="number"
                        value={edit.video}
                        onChange={(e) =>
                          setAstroEdits((prev) => ({
                            ...prev,
                            [a.id]: { ...edit, video: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 border border-[#D4C3A8] rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#6B5E54]">Commission %</label>
                      <input
                        type="number"
                        value={edit.commission}
                        onChange={(e) =>
                          setAstroEdits((prev) => ({
                            ...prev,
                            [a.id]: { ...edit, commission: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 border border-[#D4C3A8] rounded font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={edit.notes}
                      onChange={(e) =>
                        setAstroEdits((prev) => ({
                          ...prev,
                          [a.id]: { ...edit, notes: e.target.value },
                        }))
                      }
                      placeholder="Verification remarks..."
                      className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateAstrologer(
                          a.id,
                          {
                            chatPricePerMin: edit.chat,
                            callPricePerMin: edit.call,
                            videoPricePerMin: edit.video,
                            commissionPercent: edit.commission,
                            verificationNotes: edit.notes,
                          },
                          `Updated rates & notes for ${a.displayName}.`,
                        )
                      }
                      className="px-3 py-1.5 bg-[#D35400] text-white font-semibold rounded-lg"
                    >
                      Save Rates
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateAstrologer(a.id, { isOnline: !a.isOnline }, `Online toggled for ${a.displayName}.`)
                      }
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold ${
                        a.isOnline ? 'border-[#1E6B3A] text-[#1E6B3A]' : 'border-[#D4C3A8] text-[#6B5E54]'
                      }`}
                    >
                      {a.isOnline ? 'Online' : 'Offline'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateAstrologer(a.id, { isFeatured: !a.isFeatured }, `Featured toggled for ${a.displayName}.`)
                      }
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold ${
                        a.isFeatured ? 'border-[#D35400] text-[#D35400]' : 'border-[#D4C3A8] text-[#6B5E54]'
                      }`}
                    >
                      {a.isFeatured ? 'Featured' : 'Standard'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateAstrologer(a.id, { isActive: !a.isActive }, `Visibility toggled for ${a.displayName}.`)
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#D4C3A8] font-semibold text-[#641E16]"
                    >
                      {a.isActive ? 'Visible' : 'Hidden'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. LIVE CONSULTATIONS, BOOKINGS, PAID QUESTIONS & HAWAN INQUIRIES */}
      {tab === 'consultations' && (
        <div className="space-y-6">
          {/* Live Consultation Sessions */}
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">Live Consultation Monitoring</h2>
            {sessions.length === 0 ? (
              <p className="text-sm text-[#6B5E54]">No live chat/voice/video sessions recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 border border-[#EFE3CE] rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#641E16]">
                        {s.userName} ({s.userEmail || s.userId}) ↔ {s.astrologerName} ·{' '}
                        <span className="uppercase">{s.channel}</span>
                      </div>
                      <div className="text-[#6B5E54]">
                        Session <span className="font-mono">{s.id}</span> · Billed {s.billedSeconds}s · Charged ₹
                        {(s.totalChargedPaise / 100).toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold uppercase ${
                          s.status === 'active' ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#4B3F36]'
                        }`}
                      >
                        {s.status}
                      </span>
                      {s.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleSessionStatus(s.id, 'ended')}
                          className="px-3 py-1 bg-[#922B21] text-white font-semibold rounded-lg"
                        >
                          Force End Session
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Appointments & Paid Questions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#641E16]">Scheduled Appointments</h2>
              {bookings.length === 0 ? (
                <p className="text-sm text-[#6B5E54]">No scheduled appointments yet.</p>
              ) : (
                bookings.map((b) => (
                  <div key={b.id} className="p-3.5 border border-[#EFE3CE] rounded-xl text-xs space-y-1.5">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-[#641E16]">{b.packageTitle}</span>
                      <select
                        value={b.status}
                        onChange={(e) => handleBookingStatus(b.id, e.target.value)}
                        className="px-2 py-1 border border-[#D4C3A8] rounded bg-white"
                      >
                        {['confirmed', 'rescheduled', 'completed', 'cancelled', 'refunded'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-[#4B3F36]">
                      {b.customerName} with {b.astrologerName} ({b.channel})
                    </div>
                    <div className="text-[#6B5E54] font-mono">
                      {b.scheduledDate} {b.scheduledTime} · ₹{(b.amountPaise / 100).toFixed(0)}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#641E16]">Paid Questions Queue</h2>
              {paidQuestions.length === 0 ? (
                <p className="text-sm text-[#6B5E54]">No paid written questions yet.</p>
              ) : (
                paidQuestions.map((q) => (
                  <div key={q.id} className="p-3.5 border border-[#EFE3CE] rounded-xl text-xs space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-[#641E16]">
                        {q.customerName} · {q.category}
                      </span>
                      <select
                        value={q.status}
                        onChange={(e) => handleQuestionUpdate(q.id, e.target.value)}
                        className="px-2 py-1 border border-[#D4C3A8] rounded bg-white"
                      >
                        {['paid', 'assigned', 'in_progress', 'answered', 'closed', 'refunded'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-[#4B3F36]">{q.questionText}</p>
                    <textarea
                      rows={2}
                      value={questionReplies[q.id] ?? ''}
                      onChange={(e) => setQuestionReplies((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Write astrologer reply..."
                      className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => handleQuestionUpdate(q.id, 'answered')}
                      className="px-3 py-1 bg-[#641E16] text-white font-semibold rounded-lg"
                    >
                      Save & Mark Answered
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Hawan & Baglamukhi Inquiries */}
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#641E16]">Vedic & Maa Baglamukhi Hawan Inquiries</h2>
            {hawanInquiries.length === 0 ? (
              <p className="text-sm text-[#6B5E54]">No Hawan Sankalpa inquiries submitted yet.</p>
            ) : (
              <div className="space-y-2.5">
                {hawanInquiries.map((h) => (
                  <div
                    key={h.referenceId}
                    className="p-3.5 border border-[#EFE3CE] rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#641E16]">
                        {h.referenceId} · {h.ritualTitle} ({h.mode})
                      </div>
                      <div className="text-[#4B3F36]">
                        Yajamana: {h.yajamanaName} · Phone: <span className="font-mono">{h.phone}</span> ·{' '}
                        {h.cityOrLocation} · Preferred: {h.preferredDate}
                      </div>
                    </div>
                    <select
                      value={h.status}
                      onChange={(e) => handleHawanStatus(h.referenceId, e.target.value)}
                      className="px-2.5 py-1 border border-[#D4C3A8] rounded bg-white"
                    >
                      {['new', 'confirmed', 'completed', 'cancelled'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. PROMOTIONAL CAMPAIGNS */}
      {tab === 'campaigns' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateCampaign} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3 h-fit">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">New Promotional Campaign</h2>
            <input
              type="text"
              required
              value={newCampaign.title}
              onChange={(e) => setNewCampaign((p) => ({ ...p, title: e.target.value }))}
              placeholder="Campaign Title (e.g. Navratri Anushthan)"
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newCampaign.badge}
                onChange={(e) => setNewCampaign((p) => ({ ...p, badge: e.target.value }))}
                placeholder="Badge (e.g. FESTIVE)"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
              />
              <input
                type="text"
                value={newCampaign.couponCode}
                onChange={(e) => setNewCampaign((p) => ({ ...p, couponCode: e.target.value.toUpperCase() }))}
                placeholder="Coupon Code (optional)"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono uppercase"
              />
            </div>
            <textarea
              required
              rows={2}
              value={newCampaign.message}
              onChange={(e) => setNewCampaign((p) => ({ ...p, message: e.target.value }))}
              placeholder="Banner announcement message..."
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[#6B5E54] block mb-1">CTA Label</label>
                <input
                  type="text"
                  value={newCampaign.ctaLabel}
                  onChange={(e) => setNewCampaign((p) => ({ ...p, ctaLabel: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">CTA Route</label>
                <input
                  type="text"
                  value={newCampaign.ctaPath}
                  onChange={(e) => setNewCampaign((p) => ({ ...p, ctaPath: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">Discount %</label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={newCampaign.discountPercent}
                  onChange={(e) => setNewCampaign((p) => ({ ...p, discountPercent: Number(e.target.value) }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">End Date</label>
                <input
                  type="date"
                  value={newCampaign.endDate}
                  onChange={(e) => setNewCampaign((p) => ({ ...p, endDate: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg">
              Publish Campaign Banner
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {campaigns.map((c) => (
              <div key={c.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 flex flex-wrap justify-between gap-4 text-xs">
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#D35400] text-white text-[10px] font-bold rounded">{c.badge}</span>
                    <span className="font-display text-lg font-bold text-[#641E16]">{c.title}</span>
                  </div>
                  <p className="text-[#4B3F36]">{c.message}</p>
                  <div className="text-[#6B5E54]">
                    CTA: {c.ctaLabel} ({c.ctaPath}) {c.couponCode ? `· Code ${c.couponCode}` : ''} · Ends {c.endDate}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCampaign(c)}
                    className={`px-3 py-1.5 rounded-lg font-semibold ${
                      c.isActive ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCampaign(c.id)}
                    className="p-2 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                    title="Delete campaign"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. COUPONS & REFERRAL SYSTEM */}
      {tab === 'coupons' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleCreateCoupon} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3 h-fit">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Create Discount Coupon</h2>
              <input
                type="text"
                required
                value={newCoupon.code}
                onChange={(e) => setNewCoupon((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                placeholder="Code (e.g. SHUBH15)"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono uppercase"
              />
              <input
                type="text"
                required
                value={newCoupon.description}
                onChange={(e) => setNewCoupon((p) => ({ ...p, description: e.target.value }))}
                placeholder="Short description"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[#6B5E54] block mb-1">Type</label>
                  <select
                    value={newCoupon.discountType}
                    onChange={(e) =>
                      setNewCoupon((p) => ({ ...p, discountType: e.target.value as 'percent' | 'flat' }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg bg-white"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="flat">Flat (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[#6B5E54] block mb-1">Value</label>
                  <input
                    type="number"
                    min={1}
                    value={newCoupon.discountValue}
                    onChange={(e) => setNewCoupon((p) => ({ ...p, discountValue: Number(e.target.value) }))}
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="text-[#6B5E54] block mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={newCoupon.minOrderInr}
                    onChange={(e) => setNewCoupon((p) => ({ ...p, minOrderInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="text-[#6B5E54] block mb-1">Max Uses</label>
                  <input
                    type="number"
                    min={1}
                    value={newCoupon.maxUses}
                    onChange={(e) => setNewCoupon((p) => ({ ...p, maxUses: Number(e.target.value) }))}
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="text-xs">
                <label className="text-[#6B5E54] block mb-1">Expires On</label>
                <input
                  type="date"
                  required
                  value={newCoupon.expiresAt}
                  onChange={(e) => setNewCoupon((p) => ({ ...p, expiresAt: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg">
                Create Coupon
              </button>
            </form>

            <div className="lg:col-span-2 bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Active & Scheduled Coupons</h2>
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 border border-[#EFE3CE] rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-[#641E16]">{c.code}</span>
                      <span className="px-2 py-0.5 rounded bg-[#FAF4E8] border border-[#E5D5B8] font-semibold">
                        {c.discountType === 'percent' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                      </span>
                    </div>
                    <div className="text-[#4B3F36] mt-0.5">{c.description}</div>
                    <div className="text-[#6B5E54]">
                      Min Order ₹{c.minOrderInr} · Used {c.usedCount}/{c.maxUses} · Expires {c.expiresAt}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCoupon(c)}
                      className={`px-3 py-1.5 rounded-lg font-semibold ${
                        c.isActive ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c.id)}
                      className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleSaveReferralConfig} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#641E16]">Referral Reward Rules</h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#641E16]">
                  <input
                    type="checkbox"
                    checked={refConfigForm.enabled}
                    onChange={(e) => setRefConfigForm((p) => ({ ...p, enabled: e.target.checked }))}
                  />
                  <span>Program Enabled</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-[#6B5E54] block mb-1">Referrer Bonus (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={refConfigForm.referrerBonusInr}
                    onChange={(e) => setRefConfigForm((p) => ({ ...p, referrerBonusInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="text-[#6B5E54] block mb-1">New User Bonus (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={refConfigForm.refereeBonusInr}
                    onChange={(e) => setRefConfigForm((p) => ({ ...p, refereeBonusInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="text-[#6B5E54] block mb-1">Min Spend (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={refConfigForm.minQualifyingSpendInr}
                    onChange={(e) =>
                      setRefConfigForm((p) => ({ ...p, minQualifyingSpendInr: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="text-[#6B5E54] block mb-1">Points per Ref</label>
                  <input
                    type="number"
                    min={0}
                    value={refConfigForm.pointsPerReferral ?? 50}
                    onChange={(e) =>
                      setRefConfigForm((p) => ({ ...p, pointsPerReferral: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                value={refConfigForm.termsNote}
                onChange={(e) => setRefConfigForm((p) => ({ ...p, termsNote: e.target.value }))}
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
              />
              <button type="submit" className="px-5 py-2 bg-[#641E16] text-white text-xs font-semibold rounded-lg">
                Save Referral Rules
              </button>
            </form>

            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Referral Conversion Log</h2>
              {referralEvents.length === 0 ? (
                <p className="text-sm text-[#6B5E54]">No referral conversions credited yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                  {referralEvents.map((ev) => (
                    <div key={ev.id} className="p-3 border border-[#EFE3CE] rounded-xl flex justify-between">
                      <div>
                        <div className="font-semibold text-[#641E16]">
                          Code {ev.referralCode} · {ev.referrerEmail} → {ev.refereeEmail}
                        </div>
                        <div className="text-[#6B5E54]">{new Date(ev.createdAt).toLocaleString()}</div>
                      </div>
                      <span className="font-mono font-bold text-[#1E6B3A]">+₹{ev.rewardInr}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. PRODUCT MANAGEMENT */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateProduct} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3 h-fit">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">Add Sacred Store Product</h2>
            <input
              type="text"
              required
              value={newProduct.name}
              onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
              placeholder="Product Name"
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newProduct.category}
                onChange={(e) => setNewProduct((p) => ({ ...p, category: e.target.value }))}
                placeholder="Category"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
              />
              <input
                type="text"
                required
                value={newProduct.sku}
                onChange={(e) => setNewProduct((p) => ({ ...p, sku: e.target.value.toUpperCase() }))}
                placeholder="SKU"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono uppercase"
              />
            </div>
            <textarea
              required
              rows={2}
              value={newProduct.description}
              onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))}
              placeholder="Authentic description..."
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div>
                <label className="text-[#6B5E54] block mb-1">MRP (₹)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newProduct.priceInr}
                  onChange={(e) => setNewProduct((p) => ({ ...p, priceInr: Number(e.target.value) }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">Offer ₹</label>
                <input
                  type="number"
                  min={0}
                  value={newProduct.discountPriceInr}
                  onChange={(e) => setNewProduct((p) => ({ ...p, discountPriceInr: e.target.value }))}
                  placeholder="Optional"
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="text-[#6B5E54] block mb-1">Stock</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct((p) => ({ ...p, stock: Number(e.target.value) }))}
                  className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newProduct.material}
                onChange={(e) => setNewProduct((p) => ({ ...p, material: e.target.value }))}
                placeholder="Material (e.g. Copper, Nepal Rudraksha)"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
              />
              <input
                type="text"
                value={newProduct.origin}
                onChange={(e) => setNewProduct((p) => ({ ...p, origin: e.target.value }))}
                placeholder="Origin"
                className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
              />
            </div>
            <button type="submit" className="w-full py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg">
              Add Product to Store
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {managedProducts.map((p) => {
              const pe = productEdits[p.id] || {
                priceInr: p.priceInr,
                discountPriceInr: p.discountPriceInr ? String(p.discountPriceInr) : '',
                stock: p.stock,
              };
              return (
                <div key={p.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-base font-bold text-[#641E16]">{p.name}</div>
                      <div className="text-[#6B5E54]">
                        {p.category} · SKU <span className="font-mono">{p.sku}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateProduct(p.id, { isActive: !p.isActive }, `${p.name} visibility updated.`)
                        }
                        className={`px-2.5 py-1 rounded font-semibold ${
                          p.isActive ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 items-end">
                    <div>
                      <label className="text-[11px] text-[#6B5E54]">MRP (₹)</label>
                      <input
                        type="number"
                        value={pe.priceInr}
                        onChange={(e) =>
                          setProductEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...pe, priceInr: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 border border-[#D4C3A8] rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#6B5E54]">Offer Price (₹)</label>
                      <input
                        type="number"
                        value={pe.discountPriceInr}
                        onChange={(e) =>
                          setProductEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...pe, discountPriceInr: e.target.value },
                          }))
                        }
                        placeholder="None"
                        className="w-full px-2 py-1 border border-[#D4C3A8] rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#6B5E54]">Stock</label>
                      <input
                        type="number"
                        value={pe.stock}
                        onChange={(e) =>
                          setProductEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...pe, stock: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 border border-[#D4C3A8] rounded font-mono"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateProduct(
                          p.id,
                          {
                            priceInr: pe.priceInr,
                            discountPriceInr: pe.discountPriceInr ? Number(pe.discountPriceInr) : 0,
                            stock: pe.stock,
                          },
                          `Saved price & stock for ${p.name}.`,
                        )
                      }
                      className="px-3 py-1.5 bg-[#D35400] text-white font-semibold rounded-lg inline-flex items-center justify-center gap-1"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SERVICES & PACKAGES MANAGEMENT */}
      {tab === 'services' && (
        <AdminServicesManager
          consultationPackages={managedConsultations}
          spiritualServices={managedSpiritual}
          questionPackages={managedQuestions}
          vedicHawanPackages={managedVedicHawans}
          baglamukhiHawanPackages={managedBaglamukhiHawans}
          onRefresh={async () => {
            await loadAllAdminData();
            await refreshCatalog();
          }}
          notify={notify}
        />
      )}

      {/* 8. ORDERS & DELIVERY TRACKING */}
      {tab === 'orders' && (
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Orders & Delivery Dispatch Tracking</h2>
              <p className="text-xs text-[#6B5E54]">
                Update fulfillment stages, assign courier partners & tracking numbers, and manage payment status.
              </p>
            </div>
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="all">All Order Statuses</option>
              {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'].map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-sm text-[#6B5E54]">No store orders matching this filter.</p>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((o) => {
                const oe = orderEdits[o.id] || {
                  orderStatus: o.orderStatus,
                  paymentStatus: o.paymentStatus,
                  courierName: o.courierName || '',
                  trackingNumber: o.trackingNumber || '',
                  deliveryNotes: o.deliveryNotes || '',
                };
                return (
                  <div key={o.id} className="p-4 border border-[#EFE3CE] rounded-xl space-y-3 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-mono font-bold text-sm text-[#641E16]">
                          {o.orderNumber} · ₹{(o.totalPaise / 100).toFixed(2)} ({o.paymentMethod})
                        </div>
                        <div className="text-[#4B3F36] mt-0.5">
                          {o.customerName} · {o.customerEmail} · Phone:{' '}
                          <span className="font-mono font-semibold">{o.customerPhone}</span>
                        </div>
                        <div className="text-[#6B5E54] mt-0.5">Ship to: {o.shippingAddress}</div>
                        <div className="text-[#6B5E54] mt-0.5">
                          Items: {o.items.map((it) => `${it.name} x${it.qty}`).join(', ')}
                          {o.couponCode ? ` · Coupon ${o.couponCode}` : ''}
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-[#6B5E54]">
                        Placed {new Date(o.createdAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 items-end">
                      <div>
                        <label className="text-[11px] text-[#6B5E54]">Order Status</label>
                        <select
                          value={oe.orderStatus}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: {
                                ...oe,
                                orderStatus: e.target.value as StoreOrderRecord['orderStatus'],
                              },
                            }))
                          }
                          className="w-full px-2 py-1.5 border border-[#D4C3A8] rounded bg-white"
                        >
                          {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'].map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54]">Payment Status</label>
                        <select
                          value={oe.paymentStatus}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: {
                                ...oe,
                                paymentStatus: e.target.value as StoreOrderRecord['paymentStatus'],
                              },
                            }))
                          }
                          className="w-full px-2 py-1.5 border border-[#D4C3A8] rounded bg-white"
                        >
                          {['pending', 'paid', 'failed', 'refunded'].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54]">Courier Partner</label>
                        <input
                          type="text"
                          value={oe.courierName}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: { ...oe, courierName: e.target.value },
                            }))
                          }
                          placeholder="e.g. Delhivery / BlueDart"
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54]">Tracking / AWB</label>
                        <input
                          type="text"
                          value={oe.trackingNumber}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: { ...oe, trackingNumber: e.target.value },
                            }))
                          }
                          placeholder="AWB123456"
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded font-mono"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveOrderDelivery(o.id)}
                        className="px-3 py-1.5 bg-[#641E16] text-white font-semibold rounded-lg"
                      >
                        Save Tracking
                      </button>
                    </div>

                    <input
                      type="text"
                      value={oe.deliveryNotes}
                      onChange={(e) =>
                        setOrderEdits((prev) => ({
                          ...prev,
                          [o.id]: { ...oe, deliveryNotes: e.target.value },
                        }))
                      }
                      placeholder="Delivery notes for customer dashboard (e.g. Dispatched from Chandigarh hub)..."
                      className="w-full px-3 py-1.5 border border-[#D4C3A8] rounded-lg"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 9. CMS SETTINGS, REVIEWS MODERATION & DEVELOPMENT STATUS MATRIX */}
      {tab === 'cms' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleSaveCmsSettings} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Brand, Domain & Pricing CMS</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={cmsForm.brandName}
                    onChange={(e) => setCmsForm((p) => ({ ...p, brandName: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Domain</label>
                  <input
                    type="text"
                    value={cmsForm.domain}
                    onChange={(e) => setCmsForm((p) => ({ ...p, domain: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={cmsForm.contactPhone}
                    onChange={(e) => setCmsForm((p) => ({ ...p, contactPhone: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Service Area</label>
                  <input
                    type="text"
                    value={cmsForm.serviceArea}
                    onChange={(e) => setCmsForm((p) => ({ ...p, serviceArea: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Hero Headline</label>
                <input
                  type="text"
                  value={cmsForm.heroHeadline}
                  onChange={(e) => setCmsForm((p) => ({ ...p, heroHeadline: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Store GST %</label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={cmsForm.gstPercent}
                    onChange={(e) => setCmsForm((p) => ({ ...p, gstPercent: Number(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5E54] mb-1">Free Intro Mins</label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={cmsForm.freeIntroMinutes}
                    onChange={(e) => setCmsForm((p) => ({ ...p, freeIntroMinutes: Number(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
              </div>
              <button type="submit" className="px-5 py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg">
                Publish Settings
              </button>
            </form>

            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Customer Reviews Moderation</h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-[#6B5E54]">No customer reviews submitted yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 border border-[#EFE3CE] rounded-xl flex flex-wrap justify-between items-center text-xs gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#641E16]">
                          {rev.authorName} · {rev.rating}/5 ({rev.targetId})
                        </div>
                        <p className="text-[#4B3F36] mt-0.5 break-words">{rev.comment}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleReview(rev)}
                        className={`px-3 py-1.5 rounded font-semibold shrink-0 ${
                          rev.isApproved ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#D35400] text-white'
                        }`}
                      >
                        {rev.isApproved ? 'Approved' : 'Approve'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4 overflow-x-auto">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">Platform Implementation & Health Matrix</h2>
            <table className="w-full min-w-[540px] text-xs">
              <thead>
                <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                  <th className="py-2 pr-4">Module</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Operational Notes</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    'Swiss Ephemeris Native C Engine',
                    'Implemented & Verified',
                    `v${health.ephemerisVersion || '2.10.04'} compiled via N-API (100% deterministic local astronomy)`,
                  ],
                  [
                    'User Registration Gate & PDF Lock',
                    'Enforced Server + Client',
                    'Full Name, Email & Phone verified before Kundli, Panchang, Matching, Horoscope, Calculators & PDF downloads',
                  ],
                  [
                    'Primary Cloud Database',
                    'Provisioned & Rules Deployed',
                    dbInfo?.primaryDatabase || 'Firebase Cloud Firestore (Enterprise Edition) + Firebase Auth',
                  ],
                  [
                    'Express Transactional Store',
                    'Active',
                    dbInfo?.serverStore || 'Atomic persistent JSON store (data/dashamarg-store.json)',
                  ],
                  [
                    'Socket.IO Chat & WebRTC Calling',
                    'Signaling Implemented',
                    health.turnConfigured
                      ? 'STUN + TURN configured'
                      : 'STUN active; add TURN_SERVER_URL in production Secrets for symmetric NAT',
                  ],
                  [
                    'Razorpay Payment Verification',
                    health.razorpayConfigured ? 'Configured' : 'Gateway Hooks Ready (Keys Unset)',
                    'HMAC SHA-256 verification + webhook handler active; add live RAZORPAY_KEY_ID/SECRET',
                  ],
                ].map(([m, s, n]) => (
                  <tr key={m} className="border-b border-[#F5EBDC] last:border-none">
                    <td className="py-2 font-semibold text-[#641E16] pr-4">{m}</td>
                    <td className="py-2 font-semibold text-[#1E6B3A] pr-4">{s}</td>
                    <td className="py-2 text-[#4B3F36]">{n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

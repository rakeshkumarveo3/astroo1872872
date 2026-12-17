import React, { useEffect, useState } from 'react';
import { Lock, Mail, Phone, ShieldCheck, User, X, Sparkles } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalTab,
    closeAuthModal,
    userDoc,
    registerWithEmail,
    loginWithEmail,
    completeUserProfile,
    referralConfig,
  } = useApp();

  const [tab, setTab] = useState<'register' | 'login' | 'complete'>(authModalTab);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Registration & Complete Profile fields
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [city, setCity] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [consent, setConsent] = useState(true);

  useEffect(() => {
    setTab(authModalTab);
    setErrorMsg(null);
    if (authModalTab === 'complete' && userDoc) {
      setDisplayName(userDoc.displayName || '');
      setPhone(userDoc.phone || '');
      setCity(userDoc.city || '');
    }
  }, [authModalTab, authModalOpen, userDoc]);

  if (!authModalOpen) return null;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await registerWithEmail({
        displayName: displayName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        referralCode: referralCode.trim() || undefined,
        consentAccepted: consent,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await loginWithEmail(email.trim(), password);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await completeUserProfile({
        displayName: displayName.trim(),
        phone: phone.trim(),
        city: city.trim() || undefined,
        referralCode: referralCode.trim() || undefined,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#FFF9EF] border border-[#E5D5B8] rounded-2xl max-w-md w-full shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#641E16] text-[#FFF9EF] px-5 sm:px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF9933] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Dasha Marg Portal
            </p>
            <h2 className="font-display text-2xl font-bold mt-0.5">
              {tab === 'complete'
                ? 'Complete Profile'
                : tab === 'register'
                ? 'Create Free Account'
                : 'Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#E8DAC3] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {tab !== 'complete' && (
            <>
              {/* Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F5EBDC] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setErrorMsg(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    tab === 'register' ? 'bg-[#641E16] text-white shadow-xs' : 'text-[#4B3F36] hover:text-[#641E16]'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    tab === 'login' ? 'bg-[#641E16] text-white shadow-xs' : 'text-[#4B3F36] hover:text-[#641E16]'
                  }`}
                >
                  Sign In
                </button>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="p-3 bg-[#641E16] text-white text-xs rounded-xl font-medium shadow-xs">
              {errorMsg}
            </div>
          )}

          {/* Registration Form */}
          {tab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Phone Number *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Password *</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 chars"
                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Confirm *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter"
                    className="w-full px-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Referral Code (Optional)</label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="Enter code if any"
                  className="w-full px-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-xs uppercase font-mono focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                />
                {referralConfig?.enabled && (
                  <p className="text-[11px] text-[#1E6B3A] bg-[#F2FBF5] border border-[#C6E9D2] rounded-lg px-2.5 py-1.5 mt-1.5">
                    Devotee Referral: Get ₹{referralConfig.refereeBonusInr} instant wallet bonus!
                  </p>
                )}
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#4B3F36] pt-1">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-[#D4C3A8] text-[#D35400] focus:ring-[#D35400]"
                />
                <span>
                  I confirm these details belong to me and accept Dasha Marg’s Terms &amp; Privacy Policy.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#D35400] hover:bg-[#641E16] text-white font-semibold rounded-xl transition-colors shadow-sm"
              >
                {submitting ? 'Creating Account...' : 'Register & Unlock Free Kundli + PDF'}
              </button>
            </form>
          )}

          {/* Login Form */}
          {tab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#641E16] hover:bg-[#D35400] text-white font-semibold rounded-xl transition-colors shadow-sm"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* Complete Profile Form */}
          {tab === 'complete' && (
            <form onSubmit={handleCompleteProfile} className="space-y-4 text-sm">
              <div className="p-3 bg-[#FFF4E5] border border-[#F5B041] rounded-xl flex items-start gap-2.5 text-xs text-[#6E2C00]">
                <ShieldCheck className="w-4 h-4 text-[#D35400] shrink-0 mt-0.5" />
                <span>
                  Signed in as ({userDoc?.email}). Please enter your Full Name and Mobile Number to complete registration.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Mobile Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2.5 bg-white border border-[#D4C3A8] rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#D35400]/40"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#D35400] hover:bg-[#641E16] text-white font-semibold rounded-xl transition-colors shadow-sm"
              >
                {submitting ? 'Saving Profile...' : 'Save Details & Continue'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

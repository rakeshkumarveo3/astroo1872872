import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface FeatureRegistrationGateProps {
  featureTitle: string;
  featureSummary: string;
}

export const FeatureRegistrationGate: React.FC<FeatureRegistrationGateProps> = ({
  featureTitle,
  featureSummary,
}) => {
  const { isAuthenticated, userDoc, openAuthModal } = useApp();

  return (
    <section className="w-full bg-white border border-[#E5D5B8] rounded-2xl overflow-hidden shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Editorial Introduction */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
          <div className="text-xs font-semibold text-[#D35400] tracking-wide">
            Member Access <span aria-hidden="true" className="mx-1 text-[#D4C3A8]">·</span> Free Dasha Marg Account
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16] leading-tight text-balance max-w-xl">
            {featureTitle}
          </h2>

          <p className="text-sm sm:text-[15px] text-[#4B3F36] leading-relaxed max-w-xl">
            {featureSummary}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B5E54]">
            <span>Instant access</span>
            <span aria-hidden="true">·</span>
            <span>Swiss Ephemeris precision</span>
            <span aria-hidden="true">·</span>
            <span>Complimentary registration</span>
          </div>
        </div>

        {/* Focused Action Panel */}
        <div className="lg:col-span-5 bg-[#FAF4E8]/70 border-t lg:border-t-0 lg:border-l border-[#E8DAC3] p-6 sm:p-10 flex flex-col justify-center">
          {isAuthenticated ? (
            <div className="space-y-4 w-full max-w-sm mx-auto lg:mx-0">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#6B5E54] break-all">
                  Signed in as <span className="text-[#29231F] font-semibold">{userDoc?.email}</span>
                </p>
                <p className="text-sm text-[#4B3F36] leading-relaxed">
                  Add your mobile number to finish setting up your profile and unlock full reports and PDF downloads.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAuthModal('complete')}
                className="w-full min-h-[46px] px-5 py-3 bg-[#D35400] hover:bg-[#641E16] text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Complete Your Profile</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          ) : (
            <div className="space-y-3 w-full max-w-sm mx-auto lg:mx-0">
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="w-full min-h-[46px] px-5 py-3 bg-[#641E16] hover:bg-[#D35400] text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="w-full min-h-[46px] px-5 py-3 bg-white hover:bg-[#FFFDF9] border border-[#D4C3A8] hover:border-[#D35400] text-[#29231F] text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Sign In to Existing Account</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

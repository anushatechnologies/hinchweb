import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { isNativePlatform } from '../services/capacitorService';
import { mapBackendUser } from '../api/authApi';
import { tokenStorage } from '../services/tokenStorage';
import {
  isFirebaseConfigured,
  createRecaptchaVerifier,
  clearRecaptchaVerifier,
  sendFirebasePhoneOtp,
  confirmFirebasePhoneOtp,
  getFriendlyFirebaseErrorMessage,
} from '../services/firebase';
import type { ConfirmationResult } from 'firebase/auth';
import { OtpInput } from '../components/common/OtpInput';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  AlertCircle,
  Search,
  X,
  ShieldCheck,
  Smartphone,
  ExternalLink,
} from 'lucide-react';

interface CountryCodeItem {
  code: string;
  dial: string;
  name: string;
  flag: string;
  digits: number;
}

const COUNTRY_CODES: CountryCodeItem[] = [
  { code: 'IN', dial: '+91', name: 'India', flag: '🇮🇳', digits: 10 },
  { code: 'AE', dial: '+971', name: 'United Arab Emirates', flag: '🇦🇪', digits: 9 },
  { code: 'SA', dial: '+966', name: 'Saudi Arabia', flag: '🇸🇦', digits: 9 },
  { code: 'US', dial: '+1', name: 'United States', flag: '🇺🇸', digits: 10 },
  { code: 'GB', dial: '+44', name: 'United Kingdom', flag: '🇬🇧', digits: 10 },
  { code: 'SG', dial: '+65', name: 'Singapore', flag: '🇸🇬', digits: 8 },
  { code: 'QA', dial: '+974', name: 'Qatar', flag: '🇶🇦', digits: 8 },
  { code: 'OM', dial: '+968', name: 'Oman', flag: '🇴🇲', digits: 8 },
  { code: 'KW', dial: '+965', name: 'Kuwait', flag: '🇰🇼', digits: 8 },
  { code: 'BH', dial: '+973', name: 'Bahrain', flag: '🇧🇭', digits: 8 },
  { code: 'CA', dial: '+1', name: 'Canada', flag: '🇨🇦', digits: 10 },
  { code: 'AU', dial: '+61', name: 'Australia', flag: '🇦🇺', digits: 9 },
  { code: 'DE', dial: '+49', name: 'Germany', flag: '🇩🇪', digits: 10 },
  { code: 'MY', dial: '+60', name: 'Malaysia', flag: '🇲🇾', digits: 10 },
];

const DUMMY_PHONE = '6300286705';
const DUMMY_OTP = '901162';

const isDummyPhone = (phoneStr: string) => {
  const digits = phoneStr.replace(/\D/g, '');
  return digits.endsWith(DUMMY_PHONE);
};

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, checkPhone, syncWithBackend, completeProfile } = useAuthStore();
  const { showToast } = useToastStore();

  const destination =
    (location.state as { from?: { pathname?: string } })?.from?.pathname || '/';

  const [selectedCountry, setSelectedCountry] = useState<CountryCodeItem>(COUNTRY_CODES[0]);
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [identifier, setIdentifier] = useState('');
  const [otpStep, setOtpStep] = useState<'send' | 'verify' | 'register' | 'complete-profile'>('send');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (otpStep !== 'verify' || resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpStep, resendCooldown]);

  const maskPhone = (phone: string) => {
    const raw = phone || '';
    const digits = raw.replace(/\D/g, '');
    if (digits.length <= 4) return raw;
    const last4 = digits.slice(-4);
    const prefix = raw.startsWith('+') ? raw.slice(0, 3) : '+91';
    return `${prefix} ******${last4}`;
  };

  const handleResendOtp = async () => {
    if (isSubmitting || resendCooldown > 0 || !profilePhone) return;
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const verifier = isNativePlatform()
        ? null
        : createRecaptchaVerifier('login-page-recaptcha', { size: 'invisible' });
      if (!isNativePlatform() && !verifier) {
        throw new Error('Unable to initialize reCAPTCHA verifier.');
      }
      const confirmation = await sendFirebasePhoneOtp(profilePhone, verifier!);
      setConfirmationResult(confirmation);
      setOtpCode('');
      setResendCooldown(30);
      showToast('success', `New verification code sent to ${maskPhone(profilePhone)}`, 'OTP Resent');
    } catch (err: any) {
      setErrorMessage(getFriendlyFirebaseErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCompany] = useState('');
  const [profileGstin] = useState('');

  useEffect(() => {
    if (isAuthenticated && otpStep !== 'complete-profile') {
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, destination, navigate, otpStep]);

  useEffect(() => {
    return () => clearRecaptchaVerifier();
  }, []);

  const filteredCountries = COUNTRY_CODES.filter(
    (c) =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.dial.includes(countrySearch) ||
      c.code.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const requiredDigits = selectedCountry.digits || 10;
  const cleanDigits = identifier.replace(/\D/g, '');
  const isPhoneValid =
    selectedCountry.dial === '+91'
      ? cleanDigits.length === 10 && /^[6-9]/.test(cleanDigits)
      : cleanDigits.length === requiredDigits;

  const validatePhone = (): boolean => {
    if (!cleanDigits) {
      setErrorMessage('Mobile number is required');
      return false;
    }
    if (selectedCountry.dial === '+91') {
      if (cleanDigits.length !== 10) {
        setErrorMessage('Mobile number must be exactly 10 digits');
        return false;
      }
      if (!/^[6-9]/.test(cleanDigits)) {
        setErrorMessage('Mobile number must start with 6, 7, 8, or 9');
        return false;
      }
    } else if (cleanDigits.length !== requiredDigits) {
      setErrorMessage(`Enter a valid ${requiredDigits}-digit mobile number`);
      return false;
    }
    setErrorMessage('');
    return true;
  };

  const handleContinueWithOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !validatePhone()) return;

    const fullPhone = `${selectedCountry.dial}${cleanDigits}`;
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      if (isDummyPhone(cleanDigits)) {
        setProfilePhone(fullPhone);
        setOtpStep('verify');
        setOtpCode(DUMMY_OTP);
        showToast('info', `Dummy Account: Enter OTP ${DUMMY_OTP} to log in.`, 'Dummy Login');
        return;
      }

      try {
        const phoneCheck = await checkPhone(fullPhone);
        if (phoneCheck.exists === false) {
          setProfilePhone(fullPhone);
          setOtpStep('register');
          showToast('info', 'Please enter your name to complete registration.', 'New User');
          return;
        }
      } catch {
        // continue to OTP
      }

      if (!isFirebaseConfigured) {
        setProfilePhone(fullPhone);
        setOtpStep('verify');
        setOtpCode('123456');
        showToast('info', `Dev Mode: Enter OTP 123456 for ${fullPhone}`, 'Dev Verification');
        return;
      }

      const verifier = isNativePlatform()
        ? null
        : createRecaptchaVerifier('login-page-recaptcha', { size: 'invisible' });
      if (!isNativePlatform() && !verifier) throw new Error('Unable to initialize reCAPTCHA verifier.');
      const confirmation = await sendFirebasePhoneOtp(fullPhone, verifier!);

      console.info('[LoginPage] Transitioning otpStep -> verify');
      setConfirmationResult(confirmation);
      setProfilePhone(fullPhone);
      setOtpStep('verify');
      setOtpCode('');
      setResendCooldown(30);
      showToast('success', `Verification code sent to ${maskPhone(fullPhone)}`, 'OTP Sent');
    } catch (err: any) {
      clearRecaptchaVerifier();
      const msg = getFriendlyFirebaseErrorMessage(err);
      setErrorMessage(msg);
      showToast('error', msg, 'Verification Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (profileName.trim().length < 2) {
      setErrorMessage('Full Name must be at least 2 characters.');
      return;
    }

    const digits = (profilePhone || cleanDigits).replace(/\D/g, '');
    if (digits.length < 8) {
      setErrorMessage('Please enter a valid mobile number.');
      return;
    }
    const fullPhone = (profilePhone || '').startsWith('+')
      ? profilePhone
      : `${selectedCountry.dial}${digits}`;

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      if (isDummyPhone(digits)) {
        setProfilePhone(fullPhone);
        setOtpStep('verify');
        setOtpCode(DUMMY_OTP);
        return;
      }
      if (!isFirebaseConfigured) {
        setProfilePhone(fullPhone);
        setOtpStep('verify');
        setOtpCode('123456');
        return;
      }
      const verifier = isNativePlatform()
        ? null
        : createRecaptchaVerifier('login-page-recaptcha', { size: 'invisible' });
      if (!isNativePlatform() && !verifier) throw new Error('Unable to initialize reCAPTCHA verifier.');
      const confirmation = await sendFirebasePhoneOtp(fullPhone, verifier!);
      console.info('[LoginPage] Register transitioning otpStep -> verify');
      setConfirmationResult(confirmation);
      setProfilePhone(fullPhone);
      setOtpStep('verify');
      setOtpCode('');
      setResendCooldown(30);
      showToast('success', `Verification code sent to ${maskPhone(fullPhone)}`, 'OTP Sent');
    } catch (err: any) {
      clearRecaptchaVerifier();
      setErrorMessage(getFriendlyFirebaseErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const code = otpCode.trim();
    if (code.length !== 6) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    const activePhone = profilePhone || `${selectedCountry.dial}${cleanDigits}`;
    if (isDummyPhone(activePhone)) {
      if (code !== DUMMY_OTP) {
        setErrorMessage(`Invalid OTP. Enter ${DUMMY_OTP}`);
        return;
      }
      const dummyUser = mapBackendUser({
        id: 'dummy_6300286705',
        userId: 6300286705,
        name: profileName || 'Demo Enterprise User',
        fullName: profileName || 'Demo Enterprise User',
        email: profileEmail || 'demo.user@hinchmart.com',
        phone: activePhone,
        role: 'BUYER',
        isProfileComplete: true,
        companyName: profileCompany || 'HinchMart Infrastructure & Builders',
        gstin: profileGstin || '36AAACH1234A1Z5',
        isGstVerified: true,
        isApprovedBuyer: true,
      });
      const token = 'dummy_access_token_6300286705';
      tokenStorage.setAccessToken(token);
      tokenStorage.setUser(dummyUser);
      useAuthStore.setState({ user: dummyUser, accessToken: token, isAuthenticated: true, error: null });
      showToast('success', `Welcome back, ${dummyUser.name}!`, 'Signed In');
      navigate(destination, { replace: true });
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      let idToken = '';
      if (!isFirebaseConfigured && code === '123456') {
        idToken = `dev_firebase_token_${activePhone.replace(/\+/g, '')}`;
      } else if (confirmationResult) {
        const res = await confirmFirebasePhoneOtp(confirmationResult, code);
        idToken = res.idToken;
      } else {
        throw new Error('OTP session expired. Please request a new code.');
      }

      const syncedUser = await syncWithBackend(idToken, {
        name: profileName || undefined,
        phone: activePhone,
        email: profileEmail || undefined,
      });

      if (!syncedUser.isProfileComplete && (!syncedUser.name || !syncedUser.email)) {
        setOtpStep('complete-profile');
        return;
      }

      showToast('success', `Welcome back, ${syncedUser.name}!`, 'Signed In');
      navigate(destination, { replace: true });
    } catch (err: any) {
      setErrorMessage(getFriendlyFirebaseErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileEmail.trim()) {
      setErrorMessage('Full Legal Name and Email are required.');
      return;
    }
    setIsSubmitting(true);
    try {
      await completeProfile({
        name: profileName.trim(),
        email: profileEmail.trim(),
        phone: profilePhone,
        companyName: profileCompany.trim() || undefined,
        gstin: profileGstin.trim() || undefined,
      });
      showToast('success', 'Profile verified & activated!', 'Welcome');
      navigate(destination, { replace: true });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex flex-col items-center justify-center px-4 py-8 sm:py-12">
      {/* Top Logo & Welcome Header matching Play Store LoginScreen */}
      <div className="text-center mb-6 space-y-1.5 max-w-md w-full">
        <img
          src="/logo-vertical.png"
          alt="HINCH MART"
          className="h-20 sm:h-24 w-auto mx-auto object-contain mb-2"
        />
        <h1 className="text-2xl sm:text-[26px] font-black text-[#0F172A] tracking-tight">
          {otpStep === 'register'
            ? 'Create Account'
            : otpStep === 'complete-profile'
              ? 'Complete Profile'
              : 'Welcome Back!'}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          {otpStep === 'register'
            ? 'Register your account for wholesale pricing & GST invoices.'
            : otpStep === 'complete-profile'
              ? 'Just one last step to activate your buyer account.'
              : 'Good to see you again. Let’s get you signed in.'}
        </p>
      </div>

      {/* Centered White Card */}
      <div className="w-full max-w-[430px] bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_10px_30px_rgba(15,23,42,0.07)] p-6 sm:p-7 space-y-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            {otpStep === 'verify'
              ? 'Verify OTP'
              : otpStep === 'register'
                ? 'Buyer Registration'
                : otpStep === 'complete-profile'
                  ? 'Profile Details'
                  : 'Login to your account'}
          </h2>
          <div className="w-10 h-1 bg-[#078B01] rounded-full mt-1.5" />
        </div>

        {errorMessage && (
          <div className="flex items-start gap-2 text-xs text-[#EF4444] bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        {otpStep === 'send' && (
          <form onSubmit={handleContinueWithOtp} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#334155]">
                Mobile Number
              </label>

              <div
                className={`flex items-center h-12 rounded-xl border bg-white overflow-hidden transition-colors ${errorMessage
                  ? 'border-[#EF4444]'
                  : 'border-[#CBD5E1] focus-within:border-[#078B01]'
                  }`}
              >
                <button
                  type="button"
                  onClick={() => setCountryModalOpen(true)}
                  className="h-full px-3 bg-[#EEF4FF] hover:bg-[#E0ECFF] flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <span className="text-base">{selectedCountry.flag}</span>
                  <span className="text-xs font-bold text-[#0038A8]">
                    {selectedCountry.dial}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#0038A8]" />
                </button>

                <div className="w-px h-full bg-[#E2E8F0]" />

                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={requiredDigits}
                  value={identifier}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, requiredDigits);
                    setIdentifier(digits);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder={`Enter ${requiredDigits}-digit mobile number`}
                  className="flex-1 h-full px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
                />

                {isPhoneValid && (
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] mr-3 shrink-0" />
                )}
              </div>
            </div>

            <div id="login-page-recaptcha" className="empty:hidden flex justify-center" />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-lg bg-[#078B01] hover:bg-[#066F24] text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer transition-colors"
            >
              <span>{isSubmitting ? 'Checking account...' : 'LOGIN WITH OTP'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {otpStep === 'verify' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#ECFDF0] border border-[#BBF7D0] text-xs text-[#05571C] flex items-center justify-between gap-2">
              <span>
                Code sent to <strong className="font-mono">{maskPhone(profilePhone)}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setOtpCode('');
                  setErrorMessage('');
                  setOtpStep('send');
                }}
                className="text-[#078B01] font-bold hover:underline cursor-pointer shrink-0"
              >
                Change Number
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#334155]">Enter 6-Digit OTP</label>
              <OtpInput
                value={otpCode}
                onChange={setOtpCode}
                disabled={isSubmitting}
                hasError={Boolean(errorMessage)}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Didn&apos;t receive the code?</span>
              {resendCooldown > 0 ? (
                <span className="font-semibold text-[#64748B]">Resend in {resendCooldown}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isSubmitting}
                  className="font-bold text-[#078B01] hover:underline cursor-pointer disabled:opacity-50"
                >
                  Resend OTP
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || otpCode.length < 6}
              className="w-full h-12 rounded-lg bg-[#078B01] hover:bg-[#066F24] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Verifying...' : 'Verify & Continue'}</span>
            </button>
          </form>
        )}

        {otpStep === 'register' && (
          <form onSubmit={handleRegisterSendOtp} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-[#334155] mb-1">Full Legal Name *</label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] focus:border-[#078B01] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={profilePhone || cleanDigits}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="+91 10-digit mobile"
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] focus:border-[#078B01] focus:outline-none font-mono"
              />
            </div>
            <div id="login-page-recaptcha" className="empty:hidden flex justify-center" />
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-lg bg-[#078B01] hover:bg-[#066F24] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isSubmitting ? 'Sending OTP...' : 'SEND OTP & REGISTER'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {otpStep === 'complete-profile' && (
          <form onSubmit={handleCompleteProfile} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-[#334155] mb-1">Full Legal Name *</label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] focus:border-[#078B01] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1">Email (Optional)</label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] focus:border-[#078B01] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-lg bg-[#078B01] hover:bg-[#066F24] text-white font-bold text-sm cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : 'SAVE & CONTINUE'}
            </button>
          </form>
        )}
      </div>

      {/* Footer Link matching Play Store LoginScreen */}
      <div className="mt-5 flex items-center gap-1.5 text-xs">
        <span className="text-[#64748B]">
          {otpStep === 'register' ? 'Already have an account?' : "Don't have an account?"}
        </span>
        <button
          type="button"
          onClick={() => {
            setErrorMessage('');
            setOtpStep(otpStep === 'register' ? 'send' : 'register');
          }}
          className="font-bold text-[#078B01] hover:underline cursor-pointer"
        >
          {otpStep === 'register' ? 'Login Now' : 'Register Now'}
        </button>
      </div>

      {/* Play Store Link (Web Only) */}
      {!isNativePlatform() && (
        <a
          href="https://play.google.com/store/apps/details?id=com.hinch"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E2E8F0] hover:border-[#078B01] text-xs font-bold text-[#102C50] shadow-xs transition-colors"
        >
          <Smartphone className="w-4 h-4 text-[#07852B]" />
          <span>Download HINCH MART Android App</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#64748B]" />
        </a>
      )}

      {/* Country Picker Modal */}
      {countryModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setCountryModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-sm p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <h3 className="font-bold text-sm text-[#0F172A]">Select Country Code</h3>
              <button
                type="button"
                onClick={() => setCountryModalOpen(false)}
                className="p-1 text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center bg-[#F1F5F9] rounded-lg px-3 h-9 gap-2">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Search country or code..."
                className="flex-1 bg-transparent text-xs focus:outline-none"
              />
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
              {filteredCountries.map((c) => (
                <button
                  key={`${c.code}-${c.dial}`}
                  type="button"
                  onClick={() => {
                    setSelectedCountry(c);
                    setCountryModalOpen(false);
                  }}
                  className="w-full py-2.5 px-2 flex items-center justify-between hover:bg-gray-50 rounded-lg text-xs cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="text-base">{c.flag}</span>
                    <span className="font-medium text-gray-800">{c.name}</span>
                  </span>
                  <span className="font-bold text-[#102C50]">{c.dial}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

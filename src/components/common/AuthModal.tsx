import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useAuthModalStore } from '../../store/useAuthModalStore';
import { useToastStore } from '../../store/useToastStore';
import { mapBackendUser } from '../../api/authApi';
import { tokenStorage } from '../../services/tokenStorage';
import { isNativePlatform } from '../../services/capacitorService';
import { OtpInput } from './OtpInput';
import {
  isFirebaseConfigured,
  createRecaptchaVerifier,
  clearRecaptchaVerifier,
  sendFirebasePhoneOtp,
  confirmFirebasePhoneOtp,
  getFriendlyFirebaseErrorMessage,
} from '../../services/firebase';
import type { ConfirmationResult } from 'firebase/auth';
import {
  X,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  UserPlus,
} from 'lucide-react';

export const DUMMY_PHONE = '6300286705';
export const DUMMY_OTP = '901162';

export const isDummyPhone = (phoneStr: string) => {
  if (!phoneStr) return false;
  const digits = phoneStr.replace(/\D/g, '');
  return digits.endsWith(DUMMY_PHONE);
};

export const AuthModal: React.FC = () => {
  const { isOpen, initialMode, initialPhone, closeAuthModal } = useAuthModalStore();
  const {
    syncWithBackend,
    completeProfile,
    checkPhone,
  } = useAuthStore();
  const { showToast } = useToastStore();

  const [identifier, setIdentifier] = useState('');
  const [otpStep, setOtpStep] = useState<'send' | 'verify' | 'register' | 'complete-profile'>('send');
  const [otpCode, setOtpCode] = useState('');
  const [phoneExistsHint, setPhoneExistsHint] = useState<boolean | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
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
    const targetPhone = profilePhone || identifier;
    if (isSubmitting || resendCooldown > 0 || !targetPhone) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const verifier = isNativePlatform()
        ? null
        : createRecaptchaVerifier('recaptcha-container', { size: 'invisible' });
      if (!isNativePlatform() && !verifier) {
        throw new Error('Unable to initialize reCAPTCHA verifier.');
      }
      const confirmation = await sendFirebasePhoneOtp(targetPhone, verifier!);
      setConfirmationResult(confirmation);
      setOtpCode('');
      setResendCooldown(30);
      showToast('success', `New verification code sent to ${maskPhone(targetPhone)}`, 'OTP Resent');
    } catch (err: any) {
      const msg = getFriendlyFirebaseErrorMessage(err);
      setErrorMessage(msg);
      showToast('error', msg, 'OTP Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Profile & Registration Form State
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCompany, setProfileCompany] = useState('');
  const [profileGstin, setProfileGstin] = useState('');

  // Sync initial mode & phone when modal opens
  useEffect(() => {
    console.info('[AuthModal] mount/open effect, isOpen:', isOpen);
    if (isOpen) {
      if (initialMode === 'register') {
        setOtpStep('register');
        if (initialPhone) {
          setIdentifier(initialPhone);
          setProfilePhone(initialPhone);
        }
      } else {
        setOtpStep('send');
        if (initialPhone) {
          setIdentifier(initialPhone);
        }
      }
    }
    return () => {
      console.info('[AuthModal] cleanup/unmount');
    };
  }, [isOpen, initialMode, initialPhone]);

  useEffect(() => {
    console.info('[AuthModal] otpStep changed:', otpStep);
  }, [otpStep]);

  if (!isOpen) return null;

  const resetModalState = () => {
    setOtpStep('send');
    setIdentifier('');
    setOtpCode('');
    setPhoneExistsHint(null);
    setConfirmationResult(null);
    setErrorMessage(null);
    setProfileName('');
    setProfileEmail('');
    setProfilePhone('');
    setProfileCompany('');
    setProfileGstin('');
  };

  const handleClose = () => {
    clearRecaptchaVerifier();
    resetModalState();
    closeAuthModal();
  };

  /**
   * Navigate to Register page / step if account does not exist
   */
  const handleNavigateToSignUp = () => {
    const rawDigits = identifier.replace(/\D/g, '');
    const formatted = identifier.startsWith('+') ? identifier : rawDigits ? `+91${rawDigits}` : '';
    setProfilePhone(formatted || identifier);
    setOtpStep('register');
    setErrorMessage(null);
  };

  /**
   * Phone OTP Step 1: Send OTP via Firebase
   */
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage(null);

    const cleanInput = identifier.trim();
    if (!cleanInput) {
      showToast('error', 'Please enter your 10-digit mobile number', 'Required Field');
      return;
    }

    const numericPhone = cleanInput.replace(/\D/g, '');
    if (numericPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile phone number.');
      return;
    }

    const formattedPhone = cleanInput.startsWith('+') ? cleanInput : `+91${numericPhone}`;

    setIsSubmitting(true);
    try {
      if (isDummyPhone(numericPhone)) {
        setProfilePhone(formattedPhone);
        setOtpStep('verify');
        setOtpCode(DUMMY_OTP);
        showToast('info', `Dummy Account: Enter OTP ${DUMMY_OTP} to log in.`, 'Dummy Login');
        return;
      }

      // Step 4 in flow: Check phone with backend; redirect new users to register
      try {
        const phoneCheck = await checkPhone(formattedPhone);
        if (phoneCheck.exists === false) {
          setProfilePhone(formattedPhone);
          setOtpStep('register');
          setIsSubmitting(false);
          showToast('info', 'Please enter your name to complete registration.', 'New User');
          return;
        }
      } catch {
        // Continue if check-phone fails
      }

      if (!isFirebaseConfigured) {
        // Fallback for development/testing when Firebase environment variables are not supplied
        setProfilePhone(formattedPhone);
        setOtpStep('verify');
        setOtpCode('123456');
        showToast('info', `Dev Mode: OTP sent to ${formattedPhone}. Enter code 123456 to test.`, 'Dev Verification');
        return;
      }

      console.info('[AuthModal] calling sendFirebasePhoneOtp');
      const verifier = isNativePlatform()
        ? null
        : createRecaptchaVerifier('recaptcha-container', { size: 'invisible' });
      if (!isNativePlatform() && !verifier) {
        throw new Error('Unable to initialize reCAPTCHA verifier for phone authentication.');
      }

      const confirmation = await sendFirebasePhoneOtp(formattedPhone, verifier!);
      console.info('[AuthModal] sendFirebasePhoneOtp resolved -> otpStep = verify');

      setConfirmationResult(confirmation);
      setProfilePhone(formattedPhone);
      setOtpStep('verify');
      setOtpCode('');
      showToast('success', 'Verification code sent via SMS', 'OTP Sent');
    } catch (err: any) {
      clearRecaptchaVerifier();
      const friendlyMsg = getFriendlyFirebaseErrorMessage(err);
      setErrorMessage(friendlyMsg);
      showToast('error', friendlyMsg, 'OTP Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Registration Step: Sends OTP with pre-filled profile details
   */
  const handleRegisterSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage(null);

    if (profileName.trim().length < 2) {
      showToast('error', 'Full Name must be at least 2 characters.', 'Required Field');
      return;
    }

    const rawDigits = (profilePhone || identifier).replace(/\D/g, '');
    if (rawDigits.length < 10) {
      setErrorMessage('Please provide a valid 10-digit mobile phone number.');
      return;
    }

    const formattedPhone = (profilePhone || identifier).startsWith('+')
      ? (profilePhone || identifier)
      : `+91${rawDigits}`;

    setIsSubmitting(true);
    try {
      if (isDummyPhone(rawDigits)) {
        setProfilePhone(formattedPhone);
        setOtpStep('verify');
        setOtpCode(DUMMY_OTP);
        showToast('info', `Dummy Account: Enter OTP ${DUMMY_OTP} to log in.`, 'Dummy Login');
        return;
      }

      if (!isFirebaseConfigured) {
        setProfilePhone(formattedPhone);
        setOtpStep('verify');
        setOtpCode('123456');
        showToast('info', `Dev Mode: OTP sent to ${formattedPhone}. Enter code 123456 to test.`, 'Dev Verification');
        return;
      }

      console.info('[AuthModal] calling sendFirebasePhoneOtp');
      const verifier = isNativePlatform()
        ? null
        : createRecaptchaVerifier('recaptcha-container', { size: 'invisible' });
      if (!isNativePlatform() && !verifier) {
        throw new Error('Unable to initialize reCAPTCHA verifier for phone authentication.');
      }

      const confirmation = await sendFirebasePhoneOtp(formattedPhone, verifier!);
      console.info('[AuthModal] sendFirebasePhoneOtp resolved -> otpStep = verify');

      setConfirmationResult(confirmation);
      setProfilePhone(formattedPhone);
      setOtpStep('verify');
      setOtpCode('');
      showToast('success', 'Verification code sent via SMS', 'OTP Sent');
    } catch (err: any) {
      clearRecaptchaVerifier();
      const friendlyMsg = getFriendlyFirebaseErrorMessage(err);
      setErrorMessage(friendlyMsg);
      showToast('error', friendlyMsg, 'OTP Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Phone OTP Step 2: Verify OTP with Firebase and Synchronize with Backend
   */
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage(null);

    const code = otpCode.trim();
    if (!code || code.length !== 6) {
      showToast('error', 'Please enter the 6-digit verification code', 'Code Required');
      return;
    }

    const currentPhone = profilePhone || identifier;
    if (isDummyPhone(currentPhone)) {
      if (code !== DUMMY_OTP) {
        setErrorMessage(`Invalid OTP code. Please enter dummy OTP: ${DUMMY_OTP}`);
        showToast('error', `Invalid OTP. Enter ${DUMMY_OTP}`, 'Verification Failed');
        return;
      }

      setIsSubmitting(true);
      try {
        const dummyUser = mapBackendUser({
          id: 'dummy_6300286705',
          userId: 6300286705,
          name: profileName || 'Demo Enterprise User',
          fullName: profileName || 'Demo Enterprise User',
          email: profileEmail || 'demo.user@hinchmart.com',
          phone: profilePhone || `+91${DUMMY_PHONE}`,
          role: 'BUYER',
          isProfileComplete: true,
          companyName: profileCompany || 'HinchMart Infrastructure & Builders',
          gstNumber: profileGstin || '36AAACH1234A1Z5',
          gstin: profileGstin || '36AAACH1234A1Z5',
          isGstVerified: true,
          isApprovedBuyer: true,
          creditLimit: 5000000,
          availableCredit: 4500000,
          creditDays: 45,
          procurementStats: {
            totalOrders: 12,
            activeRfqs: 2,
            wishlistItems: 5,
            savedAddresses: 2,
          },
        });

        const token = 'dummy_access_token_6300286705';
        tokenStorage.setAccessToken(token);
        tokenStorage.setUser(dummyUser);

        useAuthStore.setState({
          user: dummyUser,
          accessToken: token,
          isAuthenticated: true,
          error: null,
        });

        showToast('success', `Welcome back, ${dummyUser.name}! (Dummy Login)`, 'Authentication Successful');
        handleClose();
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!confirmationResult && isFirebaseConfigured) {
      setErrorMessage('Verification session expired. Please request a new verification code.');
      setOtpStep('send');
      return;
    }

    setIsSubmitting(true);
    try {
      // Step 5 & 6: Firebase verifies the OTP and issues a Firebase ID Token (or dev token if unconfigured)
      let idToken = '';
      if (confirmationResult) {
        const res = await confirmFirebasePhoneOtp(confirmationResult, code);
        idToken = res.idToken;
      } else {
        idToken = `dev_firebase_id_token_${Date.now()}`;
      }

      // Step 7 & 8: Call POST /api/auth/sync with the Firebase ID Token
      let syncedUser: any;
      try {
        syncedUser = await syncWithBackend(idToken, {
          phone: profilePhone || identifier,
          name: profileName || null,
          email: profileEmail || null,
        });
      } catch (syncErr: any) {
        if (!isFirebaseConfigured) {
          const devUser = mapBackendUser({
            id: 'dev_user_' + Date.now(),
            name: profileName || 'Dev User',
            email: profileEmail || 'dev@hinchmart.com',
            phone: profilePhone || identifier,
            role: 'BUYER',
            isProfileComplete: Boolean(profileName && profileEmail),
          });
          tokenStorage.setAccessToken('dev_access_token_' + Date.now());
          tokenStorage.setUser(devUser);
          useAuthStore.setState({
            user: devUser,
            accessToken: 'dev_access_token_' + Date.now(),
            isAuthenticated: true,
          });
          syncedUser = devUser;
        } else {
          throw syncErr;
        }
      }

      // Step 12: Navigate according to role and profile-completion status
      if (!syncedUser.isProfileComplete || !syncedUser.name || !syncedUser.email) {
        setProfilePhone(syncedUser.phone || identifier);
        setProfileName(syncedUser.name || profileName || '');
        setProfileEmail(syncedUser.email || profileEmail || '');
        setOtpStep('complete-profile');
        showToast('info', 'Phone verified! Please complete your name and business email.', 'Profile Incomplete');
      } else {
        showToast('success', `Welcome back, ${syncedUser.name}!`, 'Authentication Successful');
        handleClose();
      }
    } catch (err: any) {
      const msg = err.statusCode === 409
        ? 'This phone number is already associated with another account.'
        : getFriendlyFirebaseErrorMessage(err);
      setErrorMessage(msg);
      showToast('error', msg, 'Verification Failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**


  /**
   * Profile Completion Step: PUT /api/user/profile
   */
  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage(null);

    if (!profileName.trim() || !profileEmail.trim()) {
      showToast('error', 'Full Legal Name and Business Email are required.', 'Required Fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const updatedUser = await completeProfile({
        name: profileName.trim(),
        email: profileEmail.trim(),
        phone: profilePhone.trim() || identifier.trim(),
        companyName: profileCompany.trim(),
        gstin: profileGstin.trim().toUpperCase(),
      });

      showToast('success', `Welcome to HinchMart, ${updatedUser.name}! Profile verified.`, 'Profile Complete');
      handleClose();
    } catch (err: any) {
      const msg = err.message || 'Failed to update user profile. Please try again.';
      setErrorMessage(msg);
      showToast('error', msg, 'Profile Update Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-industrial-950/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-industrial-200 relative animate-in zoom-in-95 max-h-[95vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full text-industrial-400 hover:text-industrial-700 hover:bg-industrial-100 transition-colors z-10 cursor-pointer"
          aria-label="Close authentication modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header matching Play Store LoginScreen */}
        <div className="bg-[#F6F8FC] px-6 pt-6 pb-5 text-center border-b border-[#E2E8F0]">
          <img
            src="/logo-vertical.png"
            alt="HINCH MART"
            className="h-16 w-auto mx-auto object-contain mb-2"
          />
          <h3 className="text-xl font-black tracking-tight text-[#0F172A]">
            {otpStep === 'register'
              ? 'Create Account'
              : otpStep === 'complete-profile'
              ? 'Complete Buyer Profile'
              : 'Welcome Back!'}
          </h3>
          <p className="text-xs text-[#64748B] mt-1">
            {otpStep === 'register'
              ? 'Register for wholesale pricing & GST invoices'
              : otpStep === 'complete-profile'
              ? 'Enter legal name and email to finalize account activation'
              : 'Good to see you again. Let’s get you signed in.'}
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </div>
          )}

          {/* SIGN UP / REGISTRATION FORM */}
          {otpStep === 'register' ? (
            <form onSubmit={handleRegisterSendOtp} className="space-y-3.5 text-xs">
              <div className="p-3 bg-brand-50 rounded-xl border border-brand-200 text-brand-950 text-xs flex items-start gap-2">
                <UserPlus className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">New Account Registration</div>
                  <div className="text-[11px] text-brand-700 mt-0.5">
                    Enter your organization details to create your verified customer account.
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-industrial-800 flex items-center justify-between">
                  <span>Full Legal Name *</span>
                  <span className="text-[10px] text-red-500 font-semibold">Required</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-industrial-50 border border-industrial-300 rounded-xl text-xs text-industrial-900 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-industrial-800 flex items-center justify-between">
                  <span>10-Digit Mobile Number *</span>
                  <span className="text-[10px] text-red-500 font-semibold">SMS OTP Verification</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={profilePhone || identifier}
                  onChange={(e) => {
                    setProfilePhone(e.target.value);
                    setIdentifier(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 bg-industrial-50 border border-industrial-300 rounded-xl text-xs font-mono text-industrial-900 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>

              {/* reCAPTCHA Mount Container */}
              <div id="recaptcha-container" className="my-1 empty:hidden flex justify-center" />

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-black text-xs shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <span>{isSubmitting ? 'Sending OTP...' : 'Send OTP & Register'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep('send');
                    setErrorMessage(null);
                  }}
                  className="px-4 py-3 border border-industrial-300 hover:bg-industrial-100 text-industrial-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep('send');
                    setPhoneExistsHint(null);
                  }}
                  className="text-brand-600 hover:underline text-[11px] font-semibold cursor-pointer"
                >
                  Already have an account? Sign In
                </button>
              </div>
            </form>
          ) : otpStep === 'complete-profile' ? (
            /* Complete Profile Form */
            <form onSubmit={handleCompleteProfile} className="space-y-3.5 text-xs">
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Authentication Verified!</div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">
                    Please provide your legal name & work email to complete your verified buyer account.
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-industrial-800 flex items-center justify-between">
                  <span>Full Legal Name *</span>
                  <span className="text-[10px] text-red-500 font-semibold">Required</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-industrial-50 border border-industrial-300 rounded-xl text-xs text-industrial-900 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-industrial-800 flex items-center justify-between">
                  <span>Business Work Email *</span>
                  <span className="text-[10px] text-red-500 font-semibold">Required</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-industrial-50 border border-industrial-300 rounded-xl text-xs text-industrial-900 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-bold text-industrial-800">Phone Number</label>
                  <input
                    type="text"
                    disabled
                    value={profilePhone}
                    className="w-full px-3.5 py-2.5 bg-industrial-100 border border-industrial-200 rounded-xl text-xs text-industrial-600 font-mono font-medium cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-industrial-800">Account Type</label>
                  <input
                    type="text"
                    disabled
                    value="CUSTOMER"
                    className="w-full px-3.5 py-2.5 bg-industrial-100 border border-industrial-200 rounded-xl text-xs text-industrial-600 font-bold font-mono cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-industrial-800">Company Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Infrastructure & Projects Pvt Ltd"
                  value={profileCompany}
                  onChange={(e) => setProfileCompany(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-industrial-50 border border-industrial-300 rounded-xl text-xs text-industrial-900 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-industrial-800">Company GSTIN (Optional)</label>
                <input
                  type="text"
                  maxLength={15}
                  placeholder="15-digit GSTIN"
                  value={profileGstin}
                  onChange={(e) => setProfileGstin(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 bg-industrial-50 border border-industrial-300 rounded-xl text-xs font-mono text-industrial-900 font-medium uppercase focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-black text-xs shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <span>{isSubmitting ? 'Saving Profile...' : 'Save Profile & Enter Portal'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-3 border border-industrial-300 hover:bg-industrial-100 text-industrial-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : otpStep === 'send' ? (
            /* Phone Input Step matching Play Store LoginScreen */
            <form onSubmit={handleSendOtp} className="space-y-4 text-xs">
              <div>
                <div className="text-base font-extrabold text-[#0F172A]">Login to your account</div>
                <div className="w-9 h-1 bg-[#078B01] rounded-full mt-1" />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-[#334155] flex items-center justify-between">
                  <span>Mobile Number</span>
                  <span className="text-[10px] text-[#64748B] font-normal">SMS OTP Verification</span>
                </label>
                <div className="flex items-center h-12 rounded-xl border border-[#CBD5E1] focus-within:border-[#078B01] bg-white overflow-hidden">
                  <div className="h-full px-3 bg-[#EEF4FF] border-r border-[#E2E8F0] flex items-center gap-1.5 shrink-0">
                    <span className="text-base">🇮🇳</span>
                    <span className="text-xs font-bold text-[#0038A8]">+91</span>
                  </div>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value.replace(/\D/g, '').slice(0, 10));
                      setPhoneExistsHint(null);
                    }}
                    className="flex-1 h-full px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
                  />
                  {identifier.replace(/\D/g, '').length === 10 && (
                    <CheckCircle2 className="w-4.5 h-4.5 text-[#16A34A] mr-3 shrink-0" />
                  )}
                </div>
              </div>

              {/* If phone exists: Show verified hint or dummy notice */}
              {isDummyPhone(identifier) ? (
                <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-200 text-[11px] text-blue-800 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Dummy test login detected. Use OTP: <strong>{DUMMY_OTP}</strong></span>
                </div>
              ) : phoneExistsHint === true ? (
                <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Existing account detected. Sign in with OTP.</span>
                </div>
              ) : null}

              {/* reCAPTCHA Mount Container */}
              <div id="recaptcha-container" className="my-1 empty:hidden flex justify-center" />

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 bg-[#078B01] hover:bg-[#066F24] text-white rounded-lg font-bold text-xs tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <span>{isSubmitting ? 'Sending OTP...' : isDummyPhone(identifier) ? 'CONTINUE WITH DUMMY OTP' : 'LOGIN WITH OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-3.5 border border-[#CBD5E1] hover:bg-gray-50 text-[#334155] rounded-lg font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={handleNavigateToSignUp}
                  className="text-[#078B01] hover:underline text-xs font-bold cursor-pointer"
                >
                  Don't have an account? Register Now
                </button>
              </div>
            </form>
          ) : (
            /* OTP Verification Step */
            <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
              <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                isDummyPhone(profilePhone || identifier)
                  ? 'bg-blue-50 border-blue-200 text-blue-900'
                  : isFirebaseConfigured
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}>
                <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${
                  isDummyPhone(profilePhone || identifier)
                    ? 'text-blue-600'
                    : isFirebaseConfigured ? 'text-emerald-600' : 'text-amber-600'
                }`} />
                <div>
                  <div>
                    {isDummyPhone(profilePhone || identifier) ? (
                      <>Dummy Login Mode for <strong className="font-mono">{maskPhone(profilePhone || identifier)}</strong></>
                    ) : isFirebaseConfigured ? (
                      <>Code sent to <strong className="font-mono">{maskPhone(profilePhone || identifier)}</strong></>
                    ) : (
                      <>Dev Mode: Test Code Pre-filled for <strong className="font-mono">{maskPhone(profilePhone || identifier)}</strong></>
                    )}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${
                    isDummyPhone(profilePhone || identifier)
                      ? 'text-blue-700'
                      : isFirebaseConfigured ? 'text-emerald-700' : 'text-amber-800'
                  }`}>
                    {isDummyPhone(profilePhone || identifier)
                      ? `Dummy test account detected. Enter test OTP ${DUMMY_OTP} and click "Verify OTP & Log In" below.`
                      : isFirebaseConfigured
                      ? 'Enter the 6-digit SMS code received on your phone to verify.'
                      : 'No real SMS sent because Firebase API keys are not configured in .env. Use test code 123456 and click "Verify OTP & Log In" below.'}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-bold text-industrial-800 flex items-center justify-between">
                  <span>Enter 6-Digit Verification Code</span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpCode('');
                      setErrorMessage(null);
                      setOtpStep('send');
                    }}
                    className="text-[#078B01] hover:underline text-[11px] font-bold cursor-pointer"
                  >
                    Change Number
                  </button>
                </label>
                <OtpInput
                  value={otpCode}
                  onChange={setOtpCode}
                  disabled={isSubmitting}
                  hasError={Boolean(errorMessage)}
                />
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="text-industrial-500">Didn&apos;t receive the code?</span>
                {resendCooldown > 0 ? (
                  <span className="font-semibold text-industrial-500">Resend in {resendCooldown}s</span>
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

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isSubmitting ? 'Verifying & Synchronizing...' : 'Verify OTP & Log In'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-3.5 border border-industrial-300 hover:bg-industrial-100 text-industrial-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Invisible Recaptcha Container for Firebase Phone Verification */}
          <div id="recaptcha-container"></div>

          {/* Security Badges */}
        </div>
      </div>
    </div>
  );
};

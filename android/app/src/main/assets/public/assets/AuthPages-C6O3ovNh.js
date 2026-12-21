import { A as __toESM, C as require_jsx_runtime, D as useLocation, E as Link, O as useNavigate, T as createLucideIcon, _ as sendPhoneOtp, d as apiUrl, g as logOutFirebase, k as require_react, p as createPhoneRecaptcha, t as useAuth } from "./index-Q0j3gWMU.js";
import { n as ArrowRight, t as Navbar } from "./Navbar-CPvO2POs.js";
import { n as CircleCheck, t as Phone } from "./phone-BCxcsPnR.js";
import { t as Mail } from "./mail-CHJEB6c5.js";
import { n as ShieldCheck } from "./x-CLI8vRWw.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Lock = createLucideIcon("lock", [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2",
	key: "1w4ew1"
}], ["path", {
	d: "M7 11V7a5 5 0 0 1 10 0v4",
	key: "fwvmzm"
}]]);
// src/pages/AuthPages.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function normalizePhoneE164(raw) {
	const cleaned = raw.replace(/[\s\-()]/g, "");
	if (cleaned.startsWith("+")) return cleaned;
	if (cleaned.length === 10) return `+91${cleaned}`;
	return `+${cleaned}`;
}
function SignupPage() {
	const navigate = useNavigate();
	const { refreshSession, loginWithGoogle } = useAuth();
	const [fullName, setFullName] = import_react.useState("");
	const [mobileNumber, setMobileNumber] = import_react.useState("");
	const [email, setEmail] = import_react.useState("");
	const [password, setPassword] = import_react.useState("");
	const [confirmPassword, setConfirmPassword] = import_react.useState("");
	const [dateOfBirth, setDateOfBirth] = import_react.useState("");
	const [emergencyContactName, setEmergencyContactName] = import_react.useState("");
	const [emergencyContactNumber, setEmergencyContactNumber] = import_react.useState("");
	const [termsAccepted, setTermsAccepted] = import_react.useState(false);
	const [submitting, setSubmitting] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	async function handleSignup(e) {
		e.preventDefault();
		setError(null);
		if (password.length < 8) return setError("Password must be at least 8 characters long.");
		if (password !== confirmPassword) return setError("Passwords do not match.");
		if (!termsAccepted) return setError("You must accept the terms and safety privacy policy.");
		setSubmitting(true);
		try {
			const normalizedEmail = email.trim().toLowerCase();
			const res = await fetch(apiUrl("/api/auth/register"), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "XMLHttpRequest"
				},
				credentials: "include",
				body: JSON.stringify({
					fullName,
					mobileNumber: normalizePhoneE164(mobileNumber),
					email: normalizedEmail,
					password,
					dateOfBirth,
					emergencyContactName: emergencyContactName || "Primary Contact",
					emergencyContactNumber: normalizePhoneE164(emergencyContactNumber),
					termsAccepted: true
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Registration failed.");
			await refreshSession();
			navigate("/verify-otp", { state: {
				email: normalizedEmail,
				phone: normalizePhoneE164(mobileNumber),
				justRegistered: true,
				method: "email"
			} });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to register.");
		} finally {
			setSubmitting(false);
		}
	}
	async function handleGoogleSignup() {
		setError(null);
		setSubmitting(true);
		try {
			await loginWithGoogle();
			navigate("/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Google Sign-In failed.");
		} finally {
			setSubmitting(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}), /* @__PURE__ */ import_jsx_runtime.jsx("main", {
			className: "mx-auto max-w-xl px-4 py-12 sm:px-6",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-2xl font-bold text-white",
						children: "Create Your Sakhi Account"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1.5 text-sm text-[#9AA1AD]",
						children: "Set up your personal safety profile, emergency contact, and wearable workspace."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => void handleGoogleSignup(),
						disabled: submitting,
						className: "mt-6 flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#363A44] bg-[#1D2026] px-4 text-sm font-semibold text-white hover:bg-[#262A32]",
						children: "Continue with Google"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "my-6 flex items-center gap-3 text-xs text-[#7E8591]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "h-px flex-1 bg-[#272A30]" }),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Or register with email and mobile" }),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "h-px flex-1 bg-[#272A30]" })
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleSignup,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Full Name", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										value: fullName,
										onChange: (e) => setFullName(e.target.value),
										placeholder: "Priya Nair",
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Date of Birth", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										type: "date",
										value: dateOfBirth,
										onChange: (e) => setDateOfBirth(e.target.value),
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Mobile Number", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										type: "tel",
										value: mobileNumber,
										onChange: (e) => setMobileNumber(e.target.value),
										placeholder: "+91 9876543210",
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Email Address", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										type: "email",
										value: email,
										onChange: (e) => setEmail(e.target.value),
										placeholder: "priya@example.com",
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Password", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										type: "password",
										minLength: 8,
										value: password,
										onChange: (e) => setPassword(e.target.value),
										placeholder: "Min. 8 characters",
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Confirm Password", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										type: "password",
										value: confirmPassword,
										onChange: (e) => setConfirmPassword(e.target.value),
										placeholder: "Re-enter password",
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Emergency Contact Name", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										value: emergencyContactName,
										onChange: (e) => setEmergencyContactName(e.target.value),
										placeholder: "Mother / Trusted Friend",
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Emergency Contact Number", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										type: "tel",
										value: emergencyContactNumber,
										onChange: (e) => setEmergencyContactNumber(e.target.value),
										placeholder: "+91 9811122233",
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "flex items-start gap-3 pt-1 text-xs text-[#A5ACB8]",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "checkbox",
									checked: termsAccepted,
									onChange: (e) => setTermsAccepted(e.target.checked),
									className: "mt-0.5 h-4 w-4 accent-[#DC2626]"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "I accept the SAKHI 2.0 Terms of Service and consent to private location capture during active SOS incidents." })]
							}),
							error && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300",
								children: error
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "submit",
								disabled: submitting,
								className: "flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: submitting ? "Creating Account..." : "Create Account & Continue" }), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "h-4 w-4" })]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-6 text-center text-xs text-[#9AA1AD]",
						children: ["Already registered? ", /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/login",
							className: "font-semibold text-white underline underline-offset-4",
							children: "Sign in here"
						})]
					})
				]
			})
		})]
	});
}
function OtpVerificationPage() {
	const location = useLocation();
	const navigate = useNavigate();
	const { user, refreshSession } = useAuth();
	const state = location.state || null;
	const [method, setMethod] = import_react.useState(state?.method || "email");
	const [email, setEmail] = import_react.useState(state?.email || user?.email || "");
	const [emailOtpCode, setEmailOtpCode] = import_react.useState("");
	const [emailChallengeToken, setEmailChallengeToken] = import_react.useState(null);
	const [emailCountdown, setEmailCountdown] = import_react.useState(0);
	const [phone, setPhone] = import_react.useState(state?.phone || user?.mobileNumber || "");
	const [otpCode, setOtpCode] = import_react.useState("");
	const [confirmation, setConfirmation] = import_react.useState(null);
	const [phoneCountdown, setPhoneCountdown] = import_react.useState(0);
	const verifierRef = import_react.useRef(null);
	const [sending, setSending] = import_react.useState(false);
	const [verifying, setVerifying] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const [success, setSuccess] = import_react.useState(null);
	import_react.useEffect(() => {
		if (user?.email && !email) setEmail(user.email);
		if (user?.mobileNumber && !phone) setPhone(user.mobileNumber);
	}, [
		user?.email,
		user?.mobileNumber,
		email,
		phone
	]);
	import_react.useEffect(() => {
		if (emailCountdown <= 0) return;
		const t = window.setTimeout(() => setEmailCountdown((c) => c - 1), 1e3);
		return () => window.clearTimeout(t);
	}, [emailCountdown]);
	import_react.useEffect(() => {
		if (phoneCountdown <= 0) return;
		const t = window.setTimeout(() => setPhoneCountdown((c) => c - 1), 1e3);
		return () => window.clearTimeout(t);
	}, [phoneCountdown]);
	async function handleSendEmailOtp(e) {
		e?.preventDefault();
		setError(null);
		setSuccess(null);
		setSending(true);
		try {
			const res = await fetch(apiUrl("/api/auth/email-otp/send"), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "XMLHttpRequest"
				},
				credentials: "include",
				body: JSON.stringify({
					email: email.trim().toLowerCase(),
					purpose: "verify"
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Unable to send email OTP.");
			setEmailChallengeToken(data.challengeToken);
			setEmailCountdown(data.cooldownSeconds || 60);
			setSuccess(data.message);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to send email OTP.");
		} finally {
			setSending(false);
		}
	}
	async function handleVerifyEmailOtp(e) {
		e.preventDefault();
		if (!emailChallengeToken) return;
		setVerifying(true);
		setError(null);
		try {
			const res = await fetch(apiUrl("/api/auth/email-otp/verify"), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "XMLHttpRequest"
				},
				credentials: "include",
				body: JSON.stringify({
					email: email.trim().toLowerCase(),
					otp: emailOtpCode.trim(),
					challengeToken: emailChallengeToken,
					purpose: "verify"
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Invalid OTP.");
			await refreshSession();
			navigate(data.user?.isAdmin ? "/admin" : "/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Invalid or expired OTP.");
		} finally {
			setVerifying(false);
		}
	}
	async function handleSendPhoneOtp(e) {
		e?.preventDefault();
		setError(null);
		setSuccess(null);
		setSending(true);
		try {
			if (!verifierRef.current) verifierRef.current = createPhoneRecaptcha("sakhi-recaptcha-container");
			const formatted = normalizePhoneE164(phone);
			setConfirmation(await sendPhoneOtp(formatted, verifierRef.current));
			setPhoneCountdown(60);
			setSuccess(`Verification code sent to ${formatted}.`);
		} catch (err) {
			try {
				verifierRef.current?.clear();
			} catch {}
			verifierRef.current = null;
			const msg = err instanceof Error ? err.message : "Unable to send OTP.";
			setError(msg.includes("operation-not-allowed") || msg.includes("configuration-not-found") ? "Firebase Phone Authentication is not enabled in the Firebase Console yet. Enable Phone Sign-In in Firebase Authentication to send real SMS OTPs." : msg);
		} finally {
			setSending(false);
		}
	}
	async function handleVerifyPhoneOtp(e) {
		e.preventDefault();
		if (!confirmation) return;
		setVerifying(true);
		setError(null);
		try {
			const phoneIdToken = await (await confirmation.confirm(otpCode.trim())).user.getIdToken();
			if (user) await logOutFirebase().catch(() => void 0);
			const res = await fetch(apiUrl("/api/auth/phone-verify-sync"), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "XMLHttpRequest"
				},
				credentials: "include",
				body: JSON.stringify({ phoneIdToken })
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to save phone verification.");
			await refreshSession();
			navigate("/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Invalid or expired OTP.");
		} finally {
			setVerifying(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}), /* @__PURE__ */ import_jsx_runtime.jsx("main", {
			className: "mx-auto max-w-md px-4 py-14 sm:px-6",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2 text-xs font-semibold text-[#C8CDD4]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "h-4 w-4 text-[#EF4444]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Account OTP Verification" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display mt-2 text-2xl font-bold text-white",
						children: "Verify Your Account"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1.5 text-sm text-[#9AA1AD]",
						children: "Verify your email address or mobile number with a one-time 6-digit code."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-5 flex rounded-lg border border-[#272A30] bg-[#121316] p-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => {
								setMethod("email");
								setError(null);
								setSuccess(null);
							},
							className: `flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold ${method === "email" ? "bg-[#262A32] text-white" : "text-[#9AA1AD]"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mail, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Email OTP" })]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => {
								setMethod("phone");
								setError(null);
								setSuccess(null);
							},
							className: `flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold ${method === "phone" ? "bg-[#262A32] text-white" : "text-[#9AA1AD]"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Phone, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Mobile OTP" })]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", { id: "sakhi-recaptcha-container" }),
					method === "email" ? !emailChallengeToken ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleSendEmailOtp,
						className: "mt-6 space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs font-medium text-[#C8CDD4]",
							children: ["Email Address", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								type: "email",
								value: email,
								readOnly: Boolean(user?.email),
								onChange: (e) => setEmail(e.target.value),
								className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white read-only:opacity-80"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: sending,
							className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50",
							children: sending ? "Sending..." : "Send Email Verification Code"
						})]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleVerifyEmailOtp,
						className: "mt-6 space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Enter 6-Digit Email OTP", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									inputMode: "numeric",
									maxLength: 6,
									value: emailOtpCode,
									onChange: (e) => setEmailOtpCode(e.target.value),
									placeholder: "000000",
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "submit",
								disabled: verifying,
								className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C]",
								children: verifying ? "Verifying..." : "Confirm Email OTP"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								disabled: emailCountdown > 0 || sending,
								onClick: () => void handleSendEmailOtp(),
								className: "min-h-[40px] w-full rounded-lg border border-[#2E323A] text-xs text-[#C8CDD4] disabled:opacity-50",
								children: emailCountdown > 0 ? `Resend in ${emailCountdown}s` : "Resend Code"
							})
						]
					}) : !confirmation ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleSendPhoneOtp,
						className: "mt-6 space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs font-medium text-[#C8CDD4]",
							children: ["Mobile Number (E.164)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								type: "tel",
								value: phone,
								onChange: (e) => setPhone(e.target.value),
								placeholder: "+919876543210",
								className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-sm text-white"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: sending,
							className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50",
							children: sending ? "Sending..." : "Send SMS Verification Code"
						})]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleVerifyPhoneOtp,
						className: "mt-6 space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Enter 6-Digit SMS OTP", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									inputMode: "numeric",
									maxLength: 6,
									value: otpCode,
									onChange: (e) => setOtpCode(e.target.value),
									placeholder: "000000",
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "submit",
								disabled: verifying,
								className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C]",
								children: verifying ? "Verifying..." : "Confirm Mobile OTP"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								disabled: phoneCountdown > 0 || sending,
								onClick: () => void handleSendPhoneOtp(),
								className: "min-h-[40px] w-full rounded-lg border border-[#2E323A] text-xs text-[#C8CDD4] disabled:opacity-50",
								children: phoneCountdown > 0 ? `Resend in ${phoneCountdown}s` : "Resend Code"
							})
						]
					}),
					success && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: success })]
					}),
					error && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-4 rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300",
						children: error
					}),
					user && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-6 border-t border-[#24272E] pt-4 text-center",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/dashboard",
							className: "text-xs text-[#C8CDD4] underline underline-offset-4 hover:text-white",
							children: "Continue to Dashboard & verify later"
						})
					})
				]
			})
		})]
	});
}
function LoginPage() {
	const navigate = useNavigate();
	const { refreshSession, loginWithGoogle } = useAuth();
	const [mode, setMode] = import_react.useState("email");
	const [email, setEmail] = import_react.useState("");
	const [password, setPassword] = import_react.useState("");
	const [otpEmail, setOtpEmail] = import_react.useState("");
	const [emailOtp, setEmailOtp] = import_react.useState("");
	const [emailChallengeToken, setEmailChallengeToken] = import_react.useState(null);
	const [phone, setPhone] = import_react.useState("");
	const [otp, setOtp] = import_react.useState("");
	const [confirmation, setConfirmation] = import_react.useState(null);
	const verifierRef = import_react.useRef(null);
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState(null);
	async function handleEmailLogin(e) {
		e.preventDefault();
		setBusy(true);
		setError(null);
		try {
			const res = await fetch(apiUrl("/api/auth/login"), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "XMLHttpRequest"
				},
				credentials: "include",
				body: JSON.stringify({
					email,
					password
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Sign in failed.");
			await refreshSession();
			navigate(data.user?.isAdmin ? "/admin" : "/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to sign in.");
		} finally {
			setBusy(false);
		}
	}
	async function handleGoogleLogin() {
		setBusy(true);
		setError(null);
		try {
			const loggedUser = await loginWithGoogle();
			navigate(loggedUser.isAdmin ? "/admin" : "/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Google Sign-In failed.");
		} finally {
			setBusy(false);
		}
	}
	async function handleEmailOtpSend(e) {
		e.preventDefault();
		setBusy(true);
		setError(null);
		setNotice(null);
		try {
			const res = await fetch(apiUrl("/api/auth/email-otp/send"), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "XMLHttpRequest"
				},
				credentials: "include",
				body: JSON.stringify({
					email: otpEmail.trim().toLowerCase(),
					purpose: "login"
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Unable to send OTP.");
			setEmailChallengeToken(data.challengeToken);
			setNotice(data.message);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to send email OTP.");
		} finally {
			setBusy(false);
		}
	}
	async function handleEmailOtpVerify(e) {
		e.preventDefault();
		if (!emailChallengeToken) return;
		setBusy(true);
		setError(null);
		try {
			const res = await fetch(apiUrl("/api/auth/email-otp/verify"), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "XMLHttpRequest"
				},
				credentials: "include",
				body: JSON.stringify({
					email: otpEmail.trim().toLowerCase(),
					otp: emailOtp.trim(),
					challengeToken: emailChallengeToken,
					purpose: "login"
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Invalid OTP.");
			await refreshSession();
			navigate(data.user?.isAdmin ? "/admin" : "/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Invalid OTP.");
		} finally {
			setBusy(false);
		}
	}
	async function handlePhoneOtpSend(e) {
		e.preventDefault();
		setBusy(true);
		setError(null);
		try {
			if (!verifierRef.current) verifierRef.current = createPhoneRecaptcha("sakhi-login-recaptcha");
			setConfirmation(await sendPhoneOtp(normalizePhoneE164(phone), verifierRef.current));
		} catch (err) {
			try {
				verifierRef.current?.clear();
			} catch {}
			verifierRef.current = null;
			const msg = err instanceof Error ? err.message : "Unable to send OTP.";
			setError(msg.includes("operation-not-allowed") || msg.includes("configuration-not-found") ? "Firebase Phone Sign-In is not enabled in the Firebase Console yet. Use Google Sign-In, Email OTP, or Email & Password." : msg);
		} finally {
			setBusy(false);
		}
	}
	async function handlePhoneOtpVerify(e) {
		e.preventDefault();
		if (!confirmation) return;
		setBusy(true);
		setError(null);
		try {
			await confirmation.confirm(otp.trim());
			await refreshSession();
			navigate("/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Invalid OTP.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}), /* @__PURE__ */ import_jsx_runtime.jsx("main", {
			className: "mx-auto max-w-md px-4 py-12 sm:px-6",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-2xl font-bold text-white",
						children: "Sign In to SAKHI 2.0"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1.5 text-sm text-[#9AA1AD]",
						children: "Access your safety console, emergency contacts, and wearable status."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => void handleGoogleLogin(),
						disabled: busy,
						className: "mt-6 flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#363A44] bg-[#1D2026] px-4 text-sm font-semibold text-white hover:bg-[#262A32]",
						children: "Sign In with Google"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "my-5 grid grid-cols-3 rounded-lg border border-[#272A30] bg-[#121316] p-1",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => {
									setMode("email");
									setError(null);
								},
								className: `flex items-center justify-center gap-1 rounded-md py-2 text-xs font-semibold ${mode === "email" ? "bg-[#262A32] text-white" : "text-[#9AA1AD]"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Lock, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Password" })]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => {
									setMode("email_otp");
									setError(null);
								},
								className: `flex items-center justify-center gap-1 rounded-md py-2 text-xs font-semibold ${mode === "email_otp" ? "bg-[#262A32] text-white" : "text-[#9AA1AD]"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mail, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Email OTP" })]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => {
									setMode("phone");
									setError(null);
								},
								className: `flex items-center justify-center gap-1 rounded-md py-2 text-xs font-semibold ${mode === "phone" ? "bg-[#262A32] text-white" : "text-[#9AA1AD]"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Phone, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Phone OTP" })]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", { id: "sakhi-login-recaptcha" }),
					mode === "email" ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleEmailLogin,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Email Address", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									type: "email",
									value: email,
									onChange: (e) => setEmail(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Password", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									type: "password",
									value: password,
									onChange: (e) => setPassword(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "submit",
								disabled: busy,
								className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50",
								children: busy ? "Signing In..." : "Sign In"
							})
						]
					}) : mode === "email_otp" ? !emailChallengeToken ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleEmailOtpSend,
						className: "space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs font-medium text-[#C8CDD4]",
							children: ["Registered Email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								type: "email",
								value: otpEmail,
								onChange: (e) => setOtpEmail(e.target.value),
								className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: busy,
							className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50",
							children: busy ? "Sending..." : "Send Email Login OTP"
						})]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleEmailOtpVerify,
						className: "space-y-4",
						children: [
							notice && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300",
								children: notice
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["6-Digit Code", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									inputMode: "numeric",
									maxLength: 6,
									value: emailOtp,
									onChange: (e) => setEmailOtp(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "submit",
								disabled: busy,
								className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C]",
								children: busy ? "Verifying..." : "Verify & Sign In"
							})
						]
					}) : !confirmation ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handlePhoneOtpSend,
						className: "space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs font-medium text-[#C8CDD4]",
							children: ["Mobile Number", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								type: "tel",
								value: phone,
								onChange: (e) => setPhone(e.target.value),
								placeholder: "+91 9876543210",
								className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-sm text-white"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: busy,
							className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50",
							children: busy ? "Sending..." : "Send Login OTP"
						})]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handlePhoneOtpVerify,
						className: "space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs font-medium text-[#C8CDD4]",
							children: ["6-Digit Code", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								inputMode: "numeric",
								maxLength: 6,
								value: otp,
								onChange: (e) => setOtp(e.target.value),
								className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: busy,
							className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C]",
							children: busy ? "Verifying..." : "Verify & Sign In"
						})]
					}),
					error && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-4 rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300",
						children: error
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-6 text-center text-xs text-[#9AA1AD]",
						children: ["New to Sakhi 2.0? ", /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/signup",
							className: "font-semibold text-white underline underline-offset-4",
							children: "Create an account"
						})]
					})
				]
			})
		})]
	});
}
export { LoginPage, OtpVerificationPage, SignupPage };

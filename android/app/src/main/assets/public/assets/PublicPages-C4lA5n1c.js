import { A as __toESM, C as require_jsx_runtime, E as Link, d as apiUrl, k as require_react } from "./index-Q0j3gWMU.js";
import { a as Activity, i as MapPin, n as Users, r as ShieldAlert, t as Watch } from "./watch-B9D-iUxg.js";
import { n as ArrowRight, t as Navbar } from "./Navbar-CPvO2POs.js";
import { n as CircleCheck, t as Phone } from "./phone-BCxcsPnR.js";
import { n as ShieldCheck } from "./x-CLI8vRWw.js";
// src/pages/PublicPages.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var HERO_IMG = "/src/assets/images/sakhi_wearable_hero_1797676107761.jpg";
var DEVICE_IMG = "/src/assets/images/sakhi_device_closeup_1797676106196.jpg";
var COMMUTE_IMG = "/src/assets/images/sakhi_commute_safety_1797676106362.jpg";
var RESPONSE_IMG = "/src/assets/images/sakhi_response_center_1797676109730.jpg";
function Footer() {
	return /* @__PURE__ */ import_jsx_runtime.jsx("footer", {
		className: "border-t border-[#24272E] bg-[#0D0E10]",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid gap-8 md:grid-cols-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-display text-lg font-extrabold text-white",
							children: "SAKHI 2.0"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 max-w-md text-sm text-[#9AA1AD]",
							children: "Your Safety, Your Strength. Personal emergency response combining wearable hardware readiness, live location tracking, and trusted contact dispatch."
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-semibold text-white",
						children: "Platform"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
						className: "mt-3 space-y-2 text-sm text-[#9AA1AD]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/how-it-works",
								className: "hover:text-white",
								children: "How It Works"
							}) }),
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/features",
								className: "hover:text-white",
								children: "Features"
							}) }),
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/device",
								className: "hover:text-white",
								children: "Wearable Hardware"
							}) }),
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/resources",
								className: "hover:text-white",
								children: "Safety Resources"
							}) })
						]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-semibold text-white",
						children: "Account"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
						className: "mt-3 space-y-2 text-sm text-[#9AA1AD]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/login",
								className: "hover:text-white",
								children: "Sign In"
							}) }),
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/signup",
								className: "hover:text-white",
								children: "Create Account"
							}) }),
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/contact",
								className: "hover:text-white",
								children: "Contact Support"
							}) })
						]
					})] })
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-10 border-t border-[#202329] pt-6 text-xs text-[#7E8591]",
				children: "SAKHI 2.0 Women's Safety Ecosystem · Emergency Helplines in India: 112 (National), 1091 (Women Helpline), 181 (Support)"
			})]
		})
	});
}
function HomePage() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid items-stretch gap-10 lg:grid-cols-12",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col justify-center lg:col-span-6",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-semibold tracking-wide text-[#C8CDD4]",
								children: "Personal Safety Ecosystem · India"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "font-display mt-4 max-w-2xl text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.08] font-extrabold tracking-tight text-white [text-wrap:balance]",
								children: "Your Safety, Your Strength."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-5 max-w-xl text-base leading-relaxed text-[#A5ACB8]",
								children: "SAKHI 2.0 pairs a tactile emergency wearable and built-in device simulator with instant SOS dispatch, live location tracking, trusted contact notifications, and a coordinated response console."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-8 flex flex-wrap items-center gap-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
									to: "/signup",
									className: "inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#DC2626] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Create Safety Account" }), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "h-4 w-4" })]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/how-it-works",
									className: "inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#343842] px-6 text-sm font-semibold text-[#E1E4E8] transition-colors hover:bg-[#1C1F26] hover:text-white",
									children: "Explore How It Works"
								})]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "lg:col-span-6",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-full min-h-[280px] overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D]",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
								src: HERO_IMG,
								alt: "SAKHI 2.0 matte charcoal and brushed silver wearable safety band with signal red SOS button",
								referrerPolicy: "no-referrer",
								className: "h-full w-full object-cover"
							})
						})
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-10 grid gap-6 border-t border-b border-[#24272E] py-6 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-mono text-2xl font-bold tabular-nums text-white",
							children: "3 sec"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-[#9AA1AD]",
							children: "Press-and-hold SOS trigger guard"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-mono text-2xl font-bold tabular-nums text-white",
							children: "112 / 1091"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-[#9AA1AD]",
							children: "Direct national emergency helpline access"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-mono text-2xl font-bold tabular-nums text-white",
							children: "Live GPS"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-[#9AA1AD]",
							children: "Real-time incident coordinate updates"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-mono text-2xl font-bold tabular-nums text-white",
							children: "API Ready"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-[#9AA1AD]",
							children: "Hardware telemetry ingestion & simulator"
						})] })
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mb-10 max-w-2xl",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-3xl font-bold tracking-tight text-white",
							children: "Built for Fast, Calm Action"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-sm text-[#A5ACB8]",
							children: "Every screen separates everyday preparedness from urgent dispatch so help is always within reach."
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid gap-6 lg:grid-cols-12",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-col justify-between overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D] lg:col-span-7",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "p-6 sm:p-8",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-xs font-semibold text-[#C8CDD4]",
										children: "01. Emergency SOS Dispatch"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
										className: "font-display mt-2 text-2xl font-bold text-white",
										children: "Instant Alerting With Zero Clutter"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-2 text-sm leading-relaxed text-[#A5ACB8]",
										children: "Trigger a real emergency or practice safely with Test SOS. The platform captures GPS coordinates, records battery telemetry, queues trusted contact notifications, and opens a live incident channel."
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-64 overflow-hidden border-t border-[#24272E]",
								children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
									src: RESPONSE_IMG,
									alt: "SAKHI emergency response operations center",
									referrerPolicy: "no-referrer",
									className: "h-full w-full object-cover"
								})
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-col justify-between overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D] lg:col-span-5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "p-6 sm:p-8",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-xs font-semibold text-[#C8CDD4]",
										children: "02. Wearable & Simulator"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
										className: "font-display mt-2 text-2xl font-bold text-white",
										children: "Physical Band Ready Today"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-2 text-sm leading-relaxed text-[#A5ACB8]",
										children: "Pair a future physical Sakhi band using a per-device API key or test battery drops, pulse spikes, disconnects, and SOS triggers inside the labeled simulator."
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-64 overflow-hidden border-t border-[#24272E]",
								children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
									src: DEVICE_IMG,
									alt: "Close-up of Sakhi safety wearable SOS button",
									referrerPolicy: "no-referrer",
									className: "h-full w-full object-cover"
								})
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-6 grid items-stretch gap-6 lg:grid-cols-12",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D] lg:col-span-5",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
								src: COMMUTE_IMG,
								alt: "Woman commuting safely at dusk wearing a subtle safety wristband",
								referrerPolicy: "no-referrer",
								className: "h-full min-h-[260px] w-full object-cover"
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid gap-6 sm:grid-cols-2 lg:col-span-7",
							children: [
								{
									icon: Users,
									title: "Trusted Contact Network",
									desc: "Maintain primary and secondary emergency contacts with SMS, email, and push preference flags."
								},
								{
									icon: MapPin,
									title: "Live Coordinate Tracking",
									desc: "Track live location pings during active SOS sessions with direct map directions links."
								},
								{
									icon: Activity,
									title: "Heart Rate Monitoring",
									desc: "Log wearable or manual pulse readings and flag elevated thresholds for immediate awareness."
								},
								{
									icon: ShieldCheck,
									title: "Protected Account Access",
									desc: "Secure sessions backed by Google Sign-In, Email/Password, Email OTP, and Mobile OTP readiness."
								}
							].map((item) => {
								const Icon = item.icon;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl border border-[#272A30] bg-[#16181D] p-6",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "h-5 w-5 text-[#EF4444]" }),
										/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
											className: "font-display mt-4 text-base font-bold text-white",
											children: item.title
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "mt-2 text-sm text-[#9AA1AD]",
											children: item.desc
										})
									]
								}, item.title);
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Footer, {})
		]
	});
}
function HowItWorksPage() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
				className: "mx-auto max-w-5xl px-4 py-16 sm:px-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-4xl font-extrabold text-white",
						children: "How SAKHI 2.0 Works"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-3 max-w-2xl text-base text-[#A5ACB8]",
						children: "A four-stage protection pipeline engineered to move from calm standby to coordinated dispatch in seconds."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-12 space-y-6",
						children: [
							{
								num: "01",
								title: "Register & Verify Account",
								desc: "Create your safety profile with Google Sign-In or email registration, and verify your email or phone using a 6-digit OTP when mail/SMS gateways are configured."
							},
							{
								num: "02",
								title: "Add Trusted Emergency Contacts",
								desc: "Designate family members or friends to receive instant SOS coordinates, phone alerts, and test verification notifications."
							},
							{
								num: "03",
								title: "Pair Wearable or Launch Simulator",
								desc: "Connect a physical Sakhi band with its generated API key or use the built-in device simulator to rehearse emergency flows safely."
							},
							{
								num: "04",
								title: "Hold SOS to Dispatch Live Response",
								desc: "Hold the tactile red SOS button for 3 seconds to capture location, alert contacts, update responders in real time, and log every event in incident history."
							}
						].map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-col gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:flex-row sm:items-start",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-mono text-xl font-bold text-[#EF4444]",
								children: s.num
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display text-xl font-bold text-white",
								children: s.title
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-2 text-sm leading-relaxed text-[#A5ACB8]",
								children: s.desc
							})] })]
						}, s.num))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-10",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/signup",
							className: "inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#DC2626] px-6 text-sm font-semibold text-white hover:bg-[#B91C1C]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Get Started Now" }), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "h-4 w-4" })]
						})
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Footer, {})
		]
	});
}
function FeaturesPage() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
				className: "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-4xl font-extrabold text-white",
						children: "Safety Capabilities"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-3 max-w-2xl text-base text-[#A5ACB8]",
						children: "End-to-end software modules built on PostgreSQL, real-time WebSockets, and role-based access control."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3",
						children: [
							{
								icon: ShieldAlert,
								title: "Emergency SOS Activation",
								desc: "Hold-to-trigger protection prevents false alarms while dispatching instant alerts with location snapshots and battery state."
							},
							{
								icon: MapPin,
								title: "Real-Time Location Console",
								desc: "Tracks browser GPS and wearable coordinate updates with historical trails and one-click external map directions."
							},
							{
								icon: Watch,
								title: "Hardware Telemetry API",
								desc: "REST ingestion endpoint secured by per-device hashed API keys alongside an interactive testing simulator."
							},
							{
								icon: Users,
								title: "Emergency Contact Directory",
								desc: "Add, update, prioritize, and send test notifications to trusted contacts directly from your workspace."
							},
							{
								icon: Activity,
								title: "Health & Pulse Log",
								desc: "Monitor heart rate readings, log manual checks, and flag elevated or unusually low measurements."
							},
							{
								icon: ShieldCheck,
								title: "Responder Admin Dashboard",
								desc: "Role-protected console for managing active incidents, user statuses, paired devices, inquiries, and audit logs."
							}
						].map((g) => {
							const Icon = g.icon;
							return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl border border-[#272A30] bg-[#16181D] p-6",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "h-5 w-5 text-[#EF4444]" }),
									/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
										className: "font-display mt-4 text-lg font-bold text-white",
										children: g.title
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-2 text-sm text-[#9AA1AD]",
										children: g.desc
									})
								]
							}, g.title);
						})
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Footer, {})
		]
	});
}
function DevicePage() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx("main", {
				className: "mx-auto max-w-6xl px-4 py-16 sm:px-6",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid items-center gap-10 lg:grid-cols-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-semibold text-[#C8CDD4]",
							children: "Hardware Integration Architecture"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "font-display mt-3 text-4xl font-extrabold text-white",
							children: "The Sakhi Safety Band"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-4 text-sm leading-relaxed text-[#A5ACB8]",
							children: "Designed for discreet everyday wear with a recessed physical SOS trigger. Until your physical wearable is paired, use the labeled Sakhi Band Simulator inside the dashboard to test alerts, low battery events, disconnects, and heart-rate spikes."
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("dl", {
							className: "mt-8 grid grid-cols-2 gap-4 border-t border-[#24272E] pt-6 text-sm",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-xs text-[#9AA1AD]",
									children: "Trigger Guard"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
									className: "mt-1 font-mono text-white",
									children: "3000 ms hold"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-xs text-[#9AA1AD]",
									children: "Ingest Route"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
									className: "mt-1 font-mono text-xs text-white",
									children: "/api/hardware/v1/telemetry"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-xs text-[#9AA1AD]",
									children: "Auth Scheme"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
									className: "mt-1 font-mono text-white",
									children: "x-device-api-key"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-xs text-[#9AA1AD]",
									children: "Fallback Mode"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
									className: "mt-1 font-mono text-white",
									children: "Built-in Simulator"
								})] })
							]
						})
					] }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D]",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: DEVICE_IMG,
							alt: "Sakhi safety band hardware design",
							referrerPolicy: "no-referrer",
							className: "h-full w-full object-cover"
						})
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Footer, {})
		]
	});
}
function ResourcesPage() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
				className: "mx-auto max-w-5xl px-4 py-16 sm:px-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-4xl font-extrabold text-white",
						children: "Emergency Helplines & Resources"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-3 text-base text-[#A5ACB8]",
						children: "Verified national emergency assistance numbers available around the clock."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-10 grid gap-5 sm:grid-cols-2",
						children: [
							{
								name: "National Emergency Response",
								number: "112",
								desc: "Single pan-India emergency number for police, ambulance, and fire services."
							},
							{
								name: "Women Helpline (All India)",
								number: "1091",
								desc: "24x7 police assistance line dedicated to women in distress."
							},
							{
								name: "Women Helpline (Domestic Abuse)",
								number: "181",
								desc: "Confidential support, counseling, and emergency referral network."
							},
							{
								name: "Cyber Crime Helpline",
								number: "1930",
								desc: "Report online harassment, threats, and digital safety incidents."
							}
						].map((h) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-xl border border-[#272A30] bg-[#16181D] p-6",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "font-display text-lg font-bold text-white",
									children: h.name
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
									href: `tel:${h.number}`,
									className: "inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3 py-1.5 font-mono text-sm font-bold text-white hover:bg-[#B91C1C]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Phone, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: h.number })]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-2 text-sm text-[#9AA1AD]",
								children: h.desc
							})]
						}, h.number))
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Footer, {})
		]
	});
}
function ContactPage() {
	const [name, setName] = import_react.useState("");
	const [email, setEmail] = import_react.useState("");
	const [organization, setOrganization] = import_react.useState("");
	const [topic, setTopic] = import_react.useState("Hardware Partnership");
	const [message, setMessage] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [sent, setSent] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	async function handleSubmit(e) {
		e.preventDefault();
		setBusy(true);
		setError(null);
		try {
			const res = await fetch(apiUrl("/api/contact"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name,
					email,
					organization,
					topic,
					message
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Submission failed.");
			setSent(true);
			setName("");
			setEmail("");
			setOrganization("");
			setMessage("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to send message.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#121316] text-white",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Navbar, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
				className: "mx-auto max-w-2xl px-4 py-16 sm:px-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-3xl font-extrabold text-white",
						children: "Contact SAKHI 2.0"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 text-sm text-[#A5ACB8]",
						children: "Reach our team for campus deployments, wearable hardware inquiries, or technical support."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleSubmit,
						className: "mt-8 space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Full Name", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										value: name,
										onChange: (e) => setName(e.target.value),
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Email Address", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										type: "email",
										value: email,
										onChange: (e) => setEmail(e.target.value),
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Organization (Optional)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										value: organization,
										onChange: (e) => setOrganization(e.target.value),
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-medium text-[#C8CDD4]",
									children: ["Topic", /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
										value: topic,
										onChange: (e) => setTopic(e.target.value),
										className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("option", { children: "Hardware Partnership" }),
											/* @__PURE__ */ import_jsx_runtime.jsx("option", { children: "Campus Safety Rollout" }),
											/* @__PURE__ */ import_jsx_runtime.jsx("option", { children: "Account Support" }),
											/* @__PURE__ */ import_jsx_runtime.jsx("option", { children: "General Inquiry" })
										]
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Message", /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
									required: true,
									minLength: 10,
									rows: 4,
									value: message,
									onChange: (e) => setMessage(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white"
								})]
							}),
							sent && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Your inquiry has been saved. Our team will respond shortly." })]
							}),
							error && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300",
								children: error
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "submit",
								disabled: busy,
								className: "min-h-[44px] w-full rounded-lg bg-[#DC2626] px-5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50",
								children: busy ? "Sending..." : "Submit Inquiry"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Footer, {})
		]
	});
}
export { ContactPage, DevicePage, FeaturesPage, HomePage, HowItWorksPage, ResourcesPage };

import { A as __toESM, C as require_jsx_runtime, E as Link, O as useNavigate, T as createLucideIcon, k as require_react, t as useAuth, u as apiFetch } from "./index-Q0j3gWMU.js";
import { a as Activity } from "./watch-B9D-iUxg.js";
import { i as Bell, t as AppShell } from "./AppShell-BlOY5WLA.js";
import { n as CircleCheck, t as Phone } from "./phone-BCxcsPnR.js";
import { t as Mail } from "./mail-CHJEB6c5.js";
import { n as Plus, t as Trash2 } from "./trash-2-Bn2cEIuh.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Download = createLucideIcon("download", [
	["path", {
		d: "M12 15V3",
		key: "m9g1x1"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}],
	["path", {
		d: "m7 10 5 5 5-5",
		key: "brsn70"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var HeartPulse = createLucideIcon("heart-pulse", [["path", {
	d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
	key: "mvr1a0"
}], ["path", {
	d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
	key: "auskq0"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Send = createLucideIcon("send", [["path", {
	d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
	key: "1ffxy3"
}], ["path", {
	d: "m21.854 2.147-10.94 10.939",
	key: "12cjpa"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Star = createLucideIcon("star", [["path", {
	d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
	key: "r04s7s"
}]]);
// src/pages/UserOperationsPages.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function EmergencyContactsPage() {
	const { dashboard, refreshDashboard } = useAuth();
	const [name, setName] = import_react.useState("");
	const [relationship, setRelationship] = import_react.useState("Mother");
	const [phoneNumber, setPhoneNumber] = import_react.useState("");
	const [email, setEmail] = import_react.useState("");
	const [isPrimary, setIsPrimary] = import_react.useState(false);
	const [busy, setBusy] = import_react.useState(false);
	const [feedback, setFeedback] = import_react.useState(null);
	const contacts = dashboard?.contacts ?? [];
	async function addContact(e) {
		e.preventDefault();
		setBusy(true);
		setFeedback(null);
		if ((await apiFetch("/api/contacts", {
			method: "POST",
			body: JSON.stringify({
				name,
				relationship,
				phoneNumber,
				email,
				isPrimary
			})
		})).ok) {
			setName("");
			setPhoneNumber("");
			setEmail("");
			setIsPrimary(false);
			setFeedback("Emergency contact saved.");
			await refreshDashboard();
		}
		setBusy(false);
	}
	async function removeContact(id) {
		await apiFetch(`/api/contacts/${id}`, { method: "DELETE" });
		await refreshDashboard();
	}
	async function testContact(id) {
		const res = await apiFetch(`/api/contacts/${id}/test`, { method: "POST" });
		const data = await res.json();
		if (res.ok) {
			setFeedback(data.message);
			await refreshDashboard();
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Emergency Contacts",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-5xl space-y-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: addContact,
				className: "space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-lg font-bold text-white",
						children: "Add Trusted Contact"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "Full name",
								className: "rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								value: relationship,
								onChange: (e) => setRelationship(e.target.value),
								placeholder: "Relationship",
								className: "rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								value: phoneNumber,
								onChange: (e) => setPhoneNumber(e.target.value),
								placeholder: "+91 9876543210",
								className: "rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "email",
								value: email,
								onChange: (e) => setEmail(e.target.value),
								placeholder: "Email (optional)",
								className: "rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "flex items-center gap-2 text-xs text-[#C8CDD4]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "checkbox",
								checked: isPrimary,
								onChange: (e) => setIsPrimary(e.target.checked),
								className: "accent-[#DC2626]"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Set as primary contact" })]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "submit",
							disabled: busy,
							className: "inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Add Contact" })]
						})]
					}),
					feedback && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-emerald-300",
						children: feedback
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: contacts.map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "flex items-center gap-1.5 text-sm font-bold text-white",
								children: [
									c.name,
									" ",
									c.isPrimary && /* @__PURE__ */ import_jsx_runtime.jsx(Star, { className: "h-3.5 w-3.5 text-[#EF4444]" })
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-xs text-[#9AA1AD]",
								children: [
									c.relationship,
									" · ",
									c.phoneNumber
								]
							}),
							c.email && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-[#9AA1AD]",
								children: c.email
							})
						] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => void removeContact(c.id),
							className: "text-[#9AA1AD] hover:text-[#EF4444]",
							"aria-label": `Delete ${c.name}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" })
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-4 flex items-center justify-between border-t border-[#24272E] pt-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-xs text-[#9AA1AD]",
							children: c.isVerified ? "Test verified" : "Not tested yet"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => void testContact(c.id),
							className: "inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#EF4444]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Send, { className: "h-3 w-3" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Send Test Alert" })]
						})]
					})]
				}, c.id))
			})]
		})
	});
}
function AlertsPage() {
	const { dashboard, refreshDashboard } = useAuth();
	const alerts = dashboard?.recentAlerts ?? [];
	async function markRead(id) {
		await apiFetch(`/api/alerts/${id}`, {
			method: "PATCH",
			body: JSON.stringify({ status: "acknowledged" })
		});
		await refreshDashboard();
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Alerts & Notifications",
		children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "mx-auto max-w-5xl space-y-4",
			children: alerts.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "rounded-xl border border-[#272A30] bg-[#16181D] p-10 text-center text-sm text-[#9AA1AD]",
				children: "No safety alerts recorded yet."
			}) : alerts.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Bell, { className: `mt-0.5 h-4 w-4 ${a.severity === "critical" ? "text-[#EF4444]" : "text-[#C8CDD4]"}` }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-bold text-white",
							children: a.title
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-[#A5ACB8]",
							children: a.description
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 font-mono text-xs text-[#7E8591]",
							children: [
								a.alertCode,
								" · ",
								new Date(a.createdAt).toLocaleString(),
								" · ",
								a.status
							]
						})
					] })]
				}), a.status === "unread" && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => void markRead(a.id),
					className: "inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Acknowledge" })]
				})]
			}, a.id))
		})
	});
}
function HealthPage() {
	const { dashboard, refreshDashboard } = useAuth();
	const [bpm, setBpm] = import_react.useState("74");
	const [busy, setBusy] = import_react.useState(false);
	async function logReading(e) {
		e.preventDefault();
		setBusy(true);
		await apiFetch("/api/health", {
			method: "POST",
			body: JSON.stringify({
				heartRateBpm: Number(bpm),
				source: "manual"
			})
		});
		await refreshDashboard();
		setBusy(false);
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Health & Pulse Monitoring",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-5xl space-y-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: logReading,
				className: "flex flex-wrap items-end gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block flex-1 text-xs font-medium text-[#C8CDD4]",
					children: ["Log Heart Rate (BPM)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						required: true,
						type: "number",
						min: 35,
						max: 220,
						value: bpm,
						onChange: (e) => setBpm(e.target.value),
						className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-sm text-white"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "submit",
					disabled: busy,
					className: "inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#DC2626] px-5 text-xs font-semibold text-white hover:bg-[#B91C1C]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(HeartPulse, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Save Reading" })]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
					className: "w-full text-left text-xs",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
						className: "border-b border-[#24272E] text-[#9AA1AD]",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3",
								children: "Heart Rate"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3",
								children: "Assessment"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3",
								children: "Source"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3 text-right",
								children: "Recorded"
							})
						] })
					}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
						className: "divide-y divide-[#202329]",
						children: (dashboard?.recentHealth ?? []).map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
								className: "px-4 py-3 font-mono font-semibold tabular-nums text-white",
								children: [r.heartRateBpm, " BPM"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: `px-4 py-3 ${r.isAbnormal ? "text-[#EF4444]" : "text-emerald-400"}`,
								children: r.abnormalityReason || "Normal"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: "px-4 py-3 text-[#9AA1AD]",
								children: r.source
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: "px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]",
								children: new Date(r.recordedAt).toLocaleString()
							})
						] }, r.id))
					})]
				})
			})]
		})
	});
}
function HistoryPage() {
	const { dashboard } = useAuth();
	const incidents = dashboard?.recentIncidents ?? [];
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Incident History",
		children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "mx-auto max-w-6xl overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
				className: "w-full text-left text-xs",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
					className: "border-b border-[#24272E] text-[#9AA1AD]",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("th", {
							className: "px-4 py-3",
							children: "Incident"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("th", {
							className: "px-4 py-3",
							children: "Type"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("th", {
							className: "px-4 py-3",
							children: "Status"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("th", {
							className: "px-4 py-3",
							children: "Source"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("th", {
							className: "px-4 py-3 text-right",
							children: "Activated"
						})
					] })
				}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
					className: "divide-y divide-[#202329]",
					children: incidents.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("tr", { children: /* @__PURE__ */ import_jsx_runtime.jsx("td", {
						colSpan: 5,
						className: "px-4 py-10 text-center text-[#9AA1AD]",
						children: "No incidents recorded."
					}) }) : incidents.map((i) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("td", {
							className: "px-4 py-3 font-mono font-semibold text-white",
							children: i.incidentCode
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("td", {
							className: "px-4 py-3 text-[#C8CDD4]",
							children: i.isTest ? "Test Drill" : "Live SOS"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("td", {
							className: `px-4 py-3 font-medium ${i.status === "active" ? "text-[#EF4444]" : "text-[#C8CDD4]"}`,
							children: i.status
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("td", {
							className: "px-4 py-3 text-[#9AA1AD]",
							children: i.triggerSource
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("td", {
							className: "px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]",
							children: new Date(i.activatedAt).toLocaleString()
						})
					] }, i.id))
				})]
			})
		})
	});
}
function SettingsPage() {
	const { user, dashboard, refreshSession, logout } = useAuth();
	const navigate = useNavigate();
	const [fullName, setFullName] = import_react.useState(user?.fullName || "");
	const [mobileNumber, setMobileNumber] = import_react.useState(user?.mobileNumber || "");
	const [homeCity, setHomeCity] = import_react.useState(dashboard?.profile?.homeCity || "");
	const [bloodGroup, setBloodGroup] = import_react.useState(dashboard?.profile?.bloodGroup || "");
	const [saved, setSaved] = import_react.useState(false);
	import_react.useEffect(() => {
		setFullName(user?.fullName || "");
		setMobileNumber(user?.mobileNumber || "");
		setHomeCity(dashboard?.profile?.homeCity || "");
		setBloodGroup(dashboard?.profile?.bloodGroup || "");
	}, [
		user?.fullName,
		user?.mobileNumber,
		dashboard?.profile?.homeCity,
		dashboard?.profile?.bloodGroup
	]);
	async function saveProfile(e) {
		e.preventDefault();
		setSaved(false);
		if ((await apiFetch("/api/profile", {
			method: "PATCH",
			body: JSON.stringify({
				fullName,
				mobileNumber,
				homeCity,
				bloodGroup
			})
		})).ok) {
			await refreshSession();
			setSaved(true);
		}
	}
	async function exportData() {
		const res = await apiFetch("/api/account/export");
		if (res.ok) {
			const blob = new Blob([JSON.stringify(await res.json(), null, 2)], { type: "application/json" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = "sakhi-safety-export.json";
			a.click();
			URL.revokeObjectURL(url);
		}
	}
	async function deleteAccount() {
		if ((await apiFetch("/api/account", { method: "DELETE" })).ok) {
			await logout();
			navigate("/");
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Profile & Privacy Settings",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-4xl space-y-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: saveProfile,
				className: "space-y-5 rounded-xl border border-[#272A30] bg-[#16181D] p-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-bold text-white",
							children: "Personal Profile"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [!user?.isVerified && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/verify-otp",
								state: {
									email: user?.email,
									method: "email"
								},
								className: "inline-flex items-center gap-1.5 rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#22252C]",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mail, { className: "h-3.5 w-3.5 text-[#EF4444]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Verify Email via OTP" })]
							}), !user?.phoneVerified && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/verify-otp",
								state: {
									phone: user?.mobileNumber || "",
									method: "phone"
								},
								className: "inline-flex items-center gap-1.5 rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#22252C]",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Phone, { className: "h-3.5 w-3.5 text-[#EF4444]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Verify Mobile via OTP" })]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Full Name", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: fullName,
									onChange: (e) => setFullName(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Mobile Number", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: mobileNumber,
									onChange: (e) => setMobileNumber(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 font-mono text-sm text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["City", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: homeCity,
									onChange: (e) => setHomeCity(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-medium text-[#C8CDD4]",
								children: ["Blood Group", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: bloodGroup,
									onChange: (e) => setBloodGroup(e.target.value),
									placeholder: "O+",
									className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
								})]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							className: "min-h-[42px] rounded-lg bg-[#DC2626] px-5 text-xs font-semibold text-white hover:bg-[#B91C1C]",
							children: "Save Changes"
						}), saved && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "inline-flex items-center gap-1.5 text-xs text-emerald-400",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Activity, { className: "h-3.5 w-3.5" }), " Profile updated"]
						})]
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
					className: "text-sm font-bold text-white",
					children: "Privacy & Account Data"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-[#9AA1AD]",
					children: "Export your safety history or deactivate your account."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => void exportData(),
						className: "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#343842] px-4 text-xs font-medium text-white hover:bg-[#22252C]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Export JSON" })]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => void deleteAccount(),
						className: "inline-flex min-h-[40px] items-center rounded-lg border border-[#DC2626]/50 px-4 text-xs font-semibold text-[#EF4444] hover:bg-[#DC2626]/10",
						children: "Delete Account"
					})]
				})]
			})]
		})
	});
}
export { AlertsPage, EmergencyContactsPage, HealthPage, HistoryPage, SettingsPage };

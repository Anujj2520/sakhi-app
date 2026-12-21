import { A as __toESM, C as require_jsx_runtime, E as Link, S as serverTimestamp, T as createLucideIcon, a as saveSosVoiceSettings, b as updateDoc, c as unlockSosAudio, f as auth, h as handleFirestoreError, i as playSosVoiceAlert, k as require_react, l as OperationType, m as db, n as DEFAULT_VOICE_SETTINGS, o as stopSosVoiceAlert, r as loadSosVoiceSettings, s as subscribeSosAudioState, t as useAuth, u as apiFetch, v as getDoc, w as RefreshCw, x as Ye, y as setDoc } from "./index-Q0j3gWMU.js";
import { a as Activity, i as MapPin, n as Users, r as ShieldAlert, t as Watch } from "./watch-B9D-iUxg.js";
import { i as Bell, n as VolumeX, r as Volume2, t as AppShell } from "./AppShell-BlOY5WLA.js";
import { n as Plus, t as Trash2 } from "./trash-2-Bn2cEIuh.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var BatteryWarning = createLucideIcon("battery-warning", [
	["path", {
		d: "M10 17h.01",
		key: "nbq80n"
	}],
	["path", {
		d: "M10 7v6",
		key: "nne03l"
	}],
	["path", {
		d: "M14 6h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2",
		key: "1m83kb"
	}],
	["path", {
		d: "M22 14v-4",
		key: "14q9d5"
	}],
	["path", {
		d: "M6 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2",
		key: "h8lgfh"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Battery = createLucideIcon("battery", [["path", {
	d: "M 22 14 L 22 10",
	key: "nqc4tb"
}], ["rect", {
	x: "2",
	y: "6",
	width: "16",
	height: "12",
	rx: "2",
	key: "13zb55"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CloudOff = createLucideIcon("cloud-off", [
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}],
	["path", {
		d: "M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193",
		key: "yfwify"
	}],
	["path", {
		d: "M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07",
		key: "jlfiyv"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Cloud = createLucideIcon("cloud", [["path", {
	d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z",
	key: "p7xjir"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Copy = createLucideIcon("copy", [["rect", {
	width: "14",
	height: "14",
	x: "8",
	y: "8",
	rx: "2",
	ry: "2",
	key: "17jyea"
}], ["path", {
	d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
	key: "zix9uf"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ExternalLink = createLucideIcon("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var KeyRound = createLucideIcon("key-round", [["path", {
	d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
	key: "1s6t7t"
}], ["circle", {
	cx: "16.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor",
	key: "w0ekpg"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Mic = createLucideIcon("mic", [
	["path", {
		d: "M12 19v3",
		key: "npa21l"
	}],
	["path", {
		d: "M19 10v2a7 7 0 0 1-14 0v-2",
		key: "1vc78b"
	}],
	["rect", {
		x: "9",
		y: "2",
		width: "6",
		height: "13",
		rx: "3",
		key: "s6n7sd"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Navigation = createLucideIcon("navigation", [["polygon", {
	points: "3 11 22 2 13 21 11 13 3 11",
	key: "1ltx0t"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Play = createLucideIcon("play", [["path", {
	d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
	key: "10ikf1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Radio = createLucideIcon("radio", [
	["path", {
		d: "M16.247 7.761a6 6 0 0 1 0 8.478",
		key: "1fwjs5"
	}],
	["path", {
		d: "M19.075 4.933a10 10 0 0 1 0 14.134",
		key: "ehdyv1"
	}],
	["path", {
		d: "M4.925 19.067a10 10 0 0 1 0-14.134",
		key: "1q22gi"
	}],
	["path", {
		d: "M7.753 16.239a6 6 0 0 1 0-8.478",
		key: "r2q7qm"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2",
		key: "1c9p78"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Square = createLucideIcon("square", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var WifiOff = createLucideIcon("wifi-off", [
	["path", {
		d: "M12 20h.01",
		key: "zekei9"
	}],
	["path", {
		d: "M8.5 16.429a5 5 0 0 1 7 0",
		key: "1bycff"
	}],
	["path", {
		d: "M5 12.859a10 10 0 0 1 5.17-2.69",
		key: "1dl1wf"
	}],
	["path", {
		d: "M19 12.859a10 10 0 0 0-2.007-1.523",
		key: "4k23kn"
	}],
	["path", {
		d: "M2 8.82a15 15 0 0 1 4.177-2.643",
		key: "1grhjp"
	}],
	["path", {
		d: "M22 8.82a15 15 0 0 0-11.288-3.764",
		key: "z3jwby"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}]
]);
// src/components/SakhiMap.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function SakhiMap({ center, trail = [], heightClass = "h-72", isEmergency = false }) {
	const latStr = center.lat.toFixed(5);
	const lngStr = center.lng.toFixed(5);
	const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${center.lat},${center.lng}`;
	const points = trail.length > 0 ? trail : [center];
	const lats = points.map((p) => p.lat);
	const lngs = points.map((p) => p.lng);
	const minLat = Math.min(...lats, center.lat) - .008;
	const maxLat = Math.max(...lats, center.lat) + .008;
	const minLng = Math.min(...lngs, center.lng) - .008;
	const maxLng = Math.max(...lngs, center.lng) + .008;
	const project = (pt) => {
		return {
			x: 60 + (pt.lng - minLng) / Math.max(1e-4, maxLng - minLng) * 480,
			y: 220 - (pt.lat - minLat) / Math.max(1e-4, maxLat - minLat) * 180
		};
	};
	const projectedTrail = points.map(project);
	const current = project(center);
	const pathD = projectedTrail.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: `relative w-full overflow-hidden rounded-xl border border-[#272A30] bg-[#0D0E10] ${heightClass}`,
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 600 260",
			preserveAspectRatio: "xMidYMid slice",
			className: "h-full w-full",
			"aria-label": "Live location tactical coordinate view",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("defs", { children: /* @__PURE__ */ import_jsx_runtime.jsx("pattern", {
					id: "sakhiGrid",
					width: "40",
					height: "40",
					patternUnits: "userSpaceOnUse",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 40 0 L 0 0 0 40",
						fill: "none",
						stroke: "#1E2128",
						strokeWidth: "1"
					})
				}) }),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					width: "600",
					height: "260",
					fill: "#0D0E10"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					width: "600",
					height: "260",
					fill: "url(#sakhiGrid)"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: current.x,
					cy: current.y,
					r: "76",
					fill: "none",
					stroke: "#272A30",
					strokeWidth: "1",
					strokeDasharray: "4 4"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: current.x,
					cy: current.y,
					r: "44",
					fill: "none",
					stroke: isEmergency ? "rgba(220,38,38,0.4)" : "#2F333D",
					strokeWidth: "1"
				}),
				projectedTrail.length > 1 && /* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: pathD,
					fill: "none",
					stroke: isEmergency ? "#EF4444" : "#C8CDD4",
					strokeWidth: "2",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					opacity: "0.85"
				}),
				projectedTrail.map((p, i) => /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: p.x,
					cy: p.y,
					r: "3",
					fill: "#9AA1AD",
					opacity: "0.7"
				}, i)),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: current.x,
					cy: current.y,
					r: "14",
					fill: isEmergency ? "rgba(220,38,38,0.28)" : "rgba(200,205,212,0.18)"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: current.x,
					cy: current.y,
					r: "6",
					fill: isEmergency ? "#DC2626" : "#FFFFFF",
					stroke: "#0D0E10",
					strokeWidth: "2"
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#24272E] bg-[#121316]/90 px-4 py-2.5 text-xs backdrop-blur",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center gap-2 text-[#C8CDD4]",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(MapPin, { className: `h-3.5 w-3.5 ${isEmergency ? "text-[#EF4444]" : "text-white"}` }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "truncate font-mono tabular-nums text-white",
						children: [
							latStr,
							", ",
							lngStr
						]
					}),
					center.label && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "hidden truncate text-[#9AA1AD] sm:inline",
						children: ["· ", center.label]
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
				href: externalMapUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "pointer-events-auto inline-flex items-center gap-1 font-medium text-[#E1E4E8] hover:text-white",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Navigation, { className: "h-3 w-3" }),
					/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Open in Maps" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3 w-3" })
				]
			})]
		})]
	});
}
// src/components/SosHoldButton.tsx
function SosHoldButton({ holdSeconds = 3, label = "Hold for Emergency SOS", onTrigger, disabled = false, compact = false }) {
	const [holding, setHolding] = import_react.useState(false);
	const [progress, setProgress] = import_react.useState(0);
	const rafRef = import_react.useRef(null);
	const startRef = import_react.useRef(0);
	const triggeredRef = import_react.useRef(false);
	const stop = () => {
		setHolding(false);
		setProgress(0);
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
	};
	import_react.useEffect(() => () => stop(), []);
	const start = () => {
		if (disabled) return;
		unlockSosAudio();
		triggeredRef.current = false;
		setHolding(true);
		startRef.current = performance.now();
		const durationMs = Math.max(1e3, holdSeconds * 1e3);
		const tick = (now) => {
			const elapsed = now - startRef.current;
			const pct = Math.min(100, elapsed / durationMs * 100);
			setProgress(pct);
			if (pct >= 100 && !triggeredRef.current) {
				triggeredRef.current = true;
				stop();
				onTrigger();
				return;
			}
			rafRef.current = requestAnimationFrame(tick);
		};
		rafRef.current = requestAnimationFrame(tick);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col items-center gap-3 select-none",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			type: "button",
			disabled,
			onPointerDown: start,
			onPointerUp: stop,
			onPointerLeave: stop,
			onPointerCancel: stop,
			"aria-label": label,
			className: `relative flex ${compact ? "h-36 w-36" : "h-48 w-48"} touch-none flex-col items-center justify-center rounded-full border-2 border-[#EF4444]/60 bg-[#DC2626] text-white transition-transform active:scale-95 disabled:opacity-50`,
			style: { boxShadow: holding ? "0 0 0 12px rgba(220, 38, 38, 0.28)" : "0 0 0 6px rgba(220, 38, 38, 0.14)" },
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
					className: "pointer-events-none absolute inset-0 h-full w-full -rotate-90",
					viewBox: "0 0 120 120",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "60",
						cy: "60",
						r: "56",
						fill: "none",
						stroke: "rgba(255,255,255,0.22)",
						strokeWidth: "4"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "60",
						cy: "60",
						r: "56",
						fill: "none",
						stroke: "#FFFFFF",
						strokeWidth: "4",
						strokeDasharray: 2 * Math.PI * 56,
						strokeDashoffset: 2 * Math.PI * 56 * (1 - progress / 100)
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: compact ? "h-8 w-8" : "h-10 w-10" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: `font-display mt-1.5 font-extrabold tracking-wide ${compact ? "text-xl" : "text-2xl"}`,
					children: "SOS"
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-center text-xs font-medium text-[#C8CDD4]",
			children: holding ? `Keep holding… ${Math.ceil((100 - progress) / 100 * holdSeconds)}s` : label
		})]
	});
}
// src/lib/firestore-sync.ts
var BLUEPRINT_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
var ALLOWED_LANGUAGES = /* @__PURE__ */ new Set([
	"bilingual",
	"hi-IN",
	"en-IN"
]);
function clampString(value, fallback, maxLen) {
	const trimmed = value.trim();
	return (trimmed.length > 0 ? trimmed : fallback).slice(0, maxLen);
}
function isValidBlueprintId(id) {
	return id.length > 0 && id.length <= 128 && BLUEPRINT_ID_PATTERN.test(id);
}
function getVerifiedFirebaseUid() {
	const user = auth.currentUser;
	if (!user || !user.emailVerified || !isValidBlueprintId(user.uid)) return null;
	return user.uid;
}
function sanitizeVoicePrefs(settings) {
	const language = ALLOWED_LANGUAGES.has(settings.language) ? settings.language : "bilingual";
	return {
		enabled: Boolean(settings.enabled),
		playSiren: Boolean(settings.playSiren),
		repeatUntilStopped: Boolean(settings.repeatUntilStopped),
		language,
		customMessageEn: clampString(settings.customMessageEn, DEFAULT_VOICE_SETTINGS.customMessageEn, 500),
		customMessageHi: clampString(settings.customMessageHi, DEFAULT_VOICE_SETTINGS.customMessageHi, 500)
	};
}
function areVoicePrefsEqual(a, b) {
	return a.enabled === b.enabled && a.playSiren === b.playSiren && a.repeatUntilStopped === b.repeatUntilStopped && a.language === b.language && a.customMessageEn === b.customMessageEn && a.customMessageHi === b.customMessageHi;
}
async function ensureParentSafetyProfile(uid) {
	if (!isValidBlueprintId(uid)) return;
	const profilePath = `users/${uid}`;
	const profileRef = Ye(db, "users", uid);
	try {
		if ((await getDoc(profileRef)).exists()) return;
		const displayName = clampString(auth.currentUser?.displayName || "SAKHI User", "SAKHI User", 100);
		await setDoc(profileRef, {
			ownerId: uid,
			displayName,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, profilePath);
	}
}
async function loadCloudVoicePreferences() {
	await auth.authStateReady();
	const uid = getVerifiedFirebaseUid();
	if (!uid) return null;
	const prefPath = `users/${uid}/voicePreferences/default`;
	try {
		const snap = await getDoc(Ye(db, "users", uid, "voicePreferences", "default"));
		if (!snap.exists()) return null;
		const data = snap.data();
		const language = ALLOWED_LANGUAGES.has(data.language) ? data.language : "bilingual";
		return {
			enabled: typeof data.enabled === "boolean" ? data.enabled : DEFAULT_VOICE_SETTINGS.enabled,
			playSiren: typeof data.playSiren === "boolean" ? data.playSiren : DEFAULT_VOICE_SETTINGS.playSiren,
			repeatUntilStopped: typeof data.repeatUntilStopped === "boolean" ? data.repeatUntilStopped : DEFAULT_VOICE_SETTINGS.repeatUntilStopped,
			language,
			customMessageEn: typeof data.customMessageEn === "string" && data.customMessageEn.trim().length > 0 ? data.customMessageEn.slice(0, 500) : DEFAULT_VOICE_SETTINGS.customMessageEn,
			customMessageHi: typeof data.customMessageHi === "string" && data.customMessageHi.trim().length > 0 ? data.customMessageHi.slice(0, 500) : DEFAULT_VOICE_SETTINGS.customMessageHi
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, prefPath);
	}
}
async function saveCloudVoicePreferences(settings) {
	await auth.authStateReady();
	const uid = getVerifiedFirebaseUid();
	if (!uid) return null;
	const sanitized = sanitizeVoicePrefs(settings);
	await ensureParentSafetyProfile(uid);
	const prefPath = `users/${uid}/voicePreferences/default`;
	const prefRef = Ye(db, "users", uid, "voicePreferences", "default");
	try {
		if (!(await getDoc(prefRef)).exists()) await setDoc(prefRef, {
			ownerId: uid,
			...sanitized,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		else await updateDoc(prefRef, {
			enabled: sanitized.enabled,
			playSiren: sanitized.playSiren,
			repeatUntilStopped: sanitized.repeatUntilStopped,
			language: sanitized.language,
			customMessageEn: sanitized.customMessageEn,
			customMessageHi: sanitized.customMessageHi,
			updatedAt: serverTimestamp()
		});
		return sanitized;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, prefPath);
	}
}
async function logCloudSosCheckin(input) {
	await auth.authStateReady();
	const uid = getVerifiedFirebaseUid();
	if (!uid || !isValidBlueprintId(input.id)) return;
	await ensureParentSafetyProfile(uid);
	const checkinPath = `users/${uid}/sosCheckins/${input.id}`;
	const checkinRef = Ye(db, "users", uid, "sosCheckins", input.id);
	const safeNote = input.note.trim().slice(0, 300);
	try {
		await setDoc(checkinRef, {
			ownerId: uid,
			status: input.isTest ? "test" : "active",
			isTest: Boolean(input.isTest),
			note: safeNote,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, checkinPath);
	}
}
// src/components/SosVoiceConfigCard.tsx
function SosVoiceConfigCard() {
	const [settings, setSettings] = import_react.useState(() => loadSosVoiceSettings());
	const [playing, setPlaying] = import_react.useState(false);
	const [recording, setRecording] = import_react.useState(false);
	const [recordSeconds, setRecordSeconds] = import_react.useState(0);
	const [recordError, setRecordError] = import_react.useState(null);
	const [savedNotice, setSavedNotice] = import_react.useState(false);
	const [syncState, setSyncState] = import_react.useState("local");
	const [syncError, setSyncError] = import_react.useState(null);
	const recorderRef = import_react.useRef(null);
	const chunksRef = import_react.useRef([]);
	const timerRef = import_react.useRef(null);
	const streamRef = import_react.useRef(null);
	const syncTimerRef = import_react.useRef(null);
	const lastSyncedRef = import_react.useRef(null);
	import_react.useEffect(() => subscribeSosAudioState(setPlaying), []);
	import_react.useEffect(() => {
		let cancelled = false;
		async function hydrateFromCloud() {
			await auth.authStateReady();
			if (cancelled) return;
			if (!getVerifiedFirebaseUid()) {
				setSyncState("local");
				return;
			}
			setSyncState("loading");
			setSyncError(null);
			try {
				const cloud = await loadCloudVoicePreferences();
				if (cancelled) return;
				if (cloud) {
					lastSyncedRef.current = cloud;
					setSettings((prev) => {
						const merged = {
							...prev,
							...cloud
						};
						saveSosVoiceSettings(merged);
						return merged;
					});
					setSyncState("synced");
				} else setSyncState("synced");
			} catch (err) {
				if (cancelled) return;
				setSyncState("error");
				setSyncError(err instanceof Error && err.message.includes("Quota exceeded") ? "Daily cloud sync quota reached. Changes remain saved locally." : "Unable to load cloud voice settings. Using local settings.");
			}
		}
		hydrateFromCloud();
		return () => {
			cancelled = true;
			if (timerRef.current !== null) window.clearInterval(timerRef.current);
			if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
			streamRef.current?.getTracks().forEach((t) => t.stop());
		};
	}, []);
	function scheduleCloudSync(next) {
		if (!getVerifiedFirebaseUid()) return;
		if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
		const candidate = sanitizeVoicePrefs(next);
		if (lastSyncedRef.current && areVoicePrefsEqual(lastSyncedRef.current, candidate)) return;
		syncTimerRef.current = window.setTimeout(() => {
			(async () => {
				setSyncState("syncing");
				setSyncError(null);
				try {
					const saved = await saveCloudVoicePreferences(next);
					if (saved) {
						lastSyncedRef.current = saved;
						setSyncState("synced");
					}
				} catch (err) {
					setSyncState("error");
					setSyncError(err instanceof Error && err.message.includes("Quota exceeded") ? "Daily cloud sync quota reached. Changes remain saved on this device." : "Could not sync voice alert settings right now.");
				}
			})();
		}, 1200);
	}
	function update(patch, syncable = true) {
		setSettings((prev) => {
			const next = {
				...prev,
				...patch
			};
			saveSosVoiceSettings(next);
			if (syncable) scheduleCloudSync(next);
			return next;
		});
		setSavedNotice(true);
		window.setTimeout(() => setSavedNotice(false), 1800);
	}
	async function startRecording() {
		setRecordError(null);
		if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
			setRecordError("Voice recording is not supported in this browser. You can still use the spoken Hindi/English alert note.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			streamRef.current = stream;
			chunksRef.current = [];
			const recorder = new MediaRecorder(stream);
			recorderRef.current = recorder;
			recorder.ondataavailable = (event) => {
				if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
			};
			recorder.onstop = () => {
				const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
				const reader = new FileReader();
				reader.onloadend = () => {
					if (typeof reader.result === "string") update({
						recordedAudioDataUrl: reader.result,
						source: "recorded"
					}, false);
				};
				reader.readAsDataURL(blob);
				stream.getTracks().forEach((t) => t.stop());
				streamRef.current = null;
				if (timerRef.current !== null) {
					window.clearInterval(timerRef.current);
					timerRef.current = null;
				}
				setRecording(false);
				setRecordSeconds(0);
			};
			recorder.start();
			setRecording(true);
			setRecordSeconds(0);
			timerRef.current = window.setInterval(() => {
				setRecordSeconds((s) => {
					if (s + 1 >= 10) {
						stopRecording();
						return 10;
					}
					return s + 1;
				});
			}, 1e3);
		} catch {
			setRecordError("Microphone permission denied. Allow mic access to record a custom voice note.");
		}
	}
	function stopRecording() {
		if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
	}
	function handleTestPlay() {
		playSosVoiceAlert({
			isTest: true,
			forcePlay: true,
			loopOverride: false,
			settingsOverride: settings
		});
		if (getVerifiedFirebaseUid()) logCloudSosCheckin({
			id: `test_${Date.now()}`,
			isTest: true,
			note: `Voice alert test (${settings.language})`
		}).catch(() => {});
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 rounded-xl border border-[#272A30] bg-[#16181D] p-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("h3", {
						className: "font-display flex items-center gap-2 text-lg font-bold text-white",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Volume2, { className: "h-5 w-5 text-[#EF4444]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Instant SOS Alert Voice Note" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-xs text-[#9AA1AD]",
						children: "Automatically plays a spoken alert voice note (Hindi / English) or your custom recorded clip the moment SOS is triggered on the app or device."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#C8CDD4]",
						children: [
							syncState === "synced" && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Cloud, { className: "h-3.5 w-3.5 text-emerald-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-emerald-400",
								children: "Synced across your verified devices"
							})] }),
							(syncState === "loading" || syncState === "syncing") && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Cloud, { className: "h-3.5 w-3.5 text-[#9AA1AD]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[#9AA1AD]",
								children: syncState === "loading" ? "Loading cloud preferences…" : "Syncing changes…"
							})] }),
							syncState === "error" && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CloudOff, { className: "h-3.5 w-3.5 text-[#EF4444]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-red-300",
								children: syncError || "Cloud sync unavailable"
							})] }),
							syncState === "local" && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CloudOff, { className: "h-3.5 w-3.5 text-[#7A818D]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[#9AA1AD]",
								children: "Saved on this device (sign in with verified Google account to sync)"
							})] })
						]
					})
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: handleTestPlay,
						className: "inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 text-xs font-semibold text-white hover:bg-[#B91C1C]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Test Voice Alert" })]
					}), playing && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: stopSosVoiceAlert,
						className: "inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#343842] px-3.5 text-xs font-semibold text-white hover:bg-[#22252C]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(VolumeX, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Stop" })]
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid gap-3 border-t border-[#24272E] pt-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex cursor-pointer items-center gap-2.5 text-xs text-[#E1E4E8]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "checkbox",
							checked: settings.enabled,
							onChange: (e) => update({ enabled: e.target.checked }),
							className: "h-4 w-4 accent-[#DC2626]"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Play automatically on SOS" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex cursor-pointer items-center gap-2.5 text-xs text-[#E1E4E8]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "checkbox",
							checked: settings.playSiren,
							onChange: (e) => update({ playSiren: e.target.checked }),
							className: "h-4 w-4 accent-[#DC2626]"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Siren chime before voice" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex cursor-pointer items-center gap-2.5 text-xs text-[#E1E4E8]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "checkbox",
							checked: settings.repeatUntilStopped,
							onChange: (e) => update({ repeatUntilStopped: e.target.checked }),
							className: "h-4 w-4 accent-[#DC2626]"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Repeat until SOS cancelled" })]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => update({ source: "tts" }, false),
					className: `min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${settings.source === "tts" ? "bg-[#262A32] text-white" : "border border-[#2E323A] text-[#9AA1AD] hover:text-white"}`,
					children: "Spoken Voice Note (Hindi / English)"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => update({ source: "recorded" }, false),
					className: `min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${settings.source === "recorded" ? "bg-[#262A32] text-white" : "border border-[#2E323A] text-[#9AA1AD] hover:text-white"}`,
					children: "Custom Recorded Voice Clip"
				})]
			}),
			settings.source === "tts" ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-2",
					children: [
						{
							value: "bilingual",
							label: "Hindi + English"
						},
						{
							value: "hi-IN",
							label: "Hindi Only"
						},
						{
							value: "en-IN",
							label: "English Only"
						}
					].map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => update({ language: opt.value }),
						className: `min-h-[34px] rounded-md px-3 text-xs font-medium ${settings.language === opt.value ? "bg-[#DC2626] text-white" : "border border-[#2E323A] bg-[#121316] text-[#C8CDD4] hover:text-white"}`,
						children: opt.label
					}, opt.value))
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-xs font-medium text-[#C8CDD4]",
						children: ["Hindi Alert Message", /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
							rows: 3,
							maxLength: 500,
							value: settings.customMessageHi,
							onChange: (e) => update({ customMessageHi: e.target.value }),
							className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2 text-xs leading-relaxed text-white focus:border-[#C8CDD4] focus:outline-none"
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-xs font-medium text-[#C8CDD4]",
						children: ["English Alert Message", /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
							rows: 3,
							maxLength: 500,
							value: settings.customMessageEn,
							onChange: (e) => update({ customMessageEn: e.target.value }),
							className: "mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2 text-xs leading-relaxed text-white focus:border-[#C8CDD4] focus:outline-none"
						})]
					})]
				})]
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4 rounded-lg border border-[#24272E] bg-[#121316] p-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [!recording ? /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => void startRecording(),
							className: "inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mic, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: settings.recordedAudioDataUrl ? "Re-record Voice Note" : "Record Voice Note (max 10s)" })]
						}) : /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: stopRecording,
							className: "inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#EF4444] bg-[#DC2626]/20 px-4 text-xs font-semibold text-white",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "h-3.5 w-3.5 fill-white" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-mono tabular-nums",
								children: [
									"Stop Recording (",
									recordSeconds,
									"s / 10s)"
								]
							})]
						}), settings.recordedAudioDataUrl && !recording && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => update({
								recordedAudioDataUrl: null,
								source: "tts"
							}, false),
							className: "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs text-[#C8CDD4] hover:text-white",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Delete Clip" })]
						})]
					}),
					settings.recordedAudioDataUrl ? /* @__PURE__ */ import_jsx_runtime.jsx("audio", {
						controls: true,
						src: settings.recordedAudioDataUrl,
						className: "w-full"
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-[#9AA1AD]",
						children: "No custom clip recorded yet. Press Record to save a short personal SOS voice note on this device, or switch back to Spoken Voice Note above."
					}),
					recordError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-red-300",
						children: recordError
					})
				]
			}),
			savedNotice && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-emerald-400",
				children: syncState === "synced" || syncState === "syncing" ? "Voice alert settings saved locally and queued for cloud sync." : "Voice alert settings saved on this device."
			})
		]
	});
}
// src/pages/UserDashboardPages.tsx
function DashboardPage() {
	const { user, dashboard, refreshDashboard } = useAuth();
	const device = dashboard?.primaryDevice;
	const activeIncident = dashboard?.activeIncident;
	const unreadCount = dashboard?.recentAlerts.filter((a) => a.status === "unread").length ?? 0;
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Safety Dashboard",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-7xl space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-5 sm:flex-row sm:items-center sm:p-6",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-[#9AA1AD]",
							children: [
								user?.isVerified ? "Email Verified" : "Email Verification Pending",
								" ·",
								" ",
								user?.phoneVerified ? "Mobile Verified" : "Mobile Verification Pending",
								" ·",
								" ",
								dashboard?.profile?.homeCity || "India"
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "font-display mt-1 text-2xl font-bold text-white",
							children: ["Welcome back, ", user?.fullName]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 text-sm text-[#A5ACB8]",
							children: [
								"Protection Status:",
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: activeIncident ? "font-semibold text-[#EF4444]" : "font-semibold text-emerald-400",
									children: activeIncident ? activeIncident.isTest ? "Test SOS Active" : "Emergency Active" : "Ready"
								})
							]
						})
					] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => void refreshDashboard(),
							className: "inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-3.5 text-xs font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Sync Now" })]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/contacts",
							className: "inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-3.5 text-xs font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Users, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Manage Contacts" })]
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-xs text-[#9AA1AD]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Wearable Battery" }), /* @__PURE__ */ import_jsx_runtime.jsx(Battery, { className: "h-4 w-4 text-[#C8CDD4]" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono mt-2 text-2xl font-bold tabular-nums text-white",
									children: device ? `${device.batteryLevel}%` : "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1 text-xs text-[#9AA1AD]",
									children: device?.connectionStatus?.replace("_", " ") || "No device paired"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-xs text-[#9AA1AD]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Heart Rate" }), /* @__PURE__ */ import_jsx_runtime.jsx(Activity, { className: "h-4 w-4 text-[#EF4444]" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono mt-2 text-2xl font-bold tabular-nums text-white",
									children: dashboard?.latestHealthReading ? `${dashboard.latestHealthReading.heartRateBpm} BPM` : "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1 text-xs text-[#9AA1AD]",
									children: dashboard?.latestHealthReading?.isAbnormal ? "Elevated reading" : "Within normal range"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-xs text-[#9AA1AD]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Trusted Contacts" }), /* @__PURE__ */ import_jsx_runtime.jsx(Users, { className: "h-4 w-4 text-[#C8CDD4]" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono mt-2 text-2xl font-bold tabular-nums text-white",
									children: dashboard?.contacts.length ?? 0
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1 text-xs text-[#9AA1AD]",
									children: "Configured for SOS dispatch"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-xs text-[#9AA1AD]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Unread Alerts" }), /* @__PURE__ */ import_jsx_runtime.jsx(Bell, { className: "h-4 w-4 text-[#C8CDD4]" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono mt-2 text-2xl font-bold tabular-nums text-white",
									children: unreadCount
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1 text-xs text-[#9AA1AD]",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
										to: "/alerts",
										className: "underline underline-offset-4 hover:text-white",
										children: "Review alert log"
									})
								})
							]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-6 lg:grid-cols-12",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "lg:col-span-8",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(SakhiMap, {
							center: {
								lat: dashboard?.latestLocation?.latitude ?? 12.9716,
								lng: dashboard?.latestLocation?.longitude ?? 77.5946,
								label: dashboard?.latestLocation?.addressLabel ?? "Latest Position"
							},
							trail: (dashboard?.recentLocations ?? []).slice(0, 8).reverse().map((l) => ({
								lat: l.latitude,
								lng: l.longitude
							})),
							heightClass: "h-80",
							isEmergency: Boolean(activeIncident)
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col items-center justify-center rounded-xl border border-[#272A30] bg-[#16181D] p-6 lg:col-span-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(SosHoldButton, {
							compact: true,
							holdSeconds: dashboard?.profile?.sosHoldSeconds ?? 3,
							label: "Hold to trigger SOS",
							onTrigger: async () => {
								unlockSosAudio();
								playSosVoiceAlert({ isTest: false });
								if ((await apiFetch("/api/sos/trigger", {
									method: "POST",
									body: JSON.stringify({
										isTest: false,
										triggerSource: "dashboard"
									})
								})).ok) await refreshDashboard();
							}
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/sos",
							className: "mt-5 text-xs font-medium text-[#C8CDD4] underline underline-offset-4 hover:text-white",
							children: "Open full SOS console"
						})]
					})]
				})
			]
		})
	});
}
function SosPage() {
	const { dashboard, refreshDashboard } = useAuth();
	const [busy, setBusy] = import_react.useState(false);
	const [feedback, setFeedback] = import_react.useState(null);
	const active = dashboard?.activeIncident;
	async function trigger(isTest) {
		setBusy(true);
		setFeedback(null);
		unlockSosAudio();
		playSosVoiceAlert({ isTest });
		let coords = {};
		if (navigator.geolocation) try {
			const pos = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4e3 }));
			coords = {
				latitude: pos.coords.latitude,
				longitude: pos.coords.longitude,
				accuracyMeters: pos.coords.accuracy
			};
		} catch {}
		try {
			const res = await apiFetch("/api/sos/trigger", {
				method: "POST",
				body: JSON.stringify({
					isTest,
					triggerSource: "web_app",
					...coords
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "SOS failed.");
			setFeedback(isTest ? `Test SOS (${data.incident.incidentCode}) recorded & alert voice note played.` : `Emergency SOS (${data.incident.incidentCode}) activated & alert voice note playing.`);
			await refreshDashboard();
		} catch (err) {
			setFeedback(err instanceof Error ? err.message : "Unable to trigger SOS.");
		} finally {
			setBusy(false);
		}
	}
	async function cancelActive() {
		if (!active) return;
		setBusy(true);
		stopSosVoiceAlert();
		try {
			await apiFetch(`/api/sos/${active.id}/cancel`, {
				method: "POST",
				body: JSON.stringify({ resolutionNotes: "User marked safe" })
			});
			setFeedback("Incident cancelled, alert stopped, and marked safe.");
			await refreshDashboard();
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Emergency SOS Dispatch",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-4xl space-y-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col items-center rounded-xl border border-[#272A30] bg-[#16181D] p-8 text-center",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(SosHoldButton, {
						holdSeconds: dashboard?.profile?.sosHoldSeconds ?? 3,
						disabled: busy,
						label: "Hold 3 seconds for real Emergency SOS",
						onTrigger: () => trigger(false)
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-6 flex flex-wrap items-center justify-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							disabled: busy,
							onClick: () => void trigger(true),
							className: "min-h-[42px] rounded-lg border border-[#343842] px-4 text-xs font-semibold text-white hover:bg-[#22252C]",
							children: "Run Test SOS"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
							href: "tel:112",
							className: "inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#262A32] px-4 text-xs font-semibold text-white hover:bg-[#323640]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "h-3.5 w-3.5 text-[#EF4444]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Call 112" })]
						})]
					}),
					active && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-6 w-full max-w-lg rounded-lg border border-[#DC2626]/50 bg-[#DC2626]/10 p-4 text-left",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "font-mono text-xs font-semibold text-[#EF4444]",
								children: [
									active.isTest ? "TEST INCIDENT ACTIVE" : "LIVE EMERGENCY ACTIVE",
									" · ",
									active.incidentCode
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-1 text-xs text-[#E1E4E8]",
								children: [
									"Triggered via ",
									active.triggerSource.replace(/_/g, " "),
									". Location recorded at ",
									active.latitude?.toFixed(4),
									", ",
									active.longitude?.toFixed(4),
									"."
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => void cancelActive(),
								disabled: busy,
								className: "mt-3 min-h-[38px] rounded-lg bg-[#121316] px-4 text-xs font-semibold text-white hover:bg-[#1E2128]",
								children: "Cancel / Mark Safe"
							})
						]
					}),
					feedback && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-4 text-xs text-[#C8CDD4]",
						children: feedback
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsx(SosVoiceConfigCard, {})]
		})
	});
}
function TrackingPage() {
	const { dashboard, refreshDashboard } = useAuth();
	const [busy, setBusy] = import_react.useState(false);
	const [msg, setMsg] = import_react.useState(null);
	async function shareLiveLocation() {
		setBusy(true);
		setMsg(null);
		if (!navigator.geolocation) {
			setMsg("Geolocation is not supported in this browser.");
			setBusy(false);
			return;
		}
		navigator.geolocation.getCurrentPosition(async (pos) => {
			if ((await apiFetch("/api/locations", {
				method: "POST",
				body: JSON.stringify({
					latitude: pos.coords.latitude,
					longitude: pos.coords.longitude,
					accuracyMeters: pos.coords.accuracy,
					addressLabel: "Live Browser GPS Pin"
				})
			})).ok) {
				setMsg("Live GPS coordinate saved.");
				await refreshDashboard();
			}
			setBusy(false);
		}, () => {
			setMsg("Location permission denied. Enable GPS access to share live coordinates.");
			setBusy(false);
		});
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Live Location Tracking",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-6xl space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-[#A5ACB8]",
						children: "Recent coordinate fixes synced from your browser GPS and wearable device."
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						disabled: busy,
						onClick: shareLiveLocation,
						className: "inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(MapPin, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: busy ? "Capturing..." : "Capture Browser GPS" })]
					})]
				}),
				msg && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-[#C8CDD4]",
					children: msg
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(SakhiMap, {
					center: {
						lat: dashboard?.latestLocation?.latitude ?? 12.9716,
						lng: dashboard?.latestLocation?.longitude ?? 77.5946,
						label: dashboard?.latestLocation?.addressLabel ?? "Latest Position"
					},
					trail: (dashboard?.recentLocations ?? []).slice(0, 12).reverse().map((l) => ({
						lat: l.latitude,
						lng: l.longitude
					})),
					heightClass: "h-96",
					isEmergency: Boolean(dashboard?.activeIncident)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full text-left text-xs",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
							className: "border-b border-[#24272E] text-[#9AA1AD]",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: "Coordinates"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: "Label"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: "Source"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3 text-right",
									children: "Time"
								})
							] })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
							className: "divide-y divide-[#202329]",
							children: (dashboard?.recentLocations ?? []).map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
									className: "px-4 py-3 font-mono tabular-nums text-white",
									children: [
										l.latitude.toFixed(5),
										", ",
										l.longitude.toFixed(5)
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 text-[#C8CDD4]",
									children: l.addressLabel || "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 text-[#9AA1AD]",
									children: l.source
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]",
									children: new Date(l.recordedAt).toLocaleString()
								})
							] }, l.id))
						})]
					})
				})
			]
		})
	});
}
function WearablePage() {
	const { dashboard, refreshDashboard } = useAuth();
	const [newName, setNewName] = import_react.useState("");
	const [hardwareType, setHardwareType] = import_react.useState("simulator");
	const [issuedKey, setIssuedKey] = import_react.useState(null);
	const [busy, setBusy] = import_react.useState(false);
	const [msg, setMsg] = import_react.useState(null);
	const primary = dashboard?.primaryDevice;
	async function pairDevice(e) {
		e.preventDefault();
		setBusy(true);
		setMsg(null);
		const res = await apiFetch("/api/devices/pair", {
			method: "POST",
			body: JSON.stringify({
				deviceName: newName,
				hardwareType
			})
		});
		const data = await res.json();
		if (res.ok) {
			setNewName("");
			setIssuedKey(data.hardwareApiKeyOnce);
			setMsg(`Paired ${data.device.deviceName} (${data.device.deviceCode}).`);
			await refreshDashboard();
		} else setMsg(data.error || "Pairing failed.");
		setBusy(false);
	}
	async function simulate(action) {
		if (!primary) return;
		setBusy(true);
		setMsg(null);
		if (action === "sos") {
			unlockSosAudio();
			playSosVoiceAlert({ isTest: true });
		}
		if ((await apiFetch(`/api/devices/${primary.id}/simulate`, {
			method: "POST",
			body: JSON.stringify({ action })
		})).ok) {
			setMsg(action === "sos" ? "Device SOS simulated — alert voice note triggered immediately." : `Simulator event "${action.replace("_", " ")}" sent.`);
			await refreshDashboard();
		}
		setBusy(false);
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Sakhi Wearable & Simulator",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-6xl space-y-6",
			children: [
				primary && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-xl border border-[#272A30] bg-[#16181D] p-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-xs text-[#9AA1AD]",
								children: [
									primary.hardwareType === "simulator" ? "Simulated Device" : "Hardware Wearable",
									" · ",
									primary.deviceCode
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display mt-1 text-xl font-bold text-white",
								children: primary.deviceName
							})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex gap-6 font-mono text-sm tabular-nums text-white",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"Battery: ",
										primary.batteryLevel,
										"%"
									] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"Signal: ",
										primary.gsmSignal,
										"/5"
									] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"HR: ",
										primary.heartRateBpm ?? "—",
										" BPM"
									] })
								]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: busy,
									onClick: () => void simulate("sos"),
									className: "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#DC2626] px-3 text-xs font-semibold text-white hover:bg-[#B91C1C]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Radio, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Simulate SOS" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: busy,
									onClick: () => void simulate("low_battery"),
									className: "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(BatteryWarning, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Low Battery" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: busy,
									onClick: () => void simulate("abnormal_hr"),
									className: "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Activity, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Pulse Spike" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: busy,
									onClick: () => void simulate("disconnect"),
									className: "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(WifiOff, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Disconnect" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: busy,
									onClick: () => void simulate("reconnect"),
									className: "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Watch, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Reconnect" })]
								})
							]
						}),
						msg && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-4 text-xs text-[#C8CDD4]",
							children: msg
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: pairDevice,
					className: "space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "font-display text-lg font-bold text-white",
							children: "Pair New Wearable or Simulator"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid gap-4 sm:grid-cols-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								value: newName,
								onChange: (e) => setNewName(e.target.value),
								placeholder: "Device label (e.g. Commute Band)",
								className: "rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white sm:col-span-2"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: hardwareType,
								onChange: (e) => setHardwareType(e.target.value),
								className: "rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "simulator",
									children: "Device Simulator"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "wearable",
									children: "Physical Wearable"
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "submit",
							disabled: busy,
							className: "inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Pair Device & Issue API Key" })]
						}),
						issuedKey && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#343842] bg-[#121316] p-3 text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-2 text-[#C8CDD4]",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(KeyRound, { className: "h-4 w-4 text-[#EF4444]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-white",
									children: issuedKey
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => void navigator.clipboard.writeText(issuedKey),
								className: "inline-flex items-center gap-1 text-[#C8CDD4] hover:text-white",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Copy Key" })]
							})]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(SosVoiceConfigCard, {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "font-display text-lg font-bold text-white",
							children: "Sakhi Hardware Integration Spec"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 text-xs text-[#9AA1AD]",
							children: [
								"Send live sensor packets from your ESP32 wearable to ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-[#E1E4E8]",
									children: "POST /api/hardware/v1/telemetry"
								}),
								" with header ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-[#E1E4E8]",
									children: "x-device-api-key"
								}),
								"."
							]
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3",
							children: [
								{
									name: "ESP32 DevKit V1",
									detail: "Main MCU · Wi-Fi HTTPS · SOS GPIO 4 / BOOT"
								},
								{
									name: "SIM800L GSM/GPRS",
									detail: "UART2 (GPIO 16/17) · Signal + Offline SMS Fallback"
								},
								{
									name: "NEO-6M GPS",
									detail: "UART1 (GPIO 26/27) · Live Lat/Lng & Satellites"
								},
								{
									name: "MPU6050 Motion",
									detail: "I2C (GPIO 21/22) · Fall & Impact Auto-SOS (>3.2g)"
								},
								{
									name: "MAX30100 Vitals",
									detail: "I2C (GPIO 21/22) · Heart Rate BPM & SpO2 Alerts"
								},
								{
									name: "Li-Po + TP4056 + Boost",
									detail: "ADC Divider GPIO 35 · SIM800L 2A Dedicated Rail"
								}
							].map((mod) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-[#24272E] bg-[#121316] p-3.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-semibold text-white",
									children: mod.name
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1 text-[11px] leading-relaxed text-[#9AA1AD]",
									children: mod.detail
								})]
							}, mod.name))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-[11px] text-[#9AA1AD]",
							children: [
								"Full firmware sketch, AndroidManifest permissions, and Capacitor APK build steps are saved in ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-[#E1E4E8]",
									children: "SAKHI_APP_GUIDE.md"
								}),
								" and ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-[#E1E4E8]",
									children: "hardware/sakhi_esp32_firmware/"
								}),
								"."
							]
						})
					]
				})
			]
		})
	});
}
export { DashboardPage, SosPage, TrackingPage, WearablePage };

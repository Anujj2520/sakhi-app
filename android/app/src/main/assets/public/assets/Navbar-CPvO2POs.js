import { A as __toESM, C as require_jsx_runtime, D as useLocation, E as Link, T as createLucideIcon, k as require_react, t as useAuth } from "./index-Q0j3gWMU.js";
import { r as Menu, t as X } from "./x-CLI8vRWw.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowRight = createLucideIcon("arrow-right", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "m12 5 7 7-7 7",
	key: "xquz4c"
}]]);
// src/components/Navbar.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function Navbar() {
	const { user } = useAuth();
	const location = useLocation();
	const [open, setOpen] = import_react.useState(false);
	const links = [
		{
			label: "How It Works",
			to: "/how-it-works"
		},
		{
			label: "Features",
			to: "/features"
		},
		{
			label: "Device",
			to: "/device"
		},
		{
			label: "Resources",
			to: "/resources"
		},
		{
			label: "Contact",
			to: "/contact"
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("header", {
		className: "sticky top-0 z-40 border-b border-[#24272E] bg-[#121316]/95 backdrop-blur",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/",
					className: "font-display shrink-0 whitespace-nowrap text-lg font-extrabold tracking-tight text-white",
					children: "SAKHI 2.0"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
					className: "hidden items-center gap-7 md:flex",
					children: links.map((item) => {
						const active = location.pathname === item.to;
						return /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: item.to,
							className: `shrink-0 whitespace-nowrap text-sm font-medium transition-colors ${active ? "text-white underline decoration-[#DC2626] underline-offset-8" : "text-[#C8CDD4] hover:text-white"}`,
							children: item.label
						}, item.to);
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "hidden shrink-0 items-center gap-3 md:flex",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: user ? user.isAdmin ? "/admin" : "/dashboard" : "/login",
						className: "inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C]",
						children: user ? "Open Console" : "Sign In"
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					"aria-label": "Toggle menu",
					onClick: () => setOpen((v) => !v),
					className: "inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2C3038] text-white md:hidden",
					children: open ? /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-5 w-5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Menu, { className: "h-5 w-5" })
				})
			]
		}), open && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "border-t border-[#24272E] bg-[#16181D] px-4 py-4 md:hidden",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col gap-1",
				children: [links.map((item) => /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: item.to,
					onClick: () => setOpen(false),
					className: "rounded-lg px-3 py-2.5 text-sm font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white",
					children: item.label
				}, item.to)), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: user ? user.isAdmin ? "/admin" : "/dashboard" : "/login",
					onClick: () => setOpen(false),
					className: "mt-2 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white",
					children: user ? "Open Console" : "Sign In"
				})]
			})
		})]
	});
}
export { ArrowRight as n, Navbar as t };

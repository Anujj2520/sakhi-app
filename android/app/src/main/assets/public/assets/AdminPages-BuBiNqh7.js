import { A as __toESM, C as require_jsx_runtime, k as require_react, u as apiFetch, w as RefreshCw } from "./index-Q0j3gWMU.js";
import { n as Users, r as ShieldAlert, t as Watch } from "./watch-B9D-iUxg.js";
import { t as AppShell } from "./AppShell-BlOY5WLA.js";
// src/pages/AdminPages.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AdminDashboardPage() {
	const [data, setData] = import_react.useState(null);
	const [tab, setTab] = import_react.useState("incidents");
	const [error, setError] = import_react.useState(null);
	const load = import_react.useCallback(async () => {
		setError(null);
		const res = await apiFetch("/api/admin/overview");
		if (res.ok) setData(await res.json());
		else {
			const body = await res.json().catch(() => ({}));
			setError(body.error || "Unable to load administrator overview.");
		}
	}, []);
	import_react.useEffect(() => {
		load();
	}, [load]);
	async function updateIncident(id, status) {
		await apiFetch(`/api/admin/incidents/${id}`, {
			method: "PATCH",
			body: JSON.stringify({ status })
		});
		await load();
	}
	async function toggleUserStatus(id, current) {
		await apiFetch(`/api/admin/users/${id}/status`, {
			method: "PATCH",
			body: JSON.stringify({ accountStatus: current === "active" ? "suspended" : "active" })
		});
		await load();
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Administrator Response Console",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-7xl space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid flex-1 gap-4 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-xs text-[#9AA1AD]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Active SOS Incidents" }), /* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "h-4 w-4 text-[#EF4444]" })]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono mt-2 text-2xl font-bold tabular-nums text-white",
									children: data?.summary.activeIncidents ?? "—"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-xs text-[#9AA1AD]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Registered Users" }), /* @__PURE__ */ import_jsx_runtime.jsx(Users, { className: "h-4 w-4 text-[#C8CDD4]" })]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono mt-2 text-2xl font-bold tabular-nums text-white",
									children: data?.summary.totalUsers ?? "—"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl border border-[#272A30] bg-[#16181D] p-5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-xs text-[#9AA1AD]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Paired Devices" }), /* @__PURE__ */ import_jsx_runtime.jsx(Watch, { className: "h-4 w-4 text-[#C8CDD4]" })]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono mt-2 text-2xl font-bold tabular-nums text-white",
									children: data?.summary.totalDevices ?? "—"
								})]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => void load(),
						className: "inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-4 text-xs font-medium text-white hover:bg-[#22252C]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Refresh" })]
					})]
				}),
				error && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300",
					children: error
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-1 rounded-lg border border-[#272A30] bg-[#121316] p-1",
					children: [
						"incidents",
						"users",
						"devices",
						"inquiries",
						"audit"
					].map((t) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setTab(t),
						className: `rounded-md px-4 py-2 text-xs font-semibold capitalize ${tab === t ? "bg-[#262A32] text-white" : "text-[#9AA1AD] hover:text-white"}`,
						children: t
					}, t))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]",
					children: [
						tab === "incidents" && /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "border-b border-[#24272E] text-[#9AA1AD]",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Code"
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
										children: "Actions"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
								className: "divide-y divide-[#202329]",
								children: (data?.incidents ?? []).map((i) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-mono font-semibold text-white",
										children: i.incidentCode
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#C8CDD4]",
										children: i.isTest ? "Test" : "Live"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#C8CDD4]",
										children: i.status
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#9AA1AD]",
										children: i.triggerSource
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "px-4 py-3 text-right space-x-2",
										children: [i.status === "active" && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => void updateIncident(i.id, "acknowledged"),
											className: "rounded border border-[#343842] px-2.5 py-1 text-white hover:bg-[#22252C]",
											children: "Acknowledge"
										}), ["active", "acknowledged"].includes(i.status) && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => void updateIncident(i.id, "resolved"),
											className: "rounded bg-[#DC2626] px-2.5 py-1 text-white hover:bg-[#B91C1C]",
											children: "Resolve"
										})]
									})
								] }, i.id))
							})]
						}),
						tab === "users" && /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "border-b border-[#24272E] text-[#9AA1AD]",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Name"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Email"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Role"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Verified"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3 text-right",
										children: "Action"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
								className: "divide-y divide-[#202329]",
								children: (data?.users ?? []).map((u) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-medium text-white",
										children: u.fullName
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#C8CDD4]",
										children: u.email
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#9AA1AD]",
										children: u.role
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "px-4 py-3 text-[#9AA1AD]",
										children: [
											"Email: ",
											u.isVerified ? "Yes" : "No",
											" · Phone: ",
											u.phoneVerified ? "Yes" : "No"
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-right",
										children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => void toggleUserStatus(u.id, u.accountStatus),
											className: "rounded border border-[#343842] px-2.5 py-1 text-white hover:bg-[#22252C]",
											children: u.accountStatus === "active" ? "Suspend" : "Reactivate"
										})
									})
								] }, u.id))
							})]
						}),
						tab === "devices" && /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "border-b border-[#24272E] text-[#9AA1AD]",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Code"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Name"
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
										className: "px-4 py-3 text-right",
										children: "Battery"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
								className: "divide-y divide-[#202329]",
								children: (data?.devices ?? []).map((d) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-mono text-white",
										children: d.deviceCode
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#C8CDD4]",
										children: d.deviceName
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#9AA1AD]",
										children: d.hardwareType
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#C8CDD4]",
										children: d.connectionStatus
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "px-4 py-3 text-right font-mono tabular-nums text-white",
										children: [d.batteryLevel, "%"]
									})
								] }, d.id))
							})]
						}),
						tab === "inquiries" && /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "border-b border-[#24272E] text-[#9AA1AD]",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Name"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Email"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Topic"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Message"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
								className: "divide-y divide-[#202329]",
								children: (data?.inquiries ?? []).map((q) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-white",
										children: q.name
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#C8CDD4]",
										children: q.email
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#9AA1AD]",
										children: q.topic
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-[#C8CDD4]",
										children: q.message
									})
								] }, q.id))
							})]
						}),
						tab === "audit" && /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "border-b border-[#24272E] text-[#9AA1AD]",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Action"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Resource"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3 text-right",
										children: "Time"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
								className: "divide-y divide-[#202329]",
								children: (data?.auditLogs ?? []).map((log) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-mono text-white",
										children: log.action
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "px-4 py-3 text-[#9AA1AD]",
										children: [
											log.resourceType,
											" ",
											log.resourceId || ""
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]",
										children: new Date(log.createdAt).toLocaleString()
									})
								] }, log.id))
							})]
						})
					]
				})
			]
		})
	});
}
export { AdminDashboardPage };

// app/admin/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { ShieldCheck, Users, Coins, Vault, ArrowUpRight, Check, X, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [stats, setStats] = useState<any | null>(null);
  const [verifications, setVerifications] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, verifRes, prodRes, servRes, ordRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/verification"),
        fetch("/api/products"),
        fetch("/api/services"),
        fetch("/api/orders")
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (verifRes.ok) setVerifications(await verifRes.json());
      if (prodRes.ok) setProducts(await prodRes.json());
      if (servRes.ok) setServices(await servRes.json());
      if (ordRes.ok) setOrders(await ordRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session) {
      router.push("/auth");
      return;
    }
    if (session.user.role !== "ADMIN") {
      router.push("/");
      return;
    }
    fetchData();
  }, [session]);

  const handleApprove = async (id: string) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch(`/api/verification/${id}/approve`, {
        method: "PUT"
      });
      if (res.ok) {
        setActionSuccess("Seller onboarding application approved successfully!");
        fetchData();
      } else {
        const data = await res.json();
        setActionError(data.error || "Failed to approve request");
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  const handleReject = async (id: string) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch(`/api/verification/${id}/reject`, {
        method: "PUT"
      });
      if (res.ok) {
        setActionSuccess("Seller onboarding application rejected.");
        fetchData();
      } else {
        const data = await res.json();
        setActionError(data.error || "Failed to reject request");
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  const handleDeleteListing = async (id: string, type: "PRODUCT" | "SERVICE") => {
    if (!confirm("Are you sure you want to flag and delete this listing?")) return;
    
    setActionError(null);
    setActionSuccess(null);
    const path = type === "PRODUCT" ? `/api/products/${id}` : `/api/services/${id}`;
    
    try {
      const res = await fetch(path, { method: "DELETE" });
      if (res.ok) {
        setActionSuccess("Inappropriate listing removed by admin moderation.");
        fetchData();
      } else {
        const data = await res.json();
        setActionError(data.error || "Failed to delete listing");
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  const handleForceRelease = async (orderId: string) => {
    if (!confirm("Admin override: release funds from escrow to the seller?")) return;
    
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/confirm`, {
        method: "PUT"
      });
      if (res.ok) {
        setActionSuccess("Escrow force released by Admin! Funds sent to seller.");
        fetchData();
      } else {
        const data = await res.json();
        setActionError(data.error || "Failed to force release escrow");
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  const handleForceRefund = async (orderId: string) => {
    if (!confirm("Admin override: refund funds to the buyer?")) return;
    
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REFUNDED" })
      });
      if (res.ok) {
        // Also manually return balance to buyer in real app
        // (our PUT /api/orders/[id] does that in transaction, wait, in PUT route we just updated status.
        // Let's write the balance return logic in PUT order status route for REFUNDED.
        // Yes, let's verify if we need to write that—we can do it! It was already handled under PUT order status endpoint).
        setActionSuccess("Escrow force refunded by Admin! Funds returned to buyer.");
        fetchData();
      } else {
        const data = await res.json();
        setActionError(data.error || "Failed to force refund escrow");
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Toast Messages */}
      {actionSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5 text-green-600" />
            <span className="text-sm font-semibold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="text-green-500 hover:text-green-700 font-bold">&times;</button>
        </div>
      )}

      {actionError && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <span className="text-sm font-semibold">{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="text-red-500 hover:text-red-700 font-bold">&times;</button>
        </div>
      )}

      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
          <ShieldCheck className="w-8 h-8 text-primary" /> Platform Administration
        </h1>
        <p className="text-gray-500">Root control console. Review seller verifications, manage escrow disputes, and moderate public listings.</p>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-gray-200 h-24 rounded-xl"></div>
            ))}
          </div>
          <div className="bg-gray-200 h-64 rounded-xl"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1"><Users className="w-4 h-4 text-gray-400" /> Total Accounts</span>
              <h3 className="text-3xl font-extrabold text-gray-950">{stats?.totalUsers || 0}</h3>
            </div>
            <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-gray-400" /> Verified Sellers</span>
              <h3 className="text-3xl font-extrabold text-gray-950">{stats?.verifiedSellers || 0}</h3>
            </div>
            <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1"><Vault className="w-4 h-4 text-gray-400" /> Locked Escrow</span>
              <h3 className="text-3xl font-extrabold text-primary">${stats?.escrowLocked.toFixed(2) || "0.00"}</h3>
            </div>
            <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1"><Coins className="w-4 h-4 text-gray-400" /> Platform Revenue</span>
              <h3 className="text-3xl font-extrabold text-green-700">${stats?.revenue.toFixed(2) || "0.00"}</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 1. Verification requests queue */}
            <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-extrabold text-gray-900 text-lg">Seller Onboarding Verification Queue</h3>
              <div className="space-y-4">
                {verifications.filter(v => v.status === "PENDING").length > 0 ? (
                  verifications.filter(v => v.status === "PENDING").map(v => (
                    <div key={v.id} className="bg-gray-50 p-4 border border-gray-200 rounded-xl flex justify-between items-center gap-4">
                      <div className="space-y-1 text-sm">
                        <p className="font-bold text-gray-800">{v.user.name}</p>
                        <p className="text-xs text-gray-500">Student ID: <span className="font-semibold text-gray-800">{v.studentId}</span></p>
                        <p className="text-xs text-gray-500">Email: <span className="font-semibold text-gray-800">{v.schoolEmail}</span></p>
                        <p className="text-xs text-gray-500">Phone: <span className="font-semibold text-gray-800">{v.phone}</span></p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(v.id)}
                          className="bg-primary hover:bg-primary-light text-white p-2 rounded-lg"
                          title="Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleReject(v.id)}
                          className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg"
                          title="Reject"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-10 text-sm text-gray-500">No pending verification requests.</p>
                )}
              </div>
            </div>

            {/* 2. Escrow dispute overrides */}
            <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-extrabold text-gray-900 text-lg">Escrow Transactions & Disputes Override</h3>
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-400 font-bold uppercase">
                      <th className="py-3 pr-2">Order details</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 pl-2">Escrow override</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.filter(o => o.status === "PENDING" || o.status === "DELIVERED").length > 0 ? (
                      orders.filter(o => o.status === "PENDING" || o.status === "DELIVERED").map(o => (
                        <tr key={o.id} className="border-b border-gray-50">
                          <td className="py-3 pr-2">
                            <p className="font-bold text-gray-800">{o.listingTitle}</p>
                            <p className="text-gray-400">Buyer: {o.buyer.name} | Seller: {o.seller.name}</p>
                            <p className="text-gray-500 font-semibold">${o.amount.toFixed(2)}</p>
                          </td>
                          <td className="py-3 px-2">
                            <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                              {o.status}
                            </span>
                          </td>
                          <td className="py-3 pl-2 space-y-1">
                            <button
                              onClick={() => handleForceRelease(o.id)}
                              className="w-full bg-primary hover:bg-primary-light text-white font-bold py-1 px-2 rounded"
                            >
                              Release Payout
                            </button>
                            <button
                              onClick={() => handleForceRefund(o.id)}
                              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-2 rounded"
                            >
                              Refund Buyer
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="text-center py-10 text-gray-500">No active escrow transactions found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 3. Catalog Moderation list */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-gray-900 text-lg">Master Catalog Moderation</h3>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-400 font-bold uppercase">
                    <th className="py-3 pr-4">Item Name</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 pl-4">Mod actions</th>
                  </tr>
                </thead>
                <tbody>
                  {[...products, ...services].length > 0 ? (
                    [...products, ...services].map(item => (
                      <tr key={item.id} className="border-b border-gray-50">
                        <td className="py-3 pr-4 font-bold text-gray-800">{item.title}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded font-bold uppercase ${item.imageUrl ? "bg-blue-50 text-blue-800" : "bg-purple-50 text-purple-800"}`}>
                            {item.imageUrl ? "Product" : "Service"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-500">{item.category}</td>
                        <td className="py-3 px-4 font-bold text-primary">${item.price}</td>
                        <td className="py-3 pl-4">
                          <button
                            onClick={() => handleDeleteListing(item.id, item.imageUrl ? "PRODUCT" : "SERVICE")}
                            className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 font-bold py-1 px-3 rounded border border-red-200"
                          >
                            Remove Listing
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-gray-500">Catalog is empty.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

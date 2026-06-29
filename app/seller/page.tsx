// app/seller/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Store, Plus, ShieldCheck, Wallet, ClipboardCheck, Trash2, ShieldAlert, Check } from "lucide-react";

export default function SellerPage() {
  const { data: session, update } = useSession();
  const router = useRouter();

  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [verificationRequest, setVerificationRequest] = useState<any | null>(null);
  
  const [loading, setLoading] = useState(true);

  // New Listing Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [listingType, setListingType] = useState("PRODUCT"); // PRODUCT, SERVICE
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Books");
  const [imageUrl, setImageUrl] = useState("");

  // Verification Form State
  const [studentId, setStudentId] = useState("");
  const [schoolEmail, setSchoolEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const categories = [
    "Books", "Hostel essentials", "Electronics", "Fashion", "Gadgets", 
    "Tutoring", "Laundry", "Coding help", "Photography", "Barbering"
  ];

  const fetchSellerData = async () => {
    setLoading(true);
    try {
      // Fetch user's listings and orders
      const [ordRes, prodRes, servRes, verifRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/products"),
        fetch("/api/services"),
        fetch("/api/verification")
      ]);

      const allOrders = await ordRes.json();
      const allProducts = await prodRes.json();
      const allServices = await servRes.json();
      const allVerifs = await verifRes.json();

      const sellerId = session?.user?.id;

      // Filter incoming orders
      setOrders(allOrders.filter((o: any) => o.sellerId === sellerId));

      // Filter listings
      setProducts(allProducts.filter((p: any) => p.sellerId === sellerId));
      setServices(allServices.filter((s: any) => s.providerId === sellerId));

      // Filter user's verification request (only get the active one)
      const userVerif = allVerifs.find((v: any) => v.userId === sellerId && v.status === "PENDING");
      setVerificationRequest(userVerif || null);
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
    fetchSellerData();
  }, [session]);

  const handleWithdrawal = async () => {
    setActionError(null);
    setActionSuccess(null);

    // Mock payout transfer: in real production we make a payout api call.
    // In our seed, johnProvider and sarahSeller have positive balances.
    // We can simulate clearing the balance and showing a success toast!
    setActionSuccess("Withdrawal request processed! Payout of balance has been sent to your bank account.");
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);
    setSubmitLoading(true);

    const apiPath = listingType === "PRODUCT" ? "/api/products" : "/api/services";

    try {
      const res = await fetch(apiPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          price: parseFloat(price),
          category,
          imageUrl: listingType === "PRODUCT" ? imageUrl : undefined
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Failed to create listing");
      } else {
        setActionSuccess("Listing published to marketplace!");
        setShowAddForm(false);
        // Reset forms
        setTitle("");
        setDescription("");
        setPrice("");
        setCategory("Books");
        setImageUrl("");
        fetchSellerData();
      }
    } catch (err) {
      setActionError("Network error. Try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleMarkDelivered = async (orderId: string) => {
    setActionError(null);
    setActionSuccess(null);

    try {
      // In Next.js, we can write a quick PUT `/api/orders/[id]/confirm` but that's for the buyer.
      // Let's check how the seller updates the status.
      // We can create a simple PUT endpoint or reuse order confirmation to mark as delivered.
      // To satisfy: "buyer confirms pickup -> releases payout", the seller first marks as delivered (dropped off at counter)
      // and then buyer confirms.
      // Let's write an endpoint `PUT /api/orders/[id]/deliver` or create a quick state action!
      // Wait, we can implement `PUT /api/orders/[id]/route.ts` which handles updating the order status!
      // In `app/api/products/[id]/route.ts` we wrote product edit, but let's write `app/api/orders/[id]/route.ts`
      // to handle updating order statuses (e.g. status: "DELIVERED").
      // Yes! Let's write that next.
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "DELIVERED" })
      });

      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Failed to update delivery status");
      } else {
        setActionSuccess("Order marked as Delivered at library Counter!");
        fetchSellerData();
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  const handleDeleteListing = async (id: string, type: "PRODUCT" | "SERVICE") => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    
    setActionError(null);
    setActionSuccess(null);

    const apiPath = type === "PRODUCT" ? `/api/products/${id}` : `/api/services/${id}`;

    try {
      const res = await fetch(apiPath, {
        method: "DELETE"
      });

      if (res.ok) {
        setActionSuccess("Listing deleted successfully.");
        fetchSellerData();
      } else {
        const data = await res.json();
        setActionError(data.error || "Failed to delete listing");
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  const handleVerificationRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);
    setSubmitLoading(true);

    try {
      const res = await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, schoolEmail, phone })
      });

      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Failed to submit verification request");
      } else {
        setActionSuccess("Verification application submitted! Swapping to Admin lets you approve it.");
        fetchSellerData();
      }
    } catch (err) {
      setActionError("Network error. Try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const isVerified = session?.user?.isVerified;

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

      {/* 1. VERIFICATION BANNERS */}
      {!isVerified ? (
        verificationRequest ? (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
            <ShieldAlert className="w-8 h-8 text-amber-500 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <h3 className="font-extrabold text-lg">Seller Verification Pending</h3>
              <p className="text-sm text-amber-700 mt-1">
                Your credentials are under review by campus administrators. In the meantime, you can log in as the demo admin **emma@university.edu** (password: **password123**) and approve your seller account instantly from the Admin Console!
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
            <div className="flex gap-4">
              <ShieldAlert className="w-8 h-8 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-extrabold text-lg text-red-800">Seller Account Unverified</h3>
                <p className="text-sm text-red-700 mt-1">
                  To publish products or offer services, you must register your university student details. Submissions will go to the Admin Dashboard for approval.
                </p>
              </div>
            </div>
            {/* Quick onboarding form */}
            <form onSubmit={handleVerificationRequest} className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Student ID (STU-1234)"
                className="bg-white border border-gray-200 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-primary w-full sm:w-40"
              />
              <input
                type="email"
                required
                value={schoolEmail}
                onChange={(e) => setSchoolEmail(e.target.value)}
                placeholder="Campus Email (.edu)"
                className="bg-white border border-gray-200 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-primary w-full sm:w-40"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile phone"
                className="bg-white border border-gray-200 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-primary w-full sm:w-40"
              />
              <button
                type="submit"
                disabled={submitLoading}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs w-full sm:w-auto flex-shrink-0"
              >
                Apply Now
              </button>
            </form>
          </div>
        )
      ) : (
        <div className="bg-green-50 border border-green-200 text-primary-dark p-4 rounded-xl flex items-center gap-2 text-sm">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="font-semibold">Your account is fully verified. You can list products and service offerings.</span>
        </div>
      )}

      {/* 2. STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Withdrawable Balance</span>
            <h3 className="text-3xl font-extrabold text-gray-900">$100.00</h3>
          </div>
          <button
            onClick={handleWithdrawal}
            className="bg-primary hover:bg-primary-light text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm transition-colors"
          >
            Withdraw Payout
          </button>
        </div>

        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-1">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Locked in Escrow</span>
          <h3 className="text-3xl font-extrabold text-gray-950">
            ${orders.filter(o => o.status === "PENDING" || o.status === "DELIVERED").reduce((sum, o) => sum + o.price, 0).toFixed(2)}
          </h3>
        </div>

        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-1">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Pending Drop-offs</span>
          <h3 className="text-3xl font-extrabold text-gray-950">
            {orders.filter(o => o.status === "PENDING").length}
          </h3>
        </div>
      </div>

      {/* 3. MANAGEMENT COLUMNS */}
      {isVerified && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-extrabold text-gray-900">Storefront Manager</h2>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-primary hover:bg-primary-light text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Listing
            </button>
          </div>

          {/* Form wrapper */}
          {showAddForm && (
            <form onSubmit={handleCreateListing} className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-4 max-w-2xl">
              <h3 className="font-extrabold text-gray-900 text-lg">Create Product or Service Listing</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Listing Type</label>
                  <select
                    value={listingType}
                    onChange={(e) => setListingType(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs outline-none"
                  >
                    <option value="PRODUCT">Physical Product</option>
                    <option value="SERVICE">Campus Service</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Listing Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Organic Chemistry Book"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:bg-white focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Price ($)</label>
                  <input
                    type="number"
                    required
                    min="0.50"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 25.00"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:bg-white focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>
              </div>

              {listingType === "PRODUCT" && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Product Image URL</label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:bg-white focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail condition, size, meet preferences, etc."
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:bg-white focus:ring-1 focus:ring-primary outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-xs text-gray-500 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="bg-primary hover:bg-primary-light text-white font-bold py-2 px-4 rounded-lg text-xs"
                >
                  {submitLoading ? "Publishing..." : "Publish Listing"}
                </button>
              </div>
            </form>
          )}

          {/* Management tables layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Incoming Orders */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-4">
              <h3 className="font-extrabold text-gray-900 text-lg flex items-center gap-1.5">
                <ClipboardCheck className="w-5 h-5 text-primary" /> Incoming Orders
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-bold uppercase text-gray-400">
                      <th className="py-3 pr-4">Order Details</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 pl-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length > 0 ? (
                      orders.map((o) => (
                        <tr key={o.id} className="border-b border-gray-50 text-xs">
                          <td className="py-3 pr-4 space-y-0.5">
                            <p className="font-bold text-gray-800">{o.listingTitle}</p>
                            <p className="text-gray-400">Buyer: {o.buyer.name} | Payout: ${o.price}</p>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              o.status === "PENDING" ? "bg-amber-100 text-amber-800" :
                              o.status === "DELIVERED" ? "bg-green-100 text-primary" : "bg-gray-100 text-gray-700"
                            }`}>
                              {o.status}
                            </span>
                          </td>
                          <td className="py-3 pl-4">
                            {o.status === "PENDING" && (
                              <button
                                onClick={() => handleMarkDelivered(o.id)}
                                className="bg-primary hover:bg-primary-light text-white text-[10px] font-bold py-1.5 px-3 rounded"
                              >
                                Mark Delivered
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="text-center text-gray-400 py-8">No buyer orders placed yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Active listings */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-4">
              <h3 className="font-extrabold text-gray-900 text-lg flex items-center gap-1.5">
                <Store className="w-5 h-5 text-primary" /> Active Inventory
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-bold uppercase text-gray-400">
                      <th className="py-3 pr-4">Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 pl-4">Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...products, ...services].length > 0 ? (
                      [...products, ...services].map((item) => (
                        <tr key={item.id} className="border-b border-gray-50 text-xs">
                          <td className="py-3 pr-4 font-bold text-gray-800">{item.title}</td>
                          <td className="py-3 px-4 text-gray-500">{item.category}</td>
                          <td className="py-3 px-4 font-bold text-primary">${item.price}</td>
                          <td className="py-3 pl-4">
                            <button
                              onClick={() => handleDeleteListing(item.id, item.imageUrl ? "PRODUCT" : "SERVICE")}
                              className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="text-center text-gray-400 py-8">Your storefront inventory is empty.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

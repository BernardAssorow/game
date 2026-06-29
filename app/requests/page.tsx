// app/requests/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Plus, Bullhorn, DollarSign, MessageSquare, ClipboardList, ShieldAlert, Check } from "lucide-react";
import { useRouter } from "next/navigation";

export default function RequestsPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);

  // Form states for creating request
  const [reqTitle, setReqTitle] = useState("");
  const [reqCategory, setReqCategory] = useState("Books");
  const [reqBudget, setReqBudget] = useState("");
  const [reqDesc, setReqDesc] = useState("");

  // Form states for submitting bid
  const [bidAmount, setBidAmount] = useState("");
  const [bidMessage, setBidMessage] = useState("");

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const categories = [
    "Books", "Hostel essentials", "Electronics", "Fashion", "Gadgets", 
    "Tutoring", "Laundry", "Coding help", "Photography", "Barbering"
  ];

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/requests");
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (error) {
      console.error("Failed to load requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handlePostRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);

    if (!session) {
      router.push("/auth");
      return;
    }

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: reqTitle,
          category: reqCategory,
          budget: parseFloat(reqBudget),
          description: reqDesc,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Failed to submit request");
      } else {
        setActionSuccess("Campus request posted successfully!");
        setShowRequestModal(false);
        // Reset forms
        setReqTitle("");
        setReqCategory("Books");
        setReqBudget("");
        setReqDesc("");
        fetchRequests();
      }
    } catch (err) {
      setActionError("Network error. Try again.");
    }
  };

  const handleOpenBidModal = (reqItem: any) => {
    if (!session) {
      router.push("/auth");
      return;
    }
    setSelectedRequest(reqItem);
    setBidAmount(reqItem.budget.toString());
    setShowBidModal(true);
  };

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);

    if (!selectedRequest) return;

    try {
      const res = await fetch(`/api/requests/${selectedRequest.id}/bid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(bidAmount),
          message: bidMessage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Failed to submit pitch");
      } else {
        setActionSuccess("Your pitch was sent! Negotiate in Chat.");
        setShowBidModal(false);
        setBidMessage("");
        setBidAmount("");
        fetchRequests();
      }
    } catch (err) {
      setActionError("Network error. Try again.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Toast Notifications */}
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

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Needs Bulletin Board</h1>
          <p className="text-gray-500">Unmet campus demands. Post items or services you need, or pitch a bid to fulfill student needs.</p>
        </div>
        <button
          onClick={() => {
            if (!session) router.push("/auth");
            else setShowRequestModal(true);
          }}
          className="bg-primary hover:bg-primary-light text-white font-bold py-2.5 px-5 rounded-full inline-flex items-center gap-1.5 shadow transition-colors"
        >
          <Plus className="w-4 h-4" /> Post a Need
        </button>
      </div>

      {/* Board List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-3">
              <div className="bg-gray-200 h-4 w-1/4 rounded"></div>
              <div className="bg-gray-200 h-6 w-1/2 rounded"></div>
              <div className="bg-gray-200 h-4 w-full rounded"></div>
            </div>
          ))}
        </div>
      ) : requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((req) => {
            const isOwnRequest = req.userId === session?.user?.id;
            return (
              <div
                key={req.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:shadow-md transition-shadow"
              >
                <div className="space-y-2 flex-grow">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-gray-700">{req.user.name}</span>
                    <span className="text-gray-400">&bull;</span>
                    <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                      {req.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">{req.title}</h3>
                  <p className="text-sm text-gray-600 max-w-2xl">{req.description}</p>
                  
                  {/* Bids list preview */}
                  {req.bids && req.bids.length > 0 && (
                    <div className="pt-2">
                      <p className="text-xs font-bold text-primary">Pitches received ({req.bids.length}):</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {req.bids.map((b: any) => (
                          <span key={b.id} className="text-[10px] bg-green-50 border border-green-100 text-primary px-2 py-0.5 rounded-full font-medium">
                            {b.seller.name}: ${b.amount}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 gap-4">
                  <div className="text-left md:text-right">
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Budget limit</p>
                    <span className="text-xl font-extrabold text-primary flex items-center">
                      <DollarSign className="w-5 h-5 flex-shrink-0" />
                      {req.budget.toFixed(2)}
                    </span>
                  </div>
                  {isOwnRequest ? (
                    <span className="text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-md flex items-center gap-1">
                      My Request
                    </span>
                  ) : (
                    <button
                      onClick={() => handleOpenBidModal(req)}
                      className="bg-primary hover:bg-primary-light text-white text-xs font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4" /> Pitch Offer
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <Bullhorn className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Requests Posted</h3>
          <p className="text-gray-500 max-w-sm mx-auto mt-1">Can't find a service or product you want? Click "Post a Need" to let university sellers know!</p>
        </div>
      )}

      {/* MODAL 1: POST REQUEST */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowRequestModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              &times;
            </button>
            <h2 className="text-xl font-extrabold text-gray-900 mb-4 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary" /> Post Campus Need
            </h2>
            <form onSubmit={handlePostRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">What do you need?</label>
                <input
                  type="text"
                  required
                  value={reqTitle}
                  onChange={(e) => setReqTitle(e.target.value)}
                  placeholder="E.g. Used mini-fridge for Dorm C"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={reqCategory}
                    onChange={(e) => setReqCategory(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Budget Limit ($)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={reqBudget}
                    onChange={(e) => setReqBudget(e.target.value)}
                    placeholder="80.00"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Description / Details</label>
                <textarea
                  required
                  rows={3}
                  value={reqDesc}
                  onChange={(e) => setReqDesc(e.target.value)}
                  placeholder="State details such as required condition, pick-up preferences, or specific times."
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-4 text-sm"
                >
                  Submit Board Need
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SUBMIT PITCH/BID */}
      {showBidModal && selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowBidModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              &times;
            </button>
            <h2 className="text-xl font-extrabold text-gray-900 mb-2">
              Pitch to Fulfill Need
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              Submit your offer for: <b>{selectedRequest.title}</b> (Budget: ${selectedRequest.budget})
            </p>
            <form onSubmit={handleSubmitBid} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Your Price Pitch ($)</label>
                <input
                  type="number"
                  required
                  min="0.50"
                  step="0.01"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder="e.g. 75.00"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Message to Buyer</label>
                <textarea
                  required
                  rows={3}
                  value={bidMessage}
                  onChange={(e) => setBidMessage(e.target.value)}
                  placeholder="E.g. I have a clean mini-fridge in Hostel C that I can drop off at your lobby around 5 PM."
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBidModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-4 text-sm"
                >
                  Send Pitch Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

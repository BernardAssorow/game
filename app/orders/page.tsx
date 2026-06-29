// app/orders/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { ShieldCheck, Truck, Receipt, Star, ShieldAlert, Check, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";

export default function OrdersPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Review modal states
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState("");

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        // Filter orders where user is buyer
        const myPurchases = data.filter((o: any) => o.buyerId === session?.user?.id);
        setOrders(myPurchases);
      }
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
    fetchOrders();
  }, [session]);

  const handleConfirmCollection = async (orderId: string) => {
    if (!confirm("Confirm collection? This releases funds from escrow directly to the seller.")) return;
    
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/confirm`, {
        method: "PUT"
      });
      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Failed to confirm collection");
      } else {
        setActionSuccess("Funds released to seller! Order completed.");
        fetchOrders();
      }
    } catch (e) {
      setActionError("Network error. Try again.");
    }
  };

  const handleOpenReview = (order: any) => {
    setSelectedOrder(order);
    setRating(5);
    setComments("");
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);
    setSubmitLoading(true);

    if (!selectedOrder) return;

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comments,
          orderId: selectedOrder.id
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Failed to submit review");
      } else {
        setActionSuccess("Thank you! Review submitted successfully.");
        setShowReviewModal(false);
        fetchOrders();
      }
    } catch (err) {
      setActionError("Network error. Try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleInitiateChat = (order: any) => {
    // Determine chat roomId
    // Format is a combined key or we can just fetch chatRooms of user
    // Since our database order creation model initiates a chat room transactionally with fields buyerId, sellerId, listingId
    // Let's call GET /api/chat/list or quickly open chat room page by mapping roomId.
    // In our backend schema ChatRoom unique constraint is buyerId, sellerId, listingId.
    // Let's write a route or query that routes directly to chat page!
    // Since roomId is dynamic UUID, let's redirect to `/chat/${order.buyerId}-${order.sellerId}-${order.listingId}` or similar,
    // or just let chat endpoint find/create the room and redirect. Let's make it route to `/chat/session?buyerId=...&sellerId=...&listingId=...`
    // and let the chat component handle resolving roomId! This is extremely elegant and handles redirection instantly.
    router.push(`/chat/session?buyerId=${order.buyerId}&sellerId=${order.sellerId}&listingId=${order.listingId}&listingType=${order.listingType}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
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

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Purchased Orders</h1>
        <p className="text-gray-500">Track current escrow balances, verify drop-offs, or chat with sellers to arrange pickup.</p>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white border border-gray-200 p-6 rounded-xl space-y-3">
              <div className="bg-gray-200 h-5 w-1/4 rounded"></div>
              <div className="bg-gray-200 h-8 w-1/2 rounded"></div>
              <div className="bg-gray-200 h-4 w-full rounded"></div>
            </div>
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((o) => {
            let statusBadge = "";
            let actionBtn = null;

            if (o.status === "PENDING") {
              statusBadge = <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full">Escrow Locked</span>;
              actionBtn = (
                <button
                  onClick={() => handleConfirmCollection(o.id)}
                  className="bg-primary hover:bg-primary-light text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm transition-colors"
                >
                  Confirm Collection
                </button>
              );
            } else if (o.status === "DELIVERED") {
              statusBadge = <span className="bg-green-100 text-primary text-xs font-bold px-2.5 py-1 rounded-full">Dropped Off</span>;
              actionBtn = (
                <button
                  onClick={() => handleConfirmCollection(o.id)}
                  className="bg-primary hover:bg-primary-light text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm transition-colors"
                >
                  Confirm Collection
                </button>
              );
            } else if (o.status === "COMPLETED") {
              statusBadge = <span className="bg-gray-100 text-gray-800 text-xs font-bold px-2.5 py-1 rounded-full">Completed</span>;
              actionBtn = (
                <button
                  onClick={() => handleOpenReview(o)}
                  className="bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 text-xs font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-1"
                >
                  <Star className="w-3.5 h-3.5 fill-gray-500 text-gray-500" /> Rate Seller
                </button>
              );
            } else if (o.status === "REFUNDED") {
              statusBadge = <span className="bg-red-100 text-red-800 text-xs font-bold px-2.5 py-1 rounded-full">Refunded</span>;
            }

            return (
              <div
                key={o.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:shadow-md transition-shadow"
              >
                <div className="space-y-2 flex-grow">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-gray-400" />
                    <span className="text-xs font-semibold text-gray-500">Order ID: {o.id}</span>
                    <span className="text-gray-300">&bull;</span>
                    <span className="text-xs font-semibold text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">{o.listingTitle}</h3>
                  <div className="flex items-center gap-4 text-xs font-semibold text-gray-500">
                    <p>Seller: <span className="text-gray-800">{o.seller.name}</span></p>
                    <p>Amount Paid: <span className="text-primary font-bold">${o.price.toFixed(2)} (+10% fee)</span></p>
                  </div>
                  <div className="pt-1 flex items-center gap-1.5 text-xs text-gray-400">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Pickup counter: Campus Central Library Desk</span>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 gap-3">
                  {statusBadge}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleInitiateChat(o)}
                      className="bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 text-xs font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Chat
                    </button>
                    {actionBtn}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Orders Placed</h3>
          <p className="text-gray-500 max-w-sm mx-auto mt-1">You haven't bought anything from the marketplace yet. Explore the catalog to make your first purchase!</p>
        </div>
      )}

      {/* RATINGS & REVIEW MODAL */}
      {showReviewModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowReviewModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              &times;
            </button>
            <h2 className="text-xl font-extrabold text-gray-900 mb-2">Leave Seller Review</h2>
            <p className="text-xs text-gray-500 mb-4">
              Write your experience with <b>{selectedOrder.seller.name}</b> for the purchase of "{selectedOrder.listingTitle}".
            </p>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Rating stars */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="text-2xl text-yellow-500 focus:outline-none"
                    >
                      <Star className={`w-8 h-8 ${star <= rating ? "fill-yellow-500 text-yellow-500" : "text-gray-200"}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Feedback Comments</label>
                <textarea
                  required
                  rows={3}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="E.g. Textbook was in excellent condition, seller was responsive and met on time. Highly recommended!"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50"
                  disabled={submitLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="btn-primary py-2 px-4 text-sm"
                >
                  {submitLoading ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

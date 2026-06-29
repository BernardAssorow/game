// app/product/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { ShieldCheck, Calendar, ArrowLeft, Star, ShoppingBag, ShieldAlert, Check } from "lucide-react";

interface ListingDetails {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl?: string;
  category: string;
  isAvailable: boolean;
  type: "PRODUCT" | "SERVICE";
  sellerId: string;
  sellerName: string;
  sellerVerified: boolean;
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const router = useRouter();

  const [item, setItem] = useState<ListingDetails | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Escrow Checkout Modal
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        // 1. Try fetching from Products API
        let res = await fetch(`/api/products/${params.id}`);
        let data = await res.json();

        if (res.ok) {
          setItem({
            id: data.id,
            title: data.title,
            description: data.description,
            price: data.price,
            imageUrl: data.imageUrl,
            category: data.category,
            isAvailable: data.isAvailable,
            type: "PRODUCT",
            sellerId: data.sellerId,
            sellerName: data.seller.name,
            sellerVerified: data.seller.isVerified
          });
          fetchReviews(data.sellerId);
        } else {
          // 2. Try fetching from Services API if product fails
          res = await fetch(`/api/services/${params.id}`);
          data = await res.json();

          if (res.ok) {
            setItem({
              id: data.id,
              title: data.title,
              description: data.description,
              price: data.price,
              category: data.category,
              isAvailable: data.isAvailable,
              type: "SERVICE",
              sellerId: data.providerId,
              sellerName: data.provider.name,
              sellerVerified: data.provider.isVerified
            });
            fetchReviews(data.providerId);
          } else {
            setItem(null);
          }
        }
      } catch (err) {
        console.error("Failed to fetch details:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async (sellerId: string) => {
      try {
        const res = await fetch(`/api/reviews?revieweeId=${sellerId}`);
        if (res.ok) {
          const data = await res.json();
          setReviews(data);
        }
      } catch (e) {}
    };

    fetchDetails();
  }, [params.id]);

  const handleCheckoutSubmit = async () => {
    if (!session) {
      router.push("/auth");
      return;
    }

    if (!item) return;

    setCheckoutLoading(true);
    setCheckoutError(null);
    setCheckoutSuccess(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: item.id,
          listingType: item.type,
          listingTitle: item.title,
          price: item.price,
          sellerId: item.sellerId
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setCheckoutError(data.error || "Purchase failed. Check wallet balance.");
        setCheckoutLoading(false);
      } else {
        setCheckoutSuccess("Payment locked in Escrow! Chat counter opened.");
        setTimeout(() => {
          router.push("/orders");
        }, 1500);
      }
    } catch (err) {
      setCheckoutError("Network error. Try again.");
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 space-y-8 animate-pulse">
        <div className="h-6 w-1/6 bg-gray-200 rounded"></div>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-200 h-64 rounded-xl"></div>
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 w-3/4 rounded"></div>
            <div className="h-4 bg-gray-200 w-1/4 rounded"></div>
            <div className="h-16 bg-gray-200 w-full rounded"></div>
            <div className="h-10 bg-gray-200 w-1/3 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <ShieldAlert className="w-16 h-16 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-gray-800">Listing Not Found</h2>
        <p className="text-gray-500">The product or service detail page you requested does not exist or has been deleted.</p>
        <button onClick={() => router.back()} className="text-primary hover:text-primary-light font-bold">Go Back</button>
      </div>
    );
  }

  // Calculate review stars averages
  const ratingAverage = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const fee = item.price * 0.10;
  const totalAmount = item.price + fee;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <button onClick={() => router.back()} className="inline-flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Catalog
      </button>

      {/* Listing Details layout */}
      <div className="grid md:grid-cols-2 gap-8 bg-white border border-gray-200 p-6 sm:p-8 rounded-2xl shadow-sm">
        {/* Left Col: Visual */}
        {item.type === "PRODUCT" ? (
          <div className="relative h-72 md:h-full min-h-[250px] w-full bg-gray-100 rounded-xl overflow-hidden shadow-inner border border-gray-100">
            <Image
              src={item.imageUrl || ""}
              alt={item.title}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="h-full min-h-[250px] w-full bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl flex flex-col justify-center items-center p-8 text-center border border-green-100">
            <Calendar className="w-16 h-16 text-primary/80 mb-3" />
            <h4 className="font-bold text-lg text-primary">University Service Listing</h4>
            <p className="text-xs text-gray-500 mt-1">Book tutoring, prints, or laundry. Payments held in escrow until execution is complete.</p>
          </div>
        )}

        {/* Right Col: Metadata */}
        <div className="flex flex-col space-y-4">
          <div className="flex justify-between items-start">
            <span className="bg-green-100 border border-green-200 text-primary text-xs font-bold px-3 py-1 rounded-md">
              {item.category}
            </span>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">{item.type}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">{item.title}</h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{item.description}</p>
          
          <div className="py-3 border-t border-b border-gray-100 flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Escrow Price</p>
              <span className="text-3xl font-black text-gray-950">${item.price.toFixed(2)}</span>
            </div>
            
            {session?.user?.id === item.sellerId ? (
              <span className="bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold py-2 px-4 rounded-md">
                My Listing
              </span>
            ) : item.isAvailable ? (
              <button
                onClick={() => {
                  if (!session) router.push("/auth");
                  else setShowCheckoutModal(true);
                }}
                className="bg-primary hover:bg-primary-light text-white font-bold py-2.5 px-6 rounded-lg shadow-sm transition-all transform active:scale-95"
              >
                {item.type === "PRODUCT" ? "Secure Purchase" : "Book Service"}
              </button>
            ) : (
              <span className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold py-2 px-4 rounded-md">
                Unavailable
              </span>
            )}
          </div>

          {/* Seller / Trust details */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex justify-between items-center">
            <div className="space-y-1">
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Campus Vendor</p>
              <p className="text-sm font-bold text-gray-800 flex items-center gap-1">
                {item.sellerName}
                {item.sellerVerified && (
                  <span className="text-green-600" title="Verified Seller">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Vendor Rating</p>
              <div className="flex items-center gap-1 text-sm font-bold text-yellow-600">
                <Star className="w-4 h-4 fill-yellow-600 text-yellow-600" />
                <span>{ratingAverage || "5.0"}</span>
                <span className="text-xs text-gray-400 font-normal">({reviews.length} reviews)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="space-y-4">
        <h3 className="text-xl font-extrabold text-gray-900">Campus Reviews</h3>
        {reviews.length > 0 ? (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-800">{rev.reviewer.name}</span>
                  <div className="flex text-yellow-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-yellow-500 text-yellow-500" : "text-gray-200"}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600">{rev.comments}</p>
                <p className="text-[10px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 bg-white border border-gray-200 rounded-xl text-sm text-gray-500">
            No reviews submitted for this seller yet. Completed transaction buyers can write ratings!
          </div>
        )}
      </div>

      {/* CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowCheckoutModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 text-xl font-bold"
              disabled={checkoutLoading}
            >
              &times;
            </button>
            <h2 className="text-xl font-extrabold text-gray-900 mb-4 flex items-center gap-1.5">
              <ShoppingBag className="w-5 h-5 text-primary" /> Purchase Checkout
            </h2>

            {checkoutError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-xs font-semibold">
                {checkoutError}
              </div>
            )}

            {checkoutSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg mb-4 text-xs font-semibold flex items-center gap-1.5 animate-bounce">
                <Check className="w-4 h-4 text-green-600" />
                <span>{checkoutSuccess}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="bg-gray-50 p-4 border border-gray-200 rounded-xl space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Listing Subtotal:</span>
                  <span className="font-bold">${item.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Escrow Platform Fee (10%):</span>
                  <span className="font-bold">${fee.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between text-base font-extrabold text-gray-900">
                  <span>Total Escrow Amount:</span>
                  <span className="text-primary">${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 text-green-800 p-3.5 rounded-lg flex gap-2 text-xs leading-relaxed">
                <ShieldCheck className="w-5 h-5 flex-shrink-0 text-primary mt-0.5" />
                <p>
                  Your funds are frozen securely in the platform escrow pool. The seller is notified to drop off the item. Funds are only transferred after you confirm collection.
                </p>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCheckoutModal(false)}
                  disabled={checkoutLoading}
                  className="w-1/2 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCheckoutSubmit}
                  disabled={checkoutLoading}
                  className="w-1/2 btn-primary py-2 text-sm flex justify-center items-center"
                >
                  {checkoutLoading ? "Processing..." : "Place Escrow Order"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

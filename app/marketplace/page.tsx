// app/marketplace/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag, Wrench, ShieldCheck, X } from "lucide-react";

export default function MarketplacePage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("ALL"); // ALL, PRODUCT, SERVICE
  
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Categories list based on products & services supported
  const categories = [
    "All", "Books", "Hostel essentials", "Electronics", "Fashion", "Gadgets", 
    "Tutoring", "Laundry", "Coding help", "Photography", "Barbering"
  ];

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        // Fetch products and services in parallel
        const [prodRes, servRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/services")
        ]);

        const products = await prodRes.json();
        const services = await servRes.json();

        // Standardize items and merge
        const standardizedProducts = products.map((p: any) => ({
          ...p,
          type: "PRODUCT",
          sellerName: p.seller.name,
          sellerVerified: p.seller.isVerified,
          ownerId: p.sellerId
        }));

        const standardizedServices = services.map((s: any) => ({
          ...s,
          type: "SERVICE",
          sellerName: s.provider.name,
          sellerVerified: s.provider.isVerified,
          ownerId: s.providerId
        }));

        setListings([...standardizedProducts, ...standardizedServices]);
      } catch (error) {
        console.error("Failed to load listings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  // Filter listings based on user selection
  const filteredListings = listings.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
      
    const matchesCategory = 
      selectedCategory === "All" || item.category === selectedCategory;

    const matchesType = 
      selectedType === "ALL" || item.type === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Campus Catalog</h1>
        <p className="text-gray-500">Explore goods and services listed by verified students inside your university community.</p>
      </div>

      {/* Filters & Search Row */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search textbooks, fridge, laundry..."
            className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 pl-10 text-sm focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Type Filter */}
        <div className="flex bg-gray-100 p-1 rounded-lg w-full md:w-auto">
          <button
            onClick={() => setSelectedType("ALL")}
            className={`flex-1 md:flex-initial px-4 py-2 text-xs font-bold rounded-md transition-all ${
              selectedType === "ALL" ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            All Listings
          </button>
          <button
            onClick={() => setSelectedType("PRODUCT")}
            className={`flex-1 md:flex-initial px-4 py-2 text-xs font-bold rounded-md flex items-center justify-center gap-1 transition-all ${
              selectedType === "PRODUCT" ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Products
          </button>
          <button
            onClick={() => setSelectedType("SERVICE")}
            className={`flex-1 md:flex-initial px-4 py-2 text-xs font-bold rounded-md flex items-center justify-center gap-1 transition-all ${
              selectedType === "SERVICE" ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" /> Services
          </button>
        </div>
      </div>

      {/* Categories Horizontal scrolling */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors border ${
              selectedCategory === cat
                ? "bg-primary border-primary text-white"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid Content */}
      {loading ? (
        // Loading skeletons
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4 animate-pulse">
              <div className="bg-gray-200 h-40 w-full rounded-lg"></div>
              <div className="space-y-2">
                <div className="bg-gray-200 h-4 w-1/3 rounded"></div>
                <div className="bg-gray-200 h-6 w-2/3 rounded"></div>
                <div className="bg-gray-200 h-4 w-full rounded"></div>
                <div className="bg-gray-200 h-4 w-5/6 rounded"></div>
              </div>
              <div className="pt-3 border-t border-gray-100 flex justify-between">
                <div className="bg-gray-200 h-6 w-1/4 rounded"></div>
                <div className="bg-gray-200 h-8 w-1/4 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow relative"
            >
              {/* Product Visual */}
              {item.type === "PRODUCT" ? (
                <div className="relative h-48 w-full bg-gray-100">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
                    {item.category}
                  </span>
                </div>
              ) : (
                <div className="h-48 w-full bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col justify-center items-center p-6 border-b border-gray-100 relative">
                  <Wrench className="w-12 h-12 text-primary/80 mb-2" />
                  <span className="text-xs text-primary font-bold tracking-wide uppercase">Campus Service</span>
                  <span className="absolute top-3 left-3 bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
                    {item.category}
                  </span>
                </div>
              )}

              {/* Card Details */}
              <div className="p-5 flex flex-col flex-grow space-y-2">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span>by {item.sellerName}</span>
                  {item.sellerVerified && (
                    <span className="text-green-600 flex items-center" title="Verified Seller">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-gray-800 text-lg line-clamp-1">{item.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-3 flex-grow">{item.description}</p>
                
                <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Escrow Price</p>
                    <span className="text-xl font-extrabold text-gray-900">${item.price.toFixed(2)}</span>
                  </div>
                  <Link
                    href={`/product/${item.id}?type=${item.type.toLowerCase()}`}
                    className="bg-primary hover:bg-primary-light text-white text-xs font-bold py-2 px-4 rounded-md transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Listings Found</h3>
          <p className="text-gray-500 max-w-sm mx-auto mt-1">We couldn't find any items matching your filters. Try clearing search text or choosing other categories.</p>
        </div>
      )}
    </div>
  );
}

// app/page.tsx
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { ShieldCheck, Coins, School, ArrowRight, BookOpen, ShoppingCart, UserCheck, MessageSquare } from "lucide-react";

export const revalidate = 60; // Revalidate home page cache every minute

export default async function Home() {
  // Fetch a few featured products and services directly from DB
  const products = await db.product.findMany({
    take: 3,
    where: { isAvailable: true },
    include: { seller: { select: { name: true, isVerified: true } } }
  }).catch(() => []);

  const services = await db.service.findMany({
    take: 3,
    where: { isAvailable: true },
    include: { provider: { select: { name: true, isVerified: true } } }
  }).catch(() => []);

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative bg-gradient-to-br from-green-950 via-primary-dark to-green-900 text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-[size:20px_20px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-6 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-green-500/20 text-green-300 border border-green-500/30">
              <ShieldCheck className="w-4 h-4" /> Escrow Protected Transactions
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-none text-white">
              Buy, Sell, and Hire <br />
              <span className="text-primary-light">Safely on Campus</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-300 max-w-xl">
              Connect with verified students at your university. Buy textbook bundles, electronics, hostel gear, or book tutoring and laundry services with full buyer-seller protection.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <Link
                href="/marketplace"
                className="bg-primary hover:bg-primary-light text-white font-bold py-3 px-6 rounded-full inline-flex items-center gap-1 transition-colors"
              >
                Browse Marketplace <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/requests"
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold py-3 px-6 rounded-full inline-flex items-center gap-1 transition-colors"
              >
                View Needs Board
              </Link>
            </div>
          </div>
          <div className="hidden md:flex justify-center">
            <div className="relative w-80 h-80 bg-green-500/10 border border-white/10 rounded-3xl p-6 flex flex-col justify-center items-center shadow-2xl backdrop-blur-md">
              <ShieldCheck className="w-24 h-24 text-green-400 mb-4 animate-pulse" />
              <p className="text-xl font-bold text-white mb-2">Platform Escrow</p>
              <p className="text-sm text-gray-400 text-center">
                Funds are held securely and only released when the buyer confirms they received the order.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BADGE SECTION */}
      <section className="bg-white border-b border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center p-4">
              <div className="w-12 h-12 bg-green-50 text-primary rounded-full flex items-center justify-center mb-3">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-800">Verified Sellers</h3>
              <p className="text-sm text-gray-500 mt-1">Sellers register with university ID and campus email to prevent scams.</p>
            </div>
            <div className="flex flex-col items-center p-4">
              <div className="w-12 h-12 bg-green-50 text-primary rounded-full flex items-center justify-center mb-3">
                <Coins className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-800">Escrow Payments</h3>
              <p className="text-sm text-gray-500 mt-1">Funds locked in wallet and released only after delivery approval.</p>
            </div>
            <div className="flex flex-col items-center p-4">
              <div className="w-12 h-12 bg-green-50 text-primary rounded-full flex items-center justify-center mb-3">
                <School className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-800">Campus Focused</h3>
              <p className="text-sm text-gray-500 mt-1">Convenient pickup counter locations and student-friendly pricing.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS & SERVICES */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Products Row */}
          <div>
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-2xl font-extrabold text-gray-900">Featured Products</h2>
                <p className="text-sm text-gray-500">Hostel gear, textbooks, clothes and gadgets sold by verified students.</p>
              </div>
              <Link href="/marketplace?type=PRODUCT" className="text-primary hover:text-primary-light font-bold text-sm flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.length > 0 ? (
                products.map((item: any) => (
                  <div key={item.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                    <div className="relative h-48 w-full bg-gray-100 flex items-center justify-center">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-primary text-white text-xs font-bold px-2 py-1 rounded">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-5 flex flex-col flex-grow space-y-2">
                      <p className="text-xs text-gray-500">by {item.seller.name}</p>
                      <h3 className="font-bold text-gray-800 text-lg line-clamp-1">{item.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2 flex-grow">{item.description}</p>
                      <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                        <span className="text-xl font-extrabold text-gray-900">${item.price.toFixed(2)}</span>
                        <Link href={`/product/${item.id}?type=product`} className="text-xs bg-primary hover:bg-primary-light text-white font-bold py-1.5 px-3 rounded transition-colors">
                          Buy Now
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center text-gray-500 py-10 bg-white rounded-xl border border-gray-200 shadow-sm">
                  No products listed yet. Click Login to register as a seller!
                </div>
              )}
            </div>
          </div>

          {/* Services Row */}
          <div>
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-2xl font-extrabold text-gray-900">Popular Services</h2>
                <p className="text-sm text-gray-500">Tutoring, coding aid, laundry and deliveries executed by local students.</p>
              </div>
              <Link href="/marketplace?type=SERVICE" className="text-primary hover:text-primary-light font-bold text-sm flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.length > 0 ? (
                services.map((item: any) => (
                  <div key={item.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                    <div className="p-5 flex flex-col flex-grow space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="bg-green-100 text-primary text-xs font-bold px-2 py-1 rounded">
                          {item.category}
                        </span>
                        <span className="text-xs text-gray-500">by {item.provider.name}</span>
                      </div>
                      <h3 className="font-bold text-gray-800 text-lg line-clamp-1">{item.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-3 flex-grow">{item.description}</p>
                      <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                        <span className="text-xl font-extrabold text-gray-900">${item.price.toFixed(2)}</span>
                        <Link href={`/product/${item.id}?type=service`} className="text-xs bg-primary hover:bg-primary-light text-white font-bold py-1.5 px-3 rounded transition-colors">
                          Book Service
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center text-gray-500 py-10 bg-white rounded-xl border border-gray-200 shadow-sm">
                  No services listed yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="py-16 bg-white border-t border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-3xl font-extrabold text-gray-900">How CampusMarket Works</h2>
            <p className="text-sm text-gray-500 mt-2">A secure escrow workflow designed specifically to prevent student scams.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="relative p-5 text-center">
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">1</div>
              <h4 className="font-bold text-gray-800">Browse & Buy</h4>
              <p className="text-xs text-gray-500 mt-1">Select a product or service. Your balance is locked securely in our digital escrow pool.</p>
            </div>
            <div className="relative p-5 text-center">
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">2</div>
              <h4 className="font-bold text-gray-800">Chat & Coordinate</h4>
              <p className="text-xs text-gray-500 mt-1">A private chat room opens for you to arrange drop-off locations with the vendor.</p>
            </div>
            <div className="relative p-5 text-center">
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">3</div>
              <h4 className="font-bold text-gray-800">Deliver to Pick-up</h4>
              <p className="text-xs text-gray-500 mt-1">The seller delivers the goods or meets at the designated pickup desk.</p>
            </div>
            <div className="relative p-5 text-center">
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">4</div>
              <h4 className="font-bold text-gray-800">Confirm & Release</h4>
              <p className="text-xs text-gray-500 mt-1">Upon checking the goods, click "Confirm Collection" to release the funds to the seller.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION */}
      <section className="py-20 bg-green-50">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Ready to Earn Money on Campus?
          </h2>
          <p className="text-base text-gray-600 max-w-xl mx-auto">
            Become a verified seller, upload your unused textbooks, sell hostel packages, or offer specialized campus services. Sign up now and complete seller verification.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/auth?tab=register"
              className="bg-primary hover:bg-primary-light text-white font-bold py-3 px-8 rounded-full shadow transition-colors"
            >
              Sign Up As Seller
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

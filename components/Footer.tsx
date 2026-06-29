// components/Footer.tsx
import Link from "next/link";
import Image from "next/image";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300 border-t border-gray-800">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-4 xl:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <Image 
                src="/brand.png" 
                alt="CampusMarket Logo" 
                width={35} 
                height={35} 
                className="object-contain filter invert"
              />
              <span className="text-lg font-bold text-white tracking-tight">
                Campus<span className="text-primary-light">Market</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 max-w-sm">
              The most trusted, verified, and secure student-to-student e-commerce and services platform for university campuses.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-2">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wider uppercase">Platform</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>
                    <Link href="/marketplace" className="hover:text-white transition-colors">Marketplace</Link>
                  </li>
                  <li>
                    <Link href="/requests" className="hover:text-white transition-colors">Needs Board</Link>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-bold text-white tracking-wider uppercase">Trust & Security</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>
                    <span className="text-gray-400">Escrow Protected</span>
                  </li>
                  <li>
                    <span className="text-gray-400">Manual Verification</span>
                  </li>
                  <li>
                    <span className="text-gray-400">Campus Delivery Desk</span>
                  </li>
                </ul>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wider uppercase">Contact</h3>
              <p className="mt-4 text-sm text-gray-400">
                Have questions or need support? Contact the campus moderators.
              </p>
              <p className="mt-2 text-sm font-semibold text-white">support@university.edu</p>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-800 pt-8 flex flex-col md:flex-row md:justify-between md:items-center">
          <p className="text-xs text-gray-500">
            &copy; 2026 CampusMarket. Created in accordance with the Master Plan. All rights reserved.
          </p>
          <div className="mt-4 md:mt-0 flex gap-4 text-xs text-gray-500">
            <span>Vercel Optimized Static Build</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

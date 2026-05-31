"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { selectCartSummary, useCartStore } from "@/store/cart-store";
import { BottomNav } from "./mobile-food-app";

export function SafeImage({ src, alt, fill, className, ...props }: any) {
  const [error, setError] = React.useState(false);
  
  if (error || !src) {
    return (
      <div className={cn("bg-gradient-to-tr from-slate-100 to-slate-200 flex items-center justify-center text-slate-400 select-none font-black text-[14px] w-full h-full relative", className)}>
        <span>🍽️</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt || "Image"}
      fill={fill}
      className={className}
      onError={() => setError(true)}
      {...props}
    />
  );
}

export function PageWrapper({
  children,
  activeTab,
  showBottomNav = true,
  showCartBar = true,
}: {
  children: React.ReactNode;
  activeTab?: "home" | "profile" | "money" | "search" | "search_results" | "restaurant";
  showBottomNav?: boolean;
  showCartBar?: boolean;
}) {
  const router = useRouter();
  const lines = useCartStore((state) => state.lines);
  const clear = useCartStore((state) => state.clear);
  const summary = useMemo(() => selectCartSummary(lines), [lines]);

  return (
    <main className="min-h-screen w-full bg-[#f4f4f6] text-foreground">
      {/* Viewport container */}
      <div className="relative w-full max-w-[430px] mx-auto min-h-screen bg-background text-foreground flex flex-col shadow-sm">
        
        {/* Scrollable page body */}
        <div className={cn("flex-grow bg-[#f4f4f6] flex flex-col w-full", showBottomNav && activeTab && "pb-[80px]")}>
          {children}
        </div>

        {/* Global Floating Cart Sticky Bar (shows if items are present, unless overridden) */}
        {showCartBar && summary.itemCount > 0 && (
          <div className="fixed bottom-[82px] left-1/2 z-40 -translate-x-1/2 w-[92%] max-w-[396px] bg-white rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-slate-100 p-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative w-9 h-9 rounded-full overflow-hidden border border-slate-100 shrink-0">
                <SafeImage
                  src={lines[0]?.item.image || "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=80&q=80"}
                  alt="food thumbnail"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="text-left">
                <h4 className="text-[12px] font-extrabold text-slate-800 leading-tight truncate max-w-[130px]">
                  {lines[0]?.restaurantName || "Hotel Woods Inn"}
                </h4>
                <button
                  onClick={() => router.push(`/restaurant?id=${lines[0]?.restaurantId}`)}
                  className="text-[10px] font-extrabold text-[#ff6600] flex items-center gap-0.5 mt-0.5 hover:underline"
                >
                  View Menu <ChevronRight className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push("/checkout")}
                className="bg-[#ff6600] hover:bg-[#e65c00] text-white px-3 py-1.5 rounded-xl text-[12px] font-extrabold flex items-center gap-2 shadow-sm transition-colors"
              >
                <span>View Cart</span>
                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
                  {summary.itemCount} {summary.itemCount === 1 ? "item" : "items"}
                </span>
              </button>
              <button
                onClick={clear}
                className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-400 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Global Bottom Navigation */}
        {showBottomNav && activeTab && (
          <BottomNav
            activeTab={activeTab}
            onHome={() => router.push("/home")}
            onMoney={() => router.push("/money")}
            onProfile={() => router.push("/profile")}
          />
        )}
      </div>
    </main>
  );
}

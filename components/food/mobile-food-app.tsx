"use client";

import Image from "next/image";
import {
  ArrowLeft,
  Bell,
  Bike,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Heart,
  Home,
  Leaf,
  MapPin,
  Mic,
  Minus,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  TicketPercent,
  UserRound,
  Wallet,
  X,
  Share2,
  Bookmark,
  CheckCircle2,
  FileText,
  Dot
} from "lucide-react";
import { useMemo, useState, useRef, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  categories,
  cuisineTabs,
  filters,
  profileSections,
  restaurants,
  type MenuItem,
  type Restaurant
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { selectCartSummary, useCartStore } from "@/store/cart-store";

export function SafeImage({ src, alt, fill, className, ...props }: any) {
  const [error, setError] = useState(false);
  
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

type View = "login" | "otp" | "home" | "search" | "search_results" | "restaurant" | "checkout" | "profile" | "money" | "order_confirmed";

function money(value: number) {
  return value % 1 === 0 ? `₹${value}` : `₹${value.toFixed(2)}`;
}

export function MobileFoodApp() {
  const [view, setView] = useState<View>("home");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant>(restaurants[0]);
  const [vegMode, setVegMode] = useState(false);
  const [donationAmount, setDonationAmount] = useState<number | null>(15); // Default 1 meal = 15

  const lines = useCartStore((state) => state.lines);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const clear = useCartStore((state) => state.clear);
  const summary = useMemo(() => selectCartSummary(lines), [lines]);
  const quantities = Object.fromEntries(lines.map((line) => [line.item.id, line.quantity]));

  const openRestaurant = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setView("restaurant");
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQuery(query);
    setView("search_results");
  };

  // Filter restaurants based on vegMode and search query
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const matchesVeg = !vegMode || r.pureVeg;
      const matchesSearch =
        !searchQuery ||
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.menu.some((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesVeg && matchesSearch;
    });
  }, [vegMode, searchQuery]);

  return (
    <main className="min-h-screen w-full bg-[#f4f4f6] text-foreground">
      {/* Container that centers on desktop but expands on mobile */}
      <div className="relative w-full max-w-[430px] mx-auto min-h-screen bg-background text-foreground flex flex-col shadow-sm">
        
        {/* Inner Screen Content - Scrollable area */}
        <div className={cn("flex-1 bg-[#f4f4f6] flex flex-col", view !== "login" && view !== "otp" && "pb-[80px]")}>
          
          {view === "login" && (
            <LoginScreen
              onContinue={(phone) => {
                setPhoneNumber(phone);
                setView("otp");
              }}
              onSkip={() => setView("home")}
            />
          )}

          {view === "otp" && (
            <OtpScreen
              phoneNumber={phoneNumber}
              onBack={() => setView("login")}
              onSkip={() => setView("home")}
              onVerifySuccess={() => setView("home")}
            />
          )}

          {view === "home" && (
            <HomeScreen
              vegMode={vegMode}
              setVegMode={setVegMode}
              onSearch={() => setView("search")}
              onProfile={() => setView("profile")}
              onMoney={() => setView("money")}
              onRestaurant={openRestaurant}
              restaurants={filteredRestaurants}
            />
          )}

          {view === "search" && (
            <SearchScreen
              onBack={() => setView("home")}
              onSearchSubmit={handleSearchSubmit}
              onRestaurant={openRestaurant}
            />
          )}

          {view === "search_results" && (
            <SearchResultsScreen
              searchQuery={searchQuery}
              vegMode={vegMode}
              setVegMode={setVegMode}
              onBack={() => setView("home")}
              onSearchClick={() => setView("search")}
              onRestaurant={openRestaurant}
              restaurants={filteredRestaurants}
            />
          )}

          {view === "restaurant" && (
            <RestaurantScreen
              restaurant={selectedRestaurant}
              quantities={quantities}
              onBack={() => setView("home")}
              onAdd={(item) => addItem(selectedRestaurant, item)}
              onRemove={removeItem}
              onCheckout={() => setView("checkout")}
            />
          )}

          {view === "checkout" && (
            <CheckoutScreen
              onBack={() => setView("restaurant")}
              onClear={() => {
                setView("order_confirmed");
              }}
              onAddMoney={() => setView("money")}
              lines={lines}
              addItem={addItem}
              removeItem={removeItem}
              donationAmount={donationAmount}
              setDonationAmount={setDonationAmount}
            />
          )}

          {view === "order_confirmed" && (
            <OrderConfirmedScreen
              onContinue={() => {
                clear();
                setView("home");
              }}
            />
          )}

          {view === "profile" && (
            <ProfileScreen
              onBack={() => setView("home")}
              onMoney={() => setView("money")}
              vegMode={vegMode}
              setVegMode={setVegMode}
            />
          )}

          {view === "money" && (
            <MoneyScreen onBack={() => setView("profile")} />
          )}

        </div>

        {/* Global Floating Cart Sticky Bar (shows above BottomNav, not on Checkout screen) */}
        {summary.itemCount > 0 && view !== "checkout" && view !== "login" && view !== "otp" && view !== "order_confirmed" && (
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
                  onClick={() => setView("restaurant")}
                  className="text-[10px] font-extrabold text-[#ff6600] flex items-center gap-0.5 mt-0.5 hover:underline"
                >
                  View Menu <ChevronRight className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView("checkout")}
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

        {/* Global Bottom Navigation (hidden on checkout screen) */}
        {view !== "checkout" && view !== "login" && view !== "otp" && view !== "order_confirmed" && (
          <BottomNav
            activeTab={view as any}
            onHome={() => setView("home")}
            onMoney={() => {
              setView("profile");
              setTimeout(() => setView("money"), 50);
            }}
            onProfile={() => setView("profile")}
          />
        )}

      </div>
    </main>
  );
}

/* ==========================================================================
   Bottom Nav Component (Image 1 glassy capsule pill)
   ========================================================================== */
export function BottomNav({
  activeTab,
  onHome,
  onMoney,
  onProfile
}: {
  activeTab: "home" | "profile" | "money" | "search" | "search_results" | "restaurant";
  onHome: () => void;
  onMoney: () => void;
  onProfile: () => void;
}) {
  const isHomeSelected = activeTab === "home" || activeTab === "search" || activeTab === "search_results" || activeTab === "restaurant";
  const isMoneySelected = activeTab === "money";
  const isProfileSelected = activeTab === "profile" || activeTab === "money";

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-[340px] h-[54px] bg-white/90 backdrop-blur-md border border-slate-200/50 rounded-full flex items-center justify-around px-2 py-1.5 z-40 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
      {/* Dining Tab */}
      <button
        onClick={onHome}
        className={cn(
          "transition-all duration-200 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px]",
          isHomeSelected 
            ? "bg-[#fff3e0] border border-orange-100 text-[#ff6600] font-black" 
            : "text-slate-500 hover:text-slate-700 font-bold"
        )}
      >
        <Home className="w-4 h-4 shrink-0" />
        <span>Dining</span>
      </button>

      {/* Under ₹250 Tab */}
      <button
        onClick={onHome}
        className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-slate-500 hover:text-slate-700 text-[11px] font-bold"
      >
        <div className="w-4 h-4 rounded-md border border-slate-400 flex items-center justify-center text-[9px] font-black shrink-0">
          %
        </div>
        <span>Under ₹250</span>
      </button>

      {/* History Tab */}
      <button
        onClick={onProfile}
        className={cn(
          "transition-all duration-200 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px]",
          isProfileSelected 
            ? "bg-[#fff3e0] border border-orange-100 text-[#ff6600] font-black" 
            : "text-slate-500 hover:text-slate-700 font-bold"
        )}
      >
        <ShoppingBag className="w-4 h-4 shrink-0" />
        <span>History</span>
      </button>
    </nav>
  );
}


/* ==========================================================================
   Restaurant Large Card Component (Image 4)
   ========================================================================== */
function RestaurantLargeCard({
  restaurant,
  onSelect
}: {
  restaurant: Restaurant;
  onSelect: () => void;
}) {
  const hasSplit = !!restaurant.image2;
  return (
    <div
      onClick={onSelect}
      className="bg-white rounded-3xl overflow-hidden shadow-xs cursor-pointer border border-slate-100 flex flex-col group transform hover:scale-[1.01] transition-transform duration-200"
    >
      {/* Images Container */}
      <div className="relative aspect-[16/9] w-full bg-slate-50 overflow-hidden flex divide-x-2 divide-white">
        {hasSplit ? (
          <>
            <div className="relative flex-1 h-full">
              <SafeImage src={restaurant.image} alt={restaurant.name} fill className="object-cover" />
            </div>
            <div className="relative flex-1 h-full">
              <SafeImage src={restaurant.image2!} alt={restaurant.name} fill className="object-cover" />
            </div>
          </>
        ) : (
          <div className="relative w-full h-full">
            <SafeImage src={restaurant.image} alt={restaurant.name} fill className="object-cover" />
          </div>
        )}

        {/* Bookmark overlay top-right */}
        <button 
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/35 backdrop-blur-xs flex items-center justify-center text-white hover:bg-black/50 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            // Handle bookmark
          }}
        >
          <Bookmark className="w-4 h-4" />
        </button>

        {/* Dine-in & Pickup tags */}
        <div className="absolute bottom-3 left-3 bg-emerald-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded shadow-xs">
          Dine-in & Pickup
        </div>

        {/* Carousel Dots indicators */}
        <div className="absolute bottom-3 right-3 flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-white/50"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-white/50"></span>
        </div>
      </div>

      {/* Detailed card descriptions */}
      <div className="p-4 text-left flex flex-col gap-1.5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[15px] font-extrabold text-slate-800 leading-tight">
              {restaurant.name}
            </h3>
            <p className="text-[11px] font-bold text-slate-400 mt-0.5">
              {restaurant.cuisine}
            </p>
          </div>
          {/* Rating badge */}
          <div className="bg-[#24963f] text-white text-[11px] font-black px-2 py-0.8 rounded-lg flex items-center gap-0.5 shadow-xs shrink-0">
            <span>{restaurant.rating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-current" />
          </div>
        </div>

        {/* Locality and offer lines */}
        <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-500 border-t border-slate-50 pt-2">
          <span className="flex items-center gap-0.5"><Clock className="w-3.5 h-3.5 text-slate-400" /> {restaurant.time}</span>
          <span>•</span>
          <span className="text-emerald-600">Dine-in & Pickup</span>
        </div>

        {/* Offer tag */}
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#4267b2] mt-0.5">
          <TicketPercent className="w-4 h-4 shrink-0" />
          <span>{restaurant.offer}</span>
        </div>

        {/* Pure Veg Badge bottom */}
        {restaurant.pureVeg && (
          <div className="mt-2.5 inline-flex items-center gap-1 bg-green-50 border border-green-100 rounded-lg px-2 py-0.8 text-[9px] font-extrabold text-[#24963f] w-fit">
            <Leaf className="w-3 h-3 shrink-0" />
            <span>Pure Veg restaurant</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   Home Screen Component (Image 1)
   ========================================================================== */
export function HomeScreen({
  vegMode,
  setVegMode,
  onSearch,
  onProfile,
  onMoney,
  onRestaurant,
  restaurants
}: {
  vegMode: boolean;
  setVegMode: (v: boolean) => void;
  onSearch: () => void;
  onProfile: () => void;
  onMoney: () => void;
  onRestaurant: (restaurant: Restaurant) => void;
  restaurants: Restaurant[];
}) {
  return (
    <div className="w-full bg-white flex flex-col">
      {/* Header (Image 1) */}
      <header className="px-4 pt-3 pb-2 bg-white flex flex-col gap-2">
        <div className="flex items-center justify-between">
          {/* Brand Logo & Context */}
          <div className="flex items-center gap-2">
            <div className="bg-[#ff6600] px-3 py-1 rounded-lg transform -skew-x-6 shadow-sm flex items-center justify-center shrink-0">
              <span className="text-[14px] font-black italic tracking-tighter uppercase text-white leading-none font-sans">
                gcf
              </span>
            </div>
            <div className="flex flex-col text-left leading-none">
              <span className="text-[13px] font-black text-slate-800 uppercase tracking-wide leading-tight">
                Dining App
              </span>
              <span className="text-[9px] font-bold text-slate-400 mt-0.5">
                Tech Park Cafeterias
              </span>
            </div>
          </div>

          {/* Badges container */}
          <div className="flex items-center gap-2">
            {/* GCF Gold badge */}
            <div className="border border-[#d4af37] bg-white rounded-xl px-2 py-0.5 flex items-center gap-1 shadow-xs cursor-pointer hover:bg-slate-50">
              <span className="w-3.5 h-3.5 bg-[#d4af37] text-white rounded-full flex items-center justify-center font-bold text-[8px] pt-[1px] shrink-0">
                ★
              </span>
              <div className="flex flex-col items-start leading-none text-left">
                <span className="text-[7px] font-extrabold text-[#d4af37]">GOLD</span>
                <span className="text-[9px] font-black text-slate-800">₹1</span>
              </div>
            </div>

            {/* Wallet Icon */}
            <button
              onClick={onMoney}
              className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50"
            >
              <Wallet className="w-4 h-4" />
            </button>

            {/* User Profile avatar */}
            <button
              onClick={onProfile}
              className="w-8 h-8 rounded-full bg-[#e8f0fe] border border-blue-100 flex items-center justify-center text-blue-600 font-extrabold text-[14px]"
            >
              A
            </button>
          </div>
        </div>

        {/* Search bar & Veg Mode toggle */}
        <div className="flex items-center gap-3 mt-1.5">
          {/* Search container */}
          <div
            onClick={onSearch}
            className="flex-1 h-11 bg-white border border-slate-200 rounded-2xl shadow-sm px-3 flex items-center gap-2.5 cursor-pointer hover:border-slate-300"
          >
            <Search className="w-4.5 h-4.5 text-[#ff6600]" />
            <span className="flex-1 text-[13px] font-semibold text-slate-400">
              Search "workout diet"
            </span>
            <div className="w-[1px] h-4 bg-slate-200"></div>
            <Mic className="w-4.5 h-4.5 text-[#ff6600]" />
          </div>

          {/* Veg Mode switch */}
          <div className="flex flex-col items-center leading-none">
            <span className="text-[8px] font-black text-slate-400 mb-0.5 tracking-wider">VEG MODE</span>
            <button
              onClick={() => setVegMode(!vegMode)}
              className={cn(
                "w-9 h-5 rounded-full p-[2px] transition-colors relative duration-200",
                vegMode ? "bg-[#24963f]" : "bg-slate-200"
              )}
            >
              <div
                className={cn(
                  "w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-200 transform",
                  vegMode ? "translate-x-4" : "translate-x-0"
                )}
              ></div>
            </button>
          </div>
        </div>
      </header>

      {/* Main content scroll container */}
      <div className="flex-1 bg-[#f4f4f6] px-4 pt-3 space-y-4">
        {/* Banner (GPL Hand Cricket) */}
        <div className="relative w-full aspect-[16/9] bg-gradient-to-br from-[#12a6e9] to-[#046ca9] rounded-3xl overflow-hidden shadow-sm flex flex-col items-center justify-between p-3">
          {/* BHIM banner overlay */}
          <div className="absolute top-2 w-[42px] h-[16px] bg-white rounded flex items-center justify-center p-[2px] shadow-xs">
            <span className="text-[7px] font-black tracking-tighter text-blue-900 leading-none">
              BHIM<span className="text-orange-500 font-extrabold">▶</span>
            </span>
          </div>

          {/* Cartoon hands background & burst */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15)_0%,transparent_70%)] flex items-center justify-between px-4">
            {/* Blue Hand (2 gesture) */}
            <div className="w-20 h-20 relative transform -rotate-12 translate-y-3 opacity-90 animate-bounce">
              <span className="text-[44px] select-none">✌️</span>
            </div>
            {/* Red Hand (thumbs up) */}
            <div className="w-20 h-20 relative transform rotate-12 translate-y-3 opacity-90 animate-bounce delay-150">
              <span className="text-[44px] select-none">👍</span>
            </div>
          </div>

          {/* Banner content */}
          <div className="mt-8 flex flex-col items-center text-center z-10">
            <h3 className="text-white text-[15px] font-black tracking-wide leading-none uppercase drop-shadow-sm">
              GPL
            </h3>
            <h2 className="text-white text-[18px] font-black leading-tight drop-shadow-sm uppercase">
              Hand Cricket
            </h2>
          </div>

          <button className="bg-white hover:bg-slate-50 text-slate-800 border-2 border-red-500 text-[11px] font-extrabold px-6 py-1.5 rounded-full shadow-[0_4px_0_#ff6600] hover:translate-y-[1px] hover:shadow-[0_3px_0_#ff6600] active:translate-y-[4px] active:shadow-none transition-all z-10">
            PLAY & WIN
          </button>
        </div>

        {/* Categories Circle list */}
        <div className="bg-white rounded-2xl p-3 shadow-xs">
          <div className="flex items-center gap-4 overflow-x-auto hide-scrollbar pb-1">
            {categories.map((c) => (
              <button
                key={c.name}
                onClick={onSearch}
                className="flex flex-col items-center gap-1.5 shrink-0 focus:outline-none"
              >
                <div className="relative w-14 h-14 rounded-full overflow-hidden border border-slate-100 bg-slate-50 shadow-xs">
                  <SafeImage src={c.image} alt={c.name} fill className="object-cover" />
                </div>
                <span className="text-[11px] font-bold text-slate-600 truncate max-w-[64px]">
                  {c.name}
                </span>
                {c.name === "All" && <div className="w-6 h-[3px] bg-[#ff6600] rounded-full"></div>}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Quick Filters */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar py-0.5">
          <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 flex items-center gap-1 shrink-0 shadow-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Filters <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
          <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 shrink-0 shadow-xs">
            Under ₹150
          </button>
          <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 flex items-center gap-0.5 shrink-0 shadow-xs">
            Schedule <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
          <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 shrink-0 shadow-xs">
            Rating 4.0+
          </button>
        </div>

        {/* Recommended for You Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">
              RECOMMENDED FOR YOU
            </h3>
            <MoreHorizontal className="w-4 h-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {restaurants.slice(0, 3).map((r) => (
              <div
                key={r.id}
                onClick={() => onRestaurant(r)}
                className="bg-white rounded-2xl overflow-hidden shadow-xs cursor-pointer border border-slate-50 flex flex-col group transform hover:scale-[1.01] transition-transform duration-200"
              >
                {/* Image block */}
                <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  <SafeImage src={r.image} alt={r.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  
                  {/* Offer tag top-left */}
                  <div className="absolute top-2 left-2 bg-black/75 backdrop-blur-xs text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                    {r.offer}
                  </div>

                  {/* Rating bottom-left */}
                  <div className="absolute bottom-2 left-2 bg-[#24963f] text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                    <span>{r.rating.toFixed(1)}</span>
                    <Star className="w-2.5 h-2.5 fill-current" />
                  </div>
                </div>

                {/* Text details */}
                <div className="p-2 text-left flex flex-col">
                  <h4 className="text-[12px] font-extrabold text-slate-800 truncate leading-tight">
                    {r.name}
                  </h4>
                  <span className="text-[9px] font-bold text-slate-400 mt-0.5 leading-none">
                    {r.time} • Dine-in & Pickup
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Large cards list below recommended grid (Image 4) */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">
              8 RESTAURANTS DELIVERING TO YOU
            </h3>
            <MoreHorizontal className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-[10px] font-bold text-slate-400 block -mt-2">Featured</span>

          <div className="space-y-4">
            {restaurants.map((r) => (
              <RestaurantLargeCard
                key={r.id}
                restaurant={r}
                onSelect={() => onRestaurant(r)}
              />
            ))}
          </div>
        </div>

        {/* Extra spacer bottom */}
        <div className="h-6"></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Search Screen Component (Image 9)
   ========================================================================== */
export function SearchScreen({
  onBack,
  onSearchSubmit,
  onRestaurant
}: {
  onBack: () => void;
  onSearchSubmit: (query: string) => void;
  onRestaurant: (restaurant: Restaurant) => void;
}) {
  const [val, setVal] = useState("");

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && val.trim()) {
      onSearchSubmit(val);
    }
  };

  const suggestions = ["Light meals", "Need coffee ASAP", "Breakfast in bed"];

  return (
    <div className="w-full min-h-full bg-white flex flex-col p-4 text-left">
      {/* Header search bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 h-11 bg-white border border-slate-200 rounded-2xl shadow-sm px-3 flex items-center gap-2 hover:border-slate-300">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            autoFocus
            type="text"
            placeholder="Search..."
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={handleKeyPress}
            className="flex-1 bg-transparent text-[13px] font-semibold outline-none text-slate-800 placeholder-slate-400"
          />
          {val && (
            <button onClick={() => setVal("")} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
          <div className="w-[1px] h-4 bg-slate-200"></div>
          <Mic className="w-4.5 h-4.5 text-slate-400" />
        </div>
      </div>

      {/* Think it, search it */}
      <div className="mt-5">
        <span className="handwritten text-[28px] text-[#ff6600] font-bold">
          Think it, search it
        </span>
      </div>

      {/* Bubble Suggestions horizontal list */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar mt-2 pb-1">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => {
              setVal(s);
              onSearchSubmit(s);
            }}
            className="bg-white border border-orange-100 hover:border-orange-300 rounded-full px-3 py-1.5 text-[11px] font-bold text-slate-600 flex items-center gap-1 shrink-0 shadow-xs"
          >
            <span className="text-[#ff6600] text-[12px]">✦</span> {s}
          </button>
        ))}
      </div>

      {/* What's on your mind? */}
      <div className="mt-8">
        <h3 className="text-[11px] font-black text-slate-500 tracking-wider uppercase mb-4">
          WHAT'S ON YOUR MIND?
        </h3>
        
        <div className="grid grid-cols-3 gap-y-6 gap-x-4">
          {categories.map((c) => (
            <button
              key={c.name}
              onClick={() => {
                setVal(c.name);
                onSearchSubmit(c.name);
              }}
              className="flex flex-col items-center text-center focus:outline-none"
            >
              <div className="relative w-16 h-16 rounded-full overflow-hidden border border-slate-100 bg-slate-50 shadow-sm">
                <SafeImage src={c.image} alt={c.name} fill className="object-cover" />
              </div>
              <span className="mt-1.5 text-[11px] font-bold text-slate-700 leading-snug truncate max-w-[80px]">
                {c.name}
              </span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}

/* ==========================================================================
   Search Results View (Image 4)
   ========================================================================== */
export function SearchResultsScreen({
  searchQuery,
  vegMode,
  setVegMode,
  onBack,
  onSearchClick,
  onRestaurant,
  restaurants
}: {
  searchQuery: string;
  vegMode: boolean;
  setVegMode: (v: boolean) => void;
  onBack: () => void;
  onSearchClick: () => void;
  onRestaurant: (restaurant: Restaurant) => void;
  restaurants: Restaurant[];
}) {
  return (
    <div className="w-full bg-[#f4f4f6] flex flex-col">
      {/* Header (similar to Search screen but showing active search) */}
      <header className="px-4 pt-3 pb-2 bg-white flex flex-col gap-2 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div
            onClick={onSearchClick}
            className="flex-1 h-11 bg-white border border-slate-200 rounded-2xl px-3 flex items-center gap-2.5 cursor-pointer hover:border-slate-300"
          >
            <Search className="w-4 h-4 text-[#ff6600]" />
            <span className="flex-1 text-[13px] font-semibold text-slate-700">
              {searchQuery || "Restaurant name or a dish..."}
            </span>
            <div className="w-[1px] h-4 bg-slate-200"></div>
            <Mic className="w-4.5 h-4.5 text-[#ff6600]" />
          </div>

          {/* Veg mode toggle */}
          <div className="flex flex-col items-center leading-none shrink-0">
            <span className="text-[8px] font-black text-slate-400 mb-0.5 tracking-wider">VEG MODE</span>
            <button
              onClick={() => setVegMode(!vegMode)}
              className={cn(
                "w-9 h-5 rounded-full p-[2px] transition-colors relative duration-200",
                vegMode ? "bg-[#24963f]" : "bg-slate-200"
              )}
            >
              <div
                className={cn(
                  "w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-200 transform",
                  vegMode ? "translate-x-4" : "translate-x-0"
                )}
              ></div>
            </button>
          </div>
        </div>

        {/* Carousel category tabs inside results */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar py-1">
          {cuisineTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => onSearchClick()}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1 text-[11px] font-extrabold transition-colors",
                tab === "All" ? "bg-[#ff6600] text-white border-transparent" : "bg-white border-slate-200 text-slate-600"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* Restaurants List */}
      <div className="p-4 space-y-4">
        <div className="text-left">
          <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">
            {restaurants.length} RESTAURANTS DELIVERING TO YOU
          </h2>
          <span className="text-[10px] font-bold text-slate-400 mt-0.5 block">Featured</span>
        </div>

        {restaurants.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-xs border border-slate-100">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-[13px] font-bold text-slate-500">No restaurants match your filters.</p>
          </div>
        ) : (
          restaurants.map((r) => (
            <RestaurantLargeCard
              key={r.id}
              restaurant={r}
              onSelect={() => onRestaurant(r)}
            />
          ))
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   Restaurant Details Screen (Image 2 & 3)
   ========================================================================== */
export function RestaurantScreen({
  restaurant,
  quantities,
  onBack,
  onAdd,
  onRemove,
  onCheckout
}: {
  restaurant: Restaurant;
  quantities: Record<string, number>;
  onBack: () => void;
  onAdd: (item: MenuItem) => void;
  onRemove: (itemId: string) => void;
  onCheckout: () => void;
}) {
  const [collapsedRecommended, setCollapsedRecommended] = useState(false);

  // Check if any item from this restaurant is in the cart
  const itemInCart = Object.values(quantities).some(Boolean);

  return (
    <div className="w-full bg-[#f4f4f6] flex flex-col text-left">
      {/* Cover / Header Section */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between shadow-xs">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {/* Pill Search Button */}
          <button className="h-9 px-3 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center gap-1.5 text-[12px] font-extrabold shadow-inner">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>Search</span>
          </button>
          
          <button className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Info card box */}
      <div className="mx-4 mt-3 bg-white rounded-3xl p-4 shadow-xs border border-slate-100 flex flex-col gap-2.5">
        {/* Veg badge row */}
        <div className="flex items-center gap-1.5 bg-[#24963f]/10 border border-[#24963f]/20 rounded-lg px-2.5 py-0.5 text-[10px] font-extrabold text-[#24963f] w-fit">
          <Leaf className="w-3.5 h-3.5 shrink-0" />
          <span>Pure Veg</span>
        </div>

        {/* Restaurant Title & rating grid */}
        <div className="flex items-start justify-between gap-2 mt-1">
          <div className="flex-1">
            <h1 className="text-[19px] font-black text-slate-800 flex items-center gap-1.5 leading-tight">
              {restaurant.name}
              <span className="w-4.5 h-4.5 bg-slate-100 rounded-full flex items-center justify-center text-[10px] text-slate-500 font-extrabold cursor-pointer">
                i
              </span>
            </h1>
            <p className="text-[11px] font-bold text-slate-400 mt-0.5">
              {restaurant.cuisine}
            </p>
          </div>
          
          {/* Rating box right */}
          <div className="flex flex-col items-center shrink-0">
            <div className="bg-[#24963f] text-white text-[12px] font-black px-2 py-0.8 rounded-lg flex items-center gap-0.5 shadow-xs">
              <span>{restaurant.rating.toFixed(1)}</span>
              <Star className="w-3 h-3 fill-current" />
            </div>
            <span className="text-[9px] font-bold text-slate-400 mt-1 border-b border-dashed border-slate-300 pb-[1px] leading-none">
              {restaurant.ratingCount}
            </span>
          </div>
        </div>

        {/* Info Rows */}
        <div className="border-t border-slate-50 pt-2.5 flex flex-col gap-1 text-[11px] font-extrabold text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] shrink-0">🏢</span>
            <span>{restaurant.locality} • Counter Pickup</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{restaurant.time} • Schedule for later</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
          </div>
        </div>

        {/* Delivery / packaging checkmarks */}
        <div className="flex flex-wrap gap-2 text-[9px] font-black text-[#24963f] mt-1.5">
          <span className="bg-green-50 border border-green-100 px-2 py-0.8 rounded-md flex items-center gap-0.8">
            ✔ No packaging charges
          </span>
          <span className="bg-green-50 border border-green-100 px-2 py-0.8 rounded-md flex items-center gap-0.8">
            ✔ On-time preparation
          </span>
        </div>

        {/* Offers lists inside card */}
        <div className="relative mt-2 border-t border-slate-100 pt-3 flex items-center justify-between">
          <div className="flex gap-2 overflow-x-auto hide-scrollbar flex-1 pr-8">
            <div className="border border-blue-100 rounded-xl px-2.5 py-1.5 bg-[#4267b2]/5 flex items-center gap-1.5 text-[10px] font-black text-slate-700 shrink-0">
              <TicketPercent className="w-4 h-4 text-[#4267b2] shrink-0" />
              <div className="flex flex-col text-left leading-none">
                <span>Items at 50% off</span>
                <span className="text-[8px] font-bold text-slate-400 mt-0.5">Use code GCF50</span>
              </div>
            </div>
            <div className="border border-blue-100 rounded-xl px-2.5 py-1.5 bg-[#4267b2]/5 flex items-center gap-1.5 text-[10px] font-black text-slate-700 shrink-0">
              <TicketPercent className="w-4 h-4 text-[#4267b2] shrink-0" />
              <div className="flex flex-col text-left leading-none">
                <span>Flat ₹50 OFF above ₹99</span>
                <span className="text-[8px] font-bold text-slate-400 mt-0.5">Use code FLAT50</span>
              </div>
            </div>
          </div>
          <button className="text-[9px] font-black text-slate-400 flex items-center shrink-0 border-l border-slate-100 pl-2 cursor-pointer hover:text-slate-600">
            7 offers <ChevronDown className="w-3 h-3 ml-0.5" />
          </button>
        </div>
      </div>

      {/* Category Pills horizontal rail */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar px-4 py-3 mt-1">
        <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 flex items-center gap-1 shrink-0 shadow-xs">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Filters <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>
        <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 flex items-center gap-0.8 shrink-0 shadow-xs">
          Highly reordered
        </button>
        <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 shrink-0 shadow-xs">
          Spicy
        </button>
        <button className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 shrink-0 shadow-xs">
          Kid's Choice
        </button>
      </div>

      {/* Menu item groups */}
      <div className="bg-white rounded-t-[30px] p-4 flex-1 space-y-4 shadow-sm border-t border-slate-100">
        
        {/* Recommended for Amit Group header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 cursor-pointer" onClick={() => setCollapsedRecommended(!collapsedRecommended)}>
          <h2 className="text-[15px] font-extrabold text-slate-800">
            Recommended for Amit ({restaurant.menu.length})
          </h2>
          <ChevronRight className={cn("w-5 h-5 text-slate-400 transition-transform duration-200", !collapsedRecommended ? "rotate-90" : "")} />
        </div>

        {/* Dishes list */}
        {!collapsedRecommended && (
          <div className="divide-y divide-slate-100">
            {restaurant.menu.map((item) => {
              const qty = quantities[item.id] ?? 0;
              return (
                <div key={item.id} className="py-4 flex gap-4 text-left">
                  {/* Left detail pane */}
                  <div className="flex-1 flex flex-col gap-1 min-w-0">
                    {/* Veg indicator & labels */}
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border border-[#24963f] p-[1.5px] rounded flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-[#24963f]"></span>
                      </div>
                      
                      {item.bestseller && (
                        <span className="bg-[#24963f]/10 text-[#24963f] text-[9px] font-extrabold px-1.5 py-0.2 rounded flex items-center gap-0.5">
                          Highly reordered
                        </span>
                      )}
                    </div>

                    <h3 className="text-[14px] font-extrabold text-slate-800 leading-snug">
                      {item.name}
                    </h3>
                    
                    {/* Prices */}
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-[13px] font-extrabold text-slate-800">
                        {money(item.price)}
                      </span>
                      {item.originalPrice && (
                        <>
                          <span className="text-[11px] font-bold text-slate-400 line-through">
                            {money(item.originalPrice)}
                          </span>
                          <span className="text-[10px] font-black text-[#4267b2]">
                            50% OFF
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-[11px] font-bold text-slate-400 mt-1 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>

                    <div className="text-[9px] font-extrabold text-slate-400 tracking-wider uppercase mt-1">
                      NOT ELIGIBLE FOR COUPONS
                    </div>

                    {/* Bookmark and Share icons */}
                    <div className="flex items-center gap-3 mt-3">
                      <button className="w-7 h-7 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 bg-white shadow-xs">
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      <button className="w-7 h-7 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 bg-white shadow-xs">
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Right photo pane with absolute Add button */}
                  <div className="w-[110px] shrink-0 flex flex-col items-center justify-start relative">
                    <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                      <SafeImage src={item.image} alt={item.name} fill className="object-cover" />
                    </div>

                    {/* ADD / Quantity toggle overlapping bottom of photo */}
                    <div className="absolute -bottom-2.5 z-10 w-[80%]">
                      {qty > 0 ? (
                        <div className="h-8 bg-[#ff6600] hover:bg-[#e65c00] text-white rounded-xl shadow-md border border-red-500 flex items-center justify-between px-2 text-[13px] font-black">
                          <button
                            onClick={() => onRemove(item.id)}
                            className="w-5 h-5 flex items-center justify-center font-black active:scale-90"
                          >
                            -
                          </button>
                          <span>{qty}</span>
                          <button
                            onClick={() => onAdd(item)}
                            className="w-5 h-5 flex items-center justify-center font-black active:scale-90"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => onAdd(item)}
                          className="w-full h-8 bg-white text-[#ff6600] border border-orange-200 hover:bg-orange-50 rounded-xl shadow-md text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-0.8 active:scale-[0.98] transition-transform"
                        >
                          ADD <Plus className="w-3 h-3 stroke-[3px]" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Floating menu button (Menu overlay) */}
      <button className="fixed bottom-[82px] right-6 z-40 bg-slate-800 text-white px-4 py-2.5 rounded-full flex items-center gap-1.5 shadow-lg text-[12px] font-extrabold tracking-wide uppercase hover:bg-slate-700">
        <FileText className="w-4 h-4 text-slate-200" />
        <span>Menu</span>
      </button>

      {/* Save notification bar (Image 3) */}
      {itemInCart && (
        <div className="fixed bottom-[142px] left-1/2 z-40 -translate-x-1/2 w-[90%] bg-gradient-to-r from-sky-400 to-sky-600 rounded-2xl shadow-md p-3 flex items-center gap-2 border border-sky-300">
          <TicketPercent className="w-5 h-5 text-white shrink-0" />
          <p className="text-[10px] font-extrabold text-white text-left leading-tight">
            Corporate discount applied & ₹144.50 saved on {restaurant.menu[0]?.name || "Kadhai Paneer"}
          </p>
        </div>
      )}

      {/* Cart bottom slide overlay bar */}
      {itemInCart && (
        <div className="fixed bottom-[82px] left-1/2 z-40 -translate-x-1/2 w-[90%] bg-[#ff6600] rounded-2xl shadow-[0_8px_24px_rgba(239,79,95,0.25)] border border-red-500 p-3 flex items-center justify-between text-white transform hover:scale-[1.01] transition-transform">
          <div className="text-left flex items-center gap-2">
            <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/20">
              <SafeImage src={restaurant.menu[0]?.image || restaurant.image} alt="food thumbnail" fill className="object-cover" />
            </div>
            <div>
              <span className="block text-[12px] font-black">1 item added</span>
              <span className="block text-[9px] font-semibold text-white/85 leading-none mt-0.5">Corporate discount applied</span>
            </div>
          </div>
          
          <button
            onClick={onCheckout}
            className="flex items-center gap-1.5 text-[12px] font-extrabold bg-white text-[#ff6600] px-3.5 py-1.5 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            <span>View Cart</span>
            <ChevronRight className="w-3.5 h-3.5 stroke-[3px]" />
          </button>
        </div>
      )}
      
      {/* Extra spacer bottom */}
      <div className="h-6"></div>
    </div>
  );
}

/* ==========================================================================
   Cart / Checkout View Component (Image 5, 8 & 10)
   ========================================================================== */
export function CheckoutScreen({
  onBack,
  onClear,
  onAddMoney,
  lines,
  addItem,
  removeItem,
  donationAmount,
  setDonationAmount
}: {
  onBack: () => void;
  onClear: () => void;
  onAddMoney: () => void;
  lines: any[];
  addItem: (restaurant: Restaurant, item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  donationAmount: number | null;
  setDonationAmount: (amt: number | null) => void;
}) {
  const summary = selectCartSummary(lines);
  const walletBalance = useCartStore((state) => state.walletBalance);
  const deductWalletMoney = useCartStore((state) => state.deductWalletMoney);

  const [insufficientError, setInsufficientError] = useState(false);
  
  // Math mock estimates matching screenshots
  const discountVal = lines.length ? 144.5 : 0;
  const deliverySavings = 23;
  const originalSubtotal = summary.subtotal * 1.5;
  const totalBill = Math.max(168, Math.round(summary.subtotal + 23.5 - discountVal + (donationAmount ?? 0)));
  const savedAmount = Math.max(173, Math.round(originalSubtotal - totalBill));

  const restaurant = restaurants.find((entry) => entry.id === lines[0]?.restaurantId) ?? restaurants[0];

  const handlePlaceOrder = () => {
    if (walletBalance >= totalBill) {
      deductWalletMoney(totalBill);
      onClear();
    } else {
      setInsufficientError(true);
    }
  };

  return (
    <div className="w-full bg-[#f4f4f6] flex flex-col text-left">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex flex-col">
            <h1 className="text-[14px] font-black text-slate-800 leading-tight">
              {restaurant.name}
            </h1>
            <span className="text-[10px] font-bold text-slate-400">
              Checkout
            </span>
          </div>
        </div>

        <button className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50">
          <Share2 className="w-5 h-5" />
        </button>
      </div>

      {/* Main Checkout scrollable view */}
      <div className="p-4 space-y-3.5">
        
        {/* Banner "You saved..." (Image 5) */}
        {lines.length > 0 && (
          <div className="bg-sky-50 border border-sky-100 rounded-2xl p-3 flex items-center gap-2">
            <span className="text-xl shrink-0">🎉</span>
            <p className="text-[11px] font-extrabold text-sky-700 leading-tight">
              You saved {money(savedAmount)} on this order
            </p>
          </div>
        )}

        {/* GCF Gold Promotion (Image 5) */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-amber-50 border border-[#d4af37]/30 rounded-full flex items-center justify-center text-[#d4af37] shrink-0 mt-0.5">
              <span className="text-xl">👑</span>
            </div>
            <div className="flex flex-col text-left">
              <h3 className="text-[13px] font-black text-slate-800 leading-snug">
                Get GCF Gold for 3 months at ₹1
              </h3>
              <p className="text-[10px] font-bold text-slate-400 mt-0.5 leading-snug max-w-[200px]">
                Enjoy FREE delivery above ₹99 and extra offers with Gold.
              </p>
              <button className="text-[10px] font-extrabold text-[#ff6600] hover:underline mt-1.5 flex items-center gap-0.5">
                Learn more <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
          
          <div className="flex flex-col items-center shrink-0">
            <button className="h-8 bg-white text-[#ff6600] border border-orange-200 hover:bg-orange-50 rounded-xl px-4 text-[11px] font-black uppercase shadow-xs transition-colors">
              ADD
            </button>
            <span className="text-[9px] font-extrabold text-slate-400 mt-1 leading-none">
              ₹1
            </span>
          </div>
        </div>

        {/* Selected food list */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100">
          {lines.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {lines.map((line) => (
                <div key={line.item.id} className="py-3 flex items-start justify-between gap-3 first:pt-0 last:pb-0">
                  <div className="flex-1 flex flex-col gap-0.5 text-left min-w-0">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3.5 h-3.5 border border-[#24963f] p-[1.5px] rounded flex items-center justify-center shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#24963f]"></span>
                      </div>
                      <span className="text-[12px] font-extrabold text-slate-800 truncate leading-tight">
                        {line.item.name}
                      </span>
                    </div>
                    <button className="text-[10px] font-extrabold text-[#ff6600] hover:underline w-fit mt-1 flex items-center gap-0.5">
                      Edit <ChevronRight className="w-2.5 h-2.5" />
                    </button>
                    <span className="text-[8px] font-bold text-slate-400 tracking-wider uppercase mt-0.5">
                      NOT ELIGIBLE FOR COUPONS
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 mt-0.5">
                    {/* Stepper */}
                    <div className="h-7 border border-orange-100 rounded-lg flex items-center justify-between px-1 text-[12px] font-black text-[#ff6600] w-18 shrink-0 bg-white">
                      <button
                        onClick={() => removeItem(line.item.id)}
                        className="w-4 h-4 flex items-center justify-center font-black active:scale-95 text-slate-400 hover:text-[#ff6600]"
                      >
                        -
                      </button>
                      <span className="text-slate-800">{line.quantity}</span>
                      <button
                        onClick={() => addItem(restaurant, line.item)}
                        className="w-4 h-4 flex items-center justify-center font-black active:scale-95 text-slate-400 hover:text-[#ff6600]"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right flex flex-col items-end">
                      <span className="text-[13px] font-extrabold text-slate-800">
                        {money(line.item.price * line.quantity)}
                      </span>
                      {line.item.originalPrice && (
                        <span className="text-[10px] font-bold text-slate-400 line-through">
                          {money(line.item.originalPrice * line.quantity)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[12px] font-bold text-slate-400 text-center py-4">Your cart is empty.</p>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3.5 border-t border-slate-100 pt-3 mt-2 text-[11px] font-black">
            <button className="h-10 border border-dashed border-orange-200 rounded-xl text-[#ff6600] hover:bg-orange-50 flex items-center justify-center gap-1">
              + Add more items
            </button>
            <button className="h-10 border border-dashed border-slate-200 rounded-xl text-slate-400 hover:bg-slate-50 flex items-center justify-center gap-1">
              Add a note for restaurant
            </button>
          </div>
        </div>

        {/* Complete your meal suggestions slider */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 text-left">
          <h2 className="text-[12px] font-extrabold text-slate-800 mb-3">
            Complete your meal with
          </h2>
          
          <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-1">
            {restaurant.menu.slice(1).map((item) => (
              <div key={item.id} className="w-[100px] shrink-0 border border-slate-100 rounded-2xl overflow-hidden p-1.5 flex flex-col bg-[#f4f4f6]/50">
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-200">
                  <SafeImage src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <h4 className="text-[10px] font-extrabold text-slate-800 truncate mt-1.5 leading-tight">
                  {item.name}
                </h4>
                <div className="flex items-center justify-between mt-1 items-end">
                  <span className="text-[10px] font-black text-slate-700">
                    {money(item.price)}
                  </span>
                  <button
                    onClick={() => addItem(restaurant, item)}
                    className="w-5 h-5 rounded-lg bg-white border border-orange-200 text-[#ff6600] hover:bg-orange-50 flex items-center justify-center text-[11px] font-black shrink-0 shadow-xs"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Applied coupons list (Image 8) */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 text-[12px] text-left flex flex-col gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#24963f] shrink-0 mt-0.5" />
            <div className="flex-1 flex flex-col">
              <span className="font-extrabold text-slate-800">Upto 50% OFF applied!</span>
              <span className="text-[10px] font-bold text-slate-400">Coupon GCF50 is successfully applied</span>
            </div>
            <span className="font-black text-[#ff6600] shrink-0">- {money(discountVal)}</span>
          </div>

          <div className="flex items-start gap-2.5 border-t border-slate-50 pt-3">
            <CheckCircle2 className="w-5 h-5 text-[#24963f] shrink-0 mt-0.5" />
            <div className="flex-1 flex flex-col">
              <span className="font-extrabold text-slate-800">You saved ₹23 on packaging</span>
              <span className="text-[10px] font-semibold text-blue-500">Auto-applied on your order</span>
            </div>
            <span className="font-black text-slate-400 shrink-0 select-none">Free</span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-extrabold text-slate-500 hover:text-slate-700 cursor-pointer">
            <div className="flex items-center gap-1.5">
              <TicketPercent className="w-4.5 h-4.5 text-[#ff6600]" />
              <span>View all coupons</span>
            </div>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>

        {/* Preparation Details panel */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 text-[12px] flex items-center justify-between gap-3 text-left">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
            <div className="flex flex-col">
              <span className="font-extrabold text-slate-800">Pick up in {restaurant.time}</span>
              <button className="text-[10px] font-extrabold text-[#ff6600] border-b border-dashed border-orange-300 w-fit pb-[1px] mt-0.5 hover:text-[#e65c00]">
                Want this later? Schedule it
              </button>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* Total Bill Panel (Image 8) */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 text-[12px] flex items-center justify-between gap-3 text-left">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
            <div className="flex flex-col">
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                Total Bill
                <span className="font-bold text-slate-400 line-through">
                  ₹{Math.round(originalSubtotal)}
                </span>
                <span className="font-black text-slate-800">
                  ₹{totalBill}
                </span>
                <span className="bg-blue-50 text-blue-600 text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase">
                  You saved {money(savedAmount)}
                </span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 mt-0.5">
                Incl. taxes and charges
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* Feeding India (Image 8) */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 text-left flex flex-col gap-3 overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 flex flex-col gap-1">
              <h2 className="text-[13px] font-black text-slate-800 flex items-center gap-1 leading-none">
                Join us at feeding India
                <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center font-extrabold text-[10px] text-slate-500 cursor-pointer">
                  i
                </span>
              </h2>
              <p className="text-[10px] font-bold text-slate-400 leading-snug">
                Together, we can fuel young minds to grow, learn, and thrive.
              </p>
            </div>
            
            {/* Cartoon Banner Illustration mockup */}
            <div className="relative w-[84px] h-[52px] rounded-xl bg-sky-100 overflow-hidden border border-sky-200 shrink-0 flex items-end justify-center">
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-100 to-sky-100"></div>
              {/* Simple stylized vectors for children */}
              <div className="w-6 h-8 bg-pink-300 rounded-t-full absolute left-2 bottom-0 flex items-center justify-center text-[8px]">👧</div>
              <div className="w-6 h-8 bg-blue-300 rounded-t-full absolute right-2 bottom-0 flex items-center justify-center text-[8px]">👦</div>
              <span className="absolute top-1 right-3 text-[8px]">🪁</span>
            </div>
          </div>

          <div className="border-t border-slate-50 pt-2 flex flex-col gap-2">
            <span className="text-[10px] font-extrabold text-slate-500">
              Donate with every order ➔
            </span>
            
            <div className="grid grid-cols-4 gap-2 text-[11px] font-black">
              {[5, 10, 15].map((amt) => {
                const isSelected = donationAmount === amt;
                return (
                  <button
                    key={amt}
                    onClick={() => setDonationAmount(isSelected ? null : amt)}
                    className={cn(
                      "h-10 rounded-xl border flex flex-col items-center justify-center relative transition-all duration-200",
                      isSelected
                        ? "bg-orange-50 border-[#ff6600] text-[#ff6600]"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {amt === 15 && (
                      <span className="absolute -top-2 bg-[#ff6600] text-white text-[7px] font-black px-1 rounded-md py-0.2 tracking-wider scale-90">
                        1 MEAL
                      </span>
                    )}
                    <span>₹{amt}</span>
                  </button>
                );
              })}
              
              <button
                onClick={() => {
                  const val = prompt("Enter custom amount in ₹:");
                  if (val && !isNaN(Number(val))) setDonationAmount(Number(val));
                }}
                className={cn(
                  "h-10 rounded-xl border flex items-center justify-center bg-white border-slate-200 text-slate-700 hover:bg-slate-50",
                  donationAmount && ![5, 10, 15].includes(donationAmount) ? "bg-orange-50 border-[#ff6600] text-[#ff6600]" : ""
                )}
              >
                <span>{donationAmount && ![5, 10, 15].includes(donationAmount) ? `₹${donationAmount}` : "Custom"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Cancellation Policy (Image 10) */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 text-left flex flex-col gap-2">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">
            CANCELLATION POLICY
          </h3>
          <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
            Help us reduce food wastage by avoiding order cancellations. A 100% cancellation charge will apply. This helps us compensate the restaurant partner for food preparation.
          </p>
        </div>

      </div>

      {/* Sticky Bottom Actions Container */}
      <div className="sticky bottom-0 left-0 w-full bg-white border-t border-slate-100 p-4 flex flex-col gap-3 z-45 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
        {/* Insufficient balance message */}
        {insufficientError && (
          <div className="bg-red-50 border border-red-150 rounded-xl p-3 flex flex-col gap-2">
            <p className="text-[11px] font-black text-red-600 leading-tight">
              Insufficient balance! Wallet balance is {money(walletBalance)} but total is {money(totalBill)}.
            </p>
            <button
              onClick={onAddMoney}
              className="text-[10px] font-black text-[#ff6600] hover:underline self-start"
            >
              Add Money to GCF Wallet ➔
            </button>
          </div>
        )}

        {/* Cash back promo row */}
        <div className="bg-purple-50 border border-purple-100 rounded-xl p-2.5 flex items-center gap-2">
          <div className="w-6 h-6 bg-purple-200 text-purple-700 rounded-full flex items-center justify-center text-[12px] font-extrabold shrink-0">
            ₹
          </div>
          <p className="text-[10px] font-extrabold text-purple-800 leading-none">
            Get upto 10% cashback for your next order
          </p>
        </div>

        {/* Main sticky confirm/place order action button */}
        {walletBalance >= totalBill ? (
          <button
            onClick={handlePlaceOrder}
            className="h-12 w-full bg-[#ff6600] hover:bg-[#e65c00] text-white rounded-2xl text-[13px] font-extrabold flex items-center justify-center gap-1 shadow-md active:scale-[0.99] transition-all"
          >
            <span>Confirm & Pay with GCF Money</span>
            <ChevronRight className="w-4 h-4 stroke-[3px]" />
          </button>
        ) : (
          <button
            onClick={onAddMoney}
            className="h-12 w-full bg-[#24963f] hover:bg-[#1e7e34] text-white rounded-2xl text-[13px] font-extrabold flex items-center justify-center gap-1 shadow-md active:scale-[0.99] transition-all"
          >
            <span>Add Money to Wallet ({money(totalBill - walletBalance)} needed)</span>
            <ChevronRight className="w-4 h-4 stroke-[3px]" />
          </button>
        )}
      </div>

    </div>
  );
}

/* ==========================================================================
   Profile Screen Component (Image 7)
   ========================================================================== */
export function ProfileScreen({
  onBack,
  onMoney,
  vegMode,
  setVegMode
}: {
  onBack: () => void;
  onMoney: () => void;
  vegMode: boolean;
  setVegMode: (v: boolean) => void;
}) {
  const walletBalance = useCartStore((state) => state.walletBalance);

  return (
    <div className="w-full bg-[#f4f4f6] flex flex-col text-left">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-[14px] font-black text-slate-800">
          My Account
        </span>
      </div>

      {/* Scroll area */}
      <div className="p-4 space-y-4">
        
        {/* Profile Card & Gold Banner (Image 7) */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xs border border-slate-100 flex flex-col">
          {/* Profile details */}
          <div className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#e8f0fe] border-2 border-blue-200 flex items-center justify-center text-blue-600 font-extrabold text-[22px]">
              A
            </div>
            
            <div className="flex-1 flex flex-col">
              <h2 className="text-[18px] font-black text-slate-800 leading-tight">
                Amit
              </h2>
              <button className="text-[11px] font-extrabold text-[#ff6600] hover:underline w-fit mt-1 flex items-center gap-0.5">
                Edit profile <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Join GCF Gold bar */}
          <div className="bg-slate-950 text-white px-4 py-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-900 transition-colors">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 bg-[#d4af37] text-white rounded-full flex items-center justify-center text-[10px] font-bold pb-[1px]">
                ★
              </span>
              <span className="text-[12px] font-extrabold tracking-wide">
                Join GCF Gold
              </span>
            </div>
            <ChevronRight className="w-4.5 h-4.5 text-[#d4af37]" />
          </div>
        </div>

        {/* Widgets Grid: Money & Coupons */}
        <div className="grid grid-cols-2 gap-3.5">
          <div
            onClick={onMoney}
            className="bg-white rounded-3xl p-3.5 shadow-xs border border-slate-100 flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-bold text-slate-400 leading-none">GCF Money</span>
              <span className="text-[13px] font-black text-[#24963f] mt-1 leading-none">{money(walletBalance)}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-3.5 shadow-xs border border-slate-100 flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition-colors">
            <div className="w-9 h-9 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center text-[#ff6600] shrink-0">
              <TicketPercent className="w-4 h-4" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-bold text-slate-400 leading-none">Your coupons</span>
              <span className="text-[10px] font-black text-slate-800 mt-1.5 leading-none">5 Available</span>
            </div>
          </div>
        </div>

        {/* Preference Card Section */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 flex flex-col gap-3 relative">
          {/* Vertical Red Label accent */}
          <div className="absolute top-4 left-0 w-1 h-6 bg-[#ff6600] rounded-r-md"></div>
          
          <h3 className="text-[12px] font-black text-slate-800 pl-2 leading-none mb-1">
            Your preferences
          </h3>

          <div className="divide-y divide-slate-100">
            {/* Veg Mode row */}
            <div className="py-3 flex items-center justify-between text-[12px] font-extrabold text-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-[#24963f] p-[1.5px] rounded flex items-center justify-center shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#24963f]"></span>
                </div>
                <span>Veg Mode</span>
              </div>
              <button
                onClick={() => setVegMode(!vegMode)}
                className="text-slate-400 hover:text-slate-600 flex items-center gap-0.5"
              >
                <span>{vegMode ? "On" : "Off"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Appearance row */}
            <div className="py-3 flex items-center justify-between text-[12px] font-extrabold text-slate-700">
              <div className="flex items-center gap-2">
                <Moon className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <span>Appearance</span>
              </div>
              <button className="text-slate-400 hover:text-slate-600 flex items-center gap-0.5">
                <span>Light</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Payment methods row */}
            <div className="py-3 flex items-center justify-between text-[12px] font-extrabold text-slate-700 last:pb-0">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <span>Payment methods</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Cafeteria & Dining Card Section */}
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-100 flex flex-col gap-3 relative">
          {/* Vertical Red Label accent */}
          <div className="absolute top-4 left-0 w-1 h-6 bg-[#ff6600] rounded-r-md"></div>
          
          <h3 className="text-[12px] font-black text-slate-800 pl-2 leading-none mb-1">
            Cafeteria & Dining
          </h3>

          <div className="divide-y divide-slate-100 text-[12px] font-extrabold text-slate-700">
            <div className="py-3 flex items-center justify-between cursor-pointer hover:text-slate-900">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <span>Your orders</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>



            <div className="py-3 flex items-center justify-between cursor-pointer hover:text-slate-900">
              <div className="flex items-center gap-2.5">
                <Bookmark className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <span>Your collections</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>

            <div className="py-3 flex items-center justify-between cursor-pointer hover:text-slate-900 last:pb-0">
              <div className="flex items-center gap-2.5">
                <UserRound className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <span>Manage recommendations</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ==========================================================================
   GCF Money Screen Component (Image 6)
   ========================================================================== */
export function MoneyScreen({ onBack }: { onBack: () => void }) {
  const [activeTab, setActiveTab] = useState("All Transactions");
  const tabs = ["All Transactions", "Additions", "Deductions", "Refunds"];
  
  const walletBalance = useCartStore((state) => state.walletBalance);
  const addWalletMoney = useCartStore((state) => state.addWalletMoney);

  const [showAddForm, setShowAddForm] = useState(false);
  const [addAmount, setAddAmount] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (showAddForm) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showAddForm]);
  
  const [transactions, setTransactions] = useState([
    { id: "tx1", title: "Refund for order #8215", amount: 45.00, type: "refund", date: "May 28, 2026" },
    { id: "tx2", title: "Corporate wallet subsidy", amount: 200.00, type: "addition", date: "May 25, 2026" },
    { id: "tx3", title: "Order at Woods Inn Dining", amount: 95.00, type: "deduction", date: "May 25, 2026" },
  ]);

  const handleAddMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(addAmount);
    if (isNaN(parsed) || parsed <= 0) {
      setErrorMsg("Please enter a valid positive amount");
      return;
    }
    
    addWalletMoney(parsed);
    setTransactions((prev) => [
      {
        id: `tx_${Date.now()}`,
        title: "Added to Wallet",
        amount: parsed,
        type: "addition",
        date: "Today"
      },
      ...prev
    ]);
    
    setAddAmount("");
    setShowAddForm(false);
    setErrorMsg("");
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (activeTab === "All Transactions") return true;
    if (activeTab === "Additions" && tx.type === "addition") return true;
    if (activeTab === "Deductions" && tx.type === "deduction") return true;
    if (activeTab === "Refunds" && tx.type === "refund") return true;
    return false;
  });

  return (
    <div className="w-full bg-white flex flex-col text-left">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-[14px] font-black text-slate-800">
          GCF Money
        </span>
      </div>

      <div className="p-4 flex flex-col gap-6">
        
        {/* Wallet Illustration (Image 6) */}
        <div className="flex flex-col items-center text-center gap-4 mt-2">
          {/* Red wallet custom illustration styling */}
          <div className="relative w-28 h-20 bg-orange-500 rounded-2xl flex items-center justify-end pr-4 shadow-[0_12px_24px_rgba(239,79,95,0.25)] transform rotate-[-4deg]">
            {/* Wallet details */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-12 bg-orange-600 rounded-r-md"></div>
            {/* Rupee badge */}
            <div className="w-9 h-9 bg-white text-[#ff6600] rounded-full flex items-center justify-center font-black text-[20px] shadow-sm">
              ₹
            </div>
          </div>

          <div className="flex flex-col gap-1.5 max-w-[280px]">
            <h2 className="text-[17px] font-black text-slate-800 leading-snug">
              Available Balance: {money(walletBalance)}
            </h2>
            <p className="text-[11px] font-bold text-slate-400 leading-relaxed">
              Add money to enjoy one-tap, seamless payments at Tech Park Cafeterias
            </p>
          </div>

          {/* Add Money button */}
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full h-12 bg-[#ff6600] hover:bg-[#e65c00] text-white rounded-2xl text-[13px] font-extrabold shadow-md active:scale-[0.99] transition-all"
          >
            Add money
          </button>
        </div>

        {/* Transaction History Section */}
        <div className="flex flex-col gap-3 mt-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
            TRANSACTION HISTORY
          </h3>
          
          {/* Scrollable Horizontal Tabs Filter */}
          <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-all",
                    isSelected
                      ? "bg-orange-50 border-[#ff6600] text-[#ff6600]"
                      : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                  )}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Transactions List */}
          <div className="mt-4 flex flex-col gap-3">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((tx) => {
                const isAddition = tx.type === "addition" || tx.type === "refund";
                return (
                  <div key={tx.id} className="border border-slate-100 bg-white rounded-2xl p-3 flex gap-3 items-center justify-between shadow-xs hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-9 h-9 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0",
                        isAddition ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-orange-50 text-orange-600 border border-orange-100"
                      )}>
                        {isAddition ? "+" : "-"}
                      </div>
                      <div className="flex flex-col leading-tight">
                        <span className="text-[12px] font-black text-slate-800">{tx.title}</span>
                        <span className="text-[10px] font-bold text-slate-400 mt-0.5">{tx.date}</span>
                      </div>
                    </div>
                    <span className={cn(
                      "text-[13px] font-black leading-none",
                      isAddition ? "text-emerald-600" : "text-slate-800"
                    )}>
                      {isAddition ? "+" : "-"}{money(tx.amount)}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="mt-8 flex flex-col items-center gap-4">
                <p className="text-[11px] font-extrabold text-slate-400">
                  No transactions found for this filter
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Modal Overlay for Adding Money */}
      {showAddForm && (
        <div 
          className="fixed inset-0 z-50 flex items-end justify-center p-0"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
        >
          {/* Dismiss backdrop */}
          <div className="absolute inset-0" onClick={() => { setShowAddForm(false); setErrorMsg(""); }}></div>
          
          {/* Add Money Input Form Card */}
          <form 
            onSubmit={handleAddMoney} 
            className="w-full max-w-[430px] bg-white rounded-t-[32px] p-6 pb-8 flex flex-col gap-4 text-left relative z-55 shadow-[0_-10px_36px_rgba(0,0,0,0.15)] animate-in slide-in-from-bottom duration-300"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-black text-slate-800">Add Money to GCF Wallet</span>
              <button
                type="button"
                onClick={() => { setShowAddForm(false); setErrorMsg(""); }}
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Amount input block */}
            <div className="flex items-center gap-1.5 border-b-2 border-slate-100 focus-within:border-[#ff6600] pb-2 transition-all mt-2">
              <span className="text-3xl font-black text-slate-800 select-none">₹</span>
              <input
                type="number"
                placeholder="Enter amount"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                className="flex-1 text-3xl font-black outline-none bg-transparent text-slate-800 placeholder-slate-200"
                autoFocus
              />
            </div>
            {errorMsg && <p className="text-[10px] font-extrabold text-red-500">{errorMsg}</p>}
            
            {/* Quick tags */}
            <div className="flex items-center gap-2 mt-1 overflow-x-auto hide-scrollbar pb-1">
              {[50, 100, 200, 500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAddAmount(amt.toString())}
                  className="shrink-0 bg-slate-50 hover:bg-[#fff3e0] border border-slate-100 hover:border-orange-200 text-slate-600 hover:text-[#ff6600] px-3.5 py-1.5 rounded-full text-[10px] font-black transition-all cursor-pointer"
                >
                  +₹{amt}
                </button>
              ))}
            </div>

            {/* Confirm submit button */}
            <button
              type="submit"
              disabled={!addAmount || parseFloat(addAmount) <= 0}
              className="w-full h-12 bg-[#ff6600] disabled:bg-[#ff6600]/50 hover:bg-[#e65c00] text-white rounded-2xl text-[13px] font-extrabold shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              <span>Proceed to Add {addAmount ? `₹${addAmount}` : ""}</span>
            </button>

            {/* Secure footer */}
            <div className="flex items-center justify-center gap-1.5 mt-1 select-none">
              <svg className="w-3.5 h-3.5 text-sky-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-[10px] font-black text-slate-400">
                Secure payments powered by GCF Pay
              </span>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   Login Screen Component (Image 11)
   ========================================================================== */
export function LoginScreen({
  onContinue,
  onSkip,
}: {
  onContinue: (phone: string) => void;
  onSkip: () => void;
}) {
  const [phone, setPhone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length === 10) {
      onContinue(phone);
    }
  };

  return (
    <div className="w-full flex-1 bg-black flex flex-col justify-between text-white font-sans overflow-hidden">
      {/* Dark Header Panel */}
      <div className="relative pt-6 pb-2 px-6 flex flex-col items-center text-center w-full shrink-0">
        {/* Skip button */}
        <button
          type="button"
          onClick={onSkip}
          className="absolute top-4 right-4 px-3.5 py-1.5 bg-black/60 backdrop-blur-md text-white/95 border border-white/20 rounded-full text-[10px] font-black tracking-wide hover:bg-black/85 transition-colors z-20"
        >
          Skip
        </button>

        {/* Title */}
        <h1 className="text-white text-[19px] font-black leading-tight tracking-wider uppercase mt-4 max-w-[280px]">
          INDIA'S #1 TECH PARK DINING APP
        </h1>

        {/* GCF stylized Logo */}
        <div className="mt-2 flex items-center justify-center">
          <div className="bg-[#ff6600] px-4.5 py-1.5 rounded-xl transform -skew-x-12 rotate-[-2deg] shadow-lg flex items-center justify-center">
            <span className="text-[22px] font-black italic tracking-tighter uppercase font-sans text-white leading-none">
              gcf
            </span>
          </div>
        </div>
      </div>

      {/* Middle Collage (Peach background) */}
      <div className="relative w-full flex-1 min-h-[160px] max-h-[220px] bg-[#ebd2b4] flex items-center justify-center overflow-hidden shrink-0">
        {/* Plate 1: Spring rolls (Top Left) */}
        <div className="absolute top-[8%] left-[-4%] w-20 h-20 rounded-full flex items-center justify-center bg-gradient-to-tr from-amber-50 to-orange-100 border-[2.5px] border-white shadow-lg rotate-12 select-none text-3xl">
          <span>🌯</span>
        </div>

        {/* Plate 2: Soup bowl (Bottom Left) */}
        <div className="absolute bottom-[5%] left-[-2%] w-24 h-24 rounded-full flex items-center justify-center bg-gradient-to-tr from-emerald-50 to-teal-100 border-[2.5px] border-white shadow-lg -rotate-12 select-none text-4xl">
          <span>🍲</span>
        </div>

        {/* Plate 3: Curry (Bottom Center) */}
        <div className="absolute bottom-[-10%] left-[32%] w-26 h-26 rounded-full flex items-center justify-center bg-gradient-to-tr from-yellow-50 to-amber-100 border-[2.5px] border-white shadow-lg z-20 select-none text-4xl">
          <span>🍛</span>
        </div>

        {/* Plate 4: Pizza (Top Right) */}
        <div className="absolute top-[5%] right-[-6%] w-24 h-24 rounded-full flex items-center justify-center bg-gradient-to-tr from-rose-50 to-red-100 border-[2.5px] border-white shadow-lg -rotate-6 select-none text-4xl">
          <span>🍕</span>
        </div>

        {/* Plate 5: Pancakes (Bottom Right) */}
        <div className="absolute bottom-[10%] right-[-5%] w-22 h-22 rounded-full flex items-center justify-center bg-gradient-to-tr from-orange-50 to-amber-100 border-[2.5px] border-white shadow-lg rotate-12 select-none text-3xl">
          <span>🥞</span>
        </div>

        {/* Center Paper Bag */}
        <div className="relative w-26 h-[120px] bg-[#dcbca0] border-t-[6px] border-t-[#ff6600] rounded-b-xl shadow-md flex flex-col items-center justify-between p-2.5 shrink-0 z-10">
          {/* Handle holes */}
          <div className="flex gap-3 justify-center mt-0.5 w-full">
            <div className="w-4 h-2 rounded-full border border-[#5c3e21]/45"></div>
          </div>
          {/* Orange stripes */}
          <div className="absolute top-0 left-5 w-2 h-4 bg-[#ff6600]/80"></div>
          <div className="absolute top-0 right-5 w-2 h-4 bg-[#ff6600]/80"></div>

          <div className="flex-1 flex flex-col items-center justify-center gap-1">
            <span className="text-[14px] font-black text-[#5c3e21] tracking-tighter uppercase font-sans leading-none mt-1">
              gcf
            </span>
          </div>
        </div>

        {/* Carousel Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
          <span className="w-2.5 h-1.5 rounded-full bg-white"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-white/40"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-white/40"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-white/40"></span>
        </div>
      </div>

      {/* Bottom Sheet */}
      <div className="bg-white rounded-t-[28px] px-6 pt-5 pb-4 flex flex-col text-slate-800 shrink-0 w-full">
        <h2 className="text-[16px] font-black text-slate-800 text-center leading-none tracking-tight">
          Log in or sign up
        </h2>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <div className="flex gap-2">
            {/* Country Selector */}
            <div className="w-[70px] h-11 border border-slate-200 rounded-xl flex items-center justify-center gap-1 bg-white cursor-pointer hover:border-slate-300 transition-colors">
              <span className="text-[16px]">🇮🇳</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>

            {/* Phone Number Input */}
            <div className="flex-1 h-11 border border-slate-200 rounded-xl flex items-center px-3 bg-white hover:border-slate-300 focus-within:border-[#ff6600] transition-colors gap-2">
              <span className="text-[13px] font-extrabold text-slate-800">+91</span>
              <div className="w-[1px] h-3.5 bg-slate-200"></div>
              <input
                type="tel"
                placeholder="Enter Mobile Number"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setPhone(val);
                }}
                className="flex-1 bg-transparent text-[13px] font-bold outline-none text-slate-800 placeholder-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={phone.length < 10}
            className="w-full h-11 bg-[#ff6600] disabled:bg-[#ff6600]/50 text-white rounded-xl flex items-center justify-center font-extrabold text-[14px] shadow-sm hover:bg-[#e65c00] active:scale-[0.99] transition-all"
          >
            Continue
          </button>
        </form>

        {/* Or Divider */}
        <div className="flex items-center gap-3 my-3">
          <div className="flex-1 h-[1px] bg-slate-100"></div>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">or</span>
          <div className="flex-1 h-[1px] bg-slate-100"></div>
        </div>

        {/* Social Logins */}
        <div className="flex justify-center gap-4">
          {/* Google */}
          <button type="button" className="w-[84px] h-10 rounded-xl flex items-center justify-center bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors shadow-xs">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          </button>

          {/* Apple */}
          <button type="button" className="w-[84px] h-10 rounded-xl flex items-center justify-center bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors shadow-xs">
            <svg className="w-5 h-5 text-slate-800" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.2.67-2.92 1.49-.62.71-1.16 1.85-1.01 2.96 1.12.09 2.27-.57 2.94-1.39z" />
            </svg>
          </button>

          {/* Mail */}
          <button type="button" className="w-[84px] h-10 rounded-xl flex items-center justify-center bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors shadow-xs">
            <svg className="w-5 h-5 text-[#ff6600]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
            </svg>
          </button>
        </div>

        {/* Footer info */}
        <p className="text-[10px] text-slate-400 font-extrabold leading-normal text-center mt-3.5 select-none">
          By continuing, you agree to our <br />
          <span className="underline cursor-pointer hover:text-slate-600 transition-colors">Terms of Service</span>
          {" • "}
          <span className="underline cursor-pointer hover:text-slate-600 transition-colors">Privacy Policy</span>
          {" • "}
          <span className="underline cursor-pointer hover:text-slate-600 transition-colors">Content Policies</span>
        </p>
      </div>
    </div>
  );
}

/* ==========================================================================
   OTP Screen Component (Image 12)
   ========================================================================== */
export function OtpScreen({
  phoneNumber,
  onBack,
  onSkip,
  onVerifySuccess,
}: {
  phoneNumber: string;
  onBack: () => void;
  onSkip: () => void;
  onVerifySuccess: () => void;
}) {
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (val: string, index: number) => {
    const digit = val.replace(/\D/g, "");
    if (!digit) return;

    const newCode = [...code];
    newCode[index] = digit.substring(digit.length - 1);
    setCode(newCode);

    // Auto-focus next input
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-trigger completion check
    if (newCode.every((char) => char !== "")) {
      // Auto verify code
      onVerifySuccess();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      if (code[index] === "") {
        // Shifting focus back if current is empty
        if (index > 0) {
          inputRefs.current[index - 1]?.focus();
          const newCode = [...code];
          newCode[index - 1] = "";
          setCode(newCode);
        }
      } else {
        const newCode = [...code];
        newCode[index] = "";
        setCode(newCode);
      }
    }
  };

  return (
    <div className="w-full flex-1 bg-white flex flex-col p-4 text-slate-800 font-sans text-left">
      {/* Header bar */}
      <div className="flex items-center justify-between mt-2 w-full">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-700 bg-white hover:bg-slate-50 shadow-xs shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[15px] font-black text-slate-800">
          OTP Verification
        </h1>

        <button
          type="button"
          onClick={onSkip}
          className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-full text-[11px] font-extrabold hover:bg-slate-100 shadow-xs shrink-0"
        >
          Skip
        </button>
      </div>

      {/* Info text */}
      <div className="mt-10 px-4 text-center w-full">
        <p className="text-slate-500 text-[14px] font-bold leading-normal">
          We have sent a verification code to
        </p>
        <p className="text-slate-800 text-[14px] font-black mt-0.5">
          +91-{phoneNumber || "9752417828"}
        </p>
      </div>

      {/* 6-digit verification code inputs */}
      <div className="mt-8 flex justify-center gap-2.5 px-4 w-full">
        {code.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              inputRefs.current[i] = el;
            }}
            type="tel"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(e.target.value, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            className="w-12 h-12 border border-slate-200 rounded-xl text-center font-black text-[18px] bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#ff6600] focus:border-transparent transition-all"
          />
        ))}
      </div>

      {/* Resend links */}
      <div className="mt-8 text-center flex flex-col gap-3 w-full">
        <p className="text-[12px] font-bold text-slate-500">
          Didn't get the OTP?{" "}
          <span className="text-[#ff6600] font-extrabold cursor-pointer hover:underline">
            Resend SMS
          </span>
        </p>
        <p className="text-[#ff6600] font-black text-[12px] cursor-pointer hover:underline">
          Try more options
        </p>
      </div>

      {/* Go back block */}
      <button
        type="button"
        onClick={onBack}
        className="text-[#ff6600] font-black text-[13px] hover:underline mt-20 block mx-auto"
      >
        Go back to login methods
      </button>
    </div>
  );
}

/* ==========================================================================
   Order Confirmed Screen Component
   ========================================================================== */
export function OrderConfirmedScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="w-full flex-1 bg-white flex flex-col justify-between p-6 text-slate-800 font-sans text-center min-h-[calc(100vh-2rem)]">
      {/* Top spacer */}
      <div></div>

      {/* Main confirmation panel */}
      <div className="flex flex-col items-center gap-6 my-auto w-full">
        {/* Pulsing check animation wrapper */}
        <div className="relative flex items-center justify-center">
          <div className="absolute w-24 h-24 bg-green-100 rounded-full animate-ping opacity-75"></div>
          <div className="relative w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white shadow-[0_8px_24px_rgba(34,197,94,0.3)]">
            <CheckCircle2 className="w-10 h-10" />
          </div>
        </div>

        <div className="flex flex-col gap-2 w-full">
          <h2 className="text-[20px] font-black text-slate-800 leading-tight">
            Your Order is Confirmed!
          </h2>
          <p className="text-[12px] font-bold text-slate-400 max-w-[280px] mx-auto leading-relaxed">
            Thank you for ordering with GCF Food. Your delicious meal is being prepared by the tech park kitchen.
          </p>
        </div>

        {/* Estimated preparation banner */}
        <div className="w-full max-w-[320px] border border-slate-100 bg-[#f4f4f6]/50 rounded-2xl p-4 text-left flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#fff3e0] flex items-center justify-center text-[#ff6600] shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">ESTIMATED PREPARATION TIME</span>
            <span className="text-[14px] font-black text-slate-800 mt-0.5">10 - 15 Minutes</span>
          </div>
        </div>

        {/* Pickup Counter Details */}
        <div className="w-full max-w-[320px] border border-slate-100 bg-[#f4f4f6]/50 rounded-2xl p-4 text-left flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#fff3e0] flex items-center justify-center text-[#ff6600] shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">PICKUP COUNTER</span>
            <span className="text-[13px] font-black text-slate-800 mt-0.5 truncate max-w-[200px]">Counter 3 (Tech Park Cafeteria)</span>
          </div>
        </div>

        {/* Cooking Preparation Animation Mockup */}
        <div className="w-full max-w-[300px] mt-2 flex flex-col gap-1.5 items-center">
          <div className="w-full h-1 bg-slate-100 rounded-full relative overflow-hidden">
            {/* Pulsing indicator line */}
            <div className="absolute top-0 left-0 h-full w-[70%] bg-[#ff6600] rounded-full"></div>
            {/* Pulsing rider dot */}
            <div className="absolute top-[-2px] left-[68%] w-2 h-2 rounded-full bg-[#ff6600] border border-white animate-pulse"></div>
          </div>
          
          <div className="flex justify-between w-full text-[9px] font-black text-slate-400 uppercase tracking-wider px-1">
            <span>Order Placed</span>
            <span className="text-[#ff6600] font-extrabold">Preparing Food</span>
            <span>Ready for Pickup</span>
          </div>
        </div>
      </div>

      {/* Button to go back */}
      <button
        onClick={onContinue}
        className="w-full max-w-[340px] h-12 bg-[#ff6600] text-white rounded-2xl text-[13px] font-extrabold flex items-center justify-center gap-1 shadow-md hover:bg-[#e65c00] active:scale-[0.99] transition-all mx-auto shrink-0 mb-4"
      >
        <span>Back to Home Feed</span>
        <ChevronRight className="w-4 h-4 stroke-[3px]" />
      </button>
    </div>
  );
}

"use client";

import Image from "next/image";
import {
  ArrowLeft,
  Bell,
  Bike,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Clock3,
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
  X
} from "lucide-react";
import { useMemo, useState } from "react";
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

type View = "home" | "search" | "restaurant" | "checkout" | "profile" | "money";

function money(value: number) {
  return Number.isInteger(value) ? `Rs. ${value}` : `Rs. ${value.toFixed(2)}`;
}

export function MobileFoodApp() {
  const [view, setView] = useState<View>("home");
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant>(restaurants[0]);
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

  return (
    <main className="min-h-screen bg-[hsl(var(--muted))]">
      <div className="mx-auto min-h-screen w-full max-w-[430px] bg-background text-foreground shadow-soft">
        {view === "home" ? <HomeScreen onSearch={() => setView("search")} onProfile={() => setView("profile")} onRestaurant={openRestaurant} /> : null}
        {view === "search" ? <SearchScreen onBack={() => setView("home")} onRestaurant={openRestaurant} /> : null}
        {view === "restaurant" ? (
          <RestaurantScreen
            restaurant={selectedRestaurant}
            quantities={quantities}
            onBack={() => setView("home")}
            onAdd={(item) => addItem(selectedRestaurant, item)}
            onRemove={removeItem}
            onCheckout={() => setView("checkout")}
          />
        ) : null}
        {view === "checkout" ? <CheckoutScreen onBack={() => setView("restaurant")} onClear={clear} /> : null}
        {view === "profile" ? <ProfileScreen onBack={() => setView("home")} onMoney={() => setView("money")} /> : null}
        {view === "money" ? <MoneyScreen onBack={() => setView("profile")} /> : null}

        {view !== "checkout" ? (
          <BottomNav active={view} onHome={() => setView("home")} onMoney={() => setView("money")} onProfile={() => setView("profile")} />
        ) : null}

        {summary.itemCount > 0 && view !== "checkout" ? (
          <button
            onClick={() => setView("checkout")}
            className="fixed bottom-[74px] left-1/2 z-40 flex w-[min(398px,calc(100vw-32px))] -translate-x-1/2 items-center justify-between rounded-md bg-primary px-4 py-3 text-primary-foreground shadow-soft"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white/15">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span className="min-w-0 text-left">
                <span className="block truncate text-sm font-black">{summary.itemCount} item added</span>
                <span className="block truncate text-xs font-semibold text-primary-foreground/75">Free delivery unlocked</span>
              </span>
            </span>
            <span className="shrink-0 text-sm font-black">View cart</span>
          </button>
        ) : null}
      </div>
    </main>
  );
}

function AppHeader({ onSearch, onProfile }: { onSearch: () => void; onProfile: () => void }) {
  return (
    <header className="sticky top-0 z-30 bg-background px-4 pb-3 pt-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <button className="flex min-w-0 items-start gap-2 text-left">
          <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-base font-black leading-5">Sanjay Nagar <ChevronDown className="h-4 w-4" /></span>
            <span className="block truncate text-xs font-semibold text-muted-foreground">Gwaltoli, Narmadapuram</span>
          </span>
        </button>
        <button onClick={onProfile} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted" aria-label="Profile">
          <UserRound className="h-5 w-5" />
        </button>
      </div>
      <button onClick={onSearch} className="mt-3 flex h-12 w-full items-center gap-3 rounded-md border bg-card px-3 text-left shadow-sm">
        <Search className="h-5 w-5 text-primary" />
        <span className="flex-1 text-sm font-semibold text-muted-foreground">Search "workout diet"</span>
        <Mic className="h-5 w-5 text-primary" />
      </button>
    </header>
  );
}

function HomeScreen({ onSearch, onProfile, onRestaurant }: { onSearch: () => void; onProfile: () => void; onRestaurant: (restaurant: Restaurant) => void }) {
  return (
    <section className="pb-32">
      <AppHeader onSearch={onSearch} onProfile={onProfile} />
      <div className="px-4 pt-4">
        <GameBanner />
        <CategoryTabs />
        <FilterRail />
        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-[13px] font-black tracking-[0.15em] text-muted-foreground">8 RESTAURANTS DELIVERING TO YOU</h2>
          <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="mt-4 space-y-4">
          {restaurants.map((restaurant) => <RestaurantListCard key={restaurant.id} restaurant={restaurant} onSelect={() => onRestaurant(restaurant)} />)}
        </div>
      </div>
    </section>
  );
}

function GameBanner() {
  return (
    <section className="overflow-hidden rounded-md border bg-card shadow-sm">
      <div className="bg-gradient-to-r from-primary to-[#155b5c] p-4 text-primary-foreground">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-primary-foreground/75">Hand cricket</p>
            <h1 className="mt-1 text-2xl font-black leading-tight">Play & win Gold</h1>
          </div>
          <div className="grid h-14 w-14 place-items-center rounded-md bg-white/15">
            <Sparkles className="h-7 w-7" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 divide-x text-center text-xs font-black">
        <button className="py-3 text-primary">Gold</button>
        <button className="py-3">Thali</button>
        <button className="py-3">Veg mode</button>
      </div>
    </section>
  );
}

function CategoryTabs() {
  return (
    <div className="hide-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {cuisineTabs.map((tab, index) => (
        <button key={tab} className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-black", index === 0 ? "bg-primary text-primary-foreground" : "bg-card")}>
          {tab}
        </button>
      ))}
    </div>
  );
}

function FilterRail() {
  return (
    <div className="hide-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto border-y bg-card px-4 py-3">
      {filters.map((filter, index) => (
        <button key={filter} className="flex h-9 shrink-0 items-center gap-1 rounded-md border bg-background px-3 text-xs font-bold">
          {index === 0 ? <SlidersHorizontal className="h-4 w-4" /> : null}
          {filter}
        </button>
      ))}
    </div>
  );
}

function RestaurantListCard({ restaurant, onSelect }: { restaurant: Restaurant; onSelect: () => void }) {
  return (
    <button onClick={onSelect} className="w-full rounded-md border bg-card p-3 text-left shadow-sm">
      <div className="flex gap-3">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
          <Image src={restaurant.image} alt={restaurant.name} fill sizes="96px" className="object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-primary py-1 text-center text-[10px] font-black text-primary-foreground">{restaurant.offer.split(" on ")[0]}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {restaurant.promoted ? <p className="mb-1 text-[10px] font-bold uppercase text-muted-foreground">Featured</p> : null}
              <h3 className="truncate text-lg font-black">{restaurant.name}</h3>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-sm bg-success px-2 py-1 text-xs font-black text-success-foreground">
              {restaurant.rating.toFixed(1)} <Star className="h-3 w-3 fill-current" />
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-muted-foreground">
            <span>{restaurant.time}</span>
            <span>{restaurant.distance}</span>
            {restaurant.pureVeg ? <span className="text-success">Pure Veg restaurant</span> : null}
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-muted-foreground">{restaurant.cuisine}</p>
          <p className="mt-1 text-xs font-bold text-muted-foreground">{restaurant.priceForOne}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="rounded-sm bg-muted px-2 py-1 text-[11px] font-black text-primary">View Menu &gt;</span>
            <Heart className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>
      </div>
    </button>
  );
}

function SearchScreen({ onBack, onRestaurant }: { onBack: () => void; onRestaurant: (restaurant: Restaurant) => void }) {
  return (
    <section className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-30 border-b bg-background px-4 py-3">
        <div className="flex h-12 items-center gap-2 rounded-md border bg-card px-3 shadow-sm">
          <button onClick={onBack} aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
          <Search className="h-5 w-5 text-primary" />
          <input autoFocus placeholder="Search..." className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none" />
          <X className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
      <div className="px-4 pt-4">
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Light meals", "Khichdi, bowls"],
            ["Need coffee ASAP", "Coffee, snacks"]
          ].map(([title, copy]) => (
            <button key={title} className="rounded-md border bg-card p-4 text-left shadow-sm">
              <p className="font-black">{title}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">{copy}</p>
            </button>
          ))}
        </div>
        <SectionTitle title="What's on your mind?" />
        <div className="grid grid-cols-4 gap-x-3 gap-y-5">
          {categories.map((category) => (
            <button key={category.name} className="text-center">
              <span className="relative mx-auto block h-[72px] w-[72px] overflow-hidden rounded-full bg-muted">
                <Image src={category.image} alt={category.name} fill sizes="72px" className="object-cover" />
              </span>
              <span className="mt-2 block text-xs font-black">{category.name}</span>
            </button>
          ))}
        </div>
        <SectionTitle title="Recommended for you" />
        <div className="space-y-3">
          {restaurants.slice(0, 2).map((restaurant) => <RestaurantListCard key={restaurant.id} restaurant={restaurant} onSelect={() => onRestaurant(restaurant)} />)}
        </div>
      </div>
    </section>
  );
}

function RestaurantScreen({ restaurant, quantities, onBack, onAdd, onRemove, onCheckout }: { restaurant: Restaurant; quantities: Record<string, number>; onBack: () => void; onAdd: (item: MenuItem) => void; onRemove: (itemId: string) => void; onCheckout: () => void }) {
  return (
    <section className="min-h-screen bg-background pb-32">
      <div className="sticky top-0 z-30 border-b bg-background px-4 py-3">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="grid h-10 w-10 place-items-center rounded-full bg-muted" aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
          <button className="flex h-10 items-center gap-2 rounded-full bg-muted px-3 text-sm font-black"><Search className="h-4 w-4" /> Search</button>
        </div>
      </div>
      <div className="px-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1 rounded-sm border border-success px-2 py-1 text-[11px] font-black uppercase text-success"><Leaf className="h-3 w-3" /> pure veg</div>
            <h1 className="text-2xl font-black">{restaurant.name}</h1>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">{restaurant.cuisine}</p>
          </div>
          <span className="rounded-md bg-success px-3 py-2 text-center text-success-foreground">
            <span className="block text-sm font-black">{restaurant.rating.toFixed(1)}</span>
            <span className="block text-[10px] font-bold">{restaurant.ratingCount}</span>
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-muted-foreground">
          <span>{restaurant.distance}</span><span>-</span><span>{restaurant.locality}</span><span>-</span><span>{restaurant.time}</span>
        </div>
        <button className="mt-3 flex w-full items-center justify-between rounded-md border bg-card px-3 py-3 text-left shadow-sm">
          <span className="flex items-center gap-2 text-sm font-black"><CalendarClock className="h-4 w-4 text-primary" /> Schedule for later</span>
          <ChevronDown className="h-4 w-4" />
        </button>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <CouponCard title="Items at 50% off" />
          <CouponCard title="Flat OFF above Rs. 199" />
        </div>
        <div className="mt-3 flex items-center justify-between rounded-md border bg-card px-3 py-3">
          <span className="text-sm font-black">Filters</span>
          <span className="text-sm font-bold text-primary">Highly reordered</span>
        </div>
        <SectionTitle title="Recommended for Amit" />
        <div className="space-y-4">
          {restaurant.menu.map((item) => (
            <MenuItemCard key={item.id} item={item} quantity={quantities[item.id] ?? 0} onAdd={() => onAdd(item)} onRemove={() => onRemove(item.id)} />
          ))}
        </div>
      </div>
      {Object.values(quantities).some(Boolean) ? (
        <button onClick={onCheckout} className="fixed bottom-[74px] left-1/2 z-40 flex w-[min(398px,calc(100vw-32px))] -translate-x-1/2 items-center justify-between rounded-md bg-primary px-4 py-3 text-primary-foreground shadow-soft">
          <span className="text-left"><span className="block text-sm font-black">1 item added</span><span className="text-xs font-semibold text-primary-foreground/75">Free delivery unlocked</span></span>
          <span className="font-black">View cart &gt;</span>
        </button>
      ) : null}
    </section>
  );
}

function CouponCard({ title }: { title: string }) {
  return <div className="rounded-md border bg-card p-3 text-xs font-black shadow-sm"><TicketPercent className="mb-2 h-4 w-4 text-primary" />{title}</div>;
}

function MenuItemCard({ item, quantity, onAdd, onRemove }: { item: MenuItem; quantity: number; onAdd: () => void; onRemove: () => void }) {
  return (
    <div className="rounded-md border bg-card p-3 shadow-sm">
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center gap-2">
            <span className="grid h-4 w-4 place-items-center rounded-sm border border-success"><span className="h-2 w-2 rounded-full bg-success" /></span>
            {item.bestseller ? <span className="text-xs font-black text-primary">Highly reordered</span> : null}
          </div>
          <h3 className="font-black leading-snug">{item.name}</h3>
          <p className="mt-1 text-sm font-black">{money(item.price)}</p>
          <p className="mt-1 text-xs font-bold text-primary">50% OFF</p>
          <p className="mt-2 line-clamp-2 text-xs font-semibold leading-5 text-muted-foreground">{item.description}</p>
          {item.spicy ? <p className="mt-2 text-xs font-black text-accent">Spicy</p> : null}
        </div>
        <div className="flex w-[112px] shrink-0 flex-col items-end">
          <div className="relative h-[96px] w-[112px] overflow-hidden rounded-md bg-muted">
            <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
          </div>
          {quantity > 0 ? <Stepper quantity={quantity} onAdd={onAdd} onRemove={onRemove} /> : <Button onClick={onAdd} variant="outline" size="sm" className="-mt-5 h-9 bg-card px-5 text-primary shadow-sm">ADD</Button>}
        </div>
      </div>
    </div>
  );
}

function CheckoutScreen({ onBack, onClear }: { onBack: () => void; onClear: () => void }) {
  const lines = useCartStore((state) => state.lines);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const summary = selectCartSummary(lines);
  const saved = Math.max(173, Math.round(summary.subtotal * 1.2));
  const total = Math.round(summary.subtotal + 23);
  const restaurant = restaurants.find((entry) => entry.id === lines[0]?.restaurantId) ?? restaurants[0];

  return (
    <section className="min-h-screen bg-muted pb-24">
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background px-4 py-3">
        <button onClick={onBack} aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
        <div><h1 className="font-black">{restaurant.name}</h1><p className="text-xs font-semibold text-primary">You saved Rs. {saved} on this order</p></div>
      </div>
      <div className="space-y-3 p-4">
        <Panel>
          <div className="flex items-center justify-between text-sm font-black text-primary"><span>upto 50% OFF applied!</span><button>View all coupons</button></div>
          <div className="mt-3 flex items-center justify-between text-sm"><span className="font-black">Delivery in 30-35 mins</span><button className="font-black text-primary">Schedule it</button></div>
        </Panel>
        <Panel>
          {lines.length ? lines.map((line) => (
            <div key={line.item.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0"><p className="truncate text-sm font-black">{line.item.name}</p><button className="mt-1 text-xs font-black text-primary">Edit</button></div>
              <div className="flex items-center gap-3"><Stepper quantity={line.quantity} onAdd={() => addItem(restaurant, line.item)} onRemove={() => removeItem(line.item.id)} /><span className="w-16 text-right text-sm font-black">{money(line.item.price * line.quantity)}</span></div>
            </div>
          )) : <p className="text-sm font-semibold text-muted-foreground">Your cart is empty.</p>}
          <button className="mt-3 w-full rounded-md border border-dashed py-3 text-sm font-black text-primary">Add more items</button>
          <button className="mt-2 w-full rounded-md border border-dashed py-3 text-sm font-black text-muted-foreground">Add a note for the restaurant</button>
        </Panel>
        <Panel>
          <h2 className="font-black">Complete your meal with</h2>
          <div className="hide-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
            {restaurant.menu.slice(1).map((item) => <SmallAddon key={item.id} item={item} />)}
          </div>
        </Panel>
        <Panel>
          <div className="flex items-center justify-between"><span className="font-black">Total Bill</span><span className="font-black">Rs. {total}</span></div>
          <p className="mt-1 text-xs font-semibold text-primary">You saved Rs. {saved}</p>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">Incl. taxes and charges</p>
        </Panel>
        <Panel>
          <h2 className="font-black">Join us at feeding India</h2>
          <p className="mt-2 text-sm font-semibold leading-5 text-muted-foreground">Together, we can fuel young minds to grow, learn, and thrive.</p>
          <button className="mt-3 rounded-md border px-4 py-2 text-sm font-black">Donate with every order 1 MEAL</button>
        </Panel>
        <Panel>
          <h2 className="font-black">Cancellation policy</h2>
          <p className="mt-2 text-xs font-semibold leading-5 text-muted-foreground">Help us reduce food wastage by avoiding order cancellations. A 100% cancellation charge will apply.</p>
        </Panel>
      </div>
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t bg-card p-4">
        <Button className="h-12 w-full" onClick={onClear}>Select address at next step</Button>
      </div>
    </section>
  );
}

function SmallAddon({ item }: { item: MenuItem }) {
  return <div className="w-28 shrink-0 rounded-md border bg-background p-2"><div className="relative h-20 overflow-hidden rounded-sm"><Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" /></div><p className="mt-2 truncate text-xs font-black">{item.name}</p><p className="text-xs font-bold">{money(item.price)}</p></div>;
}

function ProfileScreen({ onBack, onMoney }: { onBack: () => void; onMoney: () => void }) {
  return (
    <section className="min-h-screen bg-muted pb-24">
      <div className="bg-background px-4 py-4">
        <button onClick={onBack} className="mb-3" aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-black">Amit</h1><button className="mt-1 text-sm font-black text-primary">Edit profile</button></div>
          <div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground"><UserRound className="h-7 w-7" /></div>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <button className="flex w-full items-center justify-between rounded-md border bg-card p-4 text-left shadow-sm"><span><span className="block font-black">Join Zomato Gold</span><span className="text-xs font-semibold text-muted-foreground">Free delivery and extra offers</span></span><Sparkles className="h-5 w-5 text-secondary" /></button>
        <button onClick={onMoney} className="flex w-full items-center justify-between rounded-md border bg-card p-4 text-left shadow-sm"><span className="flex items-center gap-3 font-black"><Wallet className="h-5 w-5 text-primary" /> Zomato Money</span><ChevronRight className="h-4 w-4" /></button>
        <div className="overflow-hidden rounded-md border bg-card shadow-sm">
          {profileSections.map((section, index) => <ProfileRow key={section} label={section} value={section === "Veg Mode" ? "Off" : section === "Appearance" ? "Light" : undefined} border={index !== profileSections.length - 1} />)}
        </div>
      </div>
    </section>
  );
}

function ProfileRow({ label, value, border }: { label: string; value?: string; border?: boolean }) {
  const Icon = label.includes("Payment") ? CreditCard : label.includes("Veg") ? Leaf : label.includes("Appearance") ? Moon : ShoppingBag;
  return <button className={cn("flex w-full items-center justify-between px-4 py-4 text-left", border && "border-b")}><span className="flex items-center gap-3 text-sm font-black"><Icon className="h-5 w-5 text-primary" />{label}</span><span className="flex items-center gap-2 text-xs font-bold text-muted-foreground">{value}<ChevronRight className="h-4 w-4" /></span></button>;
}

function MoneyScreen({ onBack }: { onBack: () => void }) {
  return (
    <section className="min-h-screen bg-background">
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background px-4 py-3"><button onClick={onBack}><ArrowLeft className="h-5 w-5" /></button><h1 className="font-black">Zomato Money</h1></div>
      <div className="p-4">
        <div className="rounded-md border bg-card p-5 shadow-sm"><Wallet className="h-8 w-8 text-primary" /><h2 className="mt-4 text-xl font-black">Add money to enjoy one-tap, seamless payments</h2><Button className="mt-4">Add money</Button></div>
        <h2 className="mt-8 text-xs font-black uppercase tracking-[0.18em] text-muted-foreground">Transaction history</h2>
        <div className="mt-3 grid grid-cols-4 gap-2 text-xs font-black"><button className="rounded-md bg-primary py-2 text-primary-foreground">All</button><button className="rounded-md border py-2">Transactions</button><button className="rounded-md border py-2">Additions</button><button className="rounded-md border py-2">Refunds</button></div>
        <div className="mt-14 text-center"><Wallet className="mx-auto h-10 w-10 text-muted-foreground" /><p className="mt-4 font-black">Your transactions will appear here</p></div>
      </div>
    </section>
  );
}

function BottomNav({ active, onHome, onMoney, onProfile }: { active: View; onHome: () => void; onMoney: () => void; onProfile: () => void }) {
  const items = [
    { label: "Delivery", icon: Home, view: "home" as View, onClick: onHome },
    { label: "Dining", icon: Bike, view: "restaurant" as View, onClick: onHome },
    { label: "Money", icon: Wallet, view: "money" as View, onClick: onMoney },
    { label: "Profile", icon: UserRound, view: "profile" as View, onClick: onProfile }
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 grid w-full max-w-[430px] -translate-x-1/2 grid-cols-4 border-t bg-card px-3 pb-3 pt-2">
      {items.map((item) => { const Icon = item.icon; const selected = active === item.view || (item.view === "home" && active === "search"); return <button key={item.label} onClick={item.onClick} className={cn("flex flex-col items-center gap-1 rounded-md py-1 text-[11px] font-black", selected ? "text-primary" : "text-muted-foreground")}><Icon className="h-5 w-5" />{item.label}</button>; })}
    </nav>
  );
}

function Stepper({ quantity, onAdd, onRemove }: { quantity: number; onAdd: () => void; onRemove: () => void }) {
  return <div className="flex h-9 items-center overflow-hidden rounded-md border bg-card text-primary"><button className="grid h-9 w-8 place-items-center" onClick={onRemove}><Minus className="h-4 w-4" /></button><span className="w-7 text-center text-sm font-black">{quantity}</span><button className="grid h-9 w-8 place-items-center" onClick={onAdd}><Plus className="h-4 w-4" /></button></div>;
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border bg-card p-4 shadow-sm">{children}</div>;
}

function SectionTitle({ title }: { title: string }) {
  return <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-border" /><h2 className="text-center text-[12px] font-black uppercase tracking-[0.18em] text-muted-foreground">{title}</h2><span className="h-px flex-1 bg-border" /></div>;
}
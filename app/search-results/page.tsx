"use client";

import { SearchResultsScreen } from "@/components/food/mobile-food-app";
import { PageWrapper } from "@/components/food/page-wrapper";
import { useCartStore } from "@/store/cart-store";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, Suspense } from "react";
import { restaurants } from "@/lib/data";

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  
  const vegMode = useCartStore((state) => state.vegMode);
  const setVegMode = useCartStore((state) => state.setVegMode);

  // Filter restaurants based on query and vegMode preference
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const matchesVeg = !vegMode || r.pureVeg;
      const matchesSearch =
        !query ||
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(query.toLowerCase()) ||
        r.menu.some((item) => item.name.toLowerCase().includes(query.toLowerCase()));
      return matchesVeg && matchesSearch;
    });
  }, [vegMode, query]);

  return (
    <SearchResultsScreen
      searchQuery={query}
      vegMode={vegMode}
      setVegMode={setVegMode}
      onBack={() => router.push("/home")}
      onSearchClick={() => router.push("/search")}
      onRestaurant={(r) => router.push(`/restaurant?id=${r.id}`)}
      restaurants={filteredRestaurants}
    />
  );
}

export default function SearchResultsPage() {
  return (
    <PageWrapper showBottomNav={false} showCartBar={true}>
      <Suspense fallback={
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-slate-400 font-extrabold text-[14px]">Loading...</div>
        </div>
      }>
        <SearchResultsContent />
      </Suspense>
    </PageWrapper>
  );
}

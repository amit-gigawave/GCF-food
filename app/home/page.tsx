"use client";

import { HomeScreen } from "@/components/food/mobile-food-app";
import { PageWrapper } from "@/components/food/page-wrapper";
import { useCartStore } from "@/store/cart-store";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { restaurants } from "@/lib/data";

export default function HomePage() {
  const router = useRouter();
  const vegMode = useCartStore((state) => state.vegMode);
  const setVegMode = useCartStore((state) => state.setVegMode);

  // Filter restaurants on home screen based on vegMode preference
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => !vegMode || r.pureVeg);
  }, [vegMode]);

  return (
    <PageWrapper activeTab="home">
      <HomeScreen
        vegMode={vegMode}
        setVegMode={setVegMode}
        onSearch={() => router.push("/search")}
        onProfile={() => router.push("/profile")}
        onMoney={() => router.push("/money")}
        onRestaurant={(r) => router.push(`/restaurant?id=${r.id}`)}
        restaurants={filteredRestaurants}
      />
    </PageWrapper>
  );
}

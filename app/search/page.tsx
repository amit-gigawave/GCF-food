"use client";

import { SearchScreen } from "@/components/food/mobile-food-app";
import { PageWrapper } from "@/components/food/page-wrapper";
import { useRouter } from "next/navigation";

export default function SearchPage() {
  const router = useRouter();

  return (
    <PageWrapper showBottomNav={false} showCartBar={true}>
      <SearchScreen
        onBack={() => router.push("/home")}
        onSearchSubmit={(query) => router.push(`/search-results?query=${encodeURIComponent(query)}`)}
        onRestaurant={(r) => router.push(`/restaurant?id=${r.id}`)}
      />
    </PageWrapper>
  );
}

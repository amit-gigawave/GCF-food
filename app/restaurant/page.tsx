"use client";

import { RestaurantScreen } from "@/components/food/mobile-food-app";
import { PageWrapper } from "@/components/food/page-wrapper";
import { useCartStore } from "@/store/cart-store";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, Suspense } from "react";
import { restaurants } from "@/lib/data";

function RestaurantContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";

  const restaurant = useMemo(() => {
    return restaurants.find((r) => r.id === id) || restaurants[0];
  }, [id]);

  const lines = useCartStore((state) => state.lines);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const quantities = useMemo(() => {
    return Object.fromEntries(lines.map((line) => [line.item.id, line.quantity]));
  }, [lines]);

  return (
    <RestaurantScreen
      restaurant={restaurant}
      quantities={quantities}
      onBack={() => router.push("/home")}
      onAdd={(item) => addItem(restaurant, item)}
      onRemove={removeItem}
      onCheckout={() => router.push("/checkout")}
    />
  );
}

export default function RestaurantPage() {
  return (
    <PageWrapper showBottomNav={false} showCartBar={false}>
      <Suspense fallback={
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-slate-400 font-extrabold text-[14px]">Loading...</div>
        </div>
      }>
        <RestaurantContent />
      </Suspense>
    </PageWrapper>
  );
}

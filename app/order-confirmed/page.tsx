"use client";

import { OrderConfirmedScreen } from "@/components/food/mobile-food-app";
import { useCartStore } from "@/store/cart-store";
import { useRouter } from "next/navigation";

export default function OrderConfirmedPage() {
  const router = useRouter();
  const clear = useCartStore((state) => state.clear);

  return (
    <main className="min-h-screen w-full bg-white flex items-center justify-center">
      <div className="relative w-full max-w-[430px] min-h-screen bg-white flex flex-col shadow-sm">
        <OrderConfirmedScreen
          onContinue={() => {
            clear();
            router.push("/home");
          }}
        />
      </div>
    </main>
  );
}

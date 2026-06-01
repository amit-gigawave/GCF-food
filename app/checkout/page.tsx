"use client";

import { CheckoutScreen } from "@/components/food/mobile-food-app";
import { PageWrapper } from "@/components/food/page-wrapper";
import { useCartStore } from "@/store/cart-store";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CheckoutPage() {
  const router = useRouter();
  const lines = useCartStore((state) => state.lines);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);

  const [donationAmount, setDonationAmount] = useState<number | null>(null);

  return (
    <PageWrapper showBottomNav={false} showCartBar={false}>
      <CheckoutScreen
        onBack={() => router.back()}
        onClear={() => router.push("/order-confirmed")}
        onAddMoney={() => router.push("/money")}
        lines={lines}
        addItem={addItem}
        removeItem={removeItem}
        donationAmount={donationAmount}
        setDonationAmount={setDonationAmount}
      />
    </PageWrapper>
  );
}

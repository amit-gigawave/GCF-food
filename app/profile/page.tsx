"use client";

import { ProfileScreen } from "@/components/food/mobile-food-app";
import { PageWrapper } from "@/components/food/page-wrapper";
import { useCartStore } from "@/store/cart-store";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const vegMode = useCartStore((state) => state.vegMode);
  const setVegMode = useCartStore((state) => state.setVegMode);

  return (
    <PageWrapper activeTab="profile">
      <ProfileScreen
        onBack={() => router.push("/home")}
        onMoney={() => router.push("/money")}
        vegMode={vegMode}
        setVegMode={setVegMode}
      />
    </PageWrapper>
  );
}

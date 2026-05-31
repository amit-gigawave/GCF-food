"use client";

import { MoneyScreen } from "@/components/food/mobile-food-app";
import { PageWrapper } from "@/components/food/page-wrapper";
import { useRouter } from "next/navigation";

export default function MoneyPage() {
  const router = useRouter();

  return (
    <PageWrapper activeTab="money">
      <MoneyScreen onBack={() => router.push("/profile")} />
    </PageWrapper>
  );
}

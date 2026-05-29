"use client";

import { OtpScreen } from "@/components/food/mobile-food-app";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function OtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone") || "";

  return (
    <OtpScreen
      phoneNumber={phone}
      onBack={() => router.push("/")}
      onSkip={() => router.push("/home")}
      onVerifySuccess={() => router.push("/home")}
    />
  );
}

export default function OtpPage() {
  return (
    <main className="min-h-screen w-full bg-[#f4f4f6] text-slate-800 flex items-center justify-center">
      <div className="relative w-full max-w-[430px] min-h-screen bg-white flex flex-col shadow-sm">
        <Suspense fallback={
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-slate-400 font-extrabold text-[14px]">Loading...</div>
          </div>
        }>
          <OtpContent />
        </Suspense>
      </div>
    </main>
  );
}

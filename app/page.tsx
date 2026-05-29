"use client";

import { LoginScreen } from "@/components/food/mobile-food-app";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  
  return (
    <main className="h-screen w-full bg-black text-white overflow-hidden flex items-center justify-center">
      {/* Viewport container with fixed height and hidden overflow to prevent scrollability */}
      <div className="relative w-full max-w-[430px] h-screen bg-black flex flex-col justify-between overflow-hidden shadow-sm">
        <LoginScreen
          onContinue={(phone) => router.push(`/otp?phone=${phone}`)}
          onSkip={() => router.push("/home")}
        />
      </div>
    </main>
  );
}

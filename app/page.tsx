"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { loadSession } from "@/lib/matrixClient";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const session = loadSession();
    if (session) {
      router.replace("/chat");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div className="h-full flex items-center justify-center">
      <span className="matrix-glow text-sm tracking-widest matrix-cursor">LOADING</span>
    </div>
  );
}

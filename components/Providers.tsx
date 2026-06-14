"use client";

import { MatrixProvider } from "@/contexts/MatrixContext";
import type { ReactNode } from "react";

export default function Providers({ children }: { children: ReactNode }) {
  return <MatrixProvider>{children}</MatrixProvider>;
}

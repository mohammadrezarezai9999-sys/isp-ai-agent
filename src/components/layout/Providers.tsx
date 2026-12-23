"use client";

import { ProgressProvider } from "@/lib/store/progress";

export function Providers({ children }: { children: React.ReactNode }) {
  return <ProgressProvider>{children}</ProgressProvider>;
}

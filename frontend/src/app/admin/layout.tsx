import type { ReactNode } from "react";

import { TestNavbar } from "@/components/layout/test-navbar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TestNavbar />
      {children}
    </div>
  );
}

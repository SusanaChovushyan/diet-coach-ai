"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { getSession } from "@/utils/auth";

type ProtectedRouteProps = {
  children: React.ReactNode;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const session = getSession();
    if (session === null) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    }
  }, [router, pathname]);

  if (getSession() === null) return null;
  return children;
}

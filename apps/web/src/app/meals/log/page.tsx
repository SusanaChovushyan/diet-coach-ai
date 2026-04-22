"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function MealsLogRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    // Existing meal logger lives at /meals/new.
    router.replace("/meals/new");
  }, [router]);

  return null;
}

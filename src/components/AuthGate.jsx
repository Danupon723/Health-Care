"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { PageSkeleton } from "./PageHero";

/** แสดงเนื้อหาเฉพาะผู้ที่เข้าสู่ระบบแล้ว (adminOnly: เฉพาะแอดมิน) ถ้าไม่ใช่ พาไปหน้าที่เหมาะสม */
export function AuthGate({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const allowed = user && (!adminOnly || user.isAdmin);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (adminOnly && !user.isAdmin) router.replace("/");
  }, [loading, user, adminOnly, router]);

  if (!allowed) return <PageSkeleton />;
  return children;
}

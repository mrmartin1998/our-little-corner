import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { DemoShell } from "@/components/demo/demo-shell";

export const dynamic = "force-dynamic";

export default function PreviewLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DemoShell>{children}</DemoShell>;
}

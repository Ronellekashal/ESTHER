import React from "react";
import { requireAdmin } from "@/lib/auth";
import { getPublicWeddingBundle } from "@/lib/data/wedding";
import { AdminProgramClient } from "@/components/admin/AdminProgramClient";

export const dynamic = "force-dynamic";

export default async function AdminProgramPage() {
  await requireAdmin(["super_admin"]);
  const bundle = await getPublicWeddingBundle();

  return (
    <AdminProgramClient
      initialEvents={bundle.events}
      initialStory={bundle.loveStory}
    />
  );
}

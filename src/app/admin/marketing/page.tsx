import React from "react";
import { ModuleGate } from "@/components/admin/ModuleGate";
import { MarketingStudioClient } from "./MarketingStudioClient";

export default async function AdminMarketingPage() {
  return (
    <ModuleGate module="emailMarketing">
      <MarketingStudioClient />
    </ModuleGate>
  );
}

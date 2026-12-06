"use client";

import { saveKitConfigJsonAction } from "@/app/admin/actions";
import AdminKitConfigCard from "@/components/AdminKitConfigCard";
import type { KitConfig } from "@/types/kit-builder";

interface AdminKitConfigFormProps {
  initialConfig: KitConfig;
}

export default function AdminKitConfigForm({ initialConfig }: AdminKitConfigFormProps) {
  const onSaveConfig = async (
    nextConfig: KitConfig,
  ): Promise<{ ok: boolean; message?: string }> => {
    const formData = new FormData();
    formData.append("config_json", JSON.stringify(nextConfig));
    return saveKitConfigJsonAction(formData);
  };

  return (
    <AdminKitConfigCard initialConfig={initialConfig} onSaveConfig={onSaveConfig} />
  );
}

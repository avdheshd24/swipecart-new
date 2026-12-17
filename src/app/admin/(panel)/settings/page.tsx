import { getSettings } from "@/lib/settings";
import SettingsForm from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">Store settings</h1>
      <p className="mb-6 text-sm text-zinc-600">Changes apply to the live store immediately — no code or redeploy needed.</p>
      <SettingsForm settings={settings} />
    </div>
  );
}

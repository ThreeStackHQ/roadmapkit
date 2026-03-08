import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your workspace settings</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings className="h-4 w-4 text-violet-400" />
            Workspace Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Settings className="h-10 w-10 text-slate-700 mb-3" />
            <p className="text-slate-400">Settings coming soon</p>
            <p className="text-slate-600 text-sm mt-1">
              Configure your workspace, branding, and integrations here
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

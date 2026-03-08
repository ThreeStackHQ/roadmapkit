import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Check } from "lucide-react";

export default function BillingPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-slate-400 mt-1">Manage your subscription and billing</p>
      </div>

      {/* Current plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="h-4 w-4 text-violet-400" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-white">Free</span>
                <Badge variant="secondary">Active</Badge>
              </div>
              <p className="text-slate-400 text-sm mt-1">
                1 roadmap · 50 items · Community support
              </p>
            </div>
            <Button>Upgrade to Indie</Button>
          </div>
        </CardContent>
      </Card>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Indie */}
        <Card className="border-violet-500/30">
          <CardHeader>
            <CardTitle className="text-base">
              Indie{" "}
              <span className="text-violet-400">$9/mo</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              "Unlimited roadmaps",
              "Unlimited items",
              "Email voting",
              "Custom branding",
              "Priority support",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm text-slate-300">
                <Check className="h-4 w-4 text-violet-400 shrink-0" />
                {feature}
              </div>
            ))}
            <Button className="w-full mt-4">Get Started</Button>
          </CardContent>
        </Card>

        {/* Pro */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Pro{" "}
              <span className="text-violet-400">$29/mo</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              "Everything in Indie",
              "Custom domain",
              "Advanced analytics",
              "Priority support",
              "White-label branding",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm text-slate-300">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                {feature}
              </div>
            ))}
            <Button variant="outline" className="w-full mt-4">
              Get Started
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

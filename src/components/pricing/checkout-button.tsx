"use client";

// Bouton de checkout SasPay — crée un Payment PENDING puis redirige vers SasPay.
import { useState } from "react";
import { IconWorld, IconCrown, IconAlertTriangle } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import type { PlanType } from "@/lib/saspay";

export function CheckoutButton({ plan, isPro }: { plan: PlanType; isPro: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function checkout() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/payments/saspay/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planType: plan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout impossible");
      window.location.href = data.paymentUrl as string;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur réseau");
      setLoading(false);
    }
  }

  return (
    <div>
      <Button onClick={checkout} disabled={loading || isPro} variant={plan === "LIFETIME" ? "accent" : "primary"} size="lg" className="w-full">
        <IconCrown size={16} />
        {isPro ? "Déjà Pro ✓" : loading ? "Ouverture de SasPay…" : `Payer avec SasPay`}
      </Button>
      {error && (
        <p className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-semantic-error">
          <IconAlertTriangle size={14} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
      <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
        <IconWorld size={12} /> Redirection sécurisée SasPay — mobile money ou carte. PIN de test : 0000
      </p>
    </div>
  );
}

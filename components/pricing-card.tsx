"use client";

import { Button } from "@/components/ui/button";

// TODO: Define product type based on your billing provider
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
}

interface PricingCardProps {
  product: Product;
  isCurrentPlan: boolean;
  interval: "month" | "year" | "one-time";
}

export default function PricingCard({
  product,
  isCurrentPlan,
  interval,
}: PricingCardProps) {
  function getCurrencySymbol(currency_id: string) {
    switch (currency_id) {
      case "usd":
        return "$";
      case "eur":
        return "€";
      case "gbp":
        return "£";
      case "cad":
        return "$";
      case "aud":
        return "$";
      default:
        return currency_id;
    }
  }

  async function handleSelectPlan() {
    // TODO: Integrate with billing provider to create checkout session
    // Example: await createStripeCheckoutSession(product.id);
    console.log("Checkout integration pending");
  }

  const symbol = getCurrencySymbol(product.currency);
  const priceString = product.price
    ? `${symbol}${(product.price / 100).toFixed(2)}`
    : "Custom";

  return (
    <div className={`border rounded-lg p-6 space-y-4`}>
      <div className="space-y-2">
        <h3 className="text-xl font-medium">{product.name}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold">{priceString}</span>
          {product.price && (
            <span className="text-muted-foreground">/month</span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{product.description}</p>
      </div>

      <div className="space-y-4">
        <Button
          className="w-full"
          onClick={handleSelectPlan}
          disabled={true}
          variant={isCurrentPlan ? "secondary" : "default"}
          title="Billing integration pending"
        >
          {isCurrentPlan ? "Current Plan" : "Select Plan"}
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          Billing integration required
        </p>
      </div>
    </div>
  );
}

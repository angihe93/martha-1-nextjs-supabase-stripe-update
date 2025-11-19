"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import PricingCard from "@/components/pricing-card";
import { cn } from "@/utils/styles";

// TODO: Define product type based on your billing provider
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
}

export default function PricingContent({
  products,
  currentProductId,
}: {
  products: Product[];
  currentProductId: string | null;
}) {
  const [interval, setInterval] = useState<"month" | "year" | "one-time">(
    "month"
  );

  return (
    <>
      <div className="flex gap-2 mt-4">
        <Button
          className={cn(
            "bg-primary/10 text-primary hover:bg-primary/20",
            interval === "month" &&
              "bg-primary text-primary-foreground hover:bg-primary/50"
          )}
          onClick={() => setInterval("month")}
        >
          Monthly
        </Button>
        <Button
          className={cn(
            "bg-primary/10 text-primary hover:bg-primary/20",
            interval === "year" &&
              "bg-primary text-primary-foreground hover:bg-primary/50"
          )}
          onClick={() => setInterval("year")}
        >
          Yearly
        </Button>
        <Button
          className={cn(
            "bg-primary/10 text-primary hover:bg-primary/20",
            interval === "one-time" &&
              "bg-primary text-primary-foreground hover:bg-primary/50"
          )}
          onClick={() => setInterval("one-time")}
        >
          One-Time
        </Button>
      </div>
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        {products.length > 0 ? (
          products.map(product => (
            <PricingCard
              key={product.id}
              product={product}
              interval={interval}
              isCurrentPlan={
                currentProductId != null && product.id === currentProductId
              }
            />
          ))
        ) : (
          <div className="col-span-2 text-center text-muted-foreground py-8">
            No products available. Configure your billing integration to display pricing plans.
          </div>
        )}
      </div>
    </>
  );
}

import { Card } from "@/components/ui/card";

export default async function PricingPage() {
  // TODO: Integrate with billing provider to fetch products
  // Example: const products = await fetchStripeProducts();

  return (
    <>
      <div>
        <h1 className="text-2xl font-medium">Pricing Plans</h1>
        <p className="text-muted-foreground mt-2">
          Choose the perfect plan for your needs
        </p>
      </div>

      <Card className="mt-8 p-8 text-center">
        <div className="space-y-4">
          <div className="text-6xl">💳</div>
          <h2 className="text-xl font-semibold">Billing Integration Pending</h2>
          <p className="text-muted-foreground">
            Pricing plans will appear here once billing is configured.
          </p>
          <p className="text-sm text-muted-foreground">
            Integrate with your billing provider (Stripe, Paddle, etc.) to
            display pricing options.
          </p>
        </div>
      </Card>
    </>
  );
}

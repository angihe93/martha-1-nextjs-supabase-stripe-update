import { Card } from "@/components/ui/card";

export default async function Page() {
  // TODO: Integrate with billing provider to fetch subscriptions
  // Example: const subscriptions = await fetchStripeSubscriptions();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-medium">Subscriptions</h1>
          <p className="text-muted-foreground mt-2">
            Manage your subscription plans
          </p>
        </div>
      </div>
      
      <Card className="p-8 text-center">
        <div className="space-y-4">
          <div className="text-6xl">📋</div>
          <h2 className="text-xl font-semibold">Billing Integration Pending</h2>
          <p className="text-muted-foreground">
            Your subscriptions will appear here once billing is configured.
          </p>
          <p className="text-sm text-muted-foreground">
            Integrate with your billing provider to view and manage subscriptions.
          </p>
        </div>
      </Card>
    </div>
  );
}

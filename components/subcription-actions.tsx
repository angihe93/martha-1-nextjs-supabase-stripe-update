"use client";

import { Button } from "@/components/ui/button";

// TODO: Define subscription type based on your billing provider
interface Subscription {
  id: string;
  cancel_at_period_end: boolean;
  status: string;
}

export default function SubscriptionActions({
  subscription,
}: {
  subscription: Subscription;
}) {
  async function handleCancelSubscription(id: string) {
    // TODO: Integrate with billing provider to cancel subscription
    // Example: await cancelStripeSubscription(id);
    console.log("Cancel subscription integration pending", id);
  }

  async function handleReactivateSubscription(id: string) {
    // TODO: Integrate with billing provider to reactivate subscription
    // Example: await reactivateStripeSubscription(id);
    console.log("Reactivate subscription integration pending", id);
  }

  return (
    <>
      {!subscription.cancel_at_period_end && (
        <Button
          onClick={() => handleCancelSubscription(subscription.id)}
          disabled={true}
          variant="destructive"
          className="w-full"
          title="Billing integration pending"
        >
          Cancel Subscription
        </Button>
      )}
      {subscription.cancel_at_period_end && (
        <Button
          onClick={() => handleReactivateSubscription(subscription.id)}
          disabled={true}
          className="w-full"
          title="Billing integration pending"
        >
          Reactivate Subscription
        </Button>
      )}
    </>
  );
}

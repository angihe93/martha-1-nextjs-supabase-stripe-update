import { createSupabaseClient } from "@/utils/supabase/server";
import { getUserOrganization } from "@/utils/organizations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ org?: string; action?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const organization = await getUserOrganization(user.id);

  if (!organization) {
    redirect("/protected");
  }

  const action = params.action || "joined";
  const isNewOrg = action === "created";
  const isJoined = action === "joined";

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-2xl p-8 space-y-6">
        <div className="text-center space-y-4">
          <div className="text-6xl mb-4">🎉</div>

          <h1 className="text-3xl font-bold">
            Welcome to {organization.name}!
          </h1>

          {isNewOrg && (
            <p className="text-lg text-muted-foreground">
              We've created your organization based on your email domain.
            </p>
          )}

          {isJoined && (
            <p className="text-lg text-muted-foreground">
              You've joined your team's organization.
            </p>
          )}

          <div className="pt-4 space-y-3">
            <div className="flex items-center justify-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-muted-foreground" />
              <span className="text-muted-foreground">
                Organization: <strong>{organization.name}</strong>
              </span>
            </div>

            {organization.subscription_status && (
              <div className="flex items-center justify-center gap-2 text-sm">
                <div
                  className={`w-2 h-2 rounded-full ${
                    organization.subscription_status === "active" ||
                    organization.subscription_status === "trialing"
                      ? "bg-green-500"
                      : "bg-yellow-500"
                  }`}
                />
                <span className="text-muted-foreground">
                  Subscription:{" "}
                  <strong className="capitalize">
                    {organization.subscription_status}
                  </strong>
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-900">
            💡 <strong>Tip:</strong> You can rename your organization and manage
            settings anytime.
          </p>
        </div>

        <div className="space-y-3">
          <Button className="w-full" size="lg" asChild>
            <Link href="/protected">Get Started</Link>
          </Button>

          <Button variant="outline" className="w-full" asChild>
            <Link href="/protected/org-settings">Organization Settings</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

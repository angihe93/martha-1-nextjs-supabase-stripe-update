import { createSupabaseClient } from "@/utils/supabase/server";

/**
 * Entitlement checking service
 *
 * Checks if user's organization has an active subscription
 * Integrates with organization-level billing
 */

export async function checkEntitlement(feature: string): Promise<{
  hasAccess: boolean;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { hasAccess: false, error: "Not authenticated" };
    }

    // Get user's single organization with subscription status
    const { data: membership, error: memberError } = await supabase
      .from("organization_members")
      .select(
        `
        organization_id,
        organizations (
          subscription_status
        )
      `
      )
      .eq("user_id", user.id)
      .single();

    if (memberError) {
      console.error("Error fetching user organization:", memberError);
      return { hasAccess: false, error: "No organization found" };
    }

    if (!membership || !membership.organizations) {
      return { hasAccess: false, error: "No organization" };
    }

    const org = membership.organizations as { subscription_status?: string };

    // Check if organization has active subscription
    const hasActiveSubscription =
      org.subscription_status === "active" ||
      org.subscription_status === "trialing";

    console.log(
      `[Entitlement Check] Feature: ${feature} - Access: ${hasActiveSubscription}`
    );

    return { hasAccess: hasActiveSubscription };
  } catch (error) {
    console.error("Entitlement check error:", error);
    return { hasAccess: false, error: "Failed to check entitlements" };
  }
}

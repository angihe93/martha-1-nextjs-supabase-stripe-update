import { createSupabaseClient } from "@/utils/supabase/server";
import { processUserByEmailDomain } from "@/utils/organizations";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createSupabaseClient();

    // Exchange code for session
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
      code
    );

    if (exchangeError) {
      console.error("Error exchanging code for session:", exchangeError);
      return NextResponse.redirect(`${origin}/sign-in?error=auth_failed`);
    }

    // Get the authenticated user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || !user.email) {
      console.error("Error getting user:", userError);
      return NextResponse.redirect(`${origin}/sign-in?error=no_user`);
    }

    try {
      // Automatically create or join organization based on email domain
      const result = await processUserByEmailDomain(user.id, user.email);

      console.log(
        `User ${user.email} ${result.action} organization: ${result.organizationName}`
      );

      // Redirect to welcome page with organization info
      return NextResponse.redirect(
        `${origin}/onboarding/welcome?org=${result.organizationId}&action=${result.action}`
      );
    } catch (error) {
      console.error("Error processing user organization:", error);
      // If org processing fails, still let them in but send to protected page
      return NextResponse.redirect(`${origin}/protected`);
    }
  }

  // No code provided, redirect to protected
  return NextResponse.redirect(`${origin}/protected`);
}

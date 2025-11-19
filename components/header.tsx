import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createSupabaseClient } from "@/utils/supabase/server";
import { getUserOrganization } from "@/utils/organizations";

export default async function Header() {
  const client = await createSupabaseClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  
  const organization = user ? await getUserOrganization(user.id) : null;

  return (
    <nav className="border-b w-full h-16 shrink-0 flex items-center">
      <div className="px-6 w-full flex items-center justify-between mx-auto">
        <Link href="/" className="text-sm font-medium">
          Next.js SaaS Starter
        </Link>
        <div className="flex items-center gap-4">
          {user == null ? (
            <>
              <Button variant="outline" asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/sign-up">Sign Up</Link>
              </Button>
            </>
          ) : (
            <>
              <div className="text-right">
                <div className="text-sm font-medium">{user.email}</div>
                {organization && (
                  <div className="text-xs text-muted-foreground">
                    {organization.name}
                  </div>
                )}
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/protected/org-settings">Org Settings</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

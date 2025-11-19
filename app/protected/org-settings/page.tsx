import { createSupabaseClient } from "@/utils/supabase/server";
import { getUserOrganization, getOrganizationMembers, getOrganizationDomains } from "@/utils/organizations";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function OrganizationSettingsPage() {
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

  const { data: members } = await getOrganizationMembers(organization.id);
  const { data: domains } = await getOrganizationDomains(organization.id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium">Organization Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your organization, members, and billing
        </p>
      </div>

      {/* Organization Info */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">Organization Information</h2>
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="org-name">Organization Name</Label>
            <div className="flex gap-2">
              <Input
                id="org-name"
                defaultValue={organization.name}
                placeholder="Organization name"
              />
              <Button disabled title="Name editing coming soon">
                Save
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              All members can update the organization name
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="text-sm font-medium">
                {new Date(organization.created_at).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Members</p>
              <p className="text-sm font-medium">{members?.length || 0}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Members */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">Members</h2>
        <p className="text-sm text-muted-foreground">
          Members automatically join when they sign up with a verified domain
        </p>
        
        <div className="space-y-2">
          {members && members.length > 0 ? (
            members.map((member: any) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium">{member.users?.email || 'Unknown'}</p>
                  <p className="text-xs text-muted-foreground">
                    Joined {new Date(member.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled
                  title="Member management coming soon"
                >
                  Remove
                </Button>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No members yet</p>
          )}
        </div>
      </Card>

      {/* Email Domains */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">Email Domains</h2>
        <p className="text-sm text-muted-foreground">
          Anyone who signs up with these email domains will automatically join your organization
        </p>
        
        <div className="space-y-2">
          {domains && domains.length > 0 ? (
            domains.map((domain) => (
              <div
                key={domain.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono">{domain.domain}</span>
                  {domain.verified && (
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                      Verified
                    </span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled
                  title="Domain management coming soon"
                >
                  Remove
                </Button>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No domains configured</p>
          )}
        </div>
        
        <div className="flex gap-2">
          <Input placeholder="example.com" disabled />
          <Button disabled title="Domain management coming soon">
            Add Domain
          </Button>
        </div>
      </Card>

      {/* Billing */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">Billing & Subscription</h2>
        <p className="text-sm text-muted-foreground">
          All team members share one subscription
        </p>
        
        <div className="space-y-3">
          {organization.subscription_status ? (
            <div className="flex items-center gap-2 p-3 border rounded-lg">
              <div
                className={`w-2 h-2 rounded-full ${
                  organization.subscription_status === 'active' ||
                  organization.subscription_status === 'trialing'
                    ? 'bg-green-500'
                    : 'bg-yellow-500'
                }`}
              />
              <div>
                <p className="text-sm font-medium">
                  Status: <span className="capitalize">{organization.subscription_status}</span>
                </p>
                {organization.plan_name && (
                  <p className="text-xs text-muted-foreground">
                    Plan: {organization.plan_name}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No active subscription</p>
          )}
          
          <div className="flex gap-2">
            <Button asChild>
              <Link href="/protected/pricing">View Pricing Plans</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/protected/subscription">Manage Subscription</Link>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}


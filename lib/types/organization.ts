export type Organization = {
  id: string;
  name: string;
  slug?: string;
  created_at: string;
  updated_at: string;
  stripe_customer_id?: string;
  subscription_status?: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid';
  subscription_id?: string;
  plan_id?: string;
  plan_name?: string;
  current_period_start?: string;
  current_period_end?: string;
  cancel_at_period_end?: boolean;
};

export type OrganizationMember = {
  id: string;
  organization_id: string;
  user_id: string;
  created_at: string;
};

export type OrganizationDomain = {
  id: string;
  organization_id: string;
  domain: string;
  verified: boolean;
  verified_at?: string;
  created_at: string;
};

export type OrganizationWithMembers = Organization & {
  members: OrganizationMember[];
};

export type OrganizationWithDomains = Organization & {
  domains: OrganizationDomain[];
};


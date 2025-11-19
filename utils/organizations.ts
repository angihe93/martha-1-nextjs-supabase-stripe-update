import { createSupabaseClient } from "@/utils/supabase/server";
import type { Organization, OrganizationMember, OrganizationDomain } from "@/lib/types/organization";

/**
 * Process user after signup - auto-creates or joins organization based on email domain
 * This function always succeeds and returns an organization
 */
export async function processUserByEmailDomain(userId: string, email: string) {
  const supabase = await createSupabaseClient();
  
  const { data, error } = await supabase
    .rpc('process_user_by_email_domain', {
      p_user_id: userId,
      p_email: email
    });
  
  if (error) {
    console.error('Error processing user by email domain:', error);
    throw new Error('Failed to process user organization');
  }
  
  const result = data?.[0];
  
  if (!result || !result.organization_id) {
    throw new Error('Failed to create or join organization');
  }
  
  return {
    organizationId: result.organization_id,
    organizationName: result.organization_name,
    action: result.action as 'created' | 'joined' | 'existing'
  };
}

/**
 * Get the single organization that a user belongs to
 */
export async function getUserOrganization(userId: string): Promise<Organization | null> {
  const supabase = await createSupabaseClient();
  
  const { data, error } = await supabase
    .from('organization_members')
    .select(`
      organization_id,
      organizations (*)
    `)
    .eq('user_id', userId)
    .single();
  
  if (error || !data) {
    return null;
  }
  
  return data.organizations as Organization;
}

/**
 * Get all members of an organization
 */
export async function getOrganizationMembers(organizationId: string) {
  const supabase = await createSupabaseClient();
  
  const { data, error } = await supabase
    .from('organization_members')
    .select(`
      id,
      user_id,
      created_at,
      users:auth.users (
        email
      )
    `)
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: true });
  
  if (error) {
    console.error('Error fetching organization members:', error);
    return { data: null, error };
  }
  
  return { data, error: null };
}

/**
 * Update organization name
 */
export async function updateOrganizationName(organizationId: string, name: string) {
  const supabase = await createSupabaseClient();
  
  const { data, error } = await supabase
    .from('organizations')
    .update({ name })
    .eq('id', organizationId)
    .select()
    .single();
  
  return { data, error };
}

/**
 * Add a new domain to an organization
 */
export async function addOrganizationDomain(organizationId: string, domain: string) {
  const supabase = await createSupabaseClient();
  
  // Normalize domain (lowercase, remove www)
  const normalizedDomain = domain.toLowerCase().replace(/^www\./, '');
  
  const { data, error } = await supabase
    .from('organization_domains')
    .insert({
      organization_id: organizationId,
      domain: normalizedDomain,
      verified: true // Auto-verified for now
    })
    .select()
    .single();
  
  return { data, error };
}

/**
 * Get organization by domain
 */
export async function getOrganizationByDomain(domain: string): Promise<Organization | null> {
  const supabase = await createSupabaseClient();
  
  const normalizedDomain = domain.toLowerCase().replace(/^www\./, '');
  
  const { data, error } = await supabase
    .from('organization_domains')
    .select(`
      organization_id,
      organizations (*)
    `)
    .eq('domain', normalizedDomain)
    .eq('verified', true)
    .single();
  
  if (error || !data) {
    return null;
  }
  
  return data.organizations as Organization;
}

/**
 * Get all domains for an organization
 */
export async function getOrganizationDomains(organizationId: string) {
  const supabase = await createSupabaseClient();
  
  const { data, error } = await supabase
    .from('organization_domains')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: true });
  
  return { data: data as OrganizationDomain[] | null, error };
}

/**
 * Remove a member from an organization
 */
export async function removeOrganizationMember(memberId: string) {
  const supabase = await createSupabaseClient();
  
  const { error } = await supabase
    .from('organization_members')
    .delete()
    .eq('id', memberId);
  
  return { error };
}

/**
 * Remove a domain from an organization
 */
export async function removeOrganizationDomain(domainId: string) {
  const supabase = await createSupabaseClient();
  
  const { error } = await supabase
    .from('organization_domains')
    .delete()
    .eq('id', domainId);
  
  return { error };
}

/**
 * Get current user's organization
 */
export async function getCurrentUserOrganization(): Promise<Organization | null> {
  const supabase = await createSupabaseClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return null;
  }
  
  return getUserOrganization(user.id);
}


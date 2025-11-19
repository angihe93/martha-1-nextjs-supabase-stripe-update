-- ============================================
-- Fix RLS Infinite Recursion
-- ============================================
-- This migration fixes the infinite recursion error in organization_members
-- RLS policies by using a helper function with SECURITY DEFINER

-- ============================================
-- Helper Function to Get User's Organization
-- ============================================
-- This function bypasses RLS to prevent circular references
CREATE OR REPLACE FUNCTION get_user_organization_id(p_user_id UUID)
RETURNS UUID AS $$
  SELECT organization_id 
  FROM organization_members 
  WHERE user_id = p_user_id 
  LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================
-- Fix Organizations Policies
-- ============================================
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Organization members can update their org" ON organizations;

CREATE POLICY "Users can view their org"
  ON organizations FOR SELECT
  USING (id = get_user_organization_id(auth.uid()));

CREATE POLICY "Users can update their org"
  ON organizations FOR UPDATE
  USING (id = get_user_organization_id(auth.uid()));

-- ============================================
-- Fix Organization Domains Policies
-- ============================================
DROP POLICY IF EXISTS "Users can view domains of their organizations" ON organization_domains;
DROP POLICY IF EXISTS "Members can manage domains" ON organization_domains;

CREATE POLICY "Users can view org domains"
  ON organization_domains FOR SELECT
  USING (organization_id = get_user_organization_id(auth.uid()));

CREATE POLICY "Users can manage org domains"
  ON organization_domains FOR ALL
  USING (organization_id = get_user_organization_id(auth.uid()));

-- ============================================
-- Fix Organization Members Policies
-- ============================================
DROP POLICY IF EXISTS "Users can view members of their organizations" ON organization_members;
DROP POLICY IF EXISTS "Members can manage other members" ON organization_members;

-- Allow users to see their own membership (no recursion needed)
CREATE POLICY "Users can view their own membership"
  ON organization_members FOR SELECT
  USING (user_id = auth.uid());

-- Allow users to see other members of their organization
CREATE POLICY "Users can view org members"
  ON organization_members FOR SELECT
  USING (
    organization_id = get_user_organization_id(auth.uid())
  );

-- Allow users to insert members (needed for signup process)
CREATE POLICY "Users can insert org members"
  ON organization_members FOR INSERT
  WITH CHECK (
    organization_id = get_user_organization_id(auth.uid())
    OR NOT EXISTS (
      SELECT 1 FROM organization_members WHERE user_id = auth.uid()
    )
  );

-- Allow users to update members in their organization
CREATE POLICY "Users can update org members"
  ON organization_members FOR UPDATE
  USING (organization_id = get_user_organization_id(auth.uid()));

-- Allow users to delete members in their organization
CREATE POLICY "Users can delete org members"
  ON organization_members FOR DELETE
  USING (organization_id = get_user_organization_id(auth.uid()));


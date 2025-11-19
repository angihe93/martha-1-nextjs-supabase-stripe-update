-- ============================================
-- ORGANIZATIONS TABLE
-- ============================================
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Billing fields
  stripe_customer_id TEXT UNIQUE,
  subscription_status TEXT CHECK (subscription_status IN ('active', 'trialing', 'past_due', 'canceled', 'incomplete', 'incomplete_expired', 'unpaid')),
  subscription_id TEXT,
  plan_id TEXT,
  plan_name TEXT,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT FALSE
);

-- ============================================
-- ORGANIZATION DOMAINS TABLE
-- ============================================
CREATE TABLE organization_domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  domain TEXT NOT NULL UNIQUE, -- Each domain can only belong to one organization
  verified BOOLEAN DEFAULT TRUE, -- Auto-verified for now
  verified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ORGANIZATION MEMBERS TABLE
-- ============================================
CREATE TABLE organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(organization_id, user_id),
  UNIQUE(user_id) -- Each user can only belong to ONE organization
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_org_members_org_id ON organization_members(organization_id);
CREATE INDEX idx_org_members_user_id ON organization_members(user_id);
CREATE INDEX idx_org_domains_domain ON organization_domains(domain);
CREATE INDEX idx_org_domains_org_id ON organization_domains(organization_id);
CREATE INDEX idx_organizations_stripe_customer ON organizations(stripe_customer_id);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_organizations_updated_at
    BEFORE UPDATE ON organizations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Organizations
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their organizations"
  ON organizations FOR SELECT
  USING (
    id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Organization members can update their org"
  ON organizations FOR UPDATE
  USING (
    id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

-- Organization Domains
ALTER TABLE organization_domains ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view domains of their organizations"
  ON organization_domains FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can manage domains"
  ON organization_domains FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

-- Organization Members
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view members of their organizations"
  ON organization_members FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can manage other members"
  ON organization_members FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- FUNCTION: Auto-process user by email domain
-- Automatically creates or joins organization
-- ============================================
CREATE OR REPLACE FUNCTION process_user_by_email_domain(
  p_user_id UUID,
  p_email TEXT
)
RETURNS TABLE (
  organization_id UUID,
  organization_name TEXT,
  action TEXT -- 'created', 'joined', or 'error'
) AS $$
DECLARE
  v_domain TEXT;
  v_email_prefix TEXT;
  v_org_id UUID;
  v_org_name TEXT;
  v_existing_org_id UUID;
  public_domains TEXT[] := ARRAY['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'protonmail.com', 'aol.com', 'mail.com', 'zoho.com', 'yandex.com'];
BEGIN
  -- Check if user already belongs to an organization
  SELECT om.organization_id INTO v_org_id
  FROM organization_members om
  WHERE om.user_id = p_user_id
  LIMIT 1;
  
  IF v_org_id IS NOT NULL THEN
    -- User already has an organization, return it
    SELECT o.name INTO v_org_name
    FROM organizations o
    WHERE o.id = v_org_id;
    
    RETURN QUERY SELECT v_org_id, v_org_name, 'existing'::TEXT;
    RETURN;
  END IF;
  
  -- Extract domain and email prefix from email
  v_domain := split_part(p_email, '@', 2);
  v_email_prefix := split_part(split_part(p_email, '@', 1), '+', 1); -- Remove + aliases
  
  -- Check if it's a public email domain
  IF v_domain = ANY(public_domains) THEN
    -- Create unique organization for this user
    v_org_name := initcap(v_email_prefix) || '''s Workspace';
    
    INSERT INTO organizations (name)
    VALUES (v_org_name)
    RETURNING id INTO v_org_id;
    
    -- Add user to organization
    INSERT INTO organization_members (organization_id, user_id)
    VALUES (v_org_id, p_user_id);
    
    RETURN QUERY SELECT v_org_id, v_org_name, 'created'::TEXT;
    RETURN;
  END IF;
  
  -- Check if domain already exists in organization_domains
  SELECT od.organization_id INTO v_existing_org_id
  FROM organization_domains od
  WHERE od.domain = v_domain
  LIMIT 1;
  
  IF v_existing_org_id IS NOT NULL THEN
    -- Domain exists, add user to existing organization
    INSERT INTO organization_members (organization_id, user_id)
    VALUES (v_existing_org_id, p_user_id);
    
    SELECT o.name INTO v_org_name
    FROM organizations o
    WHERE o.id = v_existing_org_id;
    
    RETURN QUERY SELECT v_existing_org_id, v_org_name, 'joined'::TEXT;
    RETURN;
  END IF;
  
  -- Domain doesn't exist, create new organization
  -- Generate org name from domain (e.g., "acme.com" -> "Acme Team")
  v_org_name := initcap(split_part(v_domain, '.', 1)) || ' Team';
  
  INSERT INTO organizations (name)
  VALUES (v_org_name)
  RETURNING id INTO v_org_id;
  
  -- Create domain record
  INSERT INTO organization_domains (organization_id, domain, verified)
  VALUES (v_org_id, v_domain, TRUE);
  
  -- Add user to organization
  INSERT INTO organization_members (organization_id, user_id)
  VALUES (v_org_id, p_user_id);
  
  RETURN QUERY SELECT v_org_id, v_org_name, 'created'::TEXT;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'error'::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


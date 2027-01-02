// tenancy's domainResponse (backend/tenancy/internal/api/handler.go), pinned by contracts/tenancy-domains.json.
export interface Domain {
  id: string
  name: string
  displayName: string
  joinPolicy: string
  parentId?: string
  isPublic: boolean
  memberCount?: number
}

export interface DomainMembership {
  domainName: string
  role: string
  externalId?: string
}

// One page of GET /gateway/domains/{domain}/members, pinned by contracts/domain-members.json.
export interface DomainMembersPage {
  members: DomainMember[]
  hasMore: boolean
}

export interface DomainMember {
  accountId: string
  /** Empty, like the email, when the account was deleted. */
  name: string
  email: string
  role: string
  joinedAt: string
}

export interface SubdomainItem {
  name: string
  displayName: string
  hasMembersAccess: boolean
}

export interface UnifiedDomainGroup {
  name: string
  role: string
  canUpload: boolean
  hasMembersAccess: boolean
  subdomains: SubdomainItem[]
}

export interface DomainToAddWithMaster {
  name: string
  masterDomain?: string
}

export interface DomainToAddWithVisibilityPayload extends DomainToAddWithMaster {
  isVisibleFromOutside: boolean
}

// A domain row in the redesigned Domains table: public domains plus the private
// domains the user belongs to, with role and counts overlaid.
export interface DomainRow {
  name: string
  isPrivate: boolean
  role?: string
  isSubscribed: boolean
  memberCount?: number
  buildingCount?: number
}

export interface DomainSubscriptionRowProps {
  id: number
  name: string
  isSubscribed: boolean
  isPrivate: boolean
  role?: string
  memberCount?: number
  buildingCount?: number
}

export enum ExhibitionStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum BoothStatus {
  AVAILABLE = 'available',
  RESERVED = 'reserved',
  SOLD = 'sold',
  LOCKED = 'locked',
  HELD = 'held',
}

export enum BoothType {
  STANDARD = 'standard',
  RAW_SPACE = 'raw_space',
  SPECIAL = 'special',
  DOUBLE_DECK = 'double_deck',
}

export enum OrderStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  COMPLETED = 'completed',
}

export enum ExhibitorStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

export enum BadgeType {
  EXHIBITOR = 'exhibitor',
  VISITOR = 'visitor',
  STAFF = 'staff',
  CONSTRUCTION = 'construction',
  MEDIA = 'media',
  VIP = 'vip',
}

export enum BadgeStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  USED = 'used',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  LOST = 'lost',
}

export enum ConstructionStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  REVIEWING = 'reviewing',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CONSTRUCTION = 'construction',
  COMPLETED = 'completed',
  INSPECTED = 'inspected',
  CANCELLED = 'cancelled',
}

export enum InspectionStatus {
  PENDING = 'pending',
  PASS = 'pass',
  FAIL = 'fail',
  WARNING = 'warning',
}

export enum ComplaintStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

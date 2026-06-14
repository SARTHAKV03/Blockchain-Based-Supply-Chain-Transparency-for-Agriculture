// Global type definitions for AgriChain application

export interface IUser {
  id: string;
  email: string;
  role: UserRole;
  organization?: IOrganization;
  profile: IUserProfile;
  isVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface IUserProfile {
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  address?: IAddress;
  preferences: IUserPreferences;
}

export interface IUserPreferences {
  language: string;
  timezone: string;
  notifications: INotificationSettings;
  theme: 'light' | 'dark' | 'auto';
}

export interface INotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
  inApp: boolean;
}

export interface IOrganization {
  id: string;
  name: string;
  type: OrganizationType;
  address: IAddress;
  contactInfo: IContactInfo;
  certifications: ICertification[];
  blockchainAddress?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface IAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface IContactInfo {
  email: string;
  phone: string;
  website?: string;
  socialMedia?: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
  };
}

export interface ICertification {
  id: string;
  name: string;
  issuedBy: string;
  issuedDate: string;
  expiryDate: string;
  documentUrl?: string;
  verificationHash?: string;
  status: 'active' | 'expired' | 'revoked';
}

export interface IProduct {
  id: string;
  name: string;
  type: ProductType;
  batchNumber: string;
  description?: string;
  images: string[];
  origin: IOriginInfo;
  currentOwner: string;
  currentLocation?: IAddress;
  status: ProductStatus;
  tags?: string[];
  qrCode: string;
  blockchainHash?: string;
  certifications: ICertification[];
  nutritionalInfo?: INutritionalInfo;
  sustainabilityMetrics?: ISustainabilityMetrics;
  // Harvest traceability
  harvestId?: string; // Links product back to the harvest it was converted from
  qualityGrade?: string; // Inherited from harvest quality
  producedBy?: string; // User ID who produced/converted this
  createdAt: string;
  updatedAt: string;
}

export interface IOriginInfo {
  farmName: string;
  farmerName: string;
  harvestDate: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  farmingMethod: 'organic' | 'conventional' | 'hydroponic' | 'greenhouse';
  certifications: string[];
}

export interface INutritionalInfo {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
  fiber: number;
  vitamins: Record<string, number>;
  minerals: Record<string, number>;
}

export interface ISustainabilityMetrics {
  carbonFootprint: number; // kg CO2
  waterUsage: number; // liters
  energyUsage: number; // kWh
  packagingType: string;
  transportDistance: number; // km
}

export interface ISupplyChainEvent {
  id: string;
  productId: string;
  eventType: EventType;
  timestamp: string;
  location: IAddress;
  performer: string;
  organizationId: string;
  details: IEventDetails;
  documents: IDocument[];
  blockchainTransactionHash?: string;
  status: 'pending' | 'confirmed' | 'failed';
}

export interface IEventDetails {
  description: string;
  metadata: Record<string, any>;
  qualityMetrics?: IQualityMetrics;
  temperature?: number;
  humidity?: number;
  conditions?: string;
}

export interface IQualityMetrics {
  overallScore: number; // 0-100
  freshness: number;
  appearance: number;
  safety: number;
  compliance: number;
  testResults?: ITestResult[];
}

export interface ITestResult {
  testType: string;
  result: string;
  value?: number;
  unit?: string;
  testedBy: string;
  testDate: string;
  certificationBody?: string;
}

export interface IDocument {
  id: string;
  name: string;
  type: DocumentType;
  url: string;
  hash?: string;
  uploadedBy: string;
  uploadedAt: string;
  size: number;
  mimeType: string;
}

export interface IAnalytics {
  totalProducts: number;
  activeProducts: number;
  completedJourneys: number;
  averageTransitTime: number;
  qualityScore: number;
  sustainabilityScore: number;
  trendsData: ITrendData[];
}

export interface ITrendData {
  date: string;
  value: number;
  category: string;
}

export interface INotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
}

// Enums
export enum UserRole {
  PRODUCER = 'producer',
  PROCESSOR = 'processor',
  DISTRIBUTOR = 'distributor',
  RETAILER = 'retailer',
  CONSUMER = 'consumer',
  ADMIN = 'admin'
}

export enum OrganizationType {
  FARM = 'farm',
  PROCESSING_FACILITY = 'processing_facility',
  LOGISTICS_COMPANY = 'logistics_company',
  RETAIL_STORE = 'retail_store',
  CERTIFICATION_BODY = 'certification_body'
}

export enum ProductType {
  FRUITS = 'fruits',
  VEGETABLES = 'vegetables',
  GRAINS = 'grains',
  DAIRY = 'dairy',
  MEAT = 'meat',
  SEAFOOD = 'seafood',
  PROCESSED_FOOD = 'processed_food',
  BEVERAGES = 'beverages'
}

export enum ProductStatus {
  READY_PRODUCT = 'ready_product', // Status for freshly converted products from harvest
  PACKAGED = 'packaged',           // Product is packaged and ready for shipment
  IN_TRANSIT = 'in_transit',       // Product is being transported
  DISTRIBUTED = 'distributed',     // Product has reached distribution centers
  RETAIL_READY = 'retail_ready',   // Product is ready for retail sale
  SOLD = 'sold',                   // Product has been sold to end customer
  RECALLED = 'recalled'            // Product has been recalled for safety/quality issues
}

export enum EventType {
  HARVEST = 'harvest',
  PROCESSING_START = 'processing_start',
  PROCESSING_COMPLETE = 'processing_complete',
  QUALITY_CHECK = 'quality_check',
  PACKAGING = 'packaging',
  SHIPMENT = 'shipment',
  DELIVERY = 'delivery',
  STORAGE = 'storage',
  RETAIL_RECEIVED = 'retail_received',
  SALE = 'sale',
  RECALL = 'recall'
}

export enum DocumentType {
  CERTIFICATE = 'certificate',
  TEST_REPORT = 'test_report',
  INVOICE = 'invoice',
  SHIPPING_DOCUMENT = 'shipping_document',
  INSPECTION_REPORT = 'inspection_report',
  PHOTO = 'photo',
  VIDEO = 'video'
}

export enum NotificationType {
  SYSTEM = 'system',
  PRODUCT_UPDATE = 'product_update',
  QUALITY_ALERT = 'quality_alert',
  SHIPMENT_UPDATE = 'shipment_update',
  CERTIFICATION_EXPIRY = 'certification_expiry',
  RECALL_NOTICE = 'recall_notice'
}

// API Response Types
export interface IApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface IApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// Form Types
export interface IProductFormData {
  name: string;
  type: ProductType;
  description: string;
  images: File[];
  origin: Partial<IOriginInfo>;
  certifications: string[];
}

export interface IEventFormData {
  eventType: EventType;
  location: Partial<IAddress>;
  description: string;
  qualityMetrics?: Partial<IQualityMetrics>;
  documents: File[];
}

export interface IOrganizationFormData {
  name: string;
  type: OrganizationType;
  address: IAddress;
  contactInfo: IContactInfo;
  certifications: File[];
}

// Harvest Management Types
export enum QualityGrade {
  A = 'A',
  B = 'B',
  C = 'C'
}

export enum HarvestStatus {
  FARMING = 'farming',     // Stage 1: Crop cultivation in progress
  HARVESTED = 'harvested', // Stage 2: Crop harvested from field
  STORAGE = 'storage',     // Stage 3: Stored and ready for processing
  CONVERTED = 'converted', // Final: Converted to product (via Convert button)
  ARCHIVED = 'archived'
}

export interface IHarvest {
  id: string;
  cropType: string; // Maps to ProductType for consistency
  harvestDate: string; // ISO date string
  quantity: number;
  unit: string; // kg, tons, pieces, etc.
  fieldName: string;
  plotLocation?: string; // Optional GPS coordinates or plot identifier
  qualityGrade: QualityGrade;
  notes?: string;
  status: HarvestStatus;
  
  // Traceability data
  farmerId: string;
  farmerName: string;
  farmName: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Product conversion tracking
  convertedToProducts?: string[]; // Product IDs created from this harvest
  totalConverted?: number; // Quantity converted to products
}

export interface HarvestFormData {
  cropType: string;
  harvestDate: string;
  quantity: number | string;
  unit: string;
  fieldName: string;
  plotLocation: string;
  qualityGrade: QualityGrade | '';
  status: HarvestStatus | '';
  notes: string;
}

export interface HarvestFilters {
  cropType: string;
  status: HarvestStatus | '';
  qualityGrade: QualityGrade | '';
  searchTerm: string;
  dateRange: {
    start: string;
    end: string;
  } | null;
}

export interface HarvestState {
  harvests: IHarvest[];
  currentHarvest: IHarvest | null;
  isLoading: boolean;
  error: string | null;
  filters: HarvestFilters;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

// Quality Control Types
export interface IQualityInspection {
  id: string;
  harvestId: string;
  productId?: string;
  batchId: string;
  inspectorId: string;
  inspectionDate: string;
  inspectionType: QualityInspectionType;
  status: QualityInspectionStatus;
  metrics: IDetailedQualityMetrics;
  notes: string;
  images: string[];
  blockchainHash?: string;
  isBlockchainVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IDetailedQualityMetrics {
  appearance: QualityScore;
  freshness: QualityScore;
  size: QualityScore;
  color: QualityScore;
  texture: QualityScore;
  aroma: QualityScore;
  overallGrade: QualityGrade;
  defectPercentage: number;
  moistureContent?: number;
  sugarContent?: number;
  pesticideResidues: boolean;
  organicCertified: boolean;
}

export enum QualityInspectionType {
  HARVEST = 'HARVEST',
  PRE_PROCESSING = 'PRE_PROCESSING',
  POST_PROCESSING = 'POST_PROCESSING',
  PACKAGING = 'PACKAGING',
  STORAGE = 'STORAGE',
  SHIPPING = 'SHIPPING'
}

export enum QualityInspectionStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum QualityScore {
  EXCELLENT = 5,
  GOOD = 4,
  AVERAGE = 3,
  POOR = 2,
  UNACCEPTABLE = 1
}

export interface QualityInspectionFilters {
  inspectionType: QualityInspectionType | '';
  status: QualityInspectionStatus | '';
  grade: QualityGrade | '';
  searchTerm: string;
  dateRange: {
    start: string;
    end: string;
  } | null;
  inspectorId: string;
}

export interface IQualityState {
  inspections: IQualityInspection[];
  currentInspection: IQualityInspection | null;
  isLoading: boolean;
  error: string | null;
  filters: QualityInspectionFilters;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}
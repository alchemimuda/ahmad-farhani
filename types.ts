
export enum InspectionCategory {
  SARANA = 'Sarana',
  PRASARANA = 'Prasarana',
  INSTALASI = 'Instalasi',
  PERALATAN = 'Peralatan'
}

export enum InspectionPeriod {
  BULANAN = 'Bulanan',
  TRIWULAN = 'Triwulan',
  EMPAT_BULAN = '4 Bulan',
  ENAM_BULAN = '6 Bulan',
  TAHUNAN = '1 Tahun'
}

export enum InspectionStatus {
  SAFE = 'Safe',
  MINOR_ISSUE = 'Minor Issue',
  CRITICAL = 'Critical',
  MAINTENANCE = 'Maintenance'
}

export enum UserRole {
  ADMIN = 'Admin',
  INSPECTOR = 'Inspector'
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  password?: string;
  lastLogin?: string;
}

export interface InspectionRecord {
  id: string;
  timestamp: string;
  category: InspectionCategory;
  period: InspectionPeriod;
  itemName: string;
  location: string;
  inspector: string;
  status: InspectionStatus;
  notes: string;
  photoUrl?: string;
  equipmentType?: string; // Sub-kategori untuk Peralatan
}

export interface MasterAsset {
  id: string;
  name: string;
  category: InspectionCategory;
  location: string;
  inspectionPeriod: InspectionPeriod;
  lastInspected?: string;
  currentStatus?: InspectionStatus;
  equipmentType?: string; // Sub-kategori untuk Peralatan
}

export interface DashboardStats {
  totalInspections: number;
  criticalIssues: number;
  pendingMaintenance: number;
  safetyScore: number;
}


import { InspectionCategory, InspectionStatus, InspectionRecord, InspectionPeriod, MasterAsset, User, UserRole } from './types';

export const INITIAL_DISTRICTS = [
  'Distrik Berau',
  'Distrik Sangatta',
  'Distrik Bengalon',
  'Distrik Melak'
];

export const INITIAL_USERS: User[] = [
  { id: 'USR-001', username: 'admin', fullName: 'Administrator Utama', role: UserRole.ADMIN, password: 'admin' },
  { id: 'USR-002', username: 'andi', fullName: 'Andi Wijaya', role: UserRole.INSPECTOR, password: '123456' },
  { id: 'USR-003', username: 'budi', fullName: 'Budi Santoso', role: UserRole.INSPECTOR, password: '123456' },
];

export const INITIAL_EQUIPMENT_TYPES = [
  'Buldozer',
  'Grader',
  'Heavy Dump Truck',
  'Crane Truck',
  'Lighting Tower',
  'Tyre Truck',
  'Excavator PC2000',
  'Excavator PC1250',
  'Excavator PC400',
  'Forklift',
  'Compactor',
  'Water Truck'
];

export const MASTER_ASSETS: MasterAsset[] = [
  { id: 'AST-001', name: 'Bulldozer D85ESS-2', category: InspectionCategory.PERALATAN, equipmentType: 'Buldozer', location: 'Pit North', inspectionPeriod: InspectionPeriod.BULANAN, lastInspected: '2024-05-10T08:00:00Z', currentStatus: InspectionStatus.SAFE },
  { id: 'AST-002', name: 'Excavator PC2000-8', category: InspectionCategory.PERALATAN, equipmentType: 'Excavator PC2000', location: 'Pit Central', inspectionPeriod: InspectionPeriod.BULANAN, lastInspected: '2024-05-20T08:30:00Z', currentStatus: InspectionStatus.MAINTENANCE },
  { id: 'AST-003', name: 'Workshop Main A', category: InspectionCategory.SARANA, location: 'Industrial Area', inspectionPeriod: InspectionPeriod.TRIWULAN, lastInspected: '2024-05-19T14:45:00Z', currentStatus: InspectionStatus.CRITICAL },
  { id: 'AST-004', name: 'Genset Cummins 500kVA', category: InspectionCategory.INSTALASI, location: 'Camp Site', inspectionPeriod: InspectionPeriod.BULANAN, lastInspected: '2024-05-20T10:00:00Z', currentStatus: InspectionStatus.SAFE },
  { id: 'AST-005', name: 'Haul Road KM 05-10', category: InspectionCategory.PRASARANA, location: 'Main Route', inspectionPeriod: InspectionPeriod.TRIWULAN, lastInspected: '2024-05-20T09:15:00Z', currentStatus: InspectionStatus.MINOR_ISSUE },
  { id: 'AST-006', name: 'Pompa Dewatering P-01', category: InspectionCategory.INSTALASI, location: 'Sump Area', inspectionPeriod: InspectionPeriod.BULANAN },
  { id: 'AST-007', name: 'Fuel Tank 50KL', category: InspectionCategory.INSTALASI, location: 'Fuel Station', inspectionPeriod: InspectionPeriod.ENAM_BULAN },
  { id: 'AST-008', name: 'Mess Karyawan Blok B', category: InspectionCategory.SARANA, location: 'Residential', inspectionPeriod: InspectionPeriod.TAHUNAN },
  { id: 'AST-009', name: 'Jembatan Timbang', category: InspectionCategory.PRASARANA, location: 'Port Area', inspectionPeriod: InspectionPeriod.TRIWULAN },
  { id: 'AST-010', name: 'Lighting Tower LT-05', category: InspectionCategory.PERALATAN, equipmentType: 'Lighting Tower', location: 'Pit South', inspectionPeriod: InspectionPeriod.BULANAN },
];

export const MOCK_INSPECTIONS: InspectionRecord[] = [
  {
    id: 'INS-001',
    timestamp: '2024-05-20T08:30:00Z',
    category: InspectionCategory.PERALATAN,
    equipmentType: 'Excavator PC2000',
    period: InspectionPeriod.BULANAN,
    itemName: 'Excavator PC2000-8',
    location: 'Pit North-1',
    inspector: 'Andi Wijaya',
    status: InspectionStatus.MAINTENANCE,
    notes: 'Kebocoran sistem hidrolik pada arm.',
  },
  {
    id: 'INS-002',
    timestamp: '2024-05-20T09:15:00Z',
    category: InspectionCategory.PRASARANA,
    period: InspectionPeriod.TRIWULAN,
    itemName: 'Haul Road KM 05-10',
    location: 'Main Road',
    inspector: 'Budi Santoso',
    status: InspectionStatus.MINOR_ISSUE,
    notes: 'Ada lubang kecil di tikungan KM 12.5.',
  },
  {
    id: 'INS-003',
    timestamp: '2024-05-20T10:00:00Z',
    category: InspectionCategory.INSTALASI,
    period: InspectionPeriod.BULANAN,
    itemName: 'Genset Cummins 500kVA',
    location: 'Office Camp',
    inspector: 'Citra Dewi',
    status: InspectionStatus.SAFE,
    notes: 'Kondisi optimal setelah overhaul minggu lalu.',
  },
  {
    id: 'INS-004',
    timestamp: '2024-05-19T14:45:00Z',
    category: InspectionCategory.SARANA,
    period: InspectionPeriod.TAHUNAN,
    itemName: 'Workshop Main A',
    location: 'Industrial Area',
    inspector: 'Andi Wijaya',
    status: InspectionStatus.CRITICAL,
    notes: 'Atap bocor dekat panel listrik utama.',
  },
  {
    id: 'INS-005',
    timestamp: '2024-05-19T11:20:00Z',
    category: InspectionCategory.PERALATAN,
    equipmentType: 'Heavy Dump Truck',
    period: InspectionPeriod.ENAM_BULAN,
    itemName: 'Dump Truck HD785',
    location: 'Stockpile 1',
    inspector: 'Budi Santoso',
    status: InspectionStatus.SAFE,
    notes: 'Pemeriksaan rutin ban dan rem.',
  }
];

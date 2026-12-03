import {
  CreateMedicalRecordPayload,
  MedicalRecordDetail,
  MedicalRecordSummary,
  PatientForMedicalRecord,
  UpdateMedicalRecordPayload,
} from '../entities/medical-record.entity';

export interface MedicalRecordsRepository {
  getMedicalRecords(): Promise<MedicalRecordSummary[]>;
  getMyMedicalRecord(): Promise<MedicalRecordDetail | null>;
  getPatientById(patientId: string): Promise<PatientForMedicalRecord>;
  createMedicalRecord(payload: CreateMedicalRecordPayload): Promise<void>;
  getMedicalRecordById(id: string): Promise<MedicalRecordDetail>;
  updateMedicalRecord(
    id: string,
    payload: UpdateMedicalRecordPayload,
  ): Promise<MedicalRecordDetail>;
  deleteMedicalRecord(id: string): Promise<void>;
}
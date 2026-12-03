import { MedicalRecordsDatasource } from '../../domain/datasources/medical-records.datasource';
import {
  CreateMedicalRecordPayload,
  MedicalRecordDetail,
  MedicalRecordSummary,
  PatientForMedicalRecord,
  UpdateMedicalRecordPayload,
} from '../../domain/entities/medical-record.entity';
import { MedicalRecordsRepository } from '../../domain/repositories/medical-records.repository';

export class MedicalRecordsRepositoryImpl implements MedicalRecordsRepository {
  constructor(private readonly datasource: MedicalRecordsDatasource) {}

  getMedicalRecords(): Promise<MedicalRecordSummary[]> {
    return this.datasource.getMedicalRecords();
  }

  getMyMedicalRecord(): Promise<MedicalRecordDetail | null> {
    return this.datasource.getMyMedicalRecord();
  }

  getPatientById(patientId: string): Promise<PatientForMedicalRecord> {
    return this.datasource.getPatientById(patientId);
  }

  createMedicalRecord(payload: CreateMedicalRecordPayload): Promise<void> {
    return this.datasource.createMedicalRecord(payload);
  }

  getMedicalRecordById(id: string): Promise<MedicalRecordDetail> {
    return this.datasource.getMedicalRecordById(id);
  }

  updateMedicalRecord(
    id: string,
    payload: UpdateMedicalRecordPayload,
  ): Promise<MedicalRecordDetail> {
    return this.datasource.updateMedicalRecord(id, payload);
  }

  deleteMedicalRecord(id: string): Promise<void> {
    return this.datasource.deleteMedicalRecord(id);
  }
}
import { PrescriptionsDatasource } from '../../domain/datasources/prescriptions.datasource';
import {
  CreatePrescriptionPayload,
  ExerciseCatalogItem,
  MedicalRecordDetail,
  PatientDetails,
  PatientRecordSummary,
  PatientWithPrescriptions,
  Prescription,
  UpdatePrescriptionPayload,
} from '../../domain/entities/prescriptions.entity';
import { PrescriptionsRepository } from '../../domain/repositories/prescriptions.repository';

export class PrescriptionsRepositoryImpl implements PrescriptionsRepository {
  constructor(private readonly datasource: PrescriptionsDatasource) {}

  getSinglePrescriptions(): Promise<Prescription[]> {
    return this.datasource.getSinglePrescriptions();
  }

  getPrescriptionById(id: string): Promise<Prescription> {
    return this.datasource.getPrescriptionById(id);
  }

  createPrescription(payload: CreatePrescriptionPayload): Promise<void> {
    return this.datasource.createPrescription(payload);
  }

  updatePrescription(id: string, payload: UpdatePrescriptionPayload): Promise<void> {
    return this.datasource.updatePrescription(id, payload);
  }

  deletePrescription(id: string): Promise<void> {
    return this.datasource.deletePrescription(id);
  }

  getPatientsWithPrescriptions(): Promise<PatientWithPrescriptions[]> {
    return this.datasource.getPatientsWithPrescriptions();
  }

  getPatientPrescriptions(patientId: string): Promise<Prescription[]> {
    return this.datasource.getPatientPrescriptions(patientId);
  }

  getPatientDetails(patientId: string): Promise<PatientDetails> {
    return this.datasource.getPatientDetails(patientId);
  }

  getPatientById(patientId: string): Promise<PatientRecordSummary> {
    return this.datasource.getPatientById(patientId);
  }

  getMedicalRecordByPatientId(patientId: string): Promise<MedicalRecordDetail> {
    return this.datasource.getMedicalRecordByPatientId(patientId);
  }

  getExerciseCatalog(): Promise<ExerciseCatalogItem[]> {
    return this.datasource.getExerciseCatalog();
  }

  markAsCompleted(id: string): Promise<Prescription> {
    return this.datasource.markAsCompleted(id);
  }
}
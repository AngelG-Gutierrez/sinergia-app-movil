import {
  CreatePrescriptionPayload,
  ExerciseCatalogItem,
  MedicalRecordDetail,
  PatientDetails,
  PatientRecordSummary,
  PatientWithPrescriptions,
  Prescription,
  UpdatePrescriptionPayload,
} from '../entities/prescriptions.entity';

export interface PrescriptionsDatasource {
  getSinglePrescriptions(): Promise<Prescription[]>;
  getPrescriptionById(id: string): Promise<Prescription>;
  createPrescription(payload: CreatePrescriptionPayload): Promise<void>;
  updatePrescription(id: string, payload: UpdatePrescriptionPayload): Promise<void>;
  deletePrescription(id: string): Promise<void>;
  getPatientsWithPrescriptions(): Promise<PatientWithPrescriptions[]>;
  getPatientPrescriptions(patientId: string): Promise<Prescription[]>;
  getPatientDetails(patientId: string): Promise<PatientDetails>;
  getPatientById(patientId: string): Promise<PatientRecordSummary>;
  getMedicalRecordByPatientId(patientId: string): Promise<MedicalRecordDetail>;
  getExerciseCatalog(): Promise<ExerciseCatalogItem[]>;
  markAsCompleted(id: string): Promise<Prescription>;
}
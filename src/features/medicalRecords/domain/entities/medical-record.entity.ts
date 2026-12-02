export interface ApiErrorResponse {
  message?: string | string[];
  statusCode?: number;
}

export interface PatientForMedicalRecord {
  id: string;
  name: string;
  email: string;
  age: string | number;
  hasMedicalRecord: boolean;
}

export interface MedicalRecordPatient {
  id: string;
  name: string;
  email?: string;
  birthDate?: string;
}

export interface MedicalRecordSummary {
  id: string;
  patientId: string;
  diagnosis: string;
  history: string;
  evolution: string;
  createdAt: string;
  patient: MedicalRecordPatient;
}

export interface MedicalRecordDetail {
  id: string;
  patientId: string;
  diagnosis: string;
  history: string;
  evolution: string;
  createdAt: string;
  patient: {
    id: string;
    name: string;
    email: string;
    birthDate: string;
  };
}

export interface CreateMedicalRecordPayload {
  patientId: string;
  diagnosis: string;
  history: string;
  evolution: string;
}

export interface UpdateMedicalRecordPayload {
  history: string;
  diagnosis: string;
  evolution: string;
}
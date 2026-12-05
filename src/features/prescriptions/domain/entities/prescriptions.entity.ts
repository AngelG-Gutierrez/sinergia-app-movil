export interface Prescription {
  id: string;
  patientId?: string;
  exerciseName: string;
  description: string;
  frequency: string;
  series?: string | null;
  duration?: string | null;
  equipment?: string | null;
  mediaUrl?: string | null;
  completed?: boolean;
  submittingComplete?: boolean;
  createdAt?: string;
}

export interface PrescriptionSummary {
  id: string;
  exerciseName: string;
  createdAt: string;
}

export interface PatientWithPrescriptions {
  id: string;
  name: string;
  exercisesCount: number;
  prescriptions: PrescriptionSummary[];
  lastAssignedAt: string | null;
}

export interface PatientDetails {
  id: string;
  name: string;
  email: string;
  age: string | number;
  hasMedicalRecord: boolean;
}

export interface ApiErrorResponse {
  message?: string | string[];
  statusCode?: number;
}

export interface PatientRecordSummary {
  id: string;
  name: string;
  email: string;
  age: string | number;
  hasMedicalRecord: boolean;
}

export interface MedicalRecordDetail {
  id?: string;
  patientId: string;
  diagnosis: string;
  history: string;
  evolution: string;
  createdAt?: string;
  patient?: {
    id: string;
    name: string;
    email: string;
    birthDate: string;
  };
}

export interface ExerciseCatalogItem {
  exerciseId: string;
  name: string;
  nameEs?: string;
  descriptionEs?: string;
  gifUrl: string;
  targetMuscles: string[];
  targetMusclesEs?: string[];
  bodyParts: string[];
  bodyPartsEs?: string[];
  equipments: string[];
  equipmentsEs?: string[];
  secondaryMuscles?: string[];
  secondaryMusclesEs?: string[];
  instructions?: string[];
  instructionsEs?: string[];
}

export interface SelectedExercise {
  key: string;
  exerciseId: string;
  exerciseName: string;
  description: string;
  mediaUrl: string;
  frequency: string;
  duration: string;
  equipment: string;
}

export interface CreatePrescriptionPayload {
  patientId: string;
  exerciseName: string;
  description: string;
  frequency: string;
  duration: string;
  equipment?: string;
  mediaUrl?: string;
}

export interface UpdatePrescriptionPayload {
  exerciseName: string;
  description: string;
  frequency: string;
  duration: string;
  equipment?: string;
  mediaUrl?: string;
}

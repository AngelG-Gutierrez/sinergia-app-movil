import { httpClient } from '@/core/api/axios.adapter';
import * as SecureStore from 'expo-secure-store';
import { PrescriptionsDatasource } from '../../domain/datasources/prescriptions.datasource';
import {
  ApiErrorResponse,
  CreatePrescriptionPayload,
  ExerciseCatalogItem,
  MedicalRecordDetail,
  PatientDetails,
  PatientRecordSummary,
  PatientWithPrescriptions,
  Prescription,
  UpdatePrescriptionPayload,
} from '../../domain/entities/prescriptions.entity';

const API_EXERCISES = 'https://oss.exercisedb.dev/api/v1';
const EXERCISE_API_PAGE_SIZE = 25;

const parseApiResponse = async <T,>(
  response: Response,
): Promise<T | ApiErrorResponse> => {
  const responseText = await response.text();
  if (!responseText) return {};

  try {
    return JSON.parse(responseText) as T;
  } catch {
    return { message: responseText };
  }
};

const getApiErrorMessage = (message?: string | string[]) => {
  if (Array.isArray(message)) return message.join('\n');
  return message || 'Ocurrió un error inesperado.';
};

const getExerciseArray = (data: any): ExerciseCatalogItem[] => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.exercises)) return data.exercises;
  return [];
};

export class PrescriptionsDatasourceImpl implements PrescriptionsDatasource {
  private getBaseUrl(): string {
    const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
    if (!baseUrl) throw new Error('API_URL_NOT_CONFIGURED');
    return baseUrl;
  }

  private async getToken(): Promise<string> {
    const token = await SecureStore.getItemAsync('access_token');
    if (!token) throw new Error('SESSION_EXPIRED');
    return token;
  }

  async getSinglePrescriptions(): Promise<Prescription[]> {
    return httpClient.get<Prescription[]>('/prescriptions/single');
  }

  async getPrescriptionById(id: string): Promise<Prescription> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/prescriptions/${encodeURIComponent(id)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const result = await parseApiResponse<Prescription>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }

    return result as Prescription;
  }

  async createPrescription(payload: CreatePrescriptionPayload): Promise<void> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(`${baseUrl}/prescriptions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await parseApiResponse<unknown>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }
  }

  async updatePrescription(id: string, payload: UpdatePrescriptionPayload): Promise<void> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/prescriptions/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    const result = await parseApiResponse<unknown>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }
  }

  async deletePrescription(id: string): Promise<void> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/prescriptions/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const result = await parseApiResponse<{ message?: string }>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }
  }

  async getPatientsWithPrescriptions(): Promise<PatientWithPrescriptions[]> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(`${baseUrl}/prescriptions/admin`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await parseApiResponse<PatientWithPrescriptions[]>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }

    return Array.isArray(result) ? result : [];
  }

  async getPatientPrescriptions(patientId: string): Promise<Prescription[]> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/prescriptions/admin/patients/${encodeURIComponent(patientId)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const result = await parseApiResponse<Prescription[]>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }

    return Array.isArray(result) ? result : [];
  }

  async getPatientDetails(patientId: string): Promise<PatientDetails> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/create-medical-records/patient/${encodeURIComponent(patientId)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const result = await parseApiResponse<PatientDetails>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }

    return result as PatientDetails;
  }

  async getPatientById(patientId: string): Promise<PatientRecordSummary> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/create-medical-records/patient/${encodeURIComponent(patientId.trim())}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const result = await parseApiResponse<PatientRecordSummary>(response);
    if (!response.ok) {
      const error = new Error(
        getApiErrorMessage((result as ApiErrorResponse).message),
      ) as Error & { status?: number };
      error.status = response.status;
      throw error;
    }

    return result as PatientRecordSummary;
  }

  async getMedicalRecordByPatientId(patientId: string): Promise<MedicalRecordDetail> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const recordsResponse = await fetch(`${baseUrl}/create-medical-records`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const recordsResult = await parseApiResponse<MedicalRecordDetail[]>(recordsResponse);
    if (!recordsResponse.ok) {
      throw new Error(getApiErrorMessage((recordsResult as ApiErrorResponse).message));
    }

    if (!Array.isArray(recordsResult)) {
      throw new Error('La respuesta de expedientes no tiene el formato esperado.');
    }

    const record = recordsResult.find((item) => item.patientId === patientId);
    if (!record) {
      throw new Error('EXPEDIENTE_NOT_FOUND');
    }

    return record;
  }

  async getExerciseCatalog(): Promise<ExerciseCatalogItem[]> {
    let offset = 0;
    let allExercises: ExerciseCatalogItem[] = [];
    let hasMore = true;

    while (hasMore) {
      const response = await fetch(
        `${API_EXERCISES}/exercises?limit=${EXERCISE_API_PAGE_SIZE}&offset=${offset}`,
      );

      const result = await parseApiResponse<ExerciseCatalogItem[]>(response);
      if (!response.ok) {
        throw new Error(
          getApiErrorMessage((result as ApiErrorResponse).message),
        );
      }

      const pageExercises = getExerciseArray(result);
      if (pageExercises.length === 0) {
        hasMore = false;
        continue;
      }

      const existingIds = new Set(
        allExercises.map((exercise) => exercise.exerciseId),
      );

      const newExercises = pageExercises.filter(
        (exercise) => !existingIds.has(exercise.exerciseId),
      );

      if (newExercises.length === 0) {
        hasMore = false;
        continue;
      }

      allExercises = [...allExercises, ...newExercises];
      offset += pageExercises.length;

      if (pageExercises.length < EXERCISE_API_PAGE_SIZE) {
        hasMore = false;
      }
    }

    return allExercises;
  }
}
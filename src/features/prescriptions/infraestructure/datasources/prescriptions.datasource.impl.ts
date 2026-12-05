import { httpClient } from "@/core/api/axios.adapter";
import * as SecureStore from "expo-secure-store";
import { PrescriptionsDatasource } from "../../domain/datasources/prescriptions.datasource";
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
} from "../../domain/entities/prescriptions.entity";

interface RawExerciseCatalogRecord {
  exercise_id: string;
  name: string;
  name_es?: string;
  description_es?: string;
  gif_url?: string;
  body_parts?: string[];
  body_parts_es?: string[];
  equipments?: string[];
  equipments_es?: string[];
  target_muscles?: string[];
  target_muscles_es?: string[];
  secondary_muscles?: string[];
  secondary_muscles_es?: string[];
  instructions?: string[];
  instructions_es?: string[];
}

const rawExerciseCatalog =
  require("@/assets/exercises-catalog.json") as RawExerciseCatalogRecord[];

const mapLocalCatalog = (
  records: RawExerciseCatalogRecord[],
): ExerciseCatalogItem[] => {
  if (!Array.isArray(records)) return [];

  return records
    .filter((item) => Boolean(item?.exercise_id && item?.name))
    .map((item) => ({
      exerciseId: item.exercise_id,
      name: item.name,
      nameEs: item.name_es || item.name,
      descriptionEs: item.description_es,
      gifUrl: item.gif_url || "",
      bodyParts: item.body_parts ?? [],
      bodyPartsEs: item.body_parts_es ?? [],
      equipments: item.equipments ?? [],
      equipmentsEs: item.equipments_es ?? [],
      targetMuscles: item.target_muscles ?? [],
      targetMusclesEs: item.target_muscles_es ?? [],
      secondaryMuscles: item.secondary_muscles ?? [],
      secondaryMusclesEs: item.secondary_muscles_es ?? [],
      instructions: item.instructions ?? [],
      instructionsEs: item.instructions_es ?? [],
    }));
};

const parseApiResponse = async <T>(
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
  if (Array.isArray(message)) return message.join("\n");
  return message || "Ocurrió un error inesperado.";
};

export class PrescriptionsDatasourceImpl implements PrescriptionsDatasource {
  private getBaseUrl(): string {
    const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
    if (!baseUrl) throw new Error("API_URL_NOT_CONFIGURED");
    return baseUrl;
  }

  private async getToken(): Promise<string> {
    const token = await SecureStore.getItemAsync("access_token");
    if (!token) throw new Error("SESSION_EXPIRED");
    return token;
  }

  async getSinglePrescriptions(): Promise<Prescription[]> {
    return httpClient.get<Prescription[]>("/prescriptions/single");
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
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await parseApiResponse<unknown>(response);
    if (!response.ok) {
      throw new Error(getApiErrorMessage((result as ApiErrorResponse).message));
    }
  }

  async updatePrescription(
    id: string,
    payload: UpdatePrescriptionPayload,
  ): Promise<void> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/prescriptions/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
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
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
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
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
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
          "Content-Type": "application/json",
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
          "Content-Type": "application/json",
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
          "Content-Type": "application/json",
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

  async getMedicalRecordByPatientId(
    patientId: string,
  ): Promise<MedicalRecordDetail> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const recordsResponse = await fetch(`${baseUrl}/create-medical-records`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const recordsResult =
      await parseApiResponse<MedicalRecordDetail[]>(recordsResponse);
    if (!recordsResponse.ok) {
      throw new Error(
        getApiErrorMessage((recordsResult as ApiErrorResponse).message),
      );
    }

    if (!Array.isArray(recordsResult)) {
      throw new Error(
        "La respuesta de expedientes no tiene el formato esperado.",
      );
    }

    const record = recordsResult.find((item) => item.patientId === patientId);
    if (!record) {
      throw new Error("EXPEDIENTE_NOT_FOUND");
    }

    return record;
  }

  async getExerciseCatalog(): Promise<ExerciseCatalogItem[]> {
    return mapLocalCatalog(rawExerciseCatalog);
  }

  async markAsCompleted(id: string): Promise<Prescription> {
    return httpClient.patch<Prescription>(`/prescriptions/${id}/complete`);
  }
}

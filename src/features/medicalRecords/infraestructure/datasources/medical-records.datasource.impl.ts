import { httpClient } from '@/core/api/axios.adapter';
import * as SecureStore from 'expo-secure-store';
import { MedicalRecordsDatasource } from '../../domain/datasources/medical-records.datasource';
import {
  ApiErrorResponse,
  CreateMedicalRecordPayload,
  MedicalRecordDetail,
  MedicalRecordSummary,
  PatientForMedicalRecord,
  UpdateMedicalRecordPayload,
} from '../../domain/entities/medical-record.entity';

export class MedicalRecordApiError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, options?: { status?: number; code?: string }) {
    super(message);
    this.name = 'MedicalRecordApiError';
    this.status = options?.status;
    this.code = options?.code;
  }
}

const getApiErrorMessage = (message?: string | string[]) => {
  if (Array.isArray(message)) {
    return message.join('\n');
  }

  return message || 'Ocurrió un error inesperado.';
};

const parseApiResponse = async <T,>(
  response: Response,
): Promise<T | ApiErrorResponse> => {
  const responseText = await response.text();

  if (!responseText) {
    return {};
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    return { message: responseText };
  }
};

export class MedicalRecordsDatasourceImpl implements MedicalRecordsDatasource {
  private getBaseUrl(): string {
    const baseUrl = process.env.EXPO_PUBLIC_API_URL
      ?.trim()
      .replace(/\/+$/, '');

    if (!baseUrl) {
      throw new MedicalRecordApiError('No se encontró EXPO_PUBLIC_API_URL.', {
        code: 'API_URL_NOT_CONFIGURED',
      });
    }

    return baseUrl;
  }

  private async getToken(): Promise<string> {
    const token = await SecureStore.getItemAsync('access_token');

    if (!token) {
      throw new MedicalRecordApiError('No se encontró tu sesión.', {
        code: 'SESSION_EXPIRED',
      });
    }

    return token;
  }

  async getMedicalRecords(): Promise<MedicalRecordSummary[]> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(`${baseUrl}/create-medical-records`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new MedicalRecordApiError(
        'Error al obtener los expedientes médicos.',
        { status: response.status },
      );
    }

    return response.json();
  }

  async getPatientById(patientId: string): Promise<PatientForMedicalRecord> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(
      `${baseUrl}/create-medical-records/patient/${encodeURIComponent(patientId.trim())}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const responseData = await parseApiResponse<PatientForMedicalRecord>(response);

    if (!response.ok) {
      const errorData = responseData as ApiErrorResponse;
      throw new MedicalRecordApiError(getApiErrorMessage(errorData.message), {
        status: response.status,
      });
    }

    return responseData as PatientForMedicalRecord;
  }

  async createMedicalRecord(payload: CreateMedicalRecordPayload): Promise<void> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    const response = await fetch(`${baseUrl}/create-medical-records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const responseData = await parseApiResponse<unknown>(response);

    if (!response.ok) {
      const errorData = responseData as ApiErrorResponse;
      throw new MedicalRecordApiError(getApiErrorMessage(errorData.message), {
        status: response.status,
      });
    }
  }

  async getMedicalRecordById(id: string): Promise<MedicalRecordDetail> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    if (!id) {
      throw new MedicalRecordApiError('No se recibió el ID del expediente.', {
        code: 'MISSING_RECORD_ID',
      });
    }

    const response = await fetch(
      `${baseUrl}/create-medical-records/${encodeURIComponent(id)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      throw new MedicalRecordApiError(
        `No se pudo obtener el expediente. Código: ${response.status}`,
        { status: response.status },
      );
    }

    return response.json();
  }

  async updateMedicalRecord(
    id: string,
    payload: UpdateMedicalRecordPayload,
  ): Promise<MedicalRecordDetail> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    if (!id) {
      throw new MedicalRecordApiError('No se recibió el ID del expediente.', {
        code: 'MISSING_RECORD_ID',
      });
    }

    const response = await fetch(
      `${baseUrl}/create-medical-records/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    const responseData = await parseApiResponse<MedicalRecordDetail>(response);

    if (!response.ok) {
      const errorData = responseData as ApiErrorResponse;
      throw new MedicalRecordApiError(
        getApiErrorMessage(errorData.message) ||
          `No se pudieron guardar los cambios. Código: ${response.status}`,
        { status: response.status },
      );
    }

    return responseData as MedicalRecordDetail;
  }

  async deleteMedicalRecord(id: string): Promise<void> {
    const token = await this.getToken();
    const baseUrl = this.getBaseUrl();

    if (!id) {
      throw new MedicalRecordApiError('No se recibió el ID del expediente.', {
        code: 'MISSING_RECORD_ID',
      });
    }

    const response = await fetch(
      `${baseUrl}/create-medical-records/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const responseData = await parseApiResponse<unknown>(response);

    if (!response.ok) {
      const errorData = responseData as ApiErrorResponse;
      throw new MedicalRecordApiError(
        getApiErrorMessage(errorData.message) ||
          `No se pudo eliminar el expediente. Código: ${response.status}`,
        { status: response.status },
      );
    }
  }

  async getMyMedicalRecord(): Promise<MedicalRecordDetail | null> {
    try {
      return await httpClient.get<MedicalRecordDetail | null>(
        '/create-medical-records/me',
      );
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return null;
      }
      throw new MedicalRecordApiError(
        error?.response?.data?.message ||
          'No se pudo obtener tu expediente médico.',
        { status: error?.response?.status },
      );
    }
  }
}


import { useAuth } from '@/features/auth/application/providers/authProvider';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { MedicalRecordDetail } from '../../domain/entities/medical-record.entity';
import { MedicalRecordsDatasourceImpl } from '../../infraestructure/datasources/medical-records.datasource.impl';
import { MedicalRecordsRepositoryImpl } from '../../infraestructure/repositories/medical-records.repository.impl';

const medicalRecordsDatasource = new MedicalRecordsDatasourceImpl();
const medicalRecordsRepository = new MedicalRecordsRepositoryImpl(
  medicalRecordsDatasource,
);

export function useMyMedicalRecord() {
  const { user } = useAuth();
  const [record, setRecord] = useState<MedicalRecordDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchMyRecord = useCallback(async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await medicalRecordsRepository.getMyMedicalRecord();
      setRecord(data);
    } catch (error) {
      console.error('Error al cargar expediente del paciente:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      fetchMyRecord();
    }, [fetchMyRecord]),
  );

  return {
    record,
    isLoading,
    refreshRecord: fetchMyRecord,
  };
}
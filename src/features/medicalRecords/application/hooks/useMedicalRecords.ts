import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { MedicalRecordSummary } from '../../domain/entities/medical-record.entity';
import { MedicalRecordsDatasourceImpl } from '../../infraestructure/datasources/medical-records.datasource.impl';
import { MedicalRecordsRepositoryImpl } from '../../infraestructure/repositories/medical-records.repository.impl';

const medicalRecordsDatasource = new MedicalRecordsDatasourceImpl();
const medicalRecordsRepository = new MedicalRecordsRepositoryImpl(medicalRecordsDatasource);

export function useMedicalRecords() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [records, setRecords] = useState<MedicalRecordSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMedicalRecords = useCallback(async () => {
    setIsLoading(true);

    try {
      const data = await medicalRecordsRepository.getMedicalRecords();
      setRecords(data);
    } catch (error) {
      console.error('Error cargando expedientes:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchMedicalRecords();
    }, [fetchMedicalRecords]),
  );

  const filteredRecords = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return records.filter((item) => {
      const recordId = item.id.toLowerCase();
      const patientId = item.patient?.id?.toLowerCase() || '';
      const patientName = item.patient?.name?.toLowerCase() || '';

      return (
        recordId.includes(query) ||
        patientId.includes(query) ||
        patientName.includes(query)
      );
    });
  }, [records, searchQuery]);

  const handleOpenCreateRecord = () => {
    router.replace('/(admin)/createMedicalRecord');
  };

  const handleOpenRecordDetail = (recordId: string) => {
    router.push({
      pathname: '/(admin)/individualMedicalRecord',
      params: { id: recordId },
    });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return {
    searchQuery,
    setSearchQuery,
    records,
    filteredRecords,
    isLoading,
    handleOpenCreateRecord,
    handleOpenRecordDetail,
    handleClearSearch,
  };
}
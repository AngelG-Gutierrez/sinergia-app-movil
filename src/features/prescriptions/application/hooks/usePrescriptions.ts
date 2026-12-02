import { useEffect, useMemo, useState } from 'react';
import { Prescription } from '../../domain/entities/prescriptions.entity';
import { PrescriptionsDatasourceImpl } from '../../infraestructure/datasources/prescriptions.datasource.impl';
import { PrescriptionsRepositoryImpl } from '../../infraestructure/repositories/prescriptions.repository.impl';

const prescriptionsDatasource = new PrescriptionsDatasourceImpl();
const prescriptionsRepository = new PrescriptionsRepositoryImpl(prescriptionsDatasource);

export function usePrescriptions() {
  const [exercises, setExercises] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchPrescriptions() {
      try {
        setLoading(true);
        const data = await prescriptionsRepository.getSinglePrescriptions();
        setExercises(data);
      } catch (error) {
        console.error('Error al obtener las prescripciones:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchPrescriptions();
  }, []);

  const totalExercises = exercises.length;

  const latestDate = useMemo(() => {
    if (exercises.length === 0 || !exercises[0].createdAt) return 'Sin fecha';
    return new Date(exercises[0].createdAt).toLocaleDateString();
  }, [exercises]);

  return {
    exercises,
    loading,
    totalExercises,
    latestDate,
  };
}
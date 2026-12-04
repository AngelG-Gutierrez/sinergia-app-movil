import { useEffect, useState } from 'react';
import { Prescription } from '../../domain/entities/prescriptions.entity';
import { PrescriptionsDatasourceImpl } from '../../infraestructure/datasources/prescriptions.datasource.impl';
import { PrescriptionsRepositoryImpl } from '../../infraestructure/repositories/prescriptions.repository.impl';

const prescriptionsDatasource = new PrescriptionsDatasourceImpl();
const prescriptionsRepository = new PrescriptionsRepositoryImpl(prescriptionsDatasource);

export function usePrescriptionDetails(prescriptionId?: string) {
  const [exercise, setExercise] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchExerciseDetails() {
      if (!prescriptionId) return;
      try {
        setLoading(true);
        const data = await prescriptionsRepository.getPrescriptionById(prescriptionId);
        setExercise(data);
      } catch (error) {
        console.error('Error al obtener los detalles del ejercicio:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchExerciseDetails();
  }, [prescriptionId]);

  const handleComplete = () => {
    console.log('Marcar ejercicio como completado para el id:', prescriptionId);
    // Aquí puedes implementar la llamada PUT o PATCH a tu backend cuando añadan el estatus
  };

  return {
    exercise,
    loading,
    handleComplete,
  };
}
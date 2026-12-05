import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Prescription } from '../../domain/entities/prescriptions.entity';
import { PrescriptionsDatasourceImpl } from '../../infraestructure/datasources/prescriptions.datasource.impl';
import { PrescriptionsRepositoryImpl } from '../../infraestructure/repositories/prescriptions.repository.impl';

const prescriptionsDatasource = new PrescriptionsDatasourceImpl();
const prescriptionsRepository = new PrescriptionsRepositoryImpl(prescriptionsDatasource);

export function usePrescriptionDetails(prescriptionId?: string) {
  const [exercise, setExercise] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCompleting, setIsCompleting] = useState<boolean>(false);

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

  const handleComplete = async () => {
    if (!prescriptionId || isCompleting || exercise?.completed) return;

    try {
      setIsCompleting(true);
      const updated = await prescriptionsRepository.markAsCompleted(prescriptionId);

      // Actualiza el estado local con lo que devuelva el backend
      setExercise((prev) =>
        prev
          ? { ...prev, ...updated, completed: updated.completed ?? true }
          : updated,
      );
    } catch (error) {
      console.error('Error al marcar el ejercicio como completado:', error);
      Alert.alert(
        'Error',
        'No se pudo marcar el ejercicio como completado. Intenta de nuevo.',
      );
    } finally {
      setIsCompleting(false);
    }
  };

  return {
    exercise,
    loading,
    isCompleting,
    handleComplete,
  };
}
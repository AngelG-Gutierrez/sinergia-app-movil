import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { MedicalRecordDetail } from '../../domain/entities/medical-record.entity';
import { MedicalRecordsDatasourceImpl } from '../../infraestructure/datasources/medical-records.datasource.impl';
import { MedicalRecordsRepositoryImpl } from '../../infraestructure/repositories/medical-records.repository.impl';

const medicalRecordsDatasource = new MedicalRecordsDatasourceImpl();
const medicalRecordsRepository = new MedicalRecordsRepositoryImpl(medicalRecordsDatasource);

export function useIndividualMedicalRecord(id?: string) {
  const router = useRouter();

  const [record, setRecord] = useState<MedicalRecordDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editHistory, setEditHistory] = useState('');
  const [editDiagnosis, setEditDiagnosis] = useState('');
  const [editEvolution, setEditEvolution] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [feedbackModal, setFeedbackModal] = useState({
    visible: false,
    title: '',
    message: '',
  });

  const showFeedback = (title: string, message: string) => {
    setFeedbackModal({ visible: true, title, message });
  };

  const hideFeedback = () => {
    setFeedbackModal((previous) => ({ ...previous, visible: false }));
  };

  const fetchRecordDetails = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }

    try {
      const data = await medicalRecordsRepository.getMedicalRecordById(id);
      setRecord(data);
    } catch (error) {
      console.error('Error al cargar detalle del expediente:', error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRecordDetails();
  }, [fetchRecordDetails]);

  const handleEdit = () => {
    if (!record) return;

    setEditHistory(record.history || '');
    setEditDiagnosis(record.diagnosis || '');
    setEditEvolution(record.evolution || '');
    setIsEditModalVisible(true);
  };

  const handleCancelEdit = () => {
    if (isSaving) return;
    setIsEditModalVisible(false);
  };

  const handleSaveEdit = async () => {
    if (!id) return;

    if (!editHistory.trim() || !editDiagnosis.trim() || !editEvolution.trim()) {
      showFeedback(
        'Campos incompletos',
        'Por favor completa Antecedentes, Diagnóstico previo y Observaciones.',
      );
      return;
    }

    setIsSaving(true);

    try {
      const updatedRecord = await medicalRecordsRepository.updateMedicalRecord(id, {
        history: editHistory.trim(),
        diagnosis: editDiagnosis.trim(),
        evolution: editEvolution.trim(),
      });

      setRecord((currentRecord) => {
        if (!currentRecord) return updatedRecord;

        return {
          ...currentRecord,
          ...updatedRecord,
          patient: updatedRecord.patient || currentRecord.patient,
        };
      });

      setIsEditModalVisible(false);
      showFeedback(
        'Cambios guardados',
        'La información del expediente médico se actualizó correctamente.',
      );
    } catch (error) {
      console.error('Error al actualizar expediente:', error);
      showFeedback(
        'No se pudieron guardar los cambios',
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado. Inténtalo nuevamente.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    setIsDeleteModalVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (!id) return;

    setIsDeleting(true);

    try {
      await medicalRecordsRepository.deleteMedicalRecord(id);
      setIsDeleteModalVisible(false);
      router.replace('/(admin)/medicalRecords');
    } catch (error) {
      console.error('Error al eliminar expediente:', error);
      setIsDeleteModalVisible(false);
      showFeedback(
        'No se pudo eliminar',
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado. Inténtalo nuevamente.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    record,
    isLoading,
    isEditModalVisible,
    editHistory,
    setEditHistory,
    editDiagnosis,
    setEditDiagnosis,
    editEvolution,
    setEditEvolution,
    isSaving,
    isDeleteModalVisible,
    setIsDeleteModalVisible,
    isDeleting,
    feedbackModal,
    hideFeedback,
    handleEdit,
    handleCancelEdit,
    handleSaveEdit,
    handleDelete,
    handleConfirmDelete,
  };
}
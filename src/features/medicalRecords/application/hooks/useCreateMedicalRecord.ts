import { useRouter } from 'expo-router';
import { useState } from 'react';
import { MedicalRecordApiError, MedicalRecordsDatasourceImpl } from '../../infraestructure/datasources/medical-records.datasource.impl';
import { MedicalRecordsRepositoryImpl } from '../../infraestructure/repositories/medical-records.repository.impl';

const medicalRecordsDatasource = new MedicalRecordsDatasourceImpl();
const medicalRecordsRepository = new MedicalRecordsRepositoryImpl(medicalRecordsDatasource);

interface ModalState {
  visible: boolean;
  title: string;
  message: string;
  type: string;
  onConfirm: () => void;
}

export function useCreateMedicalRecord() {
  const router = useRouter();

  const [patientId, setPatientId] = useState('');
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [antecedents, setAntecedents] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [observations, setObservations] = useState('');
  const [loadingMessage, setLoadingMessage] = useState('Procesando solicitud...');
  const [modalConfig, setModalConfig] = useState<ModalState>({
    visible: false,
    title: '',
    message: '',
    type: 'error',
    onConfirm: () => {},
  });

  const showCustomModal = (
    title: string,
    message: string,
    type: string = 'error',
    onConfirm: () => void = () => {},
  ) => {
    setModalConfig({ visible: true, title, message, type, onConfirm });
  };

  const hideCustomModal = () => {
    const callback = modalConfig.onConfirm;
    setModalConfig((prev) => ({ ...prev, visible: false }));
    callback();
  };

  const handlePatientIdChange = (value: string) => {
    setPatientId(value);
    setIsEditable(false);

    setName('');
    setAge('');
    setEmail('');

    setAntecedents('');
    setDiagnosis('');
    setObservations('');
  };

  const handleValidateId = async () => {
    if (!patientId.trim()) {
      showCustomModal(
        'Campo vacío',
        'Por favor ingresa un ID de paciente válido.',
      );
      return;
    }

    setIsLoading(true);
    setLoadingMessage('Buscando información del paciente...');
    setIsEditable(false);

    try {
      const patientData = await medicalRecordsRepository.getPatientById(
        patientId.trim(),
      );

      if (patientData.hasMedicalRecord) {
        setIsEditable(false);
        setName('');
        setAge('');
        setEmail('');
        setAntecedents('');
        setDiagnosis('');
        setObservations('');

        showCustomModal(
          'Expediente existente',
          'Este paciente ya cuenta con un expediente médico registrado. No es posible crear otro.',
          'warning',
        );
        return;
      }

      setName(patientData.name || '');
      setAge(String(patientData.age ?? ''));
      setEmail(patientData.email || '');
      setIsEditable(true);

      showCustomModal(
        'Paciente encontrado',
        'Los datos del paciente se han cargado correctamente.',
        'success',
      );
    } catch (error) {
      console.error('Error validando paciente:', error);

      if (error instanceof MedicalRecordApiError) {
        if (error.code === 'SESSION_EXPIRED') {
          showCustomModal(
            'Sesión expirada',
            'No se encontró tu sesión. Por favor, inicia sesión nuevamente.',
          );
          return;
        }

        if (error.code === 'API_URL_NOT_CONFIGURED') {
          showCustomModal(
            'Error de configuración',
            'No se encontró la dirección del servidor. Verifica la variable EXPO_PUBLIC_API_URL.',
          );
          return;
        }

        if (error.status === 404) {
          showCustomModal(
            'Paciente no encontrado',
            'No se encontró ningún paciente con ese ID. Verifica que lo hayas escrito correctamente.',
          );
          return;
        }

        if (error.status === 401) {
          showCustomModal(
            'Sesión expirada',
            'Tu sesión no es válida. Inicia sesión nuevamente.',
          );
          return;
        }

        if (error.status === 403) {
          showCustomModal(
            'Acceso denegado',
            'No tienes permisos para consultar esta información.',
          );
          return;
        }

        showCustomModal('Error al consultar', error.message);
        return;
      }

      showCustomModal(
        'Error de conexión',
        'No fue posible comunicarse con el servidor. Verifica tu conexión e inténtalo nuevamente.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddMorePrescriptions = () => {
    console.log('Añadir más prescripciones');
  };

  const handleCreateRecord = async () => {
    if (!isEditable) {
      showCustomModal(
        'Validación requerida',
        'Es necesario validar el ID del paciente antes de crear el expediente.',
        'warning',
      );
      return;
    }

    if (!diagnosis.trim() || !antecedents.trim() || !observations.trim()) {
      showCustomModal(
        'Campos incompletos',
        'Por favor llena todos los campos de información clínica.',
        'warning',
      );
      return;
    }

    setIsLoading(true);
    setLoadingMessage('Creando expediente médico...');

    try {
      await medicalRecordsRepository.createMedicalRecord({
        patientId: patientId.trim(),
        diagnosis: diagnosis.trim(),
        history: antecedents.trim(),
        evolution: observations.trim(),
      });

      showCustomModal(
        '¡Éxito!',
        'Expediente médico creado exitosamente.',
        'success',
        () => router.replace('/(admin)/medicalRecords'),
      );
    } catch (error) {
      console.error('Error creando expediente:', error);

      if (error instanceof MedicalRecordApiError) {
        if (error.code === 'SESSION_EXPIRED') {
          showCustomModal(
            'Sesión expirada',
            'No se encontró tu sesión. Inicia sesión nuevamente.',
          );
          return;
        }

        if (error.code === 'API_URL_NOT_CONFIGURED') {
          showCustomModal(
            'Error de configuración',
            'No se encontró la dirección del servidor. Verifica EXPO_PUBLIC_API_URL.',
          );
          return;
        }

        if (error.status === 409) {
          showCustomModal(
            '¡Atención!',
            'Este paciente ya cuenta con un expediente clínico.',
          );
          return;
        }

        if (error.status === 401) {
          showCustomModal(
            'Sesión expirada',
            'Tu sesión no es válida. Inicia sesión nuevamente.',
          );
          return;
        }

        if (error.status === 403) {
          showCustomModal(
            'Acceso denegado',
            'No tienes permisos para crear expedientes clínicos.',
          );
          return;
        }

        if (error.status === 400) {
          showCustomModal('Datos incorrectos', error.message);
          return;
        }

        showCustomModal('Error al crear expediente', error.message);
        return;
      }

      showCustomModal(
        'Error de conexión',
        'No se pudo establecer comunicación con el servidor. Inténtalo nuevamente.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return {
    patientId,
    isEditable,
    isLoading,
    name,
    age,
    email,
    antecedents,
    diagnosis,
    observations,
    setAntecedents,
    setDiagnosis,
    setObservations,
    loadingMessage,
    modalConfig,
    hideCustomModal,
    handlePatientIdChange,
    handleValidateId,
    handleAddMorePrescriptions,
    handleCreateRecord,
  };
}
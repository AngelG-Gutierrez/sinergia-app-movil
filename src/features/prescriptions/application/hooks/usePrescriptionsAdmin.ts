import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import {
  ExerciseCatalogItem,
  MedicalRecordDetail,
  PatientDetails,
  PatientWithPrescriptions,
  Prescription,
} from '../../domain/entities/prescriptions.entity';
import { PrescriptionsDatasourceImpl } from '../../infraestructure/datasources/prescriptions.datasource.impl';
import { PrescriptionsRepositoryImpl } from '../../infraestructure/repositories/prescriptions.repository.impl';

const prescriptionsDatasource = new PrescriptionsDatasourceImpl();
const prescriptionsRepository = new PrescriptionsRepositoryImpl(prescriptionsDatasource);
const PAGE_SIZE = 8;

export function usePrescriptionsAdmin() {
  const router = useRouter();

  const [patients, setPatients] = useState<PatientWithPrescriptions[]>([]);
  const [exercises, setExercises] = useState<ExerciseCatalogItem[]>([]);

  const [isLoadingPatients, setIsLoadingPatients] = useState(true);
  const [isLoadingExercises, setIsLoadingExercises] = useState(true);
  const [errorExercises, setErrorExercises] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBodyPart, setSelectedBodyPart] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [showAllPatients, setShowAllPatients] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseCatalogItem | null>(null);

  const [showMedicalRecord, setShowMedicalRecord] = useState(false);
  const [selectedMedicalRecord, setSelectedMedicalRecord] =
    useState<MedicalRecordDetail | null>(null);
  const [isLoadingMedicalRecord, setIsLoadingMedicalRecord] = useState(false);

  const [selectedPatient, setSelectedPatient] =
    useState<PatientWithPrescriptions | null>(null);
  const [patientDetails, setPatientDetails] = useState<PatientDetails | null>(null);
  const [patientPrescriptions, setPatientPrescriptions] = useState<Prescription[]>([]);
  const [isLoadingPatientDetails, setIsLoadingPatientDetails] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
  });

  const showAlert = (title: string, message: string) => {
    setAlertConfig({ visible: true, title, message });
  };

  const hideAlert = () => {
    setAlertConfig((prev) => ({ ...prev, visible: false }));
  };

  const fetchPatients = useCallback(async () => {
    setIsLoadingPatients(true);

    try {
      const list = await prescriptionsRepository.getPatientsWithPrescriptions();
      setPatients(list);
    } catch (error) {
      console.error('Error cargando pacientes con prescripciones:', error);
      showAlert(
        'Error al cargar pacientes',
        error instanceof Error
          ? error.message
          : 'No fue posible obtener los pacientes.',
      );
    } finally {
      setIsLoadingPatients(false);
    }
  }, []);

  const fetchPatientDetails = async (patientId: string) => {
    setIsLoadingPatientDetails(true);
    setPatientDetails(null);
    setPatientPrescriptions([]);

    try {
      const [details, prescriptions] = await Promise.all([
        prescriptionsRepository.getPatientDetails(patientId),
        prescriptionsRepository.getPatientPrescriptions(patientId),
      ]);

      setPatientDetails(details);
      setPatientPrescriptions(prescriptions);
    } catch (error) {
      showAlert(
        'Error al consultar al paciente',
        error instanceof Error
          ? error.message
          : 'No fue posible obtener los detalles del paciente.',
      );
    } finally {
      setIsLoadingPatientDetails(false);
    }
  };

  const handleViewMedicalRecord = async () => {
    if (!patientDetails || !patientDetails.hasMedicalRecord) return;

    setIsLoadingMedicalRecord(true);

    try {
      const record = await prescriptionsRepository.getMedicalRecordByPatientId(
        patientDetails.id,
      );
      setSelectedMedicalRecord(record);
      setShowMedicalRecord(true);
    } catch (error) {
      console.error('Error consultando expediente médico:', error);

      const isNotFound =
        error instanceof Error && error.message === 'EXPEDIENTE_NOT_FOUND';
      const isSessionExpired =
        error instanceof Error && error.message === 'SESSION_EXPIRED';

      showAlert(
        isNotFound ? 'Expediente no encontrado' : 'Error',
        isSessionExpired
          ? 'Tu sesión expiró. Inicia sesión nuevamente.'
          : isNotFound
            ? 'No se encontró el expediente médico de este paciente.'
            : error instanceof Error
              ? error.message
              : 'No fue posible consultar el expediente médico.',
      );
    } finally {
      setIsLoadingMedicalRecord(false);
    }
  };

  const handleOpenPatient = (patient: PatientWithPrescriptions) => {
    setShowAllPatients(false);
    setSelectedPatient(patient);
    fetchPatientDetails(patient.id);
  };

  const handleClosePatientDetails = () => {
    setSelectedPatient(null);
    setPatientDetails(null);
    setPatientPrescriptions([]);
    setShowMedicalRecord(false);
    setSelectedMedicalRecord(null);
  };

  const fetchExercises = useCallback(async () => {
    setIsLoadingExercises(true);
    setErrorExercises('');

    try {
      const allExercises = await prescriptionsRepository.getExerciseCatalog();
      setExercises(allExercises);

      if (allExercises.length === 0) {
        setErrorExercises('No se encontraron ejercicios en el catálogo.');
      }
    } catch (error) {
      console.error('Error consultando ExerciseDB:', error);
      setErrorExercises(
        error instanceof Error
          ? error.message
          : 'No fue posible cargar el catálogo de ejercicios.',
      );
    } finally {
      setIsLoadingExercises(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPatients();
      fetchExercises();
    }, [fetchPatients, fetchExercises]),
  );

  const bodyParts = useMemo(() => {
    return Array.from(
      new Set(exercises.flatMap((item) => item.bodyParts || [])),
    ).sort();
  }, [exercises]);

  const equipments = useMemo(() => {
    return Array.from(
      new Set(exercises.flatMap((item) => item.equipments || [])),
    ).sort();
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return exercises.filter((exercise) => {
      const matchesName = !query || exercise.name.toLowerCase().includes(query);
      const matchesBodyPart =
        !selectedBodyPart || exercise.bodyParts?.includes(selectedBodyPart);
      const matchesEquipment =
        !selectedEquipment || exercise.equipments?.includes(selectedEquipment);

      return matchesName && matchesBodyPart && matchesEquipment;
    });
  }, [exercises, searchQuery, selectedBodyPart, selectedEquipment]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredExercises.length / PAGE_SIZE),
  );

  const paginatedExercises = filteredExercises.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const recentPatients = patients.slice(0, 5);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleSelectBodyPart = (value: string) => {
    setSelectedBodyPart(value);
    setCurrentPage(1);
  };

  const handleSelectEquipment = (value: string) => {
    setSelectedEquipment(value);
    setCurrentPage(1);
  };

  const handleAssignExercise = () => {
    if (!selectedExercise) return;

    router.push({
      pathname: '/(admin)/newPrescription' as never,
      params: {
        exercise: JSON.stringify(selectedExercise),
        newSession: Date.now().toString(),
      },
    });

    setSelectedExercise(null);
  };

  const handleOpenNewPrescription = () => {
    router.push({
      pathname: '/(admin)/newPrescription' as never,
      params: {
        newSession: Date.now().toString(),
      },
    });
  };

  const handleEditPrescription = (
    targetPatientId: string,
    prescriptionId: string,
  ) => {
    handleClosePatientDetails();

    router.push({
      pathname: '/(admin)/newPrescription' as never,
      params: {
        patientId: targetPatientId,
        prescriptionId,
        mode: 'edit-exercise',
      },
    });
  };

  const clearFilters = () => {
    setSelectedBodyPart('');
    setSelectedEquipment('');
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(selectedBodyPart || selectedEquipment);

  const handleDeletePrescription = (prescriptionId: string) => {
    Alert.alert(
      'Eliminar ejercicio',
      '¿Estás seguro de que deseas eliminar este ejercicio de la prescripción del paciente?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await prescriptionsRepository.deletePrescription(prescriptionId);

              if (selectedPatient) {
                await fetchPatientDetails(selectedPatient.id);
              }

              await fetchPatients();

              showAlert(
                'Ejercicio eliminado',
                'La prescripción se eliminó correctamente.',
              );
            } catch (error) {
              showAlert(
                'No se pudo eliminar',
                error instanceof Error
                  ? error.message
                  : 'Ocurrió un error al eliminar la prescripción.',
              );
            }
          },
        },
      ],
    );
  };

  return {
    patients,
    recentPatients,
    isLoadingPatients,
    isLoadingExercises,
    errorExercises,
    searchQuery,
    selectedBodyPart,
    selectedEquipment,
    bodyParts,
    equipments,
    filteredExercises,
    paginatedExercises,
    currentPage,
    setCurrentPage,
    totalPages,
    showAllPatients,
    setShowAllPatients,
    showFilters,
    setShowFilters,
    selectedExercise,
    setSelectedExercise,
    showMedicalRecord,
    setShowMedicalRecord,
    selectedMedicalRecord,
    isLoadingMedicalRecord,
    selectedPatient,
    patientDetails,
    patientPrescriptions,
    isLoadingPatientDetails,
    alertConfig,
    hideAlert,
    hasActiveFilters,
    handleSearch,
    handleSelectBodyPart,
    handleSelectEquipment,
    clearFilters,
    fetchExercises,
    handleOpenPatient,
    handleClosePatientDetails,
    handleViewMedicalRecord,
    handleAssignExercise,
    handleOpenNewPrescription,
    handleEditPrescription,
    handleDeletePrescription,
  };
}
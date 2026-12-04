import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";
import {
  ExerciseCatalogItem,
  MedicalRecordDetail,
  PatientDetails,
  PatientWithPrescriptions,
  Prescription,
} from "../../domain/entities/prescriptions.entity";
import { prescriptionsRepository } from "../../infraestructure/di/prescriptions.di";
import { useExerciseCatalog } from "./useExerciseCatalog";

const PAGE_SIZE = 8;

const normalizeForSearch = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

export function usePrescriptionsAdmin() {
  const router = useRouter();

  const [patients, setPatients] = useState<PatientWithPrescriptions[]>([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);

  const {
    data: exercises = [],
    isLoading: isLoadingExercises,
    error: catalogQueryError,
    refetch: refetchExercises,
  } = useExerciseCatalog(true);

  const errorExercises = useMemo(() => {
    if (catalogQueryError) {
      return (
        catalogQueryError.message ||
        "No fue posible cargar el catálogo de ejercicios."
      );
    }
    if (!isLoadingExercises && exercises.length === 0) {
      return "No se encontraron ejercicios en el catálogo.";
    }
    return "";
  }, [catalogQueryError, isLoadingExercises, exercises.length]);

  const fetchExercises = useCallback(() => {
    void refetchExercises();
  }, [refetchExercises]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBodyPart, setSelectedBodyPart] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [showAllPatients, setShowAllPatients] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedExercise, setSelectedExercise] =
    useState<ExerciseCatalogItem | null>(null);

  const [showMedicalRecord, setShowMedicalRecord] = useState(false);
  const [selectedMedicalRecord, setSelectedMedicalRecord] =
    useState<MedicalRecordDetail | null>(null);
  const [isLoadingMedicalRecord, setIsLoadingMedicalRecord] = useState(false);

  const [selectedPatient, setSelectedPatient] =
    useState<PatientWithPrescriptions | null>(null);
  const [patientDetails, setPatientDetails] = useState<PatientDetails | null>(
    null,
  );
  const [patientPrescriptions, setPatientPrescriptions] = useState<
    Prescription[]
  >([]);
  const [isLoadingPatientDetails, setIsLoadingPatientDetails] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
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
      console.error("Error cargando pacientes con prescripciones:", error);
      showAlert(
        "Error al cargar pacientes",
        error instanceof Error
          ? error.message
          : "No fue posible obtener los pacientes.",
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
        "Error al consultar al paciente",
        error instanceof Error
          ? error.message
          : "No fue posible obtener los detalles del paciente.",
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
      console.error("Error consultando expediente médico:", error);

      const isNotFound =
        error instanceof Error && error.message === "EXPEDIENTE_NOT_FOUND";
      const isSessionExpired =
        error instanceof Error && error.message === "SESSION_EXPIRED";

      showAlert(
        isNotFound ? "Expediente no encontrado" : "Error",
        isSessionExpired
          ? "Tu sesión expiró. Inicia sesión nuevamente."
          : isNotFound
            ? "No se encontró el expediente médico de este paciente."
            : error instanceof Error
              ? error.message
              : "No fue posible consultar el expediente médico.",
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

  useFocusEffect(
    useCallback(() => {
      fetchPatients();
    }, [fetchPatients]),
  );

  const bodyParts = useMemo(() => {
    return Array.from(
      new Set(
        exercises.flatMap((item) =>
          item.bodyPartsEs && item.bodyPartsEs.length > 0
            ? item.bodyPartsEs
            : item.bodyParts || [],
        ),
      ),
    ).sort();
  }, [exercises]);

  const equipments = useMemo(() => {
    return Array.from(
      new Set(
        exercises.flatMap((item) =>
          item.equipmentsEs && item.equipmentsEs.length > 0
            ? item.equipmentsEs
            : item.equipments || [],
        ),
      ),
    ).sort();
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    const query = normalizeForSearch(searchQuery);

    return exercises.filter((exercise) => {
      const searchableTexts = [
        exercise.nameEs || "",
        exercise.name || "",
        ...(exercise.bodyPartsEs || []),
        ...(exercise.bodyParts || []),
        ...(exercise.equipmentsEs || []),
        ...(exercise.equipments || []),
      ];

      const matchesName =
        !query ||
        searchableTexts.some((text) =>
          normalizeForSearch(text).includes(query),
        );

      const effectiveBodyParts =
        exercise.bodyPartsEs && exercise.bodyPartsEs.length > 0
          ? exercise.bodyPartsEs
          : exercise.bodyParts || [];

      const effectiveEquipments =
        exercise.equipmentsEs && exercise.equipmentsEs.length > 0
          ? exercise.equipmentsEs
          : exercise.equipments || [];

      const matchesBodyPart =
        !selectedBodyPart || effectiveBodyParts.includes(selectedBodyPart);
      const matchesEquipment =
        !selectedEquipment || effectiveEquipments.includes(selectedEquipment);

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
      pathname: "/(admin)/newPrescription" as never,
      params: {
        exercise: JSON.stringify(selectedExercise),
        newSession: Date.now().toString(),
      },
    });

    setSelectedExercise(null);
  };

  const handleOpenNewPrescription = () => {
    router.push({
      pathname: "/(admin)/newPrescription" as never,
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
      pathname: "/(admin)/newPrescription" as never,
      params: {
        patientId: targetPatientId,
        prescriptionId,
        mode: "edit-exercise",
      },
    });
  };

  const clearFilters = () => {
    setSelectedBodyPart("");
    setSelectedEquipment("");
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(selectedBodyPart || selectedEquipment);

  const handleDeletePrescription = (prescriptionId: string) => {
    Alert.alert(
      "Eliminar ejercicio",
      "¿Estás seguro de que deseas eliminar este ejercicio de la prescripción del paciente?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await prescriptionsRepository.deletePrescription(prescriptionId);

              if (selectedPatient) {
                await fetchPatientDetails(selectedPatient.id);
              }

              await fetchPatients();

              showAlert(
                "Ejercicio eliminado",
                "La prescripción se eliminó correctamente.",
              );
            } catch (error) {
              showAlert(
                "No se pudo eliminar",
                error instanceof Error
                  ? error.message
                  : "Ocurrió un error al eliminar la prescripción.",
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

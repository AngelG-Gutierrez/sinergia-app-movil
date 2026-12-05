import { httpClient } from "@/core/api/axios.adapter";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ExerciseCatalogItem,
  MedicalRecordDetail,
  PatientRecordSummary,
  SelectedExercise,
} from "../../domain/entities/prescriptions.entity";
import { prescriptionsRepository } from "../../infraestructure/di/prescriptions.di";
import { useExerciseCatalog } from "./useExerciseCatalog";

export interface PatientOption {
  id: string;
  name: string;
  email?: string;
}

const normalizeForSearch = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

interface UseNewPrescriptionAdminParams {
  exerciseParam?: string;
  newSession?: string;
  patientIdParam?: string;
  mode?: string;
  prescriptionId?: string;
  onClearExerciseParam?: () => void;
}

export function useNewPrescriptionAdmin({
  exerciseParam,
  newSession,
  patientIdParam,
  mode,
  prescriptionId,
  onClearExerciseParam,
}: UseNewPrescriptionAdminParams) {
  const router = useRouter();
  const isEditingPrescription = mode === "edit-exercise";

  const [patientId, setPatientId] = useState("");
  const [patient, setPatient] = useState<PatientRecordSummary | null>(null);
  const [isPatientValidated, setIsPatientValidated] = useState(false);

  const [patientsList, setPatientsList] = useState<PatientOption[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [showPatientPicker, setShowPatientPicker] = useState(false);

  const [selectedExercises, setSelectedExercises] = useState<
    SelectedExercise[]
  >([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [showCatalog, setShowCatalog] = useState(false);

  const {
    data: catalog = [],
    isLoading: catalogLoading,
    error: catalogQueryError,
    refetch: refetchCatalog,
  } = useExerciseCatalog(true);

  const catalogError = useMemo(() => {
    if (catalogQueryError) {
      return "No fue posible cargar los ejercicios. Inténtalo nuevamente.";
    }
    if (!catalogLoading && catalog.length === 0) {
      return "No se encontraron ejercicios en el catálogo.";
    }
    return "";
  }, [catalogQueryError, catalogLoading, catalog.length]);

  const fetchCatalog = useCallback(() => {
    void refetchCatalog();
  }, [refetchCatalog]);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(
    "Procesando solicitud...",
  );

  const [showRecord, setShowRecord] = useState(false);
  const [medicalRecord, setMedicalRecord] =
    useState<MedicalRecordDetail | null>(null);
  const [recordLoading, setRecordLoading] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const showAlert = (
    title: string,
    message: string,
    onConfirm: () => void = () => {},
  ) => {
    setAlertConfig({ visible: true, title, message, onConfirm });
  };

  const hideAlert = () => {
    const callback = alertConfig.onConfirm;
    setAlertConfig((prev) => ({ ...prev, visible: false }));
    callback();
  };

  const fetchPatientsList = useCallback(async () => {
    setLoadingPatients(true);
    try {
      const response = await httpClient.get<
        PatientOption[] | { data?: PatientOption[]; users?: PatientOption[] }
      >("/users/patients");

      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.users)
            ? response.users
            : [];

      setPatientsList(
        list
          .filter((item) => Boolean(item?.id && item?.name))
          .map((item) => ({
            id: item.id,
            name: item.name,
            email: item.email,
          })),
      );
    } catch (error) {
      console.error("Error cargando lista de pacientes:", error);
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  useEffect(() => {
    void fetchPatientsList();
  }, [fetchPatientsList]);

  const resetForm = () => {
    setPatientId("");
    setPatient(null);
    setIsPatientValidated(false);
    setShowPatientPicker(false);
    setSelectedExercises([]);
    setShowRecord(false);
    setMedicalRecord(null);
    setRecordLoading(false);
    setShowCatalog(false);
    setCatalogSearch("");
    setAlertConfig({
      visible: false,
      title: "",
      message: "",
      onConfirm: () => {},
    });
  };

  useEffect(() => {
    if (!newSession) return;
    resetForm();
  }, [newSession]);

  useEffect(() => {
    if (!isEditingPrescription || !prescriptionId) return;

    const loadPrescriptionForEdit = async () => {
      setIsLoading(true);
      setLoadingMessage("Cargando prescripción...");

      try {
        const prescription =
          await prescriptionsRepository.getPrescriptionById(prescriptionId);
        const currentPatientId = prescription.patientId || patientIdParam;

        if (!currentPatientId) {
          throw new Error(
            "No se pudo identificar al paciente de esta prescripción.",
          );
        }

        const patientResult =
          await prescriptionsRepository.getPatientById(currentPatientId);

        setPatientId(currentPatientId);
        setPatient(patientResult);
        setIsPatientValidated(true);

        setSelectedExercises([
          {
            key: prescription.id,
            exerciseId: prescription.id,
            exerciseName: prescription.exerciseName || "",
            description: prescription.description || "",
            mediaUrl: prescription.mediaUrl || "",
            frequency: prescription.frequency || "",
            duration: prescription.duration || "",
            equipment: prescription.equipment || "",
          },
        ]);
      } catch (error) {
        console.error("Error cargando prescripción para editar:", error);
        showAlert(
          "No fue posible cargar la prescripción",
          error instanceof Error
            ? error.message
            : "Ocurrió un error al recuperar los datos.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadPrescriptionForEdit();
  }, [isEditingPrescription, prescriptionId, patientIdParam]);

  const selectPatientById = async (targetPatientId: string) => {
    const cleanId = targetPatientId.trim();
    if (!cleanId) return;

    setShowPatientPicker(false);
    setPatientId(cleanId);
    setPatient(null);
    setIsPatientValidated(false);
    setMedicalRecord(null);
    setShowRecord(false);

    setIsLoading(true);
    setLoadingMessage("Cargando información del paciente...");

    try {
      const patientData = await prescriptionsRepository.getPatientById(cleanId);
      setPatient(patientData);
      setIsPatientValidated(true);

      if (!patientData.hasMedicalRecord) {
        showAlert(
          "Sin expediente médico",
          "El paciente no cuenta con expediente médico. No podrá recibir prescripciones hasta que se registre uno.",
        );
      }
    } catch (error: unknown) {
      console.error("Error obteniendo paciente:", error);
      const err = error as { message?: string; status?: number };
      showAlert(
        "Error",
        err?.message || "No fue posible cargar la información del paciente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const openPatientPicker = () => {
    if (patientsList.length === 0 && !loadingPatients) {
      void fetchPatientsList();
    }
    setShowPatientPicker(true);
  };

  const handlePatientIdChange = (value: string) => {
    setPatientId(value);
    setPatient(null);
    setIsPatientValidated(false);
    setMedicalRecord(null);
    setShowRecord(false);
  };

  const handleValidatePatient = async () => {
    if (!patientId.trim()) {
      showAlert("Paciente requerido", "Selecciona un paciente de la lista.");
      return;
    }
    await selectPatientById(patientId.trim());
  };

  const handleViewMedicalRecord = async () => {
    if (!patient || !patient.hasMedicalRecord) return;

    setRecordLoading(true);

    try {
      const record = await prescriptionsRepository.getMedicalRecordByPatientId(
        patient.id,
      );
      setMedicalRecord(record);
      setShowRecord(true);
    } catch (error) {
      console.error("Error consultando expediente:", error);
      const message =
        error instanceof Error && error.message === "EXPEDIENTE_NOT_FOUND"
          ? "No se encontró el expediente de este paciente."
          : "No fue posible consultar el expediente médico.";

      showAlert(
        error instanceof Error && error.message === "EXPEDIENTE_NOT_FOUND"
          ? "Expediente no encontrado"
          : "Error",
        message,
      );
    } finally {
      setRecordLoading(false);
    }
  };

  const openCatalog = () => {
    setCatalogSearch("");
    setShowCatalog(true);

    if (catalog.length === 0) {
      fetchCatalog();
    }
  };

  const filteredCatalog = useMemo(() => {
    const query = normalizeForSearch(catalogSearch);
    if (!query) return catalog;

    return catalog.filter((exercise) => {
      const displayName = normalizeForSearch(exercise.nameEs || exercise.name);
      const originalName = normalizeForSearch(exercise.name);
      return displayName.includes(query) || originalName.includes(query);
    });
  }, [catalog, catalogSearch]);

  const addExercise = useCallback((exercise: ExerciseCatalogItem) => {
    const steps =
      exercise.instructionsEs && exercise.instructionsEs.length > 0
        ? exercise.instructionsEs
        : exercise.instructions || [];

    const description =
      exercise.descriptionEs ||
      steps
        .map(
          (step, index) => `${index + 1}. ${step.replace(/^Step:\d+\s*/i, "")}`,
        )
        .join("\n");

    const defaultEquipment =
      exercise.equipmentsEs?.[0] || exercise.equipments?.[0] || "";

    const newExercise: SelectedExercise = {
      key: `${exercise.exerciseId}-${Date.now()}`,
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.nameEs || exercise.name,
      description,
      mediaUrl: exercise.gifUrl,
      frequency: "",
      duration: "",
      equipment: defaultEquipment,
    };

    setSelectedExercises((prev) => {
      if (prev.some((item) => item.exerciseId === exercise.exerciseId)) {
        return prev;
      }
      return [...prev, newExercise];
    });

    setShowCatalog(false);
  }, []);

  useEffect(() => {
    if (!exerciseParam) return;

    try {
      const exercise = JSON.parse(exerciseParam) as ExerciseCatalogItem;
      addExercise(exercise);
      onClearExerciseParam?.();
    } catch (error) {
      console.error("No se pudo recuperar el ejercicio seleccionado:", error);
    }
  }, [exerciseParam, addExercise, onClearExerciseParam]);

  const updateExerciseField = (
    key: string,
    field: "frequency" | "duration" | "equipment",
    value: string,
  ) => {
    setSelectedExercises((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [field]: value } : item,
      ),
    );
  };

  const removeExercise = (key: string) => {
    setSelectedExercises((prev) => prev.filter((item) => item.key !== key));
  };

  const handleCreatePrescriptions = async () => {
    const targetId = patient?.id || patientId.trim();

    if (!isPatientValidated || !targetId) {
      showAlert(
        "Paciente requerido",
        "Selecciona un paciente de la lista antes de continuar.",
      );
      return;
    }

    if (!patient?.hasMedicalRecord) {
      showAlert(
        "Expediente requerido",
        "El paciente necesita contar con un expediente médico antes de recibir ejercicios.",
      );
      return;
    }

    if (selectedExercises.length === 0) {
      showAlert(
        "Sin ejercicios",
        "Agrega al menos un ejercicio para continuar.",
      );
      return;
    }

    const incomplete = selectedExercises.some(
      (item) => !item.frequency.trim() || !item.duration.trim(),
    );

    if (incomplete) {
      showAlert(
        "Campos incompletos",
        "Completa la frecuencia y duración del ejercicio.",
      );
      return;
    }

    setIsLoading(true);
    setLoadingMessage(
      isEditingPrescription
        ? "Guardando cambios..."
        : "Asignando ejercicios al paciente...",
    );

    try {
      if (isEditingPrescription) {
        const exercise = selectedExercises[0];
        await prescriptionsRepository.updatePrescription(prescriptionId!, {
          exerciseName: exercise.exerciseName,
          description: exercise.description || exercise.exerciseName,
          frequency: exercise.frequency.trim(),
          duration: exercise.duration.trim(),
          equipment: exercise.equipment.trim() || undefined,
          mediaUrl: exercise.mediaUrl || undefined,
        });

        showAlert(
          "¡Cambios guardados!",
          "La prescripción se actualizó correctamente.",
          () => {
            router.replace("/(admin)/prescription");
          },
        );
      } else {
        for (const exercise of selectedExercises) {
          await prescriptionsRepository.createPrescription({
            patientId: targetId,
            exerciseName: exercise.exerciseName,
            description: exercise.description || exercise.exerciseName,
            frequency: exercise.frequency.trim(),
            duration: exercise.duration.trim(),
            equipment: exercise.equipment.trim() || undefined,
            mediaUrl: exercise.mediaUrl || undefined,
          });
        }

        showAlert(
          "¡Prescripciones asignadas!",
          `Se asignaron correctamente ${selectedExercises.length} ejercicio(s) a ${patient.name}.`,
          () => {
            router.replace("/(admin)/prescription");
          },
        );
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Ocurrió un error al guardar la prescripción.";

      if (
        message.includes(
          "El paciente debe haber asistido al menos a una cita finalizada",
        )
      ) {
        showAlert(
          "Cita finalizada requerida",
          "Este paciente todavía no cuenta con una cita finalizada. Primero debe asistir a una consulta para que puedas asignarle ejercicios.",
        );
      } else {
        console.error("Error guardando prescripción:", error);
        showAlert("No fue posible completar la operación", message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isEditingPrescription,
    patientId,
    patient,
    isPatientValidated,
    patientsList,
    loadingPatients,
    showPatientPicker,
    setShowPatientPicker,
    openPatientPicker,
    selectPatientById,
    selectedExercises,
    catalogLoading,
    catalogError,
    catalogSearch,
    setCatalogSearch,
    showCatalog,
    setShowCatalog,
    isLoading,
    loadingMessage,
    showRecord,
    setShowRecord,
    medicalRecord,
    recordLoading,
    alertConfig,
    hideAlert,
    handlePatientIdChange,
    handleValidatePatient,
    handleViewMedicalRecord,
    fetchCatalog,
    openCatalog,
    filteredCatalog,
    addExercise,
    updateExerciseField,
    removeExercise,
    handleCreatePrescriptions,
  };
}

import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  ClipboardList,
  Dumbbell,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNewPrescriptionAdmin } from "../hooks/useNewPrescriptionAdmin";

export function NewPrescriptionAdminView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    exercise?: string;
    newSession?: string;
    patientId?: string;
    mode?: string;
    prescriptionId?: string;
  }>();

  const [patientSearch, setPatientSearch] = useState("");

  const {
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
    handleViewMedicalRecord,
    fetchCatalog,
    openCatalog,
    filteredCatalog,
    addExercise,
    updateExerciseField,
    removeExercise,
    handleCreatePrescriptions,
  } = useNewPrescriptionAdmin({
    exerciseParam: params.exercise,
    newSession: params.newSession,
    patientIdParam: params.patientId,
    mode: params.mode,
    prescriptionId: params.prescriptionId,
    onClearExerciseParam: () => router.setParams({ exercise: undefined }),
  });

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return patientsList;
    return patientsList.filter((item) => item.name.toLowerCase().includes(q));
  }, [patientsList, patientSearch]);

  const handleSelectPatient = (id: string) => {
    setPatientSearch("");
    setShowPatientPicker(false);
    void selectPatientById(id);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#CBE5FF" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 28) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace("/(admin)/prescription")}
          >
            <ArrowLeft color="#111827" size={20} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditingPrescription
              ? "Editar prescripción"
              : "Nueva prescripción"}
          </Text>
        </View>

        <Text style={styles.topInstruction}>
          {isEditingPrescription
            ? "Estás modificando una prescripción del siguiente paciente:"
            : "Selecciona el paciente al que deseas asignarle ejercicios:"}
        </Text>

        <View style={styles.pickerSection}>
          <TouchableOpacity
            style={[
              styles.dropdownTrigger,
              isEditingPrescription && styles.dropdownDisabled,
            ]}
            activeOpacity={0.8}
            disabled={isLoading || isEditingPrescription}
            onPress={openPatientPicker}
          >
            <User color="#2B7A9E" size={20} />
            <Text
              style={[
                styles.dropdownText,
                !patient?.name && styles.dropdownPlaceholder,
              ]}
              numberOfLines={1}
            >
              {patient?.name || "Selecciona un paciente"}
            </Text>
            {!isEditingPrescription && (
              <ChevronDown color="#374151" size={20} />
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.whiteCard}>
          <View style={styles.sectionTitleRow}>
            <ClipboardList color="#111827" size={20} />
            <Text style={styles.sectionTitle}>Datos del paciente</Text>
          </View>

          <View style={styles.inputContainer}>
            <User color="#9CA3AF" size={19} />
            <TextInput
              style={styles.input}
              placeholder="Nombre del paciente"
              placeholderTextColor="#9CA3AF"
              value={patient?.name || ""}
              editable={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Calendar color="#9CA3AF" size={19} />
            <TextInput
              style={styles.input}
              placeholder="Edad"
              placeholderTextColor="#9CA3AF"
              value={patient ? `${patient.age} años` : ""}
              editable={false}
            />
          </View>

          {isPatientValidated && patient && (
            <View style={styles.patientStatus}>
              <Check color="#2B7A9E" size={18} />
              <Text style={styles.patientStatusText}>
                Paciente seleccionado
              </Text>
            </View>
          )}

          {patient?.hasMedicalRecord && (
            <TouchableOpacity
              style={styles.recordButton}
              onPress={handleViewMedicalRecord}
              disabled={recordLoading}
            >
              <ClipboardList color="#2B7A9E" size={18} />
              <Text style={styles.recordButtonText}>
                Consultar expediente médico
              </Text>
            </TouchableOpacity>
          )}

          {isPatientValidated && patient && !patient.hasMedicalRecord && (
            <Text style={styles.warningText}>
              Este paciente todavía no cuenta con expediente médico.
            </Text>
          )}

          <View style={[styles.sectionTitleRow, { marginTop: 24 }]}>
            <Dumbbell color="#111827" size={20} />
            <Text style={styles.sectionTitle}>Ejercicios asignados</Text>
          </View>

          {selectedExercises.length === 0 ? (
            <View style={styles.emptyExercises}>
              <Dumbbell color="#2B7A9E" size={34} />
              <Text style={styles.emptyTitle}>Aún no agregas ejercicios</Text>
              <Text style={styles.emptyText}>
                Selecciona uno o varios ejercicios para configurar su
                prescripción.
              </Text>
            </View>
          ) : (
            selectedExercises.map((exercise, index) => (
              <View key={exercise.key} style={styles.exerciseFormCard}>
                <View style={styles.exerciseFormHeader}>
                  <View style={styles.exerciseNumber}>
                    <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                  </View>

                  <Text style={styles.exerciseFormTitle} numberOfLines={2}>
                    {exercise.exerciseName}
                  </Text>

                  {!isEditingPrescription && (
                    <TouchableOpacity
                      onPress={() => removeExercise(exercise.key)}
                      style={styles.removeButton}
                    >
                      <Trash2 color="#DC2626" size={19} />
                    </TouchableOpacity>
                  )}
                </View>

                <Image
                  source={{ uri: exercise.mediaUrl }}
                  style={styles.selectedGif}
                  resizeMode="contain"
                />

                <Text style={styles.fieldLabel}>
                  Frecuencia / repeticiones *
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Ej. 3 series de 12 repeticiones"
                  placeholderTextColor="#9CA3AF"
                  value={exercise.frequency}
                  onChangeText={(value) =>
                    updateExerciseField(exercise.key, "frequency", value)
                  }
                />

                <Text style={styles.fieldLabel}>Duración estimada *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Ej. 15 minutos"
                  placeholderTextColor="#9CA3AF"
                  value={exercise.duration}
                  onChangeText={(value) =>
                    updateExerciseField(exercise.key, "duration", value)
                  }
                />

                <Text style={styles.fieldLabel}>
                  Material o equipo (opcional)
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Ej. Banda elástica"
                  placeholderTextColor="#9CA3AF"
                  value={exercise.equipment}
                  onChangeText={(value) =>
                    updateExerciseField(exercise.key, "equipment", value)
                  }
                />
              </View>
            ))
          )}

          {!isEditingPrescription && (
            <TouchableOpacity
              style={styles.addExerciseButton}
              onPress={openCatalog}
              activeOpacity={0.85}
            >
              <Plus color="#111827" size={20} />
              <Text style={styles.addExerciseText}>Agregar ejercicio</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.createButton,
              (!isPatientValidated ||
                !patient?.hasMedicalRecord ||
                selectedExercises.length === 0) &&
                styles.disabledButton,
            ]}
            onPress={handleCreatePrescriptions}
            disabled={isLoading}
          >
            <Text style={styles.createButtonText}>
              {isEditingPrescription ? "Guardar cambios" : "Confirmar"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.requiredNote}>
            * Campos obligatorios. El equipo o material es opcional.
          </Text>
        </View>
      </ScrollView>

      {/* Modal del expediente */}
      <Modal
        transparent
        visible={showRecord}
        animationType="slide"
        onRequestClose={() => setShowRecord(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Expediente médico</Text>
              <TouchableOpacity onPress={() => setShowRecord(false)}>
                <X color="#111827" size={22} />
              </TouchableOpacity>
            </View>

            {medicalRecord && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.recordLabel}>Diagnóstico</Text>
                <Text style={styles.recordText}>{medicalRecord.diagnosis}</Text>

                <Text style={styles.recordLabel}>Antecedentes</Text>
                <Text style={styles.recordText}>{medicalRecord.history}</Text>

                <Text style={styles.recordLabel}>
                  Evolución y observaciones
                </Text>
                <Text style={styles.recordText}>{medicalRecord.evolution}</Text>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal para elegir ejercicios */}
      <Modal
        transparent
        visible={showCatalog}
        animationType="slide"
        onRequestClose={() => setShowCatalog(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.catalogModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Seleccionar ejercicio</Text>
              <TouchableOpacity onPress={() => setShowCatalog(false)}>
                <X color="#111827" size={22} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
              <Search color="#9CA3AF" size={19} />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar ejercicio..."
                placeholderTextColor="#9CA3AF"
                value={catalogSearch}
                onChangeText={setCatalogSearch}
              />
            </View>

            {catalogLoading ? (
              <View style={styles.catalogLoading}>
                <ActivityIndicator size="large" color="#2B7A9E" />
                <Text style={styles.loaderText}>Cargando ejercicios...</Text>
              </View>
            ) : catalogError ? (
              <View style={styles.catalogLoading}>
                <Text style={styles.emptyText}>{catalogError}</Text>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={fetchCatalog}
                >
                  <Text style={styles.primaryButtonText}>Reintentar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {filteredCatalog.map((exercise) => (
                  <TouchableOpacity
                    key={exercise.exerciseId}
                    style={styles.catalogExercise}
                    onPress={() => addExercise(exercise)}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: exercise.gifUrl }}
                      style={styles.catalogImage}
                      resizeMode="contain"
                    />
                    <Text style={styles.catalogExerciseName} numberOfLines={2}>
                      {exercise.nameEs || exercise.name}
                    </Text>
                    <Plus color="#2B7A9E" size={22} />
                  </TouchableOpacity>
                ))}

                {filteredCatalog.length === 0 && (
                  <Text style={styles.emptyText}>
                    No encontramos ejercicios con ese nombre.
                  </Text>
                )}
              </ScrollView>
            )}

            <Text style={styles.catalogNote}>
              Mostrando los ejercicios del catálogo local.
            </Text>
          </View>
        </View>
      </Modal>

      {/* Selector de pacientes a pantalla completa con capa View */}
      {showPatientPicker && (
        <View style={styles.inlineOverlay}>
          <View style={styles.catalogModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Seleccionar paciente</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowPatientPicker(false);
                  setPatientSearch("");
                }}
              >
                <X color="#111827" size={22} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
              <Search color="#9CA3AF" size={19} />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar paciente..."
                placeholderTextColor="#9CA3AF"
                value={patientSearch}
                onChangeText={setPatientSearch}
              />
            </View>

            {loadingPatients ? (
              <View style={styles.catalogLoading}>
                <ActivityIndicator size="large" color="#2B7A9E" />
                <Text style={styles.loaderText}>Cargando pacientes...</Text>
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {filteredPatients.map((item) => {
                  const isSelected = item.id === patientId;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.patientOptionRow,
                        isSelected && styles.patientOptionRowSelected,
                      ]}
                      activeOpacity={0.8}
                      onPress={() => handleSelectPatient(item.id)}
                    >
                      <User
                        color={isSelected ? "#FFFFFF" : "#2B7A9E"}
                        size={18}
                      />
                      <Text
                        style={[
                          styles.patientOptionName,
                          isSelected && styles.patientOptionNameSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}

                {filteredPatients.length === 0 && (
                  <Text style={styles.emptyText}>
                    No se encontraron pacientes.
                  </Text>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      )}

      {/* Indicador de carga en capa View */}
      {(isLoading || recordLoading) && (
        <View style={styles.inlineOverlay}>
          <View style={styles.loaderCard}>
            <ActivityIndicator size="large" color="#2B7A9E" />
            <Text style={styles.loaderText}>
              {recordLoading ? "Consultando expediente..." : loadingMessage}
            </Text>
          </View>
        </View>
      )}

      {/* Mensajes personalizados en capa View */}
      {alertConfig.visible && (
        <View style={styles.inlineOverlay}>
          <View style={styles.alertCard}>
            <Text style={styles.alertTitle}>{alertConfig.title}</Text>
            <Text style={styles.alertMessage}>{alertConfig.message}</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={hideAlert}>
              <Text style={styles.primaryButtonText}>Aceptar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#CBE5FF" },
  scrollContent: { paddingTop: 16 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#111827" },
  topInstruction: {
    fontSize: 13,
    color: "#374151",
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  pickerSection: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  dropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#2B7A9E",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
  },
  dropdownDisabled: {
    backgroundColor: "#F3F4F6",
    borderColor: "#D1D5DB",
  },
  dropdownText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  dropdownPlaceholder: {
    color: "#6B7280",
    fontWeight: "400",
  },
  patientOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    marginBottom: 8,
  },
  patientOptionRowSelected: {
    backgroundColor: "#2B7A9E",
  },
  patientOptionName: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: "#111827",
  },
  patientOptionNameSelected: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  whiteCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 30,
    marginTop: 10,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#111827" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 12,
  },
  input: { flex: 1, fontSize: 14, color: "#111827" },
  patientStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 2,
    marginBottom: 10,
  },
  patientStatusText: { color: "#2B7A9E", fontSize: 13, fontWeight: "600" },
  recordButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#E5F3FA",
    borderRadius: 11,
    padding: 13,
    marginTop: 4,
  },
  recordButtonText: { color: "#2B7A9E", fontWeight: "bold", fontSize: 13 },
  warningText: { color: "#B45309", fontSize: 13, marginTop: 5 },
  emptyExercises: {
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 22,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 9,
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
  exerciseFormCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 15,
    padding: 14,
    marginBottom: 14,
  },
  exerciseFormHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 10,
  },
  exerciseNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#CBE5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseNumberText: { fontWeight: "bold", color: "#2B7A9E" },
  exerciseFormTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
  },
  removeButton: { padding: 5 },
  selectedGif: {
    width: "100%",
    height: 150,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    color: "#4B5563",
    marginBottom: 5,
    marginTop: 7,
    fontWeight: "600",
  },
  textInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 45,
    fontSize: 13,
    color: "#111827",
  },
  addExerciseButton: {
    backgroundColor: "#E5E7EB",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 5,
    marginBottom: 18,
  },
  addExerciseText: { color: "#111827", fontSize: 14, fontWeight: "bold" },
  createButton: {
    backgroundColor: "#2B7A9E",
    borderRadius: 14,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  disabledButton: { opacity: 0.55 },
  createButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "bold" },
  requiredNote: {
    color: "#6B7280",
    fontSize: 11,
    textAlign: "center",
    marginTop: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  inlineOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    zIndex: 999,
    elevation: 999,
  },
  loaderCard: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    gap: 12,
    width: "85%",
  },
  loaderText: { color: "#374151", fontSize: 14, textAlign: "center" },
  alertCard: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 20,
    width: "90%",
    alignItems: "center",
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 9,
    textAlign: "center",
  },
  alertMessage: {
    fontSize: 14,
    color: "#4B5563",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 21,
  },
  primaryButton: {
    backgroundColor: "#2B7A9E",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "bold" },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    width: "100%",
    maxHeight: "85%",
  },
  catalogModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    width: "100%",
    maxHeight: "88%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#111827" },
  recordLabel: {
    color: "#2B7A9E",
    fontWeight: "bold",
    fontSize: 13,
    marginTop: 12,
    marginBottom: 5,
  },
  recordText: { color: "#374151", fontSize: 14, lineHeight: 21 },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 45,
    marginBottom: 12,
  },
  searchInput: { flex: 1, color: "#111827", fontSize: 14 },
  catalogLoading: {
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    gap: 12,
  },
  catalogExercise: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  catalogImage: {
    width: 66,
    height: 66,
    backgroundColor: "#F8FAFC",
    borderRadius: 9,
  },
  catalogExerciseName: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  catalogNote: {
    fontSize: 11,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 12,
  },
});

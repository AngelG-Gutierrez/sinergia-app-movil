import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Dumbbell,
  FileText,
  Filter,
  HeartPulse,
  Search,
  ShieldUser,
  User,
  Users,
  X,
} from "lucide-react-native";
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
import { formatPrescriptionDate } from "../../domain/utils/prescription-date.util";
import { usePrescriptionsAdmin } from "../hooks/usePrescriptionsAdmin";

export function PrescriptionsAdminView() {
  const insets = useSafeAreaInsets();
  const {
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
  } = usePrescriptionsAdmin();

  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#CBE5FF" />

      {/* Modal de alertas */}
      <Modal
        transparent
        visible={alertConfig.visible}
        animationType="fade"
        onRequestClose={hideAlert}
      >
        <View style={styles.overlay}>
          <View style={styles.alertCard}>
            <Text style={styles.modalTitle}>{alertConfig.title}</Text>
            <Text style={styles.modalDescription}>{alertConfig.message}</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={hideAlert}>
              <Text style={styles.primaryButtonText}>Aceptar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal: todos los pacientes */}
      <Modal
        visible={showAllPatients}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAllPatients(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.apModalSheet}>
            <View style={styles.apHeaderBanner}>
              <View style={styles.apHeaderIconBox}>
                <Users color="#2B7A9E" size={20} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.apModalTitle}>
                  Pacientes con prescripciones
                </Text>
                <Text style={styles.apModalSubtitle}>
                  Selecciona un paciente para ver o editar sus ejercicios
                </Text>
              </View>

              <TouchableOpacity
                style={styles.apCloseBtn}
                onPress={() => setShowAllPatients(false)}
                activeOpacity={0.75}
              >
                <X color="#374151" size={18} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.apScrollContent,
                { paddingBottom: Math.max(insets.bottom, 16) },
              ]}
            >
              {patients.map((patient) => (
                <TouchableOpacity
                  key={patient.id}
                  style={styles.apPatientCard}
                  activeOpacity={0.8}
                  onPress={() => handleOpenPatient(patient)}
                >
                  <View style={styles.apPatientTopRow}>
                    <View style={styles.apAvatarCircle}>
                      <User color="#7DD3FC" size={20} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.apPatientName}>{patient.name}</Text>
                      <Text style={styles.apPatientId} numberOfLines={1}>
                        ID: {patient.id}
                      </Text>
                    </View>

                    <View style={styles.apArrowCircle}>
                      <ChevronRight color="#FFFFFF" size={18} />
                    </View>
                  </View>

                  <View style={styles.apExercisesSection}>
                    <View style={styles.apExercisesHeader}>
                      <Text style={styles.apExercisesLabel}>
                        EJERCICIOS ASIGNADOS
                      </Text>
                      <View style={styles.apCountBadge}>
                        <Text style={styles.apCountBadgeText}>
                          {patient.exercisesCount}
                        </Text>
                      </View>
                    </View>

                    {patient.prescriptions.length > 0 ? (
                      <View style={styles.apChipsList}>
                        {patient.prescriptions.map((prescription) => (
                          <View key={prescription.id} style={styles.apExerciseChip}>
                            <View style={styles.apChipDot} />
                            <Text style={styles.apExerciseChipText} numberOfLines={1}>
                              {prescription.exerciseName}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <Text style={styles.apNoExercisesText}>
                        Sin ejercicios registrados
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}

              {patients.length === 0 && (
                <View style={styles.pdEmptyCard}>
                  <Text style={styles.emptyText}>
                    No hay pacientes con prescripciones.
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.apFooterCloseBtn}
                activeOpacity={0.85}
                onPress={() => setShowAllPatients(false)}
              >
                <Text style={styles.primaryButtonText}>Cerrar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal: detalle del paciente */}
      <Modal
        visible={Boolean(selectedPatient)}
        transparent
        animationType="fade"
        onRequestClose={handleClosePatientDetails}
      >
        <View style={styles.overlay}>
          <View style={styles.pdModalSheet}>
            <View style={styles.pdHeaderBanner}>
              <View style={styles.pdHeaderIconBox}>
                <User color="#2B7A9E" size={20} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.pdModalTitle}>Detalle del paciente</Text>
                <Text style={styles.pdModalSubtitle}>
                  Perfil clínico y ejercicios prescritos
                </Text>
              </View>

              <TouchableOpacity
                style={styles.pdCloseBtn}
                onPress={handleClosePatientDetails}
                activeOpacity={0.75}
              >
                <X color="#374151" size={18} />
              </TouchableOpacity>
            </View>

            {isLoadingPatientDetails ? (
              <View style={styles.inlineLoading}>
                <ActivityIndicator color="#2B7A9E" size="large" />
                <Text style={styles.inlineLoadingText}>
                  Cargando información del paciente...
                </Text>
              </View>
            ) : patientDetails ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                  styles.pdScrollContent,
                  { paddingBottom: Math.max(insets.bottom, 16) },
                ]}
              >
                {/* Tarjeta de perfil */}
                <View style={styles.pdProfileCard}>
                  <View style={styles.pdProfileRow}>
                    <View style={styles.pdAvatarCircle}>
                      <User color="#FFFFFF" size={22} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.pdPatientName}>
                        {patientDetails.name}
                      </Text>

                      <View style={styles.pdAgeBadge}>
                        <Text style={styles.pdAgeBadgeText}>
                          Edad: {patientDetails.age} años
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.pdIdRow}>
                    <Text style={styles.pdMetaCaption}>ID</Text>
                    <Text style={styles.pdMonoId} numberOfLines={1}>
                      {patientDetails.id}
                    </Text>
                  </View>
                </View>

                {/* Botón de expediente médico */}
                <TouchableOpacity
                  style={[
                    styles.pdRecordBanner,
                    !patientDetails.hasMedicalRecord &&
                      styles.pdRecordBannerDisabled,
                  ]}
                  activeOpacity={0.8}
                  disabled={
                    isLoadingMedicalRecord || !patientDetails.hasMedicalRecord
                  }
                  onPress={handleViewMedicalRecord}
                >
                  <View
                    style={[
                      styles.pdRecordIconWrap,
                      !patientDetails.hasMedicalRecord &&
                        styles.pdRecordIconWrapDisabled,
                    ]}
                  >
                    <HeartPulse
                      color={
                        patientDetails.hasMedicalRecord ? "#2B7A9E" : "#6B7280"
                      }
                      size={18}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.pdRecordTitle,
                        !patientDetails.hasMedicalRecord &&
                          styles.pdRecordTitleDisabled,
                      ]}
                    >
                      {patientDetails.hasMedicalRecord
                        ? "Ver expediente médico"
                        : "Sin expediente médico"}
                    </Text>
                    <Text style={styles.pdRecordSub}>
                      {isLoadingMedicalRecord
                        ? "Consultando expediente..."
                        : patientDetails.hasMedicalRecord
                          ? "Consultar diagnóstico y evolución"
                          : "Aún no registrado para este paciente"}
                    </Text>
                  </View>

                  {isLoadingMedicalRecord ? (
                    <ActivityIndicator size="small" color="#2B7A9E" />
                  ) : patientDetails.hasMedicalRecord ? (
                    <View style={styles.pdArrowCircle}>
                      <ChevronRight color="#FFFFFF" size={18} />
                    </View>
                  ) : null}
                </TouchableOpacity>

                {/* Encabezado de ejercicios */}
                <View style={styles.pdExercisesHeader}>
                  <Text style={styles.pdSectionTitle}>Ejercicios asignados</Text>
                  <View style={styles.pdCountPill}>
                    <Text style={styles.pdCountPillText}>
                      {patientPrescriptions.length}
                    </Text>
                  </View>
                </View>

                {patientPrescriptions.length === 0 ? (
                  <View style={styles.pdEmptyCard}>
                    <Text style={styles.emptyText}>
                      Este paciente no tiene ejercicios asignados.
                    </Text>
                  </View>
                ) : (
                  patientPrescriptions.map((prescription) => (
                    <View
                      key={prescription.id}
                      style={styles.pdPrescriptionCard}
                    >
                      <Text style={styles.pdExerciseTitle}>
                        {prescription.exerciseName}
                      </Text>

                      <View style={styles.pdChipsRow}>
                        <View style={styles.pdInfoChip}>
                          <Text style={styles.pdInfoChipLabel}>Frecuencia:</Text>
                          <Text style={styles.pdInfoChipValue}>
                            {prescription.frequency}
                          </Text>
                        </View>

                        {prescription.duration ? (
                          <View style={styles.pdInfoChip}>
                            <Text style={styles.pdInfoChipLabel}>Duración:</Text>
                            <Text style={styles.pdInfoChipValue}>
                              {prescription.duration}
                            </Text>
                          </View>
                        ) : null}

                        <View style={styles.pdInfoChip}>
                          <Text style={styles.pdInfoChipLabel}>Material:</Text>
                          <Text style={styles.pdInfoChipValue}>
                            {prescription.equipment || "No especificado"}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.pdActionsRow}>
                        <TouchableOpacity
                          style={styles.pdEditBtn}
                          activeOpacity={0.8}
                          onPress={() =>
                            handleEditPrescription(
                              patientDetails.id,
                              prescription.id,
                            )
                          }
                        >
                          <Text style={styles.pdEditBtnText}>Editar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.pdDeleteBtn}
                          activeOpacity={0.8}
                          onPress={() =>
                            handleDeletePrescription(prescription.id)
                          }
                        >
                          <Text style={styles.pdDeleteBtnText}>Eliminar</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}

                <TouchableOpacity
                  style={styles.pdFooterCloseBtn}
                  activeOpacity={0.85}
                  onPress={handleClosePatientDetails}
                >
                  <Text style={styles.primaryButtonText}>Cerrar</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>
                No fue posible cargar la información del paciente.
              </Text>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal: filtros */}
      <Modal
        visible={showFilters}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.filterModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtrar ejercicios</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowFilters(false)}
              >
                <X color="#111827" size={21} />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterLabel}>Parte del cuerpo</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterOptions}
            >
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  !selectedBodyPart && styles.filterChipActive,
                ]}
                onPress={() => handleSelectBodyPart("")}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    !selectedBodyPart && styles.filterChipTextActive,
                  ]}
                >
                  Todas
                </Text>
              </TouchableOpacity>

              {bodyParts.map((part) => (
                <TouchableOpacity
                  key={part}
                  style={[
                    styles.filterChip,
                    selectedBodyPart === part && styles.filterChipActive,
                  ]}
                  onPress={() => handleSelectBodyPart(part)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedBodyPart === part && styles.filterChipTextActive,
                    ]}
                  >
                    {part}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.filterLabel}>Equipo</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterOptions}
            >
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  !selectedEquipment && styles.filterChipActive,
                ]}
                onPress={() => handleSelectEquipment("")}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    !selectedEquipment && styles.filterChipTextActive,
                  ]}
                >
                  Todos
                </Text>
              </TouchableOpacity>

              {equipments.map((equipment) => (
                <TouchableOpacity
                  key={equipment}
                  style={[
                    styles.filterChip,
                    selectedEquipment === equipment && styles.filterChipActive,
                  ]}
                  onPress={() => handleSelectEquipment(equipment)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedEquipment === equipment &&
                        styles.filterChipTextActive,
                    ]}
                  >
                    {equipment}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.filterActions}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={clearFilters}
              >
                <Text style={styles.secondaryButtonText}>Limpiar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.primaryButtonText}>Aplicar filtros</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: detalles del ejercicio */}
      <Modal
        visible={Boolean(selectedExercise)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedExercise(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.detailModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle del ejercicio</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setSelectedExercise(null)}
              >
                <X color="#111827" size={21} />
              </TouchableOpacity>
            </View>

            {selectedExercise && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Image
                  source={{ uri: selectedExercise.gifUrl }}
                  style={styles.detailGif}
                  resizeMode="contain"
                />

                <Text style={styles.detailExerciseName}>
                  {selectedExercise.nameEs}
                </Text>

                <Text style={styles.detailSectionTitle}>Equipo utilizado</Text>
                <Text style={styles.detailDescription}>
                  {selectedExercise.equipmentsEs?.join(", ") ||
                    "No especificado"}
                </Text>

                <Text style={styles.detailSectionTitle}>Instrucciones</Text>

                {(selectedExercise.instructionsEs || []).map((step, index) => (
                  <Text key={index} style={styles.instructionText}>
                    {index + 1}. {step.replace(/^Step:\d+\s*/i, "")}
                  </Text>
                ))}

                <View style={styles.assignHint}>
                  <Dumbbell color="#2B7A9E" size={23} />
                  <Text style={styles.assignHintText}>
                    ¿Deseas asignar este ejercicio a uno de tus pacientes?
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.primaryButton}
                  activeOpacity={0.85}
                  onPress={handleAssignExercise}
                >
                  <Text style={styles.primaryButtonText}>
                    Asignar a un paciente
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal: expediente médico */}
      <Modal
        transparent
        visible={showMedicalRecord}
        animationType="fade"
        onRequestClose={() => setShowMedicalRecord(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.mrModalSheet}>
            <View style={styles.mrHeaderBanner}>
              <View style={styles.mrHeaderIconBox}>
                <FileText color="#2B7A9E" size={20} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.mrModalTitle}>Expediente médico</Text>
                <Text style={styles.mrModalSubtitle} numberOfLines={1}>
                  {patientDetails?.name || "Paciente"}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.mrCloseBtn}
                onPress={() => setShowMedicalRecord(false)}
                activeOpacity={0.75}
              >
                <X color="#374151" size={18} />
              </TouchableOpacity>
            </View>

            {selectedMedicalRecord ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                  styles.mrScrollContent,
                  { paddingBottom: Math.max(insets.bottom, 16) },
                ]}
              >
                <View style={styles.mrBlockCard}>
                  <View style={styles.mrBlockBadge}>
                    <Text style={styles.mrBlockLabel}>DIAGNÓSTICO</Text>
                  </View>
                  <Text style={styles.mrBlockBody}>
                    {selectedMedicalRecord.diagnosis ||
                      "Sin información registrada."}
                  </Text>
                </View>

                <View style={styles.mrBlockCard}>
                  <View style={styles.mrBlockBadge}>
                    <Text style={styles.mrBlockLabel}>ANTECEDENTES</Text>
                  </View>
                  <Text style={styles.mrBlockBody}>
                    {selectedMedicalRecord.history ||
                      "Sin información registrada."}
                  </Text>
                </View>

                <View style={styles.mrBlockCard}>
                  <View style={styles.mrBlockBadge}>
                    <Text style={styles.mrBlockLabel}>
                      EVOLUCIÓN Y OBSERVACIONES
                    </Text>
                  </View>
                  <Text style={styles.mrBlockBody}>
                    {selectedMedicalRecord.evolution ||
                      "Sin información registrada."}
                  </Text>
                </View>

                <View style={styles.mrDateCard}>
                  <Calendar color="#2B7A9E" size={17} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.mrDateCaption}>FECHA DE REGISTRO</Text>
                    <Text style={styles.mrDateValue}>
                      {formatPrescriptionDate(selectedMedicalRecord.createdAt)}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.mrFooterCloseBtn}
                  activeOpacity={0.85}
                  onPress={() => setShowMedicalRecord(false)}
                >
                  <Text style={styles.primaryButtonText}>Cerrar</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : (
              <View style={styles.pdEmptyCard}>
                <Text style={styles.emptyText}>
                  No hay información del expediente disponible.
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 30) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado */}
        <View style={styles.introRow}>
          <View style={styles.introIcon}>
            <Dumbbell color="#111827" size={23} />
          </View>

          <Text style={styles.introText}>
            Asigna ejercicios de recuperación a tus pacientes.
          </Text>
        </View>

        {/* Pacientes recientes */}
        <View style={styles.recentCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <ShieldUser color="#111827" size={22} />
              <Text style={styles.sectionTitle}>
                Pacientes con prescripciones
              </Text>
            </View>

            {/*Esto decide cuando aparece este boton para abrir el modal de Todos los pacientes con prescripciones*/}
            {patients.length > 3 && (
              <TouchableOpacity onPress={() => setShowAllPatients(true)}>
                <Text style={styles.seeAllText}>
                  Ver todos {">"}
                  {">"}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {isLoadingPatients ? (
            <View style={styles.inlineLoading}>
              <ActivityIndicator color="#2B7A9E" />
              <Text style={styles.inlineLoadingText}>
                Cargando pacientes...
              </Text>
            </View>
          ) : patients.length === 0 ? (
            <Text style={styles.emptyRecentText}>
              Aún no hay pacientes con prescripciones asignadas.
            </Text>
          ) : (
            recentPatients.map((patient) => (
              <TouchableOpacity
                key={patient.id}
                style={styles.recentPatient}
                activeOpacity={0.8}
                onPress={() => handleOpenPatient(patient)}
              >
                <View style={styles.recentPatientInfo}>
                  <Text style={styles.recentPatientId} numberOfLines={1}>
                    ID: {patient.id}
                  </Text>
                  <Text style={styles.recentPatientName} numberOfLines={1}>
                    {patient.name}
                  </Text>
                  <Text style={styles.recentPatientExercises} numberOfLines={1}>
                    {patient.exercisesCount} ejercicios asignados
                  </Text>
                </View>

                <View style={styles.recentArrow}>
                  <ChevronRight color="#FFFFFF" size={21} />
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Crear prescripción */}
        <View style={styles.createCard}>
          <View style={styles.createCardTop}>
            <View style={styles.createIcon}>
              <HeartPulse color="#111827" size={25} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.createCardTitle}>
                ¿Tu paciente está listo?
              </Text>
              <Text style={styles.createCardSubtitle}>
                Añade su rutina de recuperación
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.createButton}
            activeOpacity={0.85}
            onPress={handleOpenNewPrescription}
          >
            <CirclePlus color="#ffffff" size={20} />
            <Text style={styles.createButtonText}>Crear prescripción</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.catalogTitle}>Ejercicios disponibles</Text>
        {/* Buscador */}
        <View style={styles.searchContainer}>
          <Search color="#9CA3AF" size={19} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar ejercicio"
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch("")}>
              <X color="#6B7280" size={18} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.filterButton,
            hasActiveFilters && styles.filterButtonActive,
          ]}
          onPress={() => setShowFilters(true)}
        >
          <Filter color={hasActiveFilters ? "#FFFFFF" : "#374151"} size={17} />
          <Text
            style={[
              styles.filterButtonText,
              hasActiveFilters && styles.filterButtonTextActive,
            ]}
          >
            Filtros {hasActiveFilters ? "(activos)" : ""}
          </Text>
        </TouchableOpacity>

        {/* Catálogo */}
        <View style={styles.catalogHeader}>
          <Text style={styles.catalogSubtitle}>
            {filteredExercises.length} resultados
          </Text>
        </View>

        {isLoadingExercises ? (
          <View style={styles.catalogLoading}>
            <ActivityIndicator size="large" color="#2B7A9E" />
            <Text style={styles.inlineLoadingText}>
              Cargando catálogo de ejercicios...
            </Text>
          </View>
        ) : errorExercises ? (
          <View style={styles.emptyCatalog}>
            <Dumbbell color="#2B7A9E" size={38} />
            <Text style={styles.emptyTitle}>Catálogo no disponible</Text>
            <Text style={styles.emptyText}>{errorExercises}</Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={fetchExercises}
            >
              <Text style={styles.primaryButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : paginatedExercises.length === 0 ? (
          <View style={styles.emptyCatalog}>
            <Search color="#2B7A9E" size={38} />
            <Text style={styles.emptyTitle}>No encontramos ejercicios</Text>
            <Text style={styles.emptyText}>
              Prueba con otro nombre o modifica los filtros.
            </Text>
          </View>
        ) : (
          <View style={styles.exerciseGrid}>
            {paginatedExercises.map((exercise) => (
              <TouchableOpacity
                key={exercise.exerciseId}
                style={styles.exerciseCard}
                activeOpacity={0.85}
                onPress={() => setSelectedExercise(exercise)}
              >
                <Image
                  source={{ uri: exercise.gifUrl }}
                  style={styles.exerciseImage}
                  resizeMode="contain"
                />
                <Text style={styles.exerciseName} numberOfLines={2}>
                  {exercise.nameEs}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Paginación */}
        {!isLoadingExercises && !errorExercises && totalPages > 1 && (
          <View style={styles.pagination}>
            <TouchableOpacity
              style={[
                styles.pageArrow,
                currentPage === 1 && styles.pageArrowDisabled,
              ]}
              disabled={currentPage === 1}
              onPress={() => setCurrentPage((prev) => prev - 1)}
            >
              <ChevronLeft color="#FFFFFF" size={20} />
            </TouchableOpacity>

            <Text style={styles.pageText}>
              Página {currentPage} de {totalPages}
            </Text>

            <TouchableOpacity
              style={[
                styles.pageArrow,
                currentPage === totalPages && styles.pageArrowDisabled,
              ]}
              disabled={currentPage === totalPages}
              onPress={() => setCurrentPage((prev) => prev + 1)}
            >
              <ChevronRight color="#FFFFFF" size={20} />
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.attribution}>
          Ejercicios proporcionados por ExerciseDB · AscendAPI
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#CBE5FF",
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  introRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
    marginTop: -10,
  },
  introIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#E5EFF7",
    alignItems: "center",
    justifyContent: "center",
  },
  introText: {
    fontSize: 13,
    display: "flex",
    color: "#374151",
    lineHeight: 18,
  },
  createCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    elevation: 2,
  },
  createCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 9,
  },
  createIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#CBE5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  createCardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
  },
  createCardSubtitle: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  createButton: {
    backgroundColor: "#2B7A9E",
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    display: "flex",
    flexDirection: "row",
    gap: 6,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  recentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 9,
    gap: 5,
  },
  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
  },
  seeAllText: {
    fontSize: 12,
    color: "#2B7A9E",
    fontWeight: "bold",
  },
  inlineLoading: {
    paddingVertical: 24,
    alignItems: "center",
    gap: 8,
  },
  inlineLoadingText: {
    fontSize: 13,
    color: "#4B5563",
  },
  emptyRecentText: {
    color: "#6B7280",
    fontSize: 12,
    paddingVertical: 9,
    textAlign: "center",
  },
  recentPatient: {
    backgroundColor: "#EDF4F6",
    borderRadius: 10,
    padding: 8,
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
  },
  recentPatientInfo: {
    flex: 1,
    gap: 3,
  },
  recentPatientId: {
    backgroundColor: "#70E8C1",
    color: "#064E3B",
    fontSize: 11,
    fontWeight: "bold",
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    maxWidth: "100%",
    marginBottom: 4,
  },
  recentPatientName: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "600",
  },
  recentPatientExercises: {
    color: "#6B7280",
    fontSize: 12,
    marginTop: 2,
  },
  recentArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#2B7A9E",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  searchContainer: {
    height: 43,
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#111827",
  },
  filterButton: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  filterButtonActive: {
    backgroundColor: "#2B7A9E",
  },
  filterButtonText: {
    color: "#374151",
    fontSize: 11,
    fontWeight: "600",
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
  },
  catalogHeader: {
    marginBottom: 10,
  },
  catalogTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 10,
  },
  catalogSubtitle: {
    color: "#64748B",
    fontSize: 12,
  },
  catalogLoading: {
    paddingVertical: 45,
    alignItems: "center",
    gap: 12,
  },
  exerciseGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  exerciseCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    overflow: "hidden",
    paddingBottom: 10,
    elevation: 2,
  },
  exerciseImage: {
    width: "100%",
    height: 145,
    backgroundColor: "#E5E7EB",
  },
  exerciseName: {
    color: "#111827",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    paddingHorizontal: 8,
    paddingTop: 9,
    minHeight: 42,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 18,
    marginTop: 20,
  },
  pageArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2B7A9E",
    alignItems: "center",
    justifyContent: "center",
  },
  pageArrowDisabled: {
    opacity: 0.35,
  },
  pageText: {
    color: "#111827",
    fontSize: 12,
    fontWeight: "600",
  },
  attribution: {
    color: "#64748B",
    fontSize: 9,
    textAlign: "center",
    marginTop: 22,
  },
  emptyCatalog: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 25,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "bold",
  },
  emptyText: {
    color: "#6B7280",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  alertCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 22,
    alignItems: "center",
  },
  detailModal: {
    width: "100%",
    maxHeight: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 17,
  },
  filterModal: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    gap: 10,
  },
  modalTitle: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "bold",
  },
  modalSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 2,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  modalDescription: {
    color: "#4B5563",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginVertical: 15,
  },
  primaryButton: {
    backgroundColor: "#2B7A9E",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },
  filterLabel: {
    color: "#111827",
    fontWeight: "bold",
    fontSize: 13,
    marginTop: 10,
    marginBottom: 7,
  },
  filterOptions: {
    gap: 7,
    paddingBottom: 8,
  },
  filterChip: {
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: "#2B7A9E",
  },
  filterChipText: {
    color: "#374151",
    fontSize: 11,
  },
  filterChipTextActive: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  filterActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    borderRadius: 11,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "bold",
  },
  detailGif: {
    width: "100%",
    height: 210,
    backgroundColor: "#F3F4F6",
    borderRadius: 13,
    marginBottom: 12,
  },
  detailExerciseName: {
    color: "#111827",
    fontSize: 19,
    fontWeight: "bold",
    textTransform: "capitalize",
  },
  detailSectionTitle: {
    color: "#111827",
    fontWeight: "bold",
    fontSize: 13,
    marginTop: 15,
    marginBottom: 4,
  },
  detailDescription: {
    color: "#4B5563",
    fontSize: 12,
    lineHeight: 18,
  },
  instructionText: {
    color: "#4B5563",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  assignHint: {
    backgroundColor: "#EAF5FA",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 18,
    marginBottom: 12,
  },
  assignHintText: {
    flex: 1,
    color: "#1F2937",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
  },

  /* Estilos remodelados: Modal Todos los pacientes */
  apModalSheet: {
    width: "100%",
    maxHeight: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  apHeaderBanner: {
    backgroundColor: "#F0F9FF",
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0F2FE",
  },
  apHeaderIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
    alignItems: "center",
    justifyContent: "center",
  },
  apModalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#111827",
  },
  apModalSubtitle: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  apCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  apScrollContent: {
    padding: 18,
  },
  apPatientCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 12,
  },
  apPatientTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  apAvatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#0F3A4D",
    alignItems: "center",
    justifyContent: "center",
  },
  apPatientName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#F8FAFC",
  },
  apPatientId: {
    fontSize: 11,
    color: "#94A3B8",
    fontFamily: "monospace",
    marginTop: 2,
  },
  apArrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#2B7A9E",
    alignItems: "center",
    justifyContent: "center",
  },
  apExercisesSection: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#334155",
  },
  apExercisesHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  apExercisesLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#7DD3FC",
    letterSpacing: 0.5,
  },
  apCountBadge: {
    backgroundColor: "#0F3A4D",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  apCountBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#7DD3FC",
  },
  apChipsList: {
    gap: 6,
  },
  apExerciseChip: {
    backgroundColor: "#0F172A",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "#334155",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  apChipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#7DD3FC",
  },
  apExerciseChipText: {
    flex: 1,
    fontSize: 12,
    color: "#E2E8F0",
    fontWeight: "500",
    textTransform: "capitalize",
  },
  apNoExercisesText: {
    fontSize: 12,
    color: "#94A3B8",
    fontStyle: "italic",
  },
  apFooterCloseBtn: {
    backgroundColor: "#2B7A9E",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 6,
  },

  /* Estilos remodelados: Modal Detalle del paciente */
  pdModalSheet: {
    width: "100%",
    maxHeight: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  pdHeaderBanner: {
    backgroundColor: "#F0F9FF",
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0F2FE",
  },
  pdHeaderIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
    alignItems: "center",
    justifyContent: "center",
  },
  pdModalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#111827",
  },
  pdModalSubtitle: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  pdCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  pdScrollContent: {
    padding: 18,
  },
  pdProfileCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
  },
  pdProfileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pdAvatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#2B7A9E",
    alignItems: "center",
    justifyContent: "center",
  },
  pdPatientName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 6,
  },
  pdAgeBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pdAgeBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2B7A9E",
  },
  pdIdRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  pdMetaCaption: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.5,
  },
  pdMonoId: {
    flex: 1,
    textAlign: "right",
    fontSize: 11,
    color: "#374151",
    fontFamily: "monospace",
  },
  pdRecordBanner: {
    backgroundColor: "#F0F9FF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#BAE6FD",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },
  pdRecordBannerDisabled: {
    backgroundColor: "#F9FAFB",
    borderColor: "#E5E7EB",
  },
  pdRecordIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  pdRecordIconWrapDisabled: {
    backgroundColor: "#F3F4F6",
  },
  pdRecordTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#111827",
  },
  pdRecordTitleDisabled: {
    color: "#6B7280",
  },
  pdRecordSub: {
    fontSize: 11,
    color: "#4B5563",
    marginTop: 2,
  },
  pdArrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#2B7A9E",
    alignItems: "center",
    justifyContent: "center",
  },
  pdExercisesHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  pdSectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#111827",
  },
  pdCountPill: {
    backgroundColor: "#2B7A9E",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  pdCountPillText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  pdEmptyCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 14,
  },
  pdPrescriptionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 10,
  },
  pdExerciseTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
    textTransform: "capitalize",
    marginBottom: 8,
  },
  pdChipsRow: {
    gap: 6,
    marginBottom: 12,
  },
  pdInfoChip: {
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pdInfoChipLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6B7280",
  },
  pdInfoChipValue: {
    flex: 1,
    fontSize: 12,
    color: "#111827",
    fontWeight: "500",
  },
  pdActionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  pdEditBtn: {
    flex: 1,
    backgroundColor: "#2B7A9E",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  pdEditBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  pdDeleteBtn: {
    flex: 1,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  pdDeleteBtnText: {
    color: "#991B1B",
    fontSize: 12,
    fontWeight: "bold",
  },
  pdFooterCloseBtn: {
    backgroundColor: "#2B7A9E",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 8,
  },

  /* Estilos remodelados: Modal Expediente médico */
  mrModalSheet: {
    width: "100%",
    maxHeight: "86%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  mrHeaderBanner: {
    backgroundColor: "#F0F9FF",
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0F2FE",
  },
  mrHeaderIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
    alignItems: "center",
    justifyContent: "center",
  },
  mrModalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#111827",
  },
  mrModalSubtitle: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  mrCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  mrScrollContent: {
    padding: 18,
  },
  mrBlockCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
  },
  mrBlockBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  mrBlockLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#2B7A9E",
    letterSpacing: 0.5,
  },
  mrBlockBody: {
    fontSize: 13,
    color: "#1F2937",
    lineHeight: 20,
  },
  mrDateCard: {
    backgroundColor: "#F0F9FF",
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: "#BAE6FD",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  mrDateCaption: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#6B7280",
    letterSpacing: 0.5,
  },
  mrDateValue: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 2,
  },
  mrFooterCloseBtn: {
    backgroundColor: "#2B7A9E",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 4,
  },
});
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Dumbbell,
  Layers,
  Repeat,
  Stethoscope,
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
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  ExerciseCatalogItem,
  Prescription,
} from "../../domain/entities/prescriptions.entity";
import { useExerciseCatalog } from "../hooks/useExerciseCatalog";
import { usePrescriptionDetails } from "../hooks/usePrescriptionDetails";

const normalizeText = (value?: string | null) =>
  (value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

function formatSpanishInstructions(matched: ExerciseCatalogItem): string {
  if (matched.descriptionEs?.trim()) {
    return matched.descriptionEs.trim();
  }

  const spanishSteps = matched.instructionsEs ?? [];
  if (spanishSteps.length > 0) {
    return spanishSteps
      .map(
        (step, index) =>
          `${index + 1}. ${step.replace(/^Step:\d+\s*/i, "").trim()}`,
      )
      .join("\n");
  }

  return "";
}

function resolveSpanishDetails(
  exercise: Prescription | null,
  byId: Map<string, ExerciseCatalogItem>,
  byName: Map<string, ExerciseCatalogItem>,
) {
  if (!exercise) {
    return {
      titleEs: "Nombre del ejercicio",
      equipmentEs: "No especificado",
      instructionsEs: "Sigue las indicaciones de tu especialista.",
    };
  }

  const exerciseAny = exercise as Prescription & { exerciseId?: string };
  const matched =
    (exerciseAny.exerciseId ? byId.get(exerciseAny.exerciseId) : undefined) ||
    byName.get(normalizeText(exercise.exerciseName));

  const titleEs =
    matched?.nameEs?.trim() || exercise.exerciseName || "Nombre del ejercicio";

  const catalogEquipmentEs = matched?.equipmentsEs?.filter(Boolean).join(", ");
  const equipmentEs =
    catalogEquipmentEs || exercise.equipment || "No especificado";

  const catalogInstructionsEs = matched
    ? formatSpanishInstructions(matched)
    : "";
  const instructionsEs =
    catalogInstructionsEs ||
    exercise.description ||
    "Sigue las indicaciones de tu especialista.";

  return {
    titleEs,
    equipmentEs,
    instructionsEs,
  };
}

export function PrescriptionsDetailsView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { prescriptionId } = useLocalSearchParams<{ prescriptionId: string }>();
  const { exercise, loading, isCompleting, handleComplete } =
    usePrescriptionDetails(prescriptionId);
  const { data: catalog = [] } = useExerciseCatalog(true);

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const { byId, byName } = useMemo(() => {
    const idMap = new Map<string, ExerciseCatalogItem>();
    const nameMap = new Map<string, ExerciseCatalogItem>();

    for (const entry of catalog) {
      if (entry.exerciseId) {
        idMap.set(entry.exerciseId, entry);
      }
      if (entry.name) {
        nameMap.set(normalizeText(entry.name), entry);
      }
      if (entry.nameEs) {
        nameMap.set(normalizeText(entry.nameEs), entry);
      }
    }

    return { byId: idMap, byName: nameMap };
  }, [catalog]);

  const { titleEs, equipmentEs, instructionsEs } = useMemo(
    () => resolveSpanishDetails(exercise, byId, byName),
    [exercise, byId, byName],
  );

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#237397" />
        <Text style={{ marginTop: 10, color: "#4B5563" }}>
          Cargando detalles...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#CBE5FF" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace("/(patient)/prescriptions")}
            activeOpacity={0.7}
          >
            <ArrowLeft color="#000000" size={20} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerSubtitle}>Detalles del ejercicio</Text>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {titleEs}
            </Text>
          </View>
        </View>

        {/* Sección Multimedia / GIF dinámico si viene del backend */}
        <View style={styles.gifCard}>
          {exercise?.mediaUrl ? (
            <Image
              source={{ uri: exercise.mediaUrl }}
              style={styles.mediaImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.gifText}>Gif del ejercicio</Text>
          )}
        </View>

        <View style={styles.rowCards}>
          <View style={styles.halfCard}>
            <View style={styles.miniIconBox}>
              <Layers color="#2B7A9E" size={22} />
            </View>
            <Text style={styles.halfLabel}>SERIES</Text>
            <Text style={styles.halfValue}>
              {exercise?.series || "No especificado"}
            </Text>
          </View>

          <View style={styles.halfCard}>
            <View style={styles.miniIconBox}>
              <Clock color="#2B7A9E" size={22} />
            </View>
            <Text style={styles.halfLabel}>DURACIÓN</Text>
            <Text style={styles.halfValue}>
              {exercise?.duration || "No especificada"}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.sectionTitleRow}>
            <Repeat color="#000000" size={20} />
            <Text style={styles.sectionTitle}>REPETICIONES</Text>
          </View>
          <Text style={styles.singleValueText}>
            {exercise?.frequency || "No especificado"}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.sectionTitleRow}>
            <Dumbbell color="#000000" size={20} />
            <Text style={styles.sectionTitle}>EQUIPO</Text>
          </View>
          <Text style={styles.singleValueText} numberOfLines={2}>
            {equipmentEs}
          </Text>
        </View>

        <View style={[styles.card, styles.physioCard]}>
          <View style={styles.sectionTitleRow}>
            <Stethoscope color="#000000" size={20} />
            <Text style={styles.sectionTitle}>
              INSTRUCCIONES DEL FISIOTERAPEUTA
            </Text>
          </View>
          <Text style={styles.descriptionText}>{instructionsEs}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.completeButton,
            exercise?.completed && styles.completedButton,
          ]}
          activeOpacity={0.85}
          disabled={Boolean(exercise?.completed) || isCompleting}
          onPress={() => setShowConfirmModal(true)}
        >
          {isCompleting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.completeButtonText}>
              {exercise?.completed ? "Completado" : "Marcar como Completado"}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconBox}>
              <AlertTriangle color="#D97706" size={28} />
            </View>

            <Text style={styles.modalTitle}>¿Marcar como completado?</Text>
            <Text style={styles.modalMessage}>
              ¿Estás seguro de marcar como completado este ejercicio? Una vez
              marcado, no se podrá revertir esta opción.
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                activeOpacity={0.8}
                onPress={() => setShowConfirmModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmButton}
                activeOpacity={0.8}
                onPress={() => {
                  setShowConfirmModal(false);
                  handleComplete();
                }}
              >
                <Text style={styles.modalConfirmText}>Sí, completar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#CBE5FF",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#4B5563",
    fontWeight: "500",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
  },
  gifCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    height: 250,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#93C5FD",
    overflow: "hidden",
  },
  mediaImage: {
    width: "100%",
    height: "100%",
  },
  gifText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E3A8A",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  physioCard: {
    borderColor: "#FCA5A5",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#111827",
    letterSpacing: 0.5,
  },
  descriptionText: {
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 18,
  },
  rowCards: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  halfCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  miniIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  halfLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#6B7280",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  halfValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  singleValueText: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#111827",
  },
  completeButton: {
    backgroundColor: "#2B7A9E",
    borderRadius: 14,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  completeButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  completedButton: {
    backgroundColor: "#15803D",
    opacity: 0.9,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  modalIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 22,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalCancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F9FAFB",
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  modalConfirmButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2B7A9E",
  },
  modalConfirmText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});
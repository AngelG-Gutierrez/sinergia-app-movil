import { Stack, useRouter } from "expo-router";
import {
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Dumbbell,
  X,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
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
import { usePrescriptions } from "../hooks/usePrescriptions";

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

function resolveSpanishOnly(
  item: Prescription,
  byId: Map<string, ExerciseCatalogItem>,
  byName: Map<string, ExerciseCatalogItem>,
) {
  const itemAny = item as Prescription & { exerciseId?: string };
  const matched =
    (itemAny.exerciseId ? byId.get(itemAny.exerciseId) : undefined) ||
    byName.get(normalizeText(item.exerciseName));

  if (matched) {
    const titleEs = matched.nameEs?.trim() || item.exerciseName;
    const descriptionEs =
      formatSpanishInstructions(matched) || item.description;
    return { titleEs, descriptionEs };
  }

  return {
    titleEs: item.exerciseName,
    descriptionEs: item.description,
  };
}

export function PrescriptionsView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { exercises, loading } = usePrescriptions();
  const { data: catalog = [] } = useExerciseCatalog(true);

  const [showPendingModal, setShowPendingModal] = useState(false);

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

  const pendingExercises = useMemo(
    () => exercises.filter((item) => !item.completed),
    [exercises],
  );

  const pendingCount = pendingExercises.length;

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
        {/* Cabecera */}
        <View style={styles.titleSection}>
          <View style={styles.titleIconBox}>
            <Dumbbell color="#000000" size={24} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>Mis ejercicios</Text>
            <Text style={styles.screenSubtitle}>
              Consulta los ejercicios y rutinas programadas por tu
              fisioterapeuta.
            </Text>
          </View>
        </View>

        {/* Tarjeta Plan Actual */}
        <View style={styles.planCard}>
          <View style={styles.planHeaderRow}>
            <ClipboardList color="#FFFFFF" size={20} />
            <Text style={styles.planHeaderText}>PLAN ACTUAL</Text>
          </View>

          <Text style={styles.planTitle}>Plan Fisioterapéutico</Text>
          <View style={styles.planDivider} />

          <View style={styles.planInfoRow}>
            <View>
              <Text style={styles.planLabel}>Total de ejercicios</Text>
              <Text style={styles.planValue}>
                {pendingCount}{" "}
                {pendingCount === 1
                  ? "ejercicio pendiente"
                  : "ejercicios pendientes"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.planBtn}
            activeOpacity={0.85}
            onPress={() => setShowPendingModal(true)}
          >
            <Text style={styles.planBtnText}>Ver plan</Text>
          </TouchableOpacity>
        </View>

        {/* Listado de Ejercicios */}
        {loading ? (
          <View style={{ marginTop: 30, alignItems: "center" }}>
            <ActivityIndicator size="large" color="#237397" />
            <Text style={{ marginTop: 8, color: "#4B5563" }}>
              Cargando ejercicios...
            </Text>
          </View>
        ) : (
          <View style={styles.exercisesList}>
            {exercises.length > 0 ? (
              exercises.map((item) => {
                const { titleEs, descriptionEs } = resolveSpanishOnly(
                  item,
                  byId,
                  byName,
                );

                return (
                  <View key={item.id} style={styles.exerciseCard}>
                    <View style={styles.exerciseIconBox}>
                      <Dumbbell color="#000000" size={24} />
                    </View>

                    <View style={styles.exerciseInfo}>
                      <View style={styles.exerciseTitleRow}>
                        <Text style={styles.exerciseTitle} numberOfLines={1}>
                          {titleEs}
                        </Text>
                        {item.completed && (
                          <View style={styles.completedBadge}>
                            <CheckCircle2 color="#15803D" size={13} />
                            <Text style={styles.completedBadgeText}>
                              Completado
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.exerciseDetails} numberOfLines={2}>
                        {item.frequency} - {descriptionEs}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.actionArrow}
                      activeOpacity={0.8}
                      onPress={() =>
                        router.push({
                          pathname: "/(patient)/prescriptionsDetails",
                          params: { prescriptionId: item.id },
                        })
                      }
                    >
                      <ChevronRight color="#FFFFFF" size={20} />
                    </TouchableOpacity>
                  </View>
                );
              })
            ) : (
              <Text
                style={{ textAlign: "center", color: "#4B5563", marginTop: 20 }}
              >
                No hay ejercicios asignados.
              </Text>
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal de ejercicios pendientes */}
      <Modal
        visible={showPendingModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPendingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Ejercicios pendientes</Text>
                <Text style={styles.modalSubtitle}>
                  {pendingCount === 0
                    ? "¡Completaste todos los ejercicios de tu plan!"
                    : `Te faltan ${pendingCount} ${
                        pendingCount === 1 ? "ejercicio" : "ejercicios"
                      } por completar.`}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                activeOpacity={0.8}
                onPress={() => setShowPendingModal(false)}
              >
                <X color="#374151" size={20} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalList}
              contentContainerStyle={styles.modalListContent}
              showsVerticalScrollIndicator={false}
            >
              {pendingExercises.length > 0 ? (
                pendingExercises.map((item) => {
                  const { titleEs, descriptionEs } = resolveSpanishOnly(
                    item,
                    byId,
                    byName,
                  );

                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.modalItemCard}
                      activeOpacity={0.8}
                      onPress={() => {
                        setShowPendingModal(false);
                        router.push({
                          pathname: "/(patient)/prescriptionsDetails",
                          params: { prescriptionId: item.id },
                        });
                      }}
                    >
                      <View style={styles.modalItemIconBox}>
                        <Dumbbell color="#237397" size={20} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.modalItemTitle} numberOfLines={1}>
                          {titleEs}
                        </Text>
                        <Text style={styles.modalItemSub} numberOfLines={2}>
                          {item.frequency} - {descriptionEs}
                        </Text>
                      </View>
                      <ChevronRight color="#237397" size={20} />
                    </TouchableOpacity>
                  );
                })
              ) : (
                <View style={styles.emptyPendingBox}>
                  <CheckCircle2 color="#15803D" size={36} />
                  <Text style={styles.emptyPendingText}>
                    No tienes ejercicios pendientes por realizar.
                  </Text>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalFooterBtn}
              activeOpacity={0.85}
              onPress={() => setShowPendingModal(false)}
            >
              <Text style={styles.modalFooterBtnText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#CBE5FF" },
  scrollContent: { paddingHorizontal: 20, paddingTop: 12 },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  titleIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  screenTitle: { fontSize: 24, fontWeight: "bold", color: "#000000" },
  screenSubtitle: {
    fontSize: 12,
    color: "#374151",
    lineHeight: 16,
    marginTop: 2,
  },
  planCard: {
    backgroundColor: "#237397",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  planHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  planHeaderText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 10,
  },
  planDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    marginBottom: 12,
  },
  planInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  planLabel: { fontSize: 11, color: "#E0F2FE", marginBottom: 2 },
  planValue: { fontSize: 15, fontWeight: "bold", color: "#FFFFFF" },
  planBtn: {
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  planBtnText: { color: "#237397", fontSize: 13, fontWeight: "bold" },
  exercisesList: { gap: 12 },
  exerciseCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  exerciseIconBox: {
    width: 48,
    height: 54,
    borderRadius: 10,
    backgroundColor: "#CBE5FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  exerciseInfo: { flex: 1 },
  exerciseTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  exerciseTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#111827",
    flexShrink: 1,
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  completedBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#15803D",
  },
  exerciseDetails: { fontSize: 12, color: "#4B5563", marginVertical: 2 },
  actionArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2B7A9E",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  modalSubtitle: {
    fontSize: 13,
    color: "#4B5563",
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  modalList: {
    flexGrow: 0,
    marginBottom: 14,
  },
  modalListContent: {
    gap: 10,
  },
  modalItemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  modalItemIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
  },
  modalItemTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
  },
  modalItemSub: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  emptyPendingBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
    gap: 10,
  },
  emptyPendingText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    textAlign: "center",
  },
  modalFooterBtn: {
    backgroundColor: "#237397",
    borderRadius: 12,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  modalFooterBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
});
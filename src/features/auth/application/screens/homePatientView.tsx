import { useNextAppointmentQuery } from "@/features/appointments/application/hooks/useAppointments";
import { toLocalDateString } from "@/features/appointments/domain/utils/appointment-date.util";
import { useMyMedicalRecord } from "@/features/medicalRecords/application/hooks/useMyMedicalRecord";
import { usePrescriptions } from "@/features/prescriptions/application/hooks/usePrescriptions";
import { router, Stack } from "expo-router";
import {
  Bell,
  Calendar,
  CalendarClock,
  ClipboardList,
  Dumbbell,
  FileText,
  MessageCircle,
  Phone,
  Stethoscope,
} from "lucide-react-native";
import { useMemo } from "react";
import {
  Alert,
  Image,
  Linking,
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
import { useAuth } from "../providers/authProvider";

// Configura aquí WhatsApp (wa.link) y el número telefónico cuando los tengas listos.
const CONTACT_CONFIG = {
  whatsappUrl: "https://wa.link/hn2u9x", 
  facebookUrl: "https://www.facebook.com/share/1WWzJ8mffT/",
  instagramUrl:
    "https://www.instagram.com/fisiosinergia12?lqvp=MTdsOXFieXRxbmgybQ==",
  phoneNumber: "+522431271086", 
};

const formatToDdMmYyyy = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "dd / mm / aaaa";
  const localStr = toLocalDateString(dateInput);
  if (!localStr) return "dd / mm / aaaa";
  const [year, month, day] = localStr.split("-");
  return `${day} / ${month} / ${year}`;
};

export function HomePatientScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const firstName = user?.name ? user.name.split(" ")[0] : "Usuario";
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  const { data: nextAppointment } = useNextAppointmentQuery();
  const { totalExercises } = usePrescriptions();
  const { record } = useMyMedicalRecord();

  const formattedNextAppointmentDate = useMemo(() => {
    if (!nextAppointment?.date) return null;
    return formatToDdMmYyyy(nextAppointment.date);
  }, [nextAppointment?.date]);

  const formattedRecordCreatedAt = useMemo(() => {
    if (!record?.createdAt) return "dd / mm / aaaa";
    return formatToDdMmYyyy(record.createdAt);
  }, [record?.createdAt]);

  const handleOpenExternalLink = async (
    url: string,
    unavailableMessage: string,
  ) => {
    const trimmed = url.trim();
    if (!trimmed) {
      Alert.alert("Próximamente", unavailableMessage);
      return;
    }

    try {
      await Linking.openURL(trimmed);
    } catch {
      Alert.alert("Error", "No se pudo abrir el enlace solicitado.");
    }
  };

  const handleOpenPhone = async () => {
    const cleanedPhone = CONTACT_CONFIG.phoneNumber.replace(/[^+\d]/g, "");
    if (!cleanedPhone) {
      Alert.alert(
        "Próximamente",
        "El número telefónico de contacto aún no está configurado.",
      );
      return;
    }

    try {
      await Linking.openURL(`tel:${cleanedPhone}`);
    } catch {
      Alert.alert("Error", "No se pudo iniciar la llamada telefónica.");
    }
  };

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
            style={styles.headerIconBtn}
            activeOpacity={0.7}
            onPress={() => router.replace("/(patient)/notifications")}
          >
            <Bell color="#000000" size={24} />
          </TouchableOpacity>

          <Image
            source={require("@/assets/images/LogoSinergia.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.avatarCircle}>
            <TouchableOpacity
              onPress={() => router.replace("/(patient)/profile")}
            >
              <Text style={styles.avatarText}>{userInitial}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeSubtitle}>¡Bienvenido!</Text>
          <Text style={styles.userName}>{firstName}</Text>
        </View>

        <View style={styles.cardsRow}>
          {/* Tarjeta: Tu próxima cita */}
          <View style={styles.summaryCard}>
            <CalendarClock color="#000000" size={28} style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Tu próxima cita</Text>

            {nextAppointment && formattedNextAppointmentDate ? (
              <>
                <Text style={styles.cardDateText}>
                  {formattedNextAppointmentDate}
                </Text>
                <TouchableOpacity
                  style={styles.detailsBtn}
                  activeOpacity={0.8}
                  onPress={() =>
                    router.push({
                      pathname: "/(patient)/appointments",
                      params: { selectedAppointmentId: nextAppointment.id },
                    })
                  }
                >
                  <Text style={styles.detailsBtnText}>Ver detalles</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.emptyAppointmentTitle}>
                  No tienes citas disponibles
                </Text>
                <Text style={styles.emptyAppointmentHint}>
                  Mantén constancia en tus ejercicios y agenda tu próxima sesión
                  cuando lo necesites.
                </Text>
                <TouchableOpacity
                  style={styles.detailsBtn}
                  activeOpacity={0.8}
                  onPress={() => router.push("/(patient)/newAppointment")}
                >
                  <Text style={styles.detailsBtnText}>Agendar cita</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Tarjeta: Ejercicios pendientes */}
          <View style={styles.summaryCard}>
            <Dumbbell color="#000000" size={28} style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Ejercicios pendientes</Text>
            <Text style={styles.cardCountText}>{totalExercises}</Text>
            <TouchableOpacity
              style={styles.detailsBtn}
              activeOpacity={0.8}
              onPress={() => router.push("/(patient)/prescriptions")}
            >
              <Text style={styles.detailsBtnText}>Ver detalles</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.healthMessage}>
          Tu salud es nuestra prioridad, procura seguir las indicaciones de esta
          aplicación para tu pronta recuperación.
        </Text>

        {/* Sección: Resumen de expediente actual */}
        <View style={styles.recordCard}>
          <Text style={styles.recordSectionTitle}>
            Resúmen de expediente actual
          </Text>

          <View style={styles.recordHeaderRow}>
            <View>
              <Text style={styles.fieldLabel}>ID DEL EXPEDIENTE</Text>
              <Text style={styles.recordId}>
                {record?.id ? `#${record.id.slice(0, 8)}` : "Sin expediente"}
              </Text>
            </View>
            <View style={styles.recordBadgeIcon}>
              <ClipboardList color="#2B7A9E" size={22} />
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.dateBlock}>
            <View style={styles.dateIconBox}>
              <Calendar color="#2B7A9E" size={20} />
            </View>
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.fieldLabel}>FECHA DE CREACIÓN</Text>
              <Text style={styles.dateValue}>{formattedRecordCreatedAt}</Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.sectionTitleRow}>
              <Stethoscope color="#000000" size={20} />
              <Text style={styles.blockTitle}>Antecedentes</Text>
            </View>
            <View style={styles.infoTextBox}>
              <Text style={styles.infoText}>
                {record?.history || "Sin antecedentes registrados."}
              </Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.sectionTitleRow}>
              <ClipboardList color="#000000" size={20} />
              <Text style={styles.blockTitle}>Diagnóstico previo</Text>
            </View>
            <View style={styles.infoTextBox}>
              <Text style={styles.infoText}>
                {record?.diagnosis || "Sin diagnóstico previo registrado."}
              </Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.sectionTitleRow}>
              <FileText color="#000000" size={20} />
              <Text style={styles.blockTitle}>Observaciones</Text>
            </View>
            <View style={styles.infoTextBox}>
              <Text style={styles.infoText}>
                {record?.evolution || "Sin observaciones registradas."}
              </Text>
            </View>
          </View>
        </View>

        {/* Botones de contacto */}
        <View style={styles.contactContainer}>
          <Text style={styles.contactTitle}>
            ¿Dudas o sugerencias? Contáctanos
          </Text>
          <View style={styles.socialButtonsRow}>
            <TouchableOpacity
              style={[styles.socialCircle, { backgroundColor: "#25D366" }]}
              activeOpacity={0.8}
              onPress={() =>
                handleOpenExternalLink(
                  CONTACT_CONFIG.whatsappUrl,
                  "El enlace de WhatsApp aún no está configurado.",
                )
              }
            >
              <MessageCircle color="#FFFFFF" size={22} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialCircle, { backgroundColor: "#1877F2" }]}
              activeOpacity={0.8}
              onPress={() =>
                handleOpenExternalLink(
                  CONTACT_CONFIG.facebookUrl,
                  "El enlace de Facebook aún no está configurado.",
                )
              }
            >
              <MessageCircle color="#FFFFFF" size={22} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialCircle, { backgroundColor: "#E1306C" }]}
              activeOpacity={0.8}
              onPress={() =>
                handleOpenExternalLink(
                  CONTACT_CONFIG.instagramUrl,
                  "El enlace de Instagram aún no está configurado.",
                )
              }
            >
              <MessageCircle color="#FFFFFF" size={22} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialCircle, { backgroundColor: "#2B7A9E" }]}
              activeOpacity={0.8}
              onPress={handleOpenPhone}
            >
              <Phone color="#FFFFFF" size={22} />
            </TouchableOpacity>
          </View>
        </View>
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
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerIconBtn: {
    padding: 6,
  },
  logo: {
    width: 90,
    height: 50,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: "#2B7A9E",
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
  },
  welcomeSection: {
    marginBottom: 20,
  },
  welcomeSubtitle: {
    fontSize: 18,
    color: "#333333",
  },
  userName: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#000000",
  },
  cardsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  cardIcon: {
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 12,
    color: "#4B5563",
    textAlign: "center",
    marginBottom: 4,
  },
  cardDateText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 17,
  },
  cardCountText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  detailsBtn: {
    backgroundColor: "#2B7A9E",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    width: "100%",
    alignItems: "center",
  },
  detailsBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyAppointmentTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2B7A9E",
    textAlign: "center",
    marginBottom: 6,
  },
  emptyAppointmentHint: {
    fontSize: 11,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  healthMessage: {
    fontSize: 13,
    color: "#333333",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  recordCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  recordSectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 16,
  },
  recordHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.5,
  },
  recordId: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  recordBadgeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#CBE5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 14,
  },
  dateBlock: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  dateIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#CBE5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  dateValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  sectionBlock: {
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  blockTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#111827",
  },
  infoTextBox: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 12,
  },
  infoText: {
    fontSize: 13,
    color: "#374151",
    lineHeight: 18,
  },
  assignedExerciseRow: {
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  assignedLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  exerciseNumber: {
    fontSize: 22,
    fontWeight: "500",
    color: "#111827",
  },
  miniDetailsBtn: {
    backgroundColor: "#2B7A9E",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  miniDetailsBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  contactContainer: {
    alignItems: "center",
    marginTop: 8,
  },
  contactTitle: {
    fontSize: 13,
    fontWeight: "500",
    color: "#1F2937",
    marginBottom: 12,
  },
  socialButtonsRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  socialCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
});

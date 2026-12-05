import { useNextAppointmentQuery } from "@/features/appointments/application/hooks/useAppointments";
import { toLocalDateString } from "@/features/appointments/domain/utils/appointment-date.util";
import { usePrescriptions } from "@/features/prescriptions/application/hooks/usePrescriptions";
import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import {
  Bell,
  CalendarClock,
  Dumbbell,
  Stethoscope,
  X,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  Alert,
  Image,
  ImageBackground,
  ImageSourcePropType,
  Linking,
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
import { useAuth } from "../providers/authProvider";

// Boceto: tu compañero puede reemplazar cada `backgroundImage` por un `require("@/assets/...")`
// o por `{ uri: "https://..." }` según la imagen alusiva de cada servicio.
interface PhysioServiceItem {
  id: string;
  title: string;
  description: string;
  cost: string;
  backgroundImage?: ImageSourcePropType | string;
}

const DEFAULT_SERVICE_IMAGE: ImageSourcePropType = require("@/assets/images/LogoSinergia.png");

const PHYSIO_SERVICES: PhysioServiceItem[] = [
  {
    id: "srv-1",
    title: "Valoración Fisioterapéutica Inicial",
    description:
      "Evaluación integral postural, muscular y articular para identificar el origen de la molestia y diseñar un plan de rehabilitación personalizado.",
    cost: "$450.00 MXN",
    backgroundImage: DEFAULT_SERVICE_IMAGE, // Boceto: imagen alusiva a valoración física
  },
  {
    id: "srv-2",
    title: "Rehabilitación Deportiva",
    description:
      "Tratamiento enfocado en la recuperación de lesiones musculares, esguinces, tendinitis y readaptación física segura para volver al entrenamiento.",
    cost: "$500.00 MXN",
    backgroundImage: DEFAULT_SERVICE_IMAGE, // Boceto: imagen alusiva a rehabilitación deportiva
  },
  {
    id: "srv-3",
    title: "Terapia Manual y Descarga Muscular",
    description:
      "Técnicas manuales especializadas para aliviar contracturas, rigidez cervical o lumbar y mejorar la movilidad articular.",
    cost: "$480.00 MXN",
    backgroundImage: DEFAULT_SERVICE_IMAGE, // Boceto: imagen alusiva a terapia manual
  },
  { 
    id: "srv-4",
    title: "Electroterapia y Ultrasonido Terapéutico",
    description:
      "Aplicación de agentes físicos de baja y media frecuencia para disminuir inflamación, controlar el dolor y acelerar la reparación tisular.",
    cost: "$420.00 MXN",
    backgroundImage: DEFAULT_SERVICE_IMAGE, // Boceto: imagen alusiva a electroterapia/ultrasonido
  },
  {
    id: "srv-5",
    title: "Rehabilitación Postoperatoria",
    description:
      "Acompañamiento progresivo después de cirugías ortopédicas para recuperar fuerza, rango de movimiento y funcionalidad diaria.",
    cost: "$550.00 MXN",
    backgroundImage: DEFAULT_SERVICE_IMAGE, // Boceto: imagen alusiva a rehabilitación postoperatoria
  },
];

// Configura aquí WhatsApp (wa.link) y el número telefónico cuando los tengas listos.
const CONTACT_CONFIG = {
  whatsappUrl: "", // Ej.: "https://wa.link/xxxxxx"
  facebookUrl: "https://www.facebook.com/share/1WWzJ8mffT/",
  instagramUrl:
    "https://www.instagram.com/fisiosinergia12?lqvp=MTdsOXFieXRxbmgybQ==",
  phoneNumber: "", // Ej.: "+522430000000"
};

const formatToDdMmYyyy = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "dd / mm / aaaa";
  const localStr = toLocalDateString(dateInput);
  if (!localStr) return "dd / mm / aaaa";
  const [year, month, day] = localStr.split("-");
  return `${day} / ${month} / ${year}`;
};

const resolveServiceImageSource = (
  image?: ImageSourcePropType | string,
): ImageSourcePropType => {
  if (!image) return DEFAULT_SERVICE_IMAGE;
  if (typeof image === "string") {
    return { uri: image };
  }
  return image;
};

export function HomePatientScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const firstName = user?.name ? user.name.split(" ")[0] : "Usuario";
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  const { data: nextAppointment } = useNextAppointmentQuery();
  const { totalExercises } = usePrescriptions();

  const [selectedService, setSelectedService] =
    useState<PhysioServiceItem | null>(null);

  const formattedNextAppointmentDate = useMemo(() => {
    if (!nextAppointment?.date) return null;
    return formatToDdMmYyyy(nextAppointment.date);
  }, [nextAppointment?.date]);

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

  const handleBookFromService = (service: PhysioServiceItem) => {
    setSelectedService(null);
    router.navigate({
      pathname: "/(patient)/newAppointment",
      params: {
        reason: service.title,
        serviceId: service.id,
      },
    });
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
                  Agenda tu próxima sesión cuando lo necesites y continúa con tu
                  recuperación.
                </Text>
                <TouchableOpacity
                  style={styles.detailsBtn}
                  activeOpacity={0.8}
                  onPress={() => router.navigate("/(patient)/newAppointment")}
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

        {/* Sección: Servicios disponibles */}
        <View style={styles.servicesCard}>
          <View style={styles.servicesHeaderRow}>
            <Stethoscope color="#237397" size={22} />
            <Text style={styles.servicesSectionTitle}>
              Servicios disponibles
            </Text>
          </View>

          {PHYSIO_SERVICES.map((service) => (
            <ImageBackground
              key={service.id}
              source={resolveServiceImageSource(service.backgroundImage)}
              style={styles.serviceItemBg}
              imageStyle={styles.serviceItemBgImage}
              resizeMode="cover"
            >
              <View style={styles.serviceItemOverlay}>
                <Text style={styles.serviceItemTitle}>{service.title}</Text>
                <TouchableOpacity
                  style={styles.serviceDetailsBtn}
                  activeOpacity={0.85}
                  onPress={() => setSelectedService(service)}
                >
                  <Text style={styles.serviceDetailsBtnText}>Más detalles</Text>
                </TouchableOpacity>
              </View>
            </ImageBackground>
          ))}
        </View>

        {/* Botones de contacto con iconos reales */}
        <View style={styles.contactContainer}>
          <Text style={styles.contactTitle}>
            ¿Dudas o sugerencias? Contáctanos
          </Text>
          <View style={styles.socialButtonsRow}>
            <TouchableOpacity
              style={[styles.socialCircle, { backgroundColor: "#1F9D55" }]}
              activeOpacity={0.8}
              onPress={() =>
                handleOpenExternalLink(
                  CONTACT_CONFIG.whatsappUrl,
                  "El enlace de WhatsApp aún no está configurado.",
                )
              }
            >
              <FontAwesome6 name="whatsapp" size={22} color="#FFFFFF" />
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
              <FontAwesome6 name="facebook-f" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialCircle, { backgroundColor: "#C13584" }]}
              activeOpacity={0.8}
              onPress={() =>
                handleOpenExternalLink(
                  CONTACT_CONFIG.instagramUrl,
                  "El enlace de Instagram aún no está configurado.",
                )
              }
            >
              <FontAwesome6 name="instagram" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialCircle, { backgroundColor: "#237397" }]}
              activeOpacity={0.8}
              onPress={handleOpenPhone}
            >
              <Ionicons name="call" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Modal de detalle del servicio */}
      <Modal
        visible={!!selectedService}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSelectedService(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedService?.title}</Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                activeOpacity={0.7}
                onPress={() => setSelectedService(null)}
              >
                <X color="#374151" size={20} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Descripción</Text>
            <Text style={styles.modalDescription}>
              {selectedService?.description}
            </Text>

            <View style={styles.modalCostBox}>
              <Text style={styles.modalCostLabel}>Costo estimado</Text>
              <Text style={styles.modalCostValue}>{selectedService?.cost}</Text>
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalSecondaryBtn}
                activeOpacity={0.8}
                onPress={() => setSelectedService(null)}
              >
                <Text style={styles.modalSecondaryBtnText}>Cerrar</Text>
              </TouchableOpacity>

              {selectedService && (
                <TouchableOpacity
                  style={styles.modalPrimaryBtn}
                  activeOpacity={0.85}
                  onPress={() => handleBookFromService(selectedService)}
                >
                  <Text style={styles.modalPrimaryBtnText}>Agendar cita</Text>
                </TouchableOpacity>
              )}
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
    fontSize: 13,
    fontWeight: "bold",
    color: "#111827",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 4,
  },
  emptyAppointmentHint: {
    fontSize: 11,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 15,
    marginBottom: 10,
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
servicesCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  servicesHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  servicesSectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  serviceItemBg: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1E3A4C",
    backgroundColor: "#102A3A",
  },
  serviceItemBgImage: {
    opacity: 0.35,
  },
  serviceItemOverlay: {
    backgroundColor: "rgba(13, 35, 50, 0.72)",
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "flex-start",
    gap: 10,
  },
  serviceItemTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  serviceDetailsBtn: {
    backgroundColor: "#237397",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  serviceDetailsBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#4B5563",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  modalDescription: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
    marginBottom: 16,
  },
  modalCostBox: {
    backgroundColor: "#CBE5FF",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  modalCostLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  modalCostValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#237397",
  },
  modalActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  modalSecondaryBtn: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  modalSecondaryBtnText: {
    color: "#374151",
    fontSize: 14,
    fontWeight: "600",
  },
  modalPrimaryBtn: {
    flex: 1.2,
    backgroundColor: "#237397",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalPrimaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
});
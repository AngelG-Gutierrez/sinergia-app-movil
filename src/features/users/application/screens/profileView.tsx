import { useAuth } from "@/features/auth/application/providers/authProvider";
import { useUpdateProfileMutation } from "@/features/users/application/hooks/useUpdateProfileMutation";
import { Stack, useRouter } from "expo-router";
import { ArrowLeft, CalendarDays, X } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// Convierte una fecha ISO a una fecha local sin alterar el día.
const parseBirthDate = (value: string) => {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    return new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    );
  }

  return new Date(value);
};

// Convierte una fecha local a YYYY-MM-DD.
const formatDateForApi = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDateForDisplay = (date: Date) =>
  date.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

export function ProfileView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { user, signOut } = useAuth();
  const updateProfileMutation = useUpdateProfileMutation();

  const [isEditVisible, setIsEditVisible] = useState(false);
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState(new Date());

  const [formError, setFormError] = useState("");

  // Precargar los datos actuales al abrir el formulario.
  const handleEditData = () => {
    if (!user) return;

    setName(user.name);
    setEmail(user.email);
    setBirthDate(parseBirthDate(user.birthDate));
    setFormError("");

    updateProfileMutation.reset();
    setIsEditVisible(true);
  };

  const handleCloseModal = () => {
    if (updateProfileMutation.isPending) return;

    setIsEditVisible(false);
    setIsDatePickerVisible(false);
    setFormError("");
    updateProfileMutation.reset();
  };

  const handleDateConfirm = (date: Date) => {
    setBirthDate(date);
    setIsDatePickerVisible(false);
  };

  const handleSaveChanges = async () => {
    if (!user) return;

    setFormError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setFormError("El nombre debe tener al menos 2 caracteres.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError("Ingresa un correo electrónico válido.");
      return;
    }

    if (birthDate > new Date()) {
      setFormError("La fecha de nacimiento no puede ser futura.");
      return;
    }

    // Enviar solamente los campos que realmente cambiaron.
    const payload: {
      name?: string;
      email?: string;
      birthDate?: string;
    } = {};

    if (cleanName !== user.name) {
      payload.name = cleanName;
    }

    if (cleanEmail !== user.email.toLowerCase()) {
      payload.email = cleanEmail;
    }

    if (
      formatDateForApi(birthDate) !==
      formatDateForApi(parseBirthDate(user.birthDate))
    ) {
      payload.birthDate = formatDateForApi(birthDate);
    }

    if (Object.keys(payload).length === 0) {
      setFormError("No realizaste ningún cambio en tus datos.");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync(payload);

      setIsEditVisible(false);

      Alert.alert(
        "Perfil actualizado",
        "Tus datos se actualizaron correctamente."
      );
    } catch (error: any) {

  const responseMessage = error?.response?.data?.message;

  let message = "No se pudieron actualizar tus datos. Inténtalo nuevamente.";

  if (Array.isArray(responseMessage)) {
    message = responseMessage.join("\n");
  } else if (typeof responseMessage === "string") {
    message = responseMessage;
  }

  setFormError(message);
}
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert("Error", "No se pudo cerrar sesión");
    }
  };

  const handleDeleteAccount = () => {
    console.log("Eliminar cuenta");
  };

  const userInitial = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  const formattedLocalDate = user?.birthDate
    ? parseBirthDate(user.birthDate).toLocaleDateString("es-MX")
    : "";

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" backgroundColor="#226D8E" />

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
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ArrowLeft color="#000000" size={20} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Mi Perfil</Text>
            <Text style={styles.headerSubtitle}>
              Información de la cuenta
            </Text>
          </View>
        </View>

        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{userInitial}</Text>
          </View>

          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        <View style={styles.dataCard}>
          <Text style={styles.dataCardTitle}>Tus datos</Text>

          <View style={styles.infoField}>
            <Text style={styles.fieldLabel}>Nombre</Text>
            <Text style={styles.fieldValue}>{user?.name}</Text>
            <View style={styles.underline} />
          </View>

          <View style={styles.infoField}>
            <Text style={styles.fieldLabel}>Fecha de nacimiento</Text>
            <Text style={styles.fieldValue}>{formattedLocalDate}</Text>
            <View style={styles.underline} />
          </View>

          <View style={styles.infoField}>
            <Text style={styles.fieldLabel}>Correo electrónico</Text>
            <Text style={styles.fieldValue}>{user?.email}</Text>
            <View style={styles.underline} />
          </View>

          <TouchableOpacity
            style={styles.editButton}
            activeOpacity={0.8}
            onPress={handleEditData}
          >
            <Text style={styles.editButtonText}>Editar datos</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        {/* Funcionalidad a desarrollar en el futuro
        <TouchableOpacity
          style={styles.deleteButton}
          activeOpacity={0.8}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.deleteButtonText}>Eliminar Cuenta</Text>
        </TouchableOpacity>
        */}
      </ScrollView>

      {/* Modal de edición */}
      <Modal
        visible={isEditVisible}
        transparent
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Editar perfil</Text>
                <Text style={styles.modalSubtitle}>
                  Actualiza tu información personal
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleCloseModal}
                disabled={updateProfileMutation.isPending}
                style={styles.closeButton}
              >
                <X color="#FFFFFF" size={22} />
              </TouchableOpacity>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.inputLabel}>Nombre completo</Text>
              <TextInput
                style={styles.textInput}
                value={name}
                onChangeText={setName}
                placeholder="Ingresa tu nombre"
                placeholderTextColor="#94A3B8"
                autoCapitalize="words"
                maxLength={100}
                editable={!updateProfileMutation.isPending}
              />

              <Text style={styles.inputLabel}>Correo electrónico</Text>
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Ingresa tu correo"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={150}
                editable={!updateProfileMutation.isPending}
              />

              <Text style={styles.inputLabel}>Fecha de nacimiento</Text>

              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setIsDatePickerVisible(true)}
                disabled={updateProfileMutation.isPending}
                activeOpacity={0.8}
              >
                <Text style={styles.dateInputText}>
                  {formatDateForDisplay(birthDate)}
                </Text>
                <CalendarDays color="#2B7A9E" size={21} />
              </TouchableOpacity>

              <DateTimePickerModal
                isVisible={isDatePickerVisible}
                mode="date"
                date={birthDate}
                maximumDate={new Date()}
                minimumDate={new Date(1920, 0, 1)}
                locale="es_MX"
                onConfirm={handleDateConfirm}
                onCancel={() => setIsDatePickerVisible(false)}
                confirmTextIOS="Confirmar"
                cancelTextIOS="Cancelar"
              />

              {formError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              ) : null}

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCloseModal}
                  disabled={updateProfileMutation.isPending}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.saveButton,
                    updateProfileMutation.isPending &&
                      styles.disabledButton,
                  ]}
                  onPress={handleSaveChanges}
                  disabled={updateProfileMutation.isPending}
                  activeOpacity={0.8}
                >
                  {updateProfileMutation.isPending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>
                      Guardar cambios
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#226D8E",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#95C5D8",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: "center",
    marginRight: 44,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#E0F2FE",
    marginTop: 2,
  },
  avatarCard: {
    backgroundColor: "#6BA1B8",
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#9EC2D4",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  userEmail: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  dataCard: {
    backgroundColor: "#033752",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#C53030",
  },
  dataCardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 20,
  },
  infoField: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    color: "#93C5FD",
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  underline: {
    height: 1,
    backgroundColor: "#93C5FD",
  },
  editButton: {
    backgroundColor: "#2B7A9E",
    borderWidth: 1,
    borderColor: "#60A5FA",
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 8,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  logoutButton: {
    backgroundColor: "#72A4B9",
    borderWidth: 1,
    borderColor: "#E0F2FE",
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 14,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor: "#FF0000",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  // Modal de edición
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: "#033752",
    borderRadius: 20,
    padding: 22,
    maxHeight: "85%",
    borderWidth: 1,
    borderColor: "#6BA1B8",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },
  modalSubtitle: {
    color: "#BFDBFE",
    fontSize: 13,
    marginTop: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2B7A9E",
    alignItems: "center",
    justifyContent: "center",
  },
  inputLabel: {
    color: "#93C5FD",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 14,
  },
  textInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: "#033752",
    borderWidth: 1,
    borderColor: "#95C5D8",
  },
  dateInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#95C5D8",
  },
  dateInputText: {
    color: "#033752",
    fontSize: 15,
    fontWeight: "500",
  },
  errorContainer: {
    backgroundColor: "#FEE2E2",
    borderRadius: 10,
    padding: 12,
    marginTop: 18,
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "500",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 25,
    marginBottom: 5,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#6BA1B8",
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  saveButton: {
    flex: 1.5,
    backgroundColor: "#2B7A9E",
    borderWidth: 1,
    borderColor: "#60A5FA",
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export const formatMedicalRecordDate = (date?: string | null) => {
  if (!date) return 'No disponible';
  return new Date(date).toLocaleDateString('es-ES');
};

export const formatMedicalRecordLongDate = (date?: string | null) => {
  if (!date) return 'No disponible';
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

export const calculateAgeFromBirthDate = (birthDate?: string | null) => {
  if (!birthDate) return 'Edad no disponible';

  const birth = new Date(birthDate);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();

  const birthdayPending =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() < birth.getDate());

  if (birthdayPending) {
    age--;
  }

  return `${age} años`;
};
export const formatPrescriptionDate = (date?: string | null) => {
  if (!date) return 'No disponible';

  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
import { useAuth } from "@/features/auth/application/providers/authProvider";
import { useMutation } from "@tanstack/react-query";

import { UpdateProfilePayload } from "../../domain/datasources/profile.datasource";
import { profileRepository } from "../../infraestructure/repositories/profile.repository.impl";

export const useUpdateProfileMutation = () => {
  const { updateUser } = useAuth();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      profileRepository.updateProfile(payload),

    onSuccess: async (updatedUser) => {
      await updateUser(updatedUser);
    },
  });
};
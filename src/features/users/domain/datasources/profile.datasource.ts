import { UserEntity } from "@/features/auth/domain/entities/user.entity";

export type UpdateProfilePayload = Partial<
  Pick<UserEntity, "name" | "email" | "birthDate">
>;

export abstract class ProfileDatasource {
  abstract updateProfile(
    payload: UpdateProfilePayload
  ): Promise<UserEntity>;
}
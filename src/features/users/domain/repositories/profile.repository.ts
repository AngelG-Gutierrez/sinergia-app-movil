import { UserEntity } from "@/features/auth/domain/entities/user.entity";
import { UpdateProfilePayload } from "../datasources/profile.datasource";

export abstract class ProfileRepository {
  abstract updateProfile(
    payload: UpdateProfilePayload
  ): Promise<UserEntity>;
}
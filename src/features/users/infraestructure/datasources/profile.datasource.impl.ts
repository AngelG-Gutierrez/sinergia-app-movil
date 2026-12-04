
import { httpClient } from "@/core/api/axios.adapter";
import { UserEntity } from "@/features/auth/domain/entities/user.entity";
import {
  ProfileDatasource,
  UpdateProfilePayload,
} from "../../domain/datasources/profile.datasource";

export class ProfileDatasourceImpl implements ProfileDatasource {
  async updateProfile(
    payload: UpdateProfilePayload
  ): Promise<UserEntity> {
    return await httpClient.patch<UserEntity>(
      "/users/profile",
      payload
    );
  }
}

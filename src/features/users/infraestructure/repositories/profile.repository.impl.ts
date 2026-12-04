import { ProfileDatasource, UpdateProfilePayload, } from "../../domain/datasources/profile.datasource";
import { ProfileRepository } from "../../domain/repositories/profile.repository";
import { ProfileDatasourceImpl } from "../datasources/profile.datasource.impl";

import { UserEntity } from "@/features/auth/domain/entities/user.entity";

export class ProfileRepositoryImpl implements ProfileRepository {
  constructor(
    private readonly datasource: ProfileDatasource
  ) {}

  updateProfile(
    payload: UpdateProfilePayload
  ): Promise<UserEntity> {
    return this.datasource.updateProfile(payload);
  }
}

const profileDatasource = new ProfileDatasourceImpl();

export const profileRepository = new ProfileRepositoryImpl(
  profileDatasource
);
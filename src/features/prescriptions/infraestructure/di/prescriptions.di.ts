import { PrescriptionsDatasourceImpl } from "../datasources/prescriptions.datasource.impl";
import { PrescriptionsRepositoryImpl } from "../repositories/prescriptions.repository.impl";

const prescriptionsDatasource = new PrescriptionsDatasourceImpl();

export const prescriptionsRepository = new PrescriptionsRepositoryImpl(
  prescriptionsDatasource,
);

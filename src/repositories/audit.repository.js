import { AuditLog } from "../models/index.js";
import { BaseRepository } from "./base.repository.js";

export class AuditRepository extends BaseRepository {
  constructor() {
    super(AuditLog);
  }
}

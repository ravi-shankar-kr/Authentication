import { AuditRepository } from "../repositories/audit.repository.js";

export class AuditService {
  constructor() {
    this.auditRepository = new AuditRepository();
  }

  log({ req, action, entity, entityId, metadata = {} }) {
    return this.auditRepository.create({
      businessId: req.user?.businessId,
      actorId: req.user?._id,
      action,
      entity,
      entityId,
      metadata,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });
  }

  list(businessId) {
    return this.auditRepository.find({ businessId }, null, { sort: { createdAt: -1 }, limit: 100 });
  }
}

/**
 * Entidad inmutable AuditLog: registra eventos de seguridad, cambios de rol e intentos denegados (403).
 */
class AuditLog extends BaseEntity {
  constructor({ id, timestamp, user, action, module, result }) {
    super(id, timestamp);
    this.timestamp = timestamp;
    this.user = user;
    this.action = action;
    this.module = module;
    this.result = result;
    Object.freeze(this);
  }

  /**
   * Indica si el evento corresponde a un acceso denegado por política RBAC.
   * @returns {boolean}
   */
  isDenied() {
    return this.result.includes('Denegado');
  }

  /**
   * @override
   */
  getSummary() {
    return `${this.id} [${this.timestamp}] ${this.user} -> ${this.result}`;
  }
}

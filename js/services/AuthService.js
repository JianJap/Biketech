/**
 * Servicio AuthService: gestiona la autenticación con cuentas demo,
 * el cambio dinámico de contexto RBAC, la autorización granular y la bitácora de auditoría.
 */
class AuthService {
  constructor(rolesMap = {}, initialLogs = []) {
    this.roles = {};
    Object.keys(rolesMap).forEach(key => {
      const r = rolesMap[key];
      this.roles[key] = r instanceof UserRole ? r : new UserRole(r);
    });
    this.currentRoleCode = 'ADMIN';
    this.isAuthenticated = false;
    this.auditLogs = initialLogs.map(log => (log instanceof AuditLog ? log : new AuditLog(log)));
  }

  /**
   * Retorna la instancia UserRole activa en sesión.
   * @returns {UserRole}
   */
  getCurrentUser() {
    return this.roles[this.currentRoleCode];
  }

  /**
   * Autentica un usuario mediante correo y contraseña de cuenta demo.
   * @param {string} email
   * @param {string} password
   * @returns {UserRole}
   */
  login(email, password) {
    const matchedRole = Object.values(this.roles).find(role =>
      role.validateCredentials(email, password)
    );
    if (!matchedRole) {
      this.logEvent(
        `Intento fallido de inicio de sesión para ${email || 'usuario desconocido'}`,
        'Seguridad (HU-01)',
        'Denegado (401)',
        'Visitante Anónimo'
      );
      throw new Error('Credenciales inválidas. Verifique el correo y la contraseña demo.');
    }
    this.currentRoleCode = matchedRole.code;
    this.isAuthenticated = true;
    this.logEvent(
      `Inicio de sesión JWT exitoso con rol ${matchedRole.code}`,
      'Seguridad (HU-01)',
      'Autorizado (200)'
    );
    return matchedRole;
  }

  /**
   * Cierra la sesión actual registrando el evento en bitácora.
   */
  logout() {
    const user = this.getCurrentUser();
    this.logEvent(
      `Cierre de sesión voluntario para ${user.code}`,
      'Seguridad (HU-01)',
      'Sesión Cerrada'
    );
    this.isAuthenticated = false;
  }

  /**
   * Simula el cambio rápido de rol RBAC desde la barra superior (para demostración).
   * @param {string} roleCode
   * @returns {UserRole}
   */
  switchRole(roleCode) {
    if (!this.roles[roleCode]) {
      throw new Error(`Rol RBAC desconocido: ${roleCode}`);
    }
    this.currentRoleCode = roleCode;
    this.isAuthenticated = true;
    this.logEvent(
      `Cambio de contexto RBAC a rol ${roleCode}`,
      'Seguridad (HU-01)',
      'Token Renovado'
    );
    return this.getCurrentUser();
  }

  /**
   * Evalúa si el rol activo posee el permiso requerido y registra en bitácora si falla.
   * @param {string} permission
   * @param {string} moduleName
   * @param {string} actionDescription
   * @returns {boolean}
   */
  authorize(permission, moduleName, actionDescription) {
    const user = this.getCurrentUser();
    if (!user.hasPermission(permission)) {
      this.logEvent(
        `Intento no autorizado: ${actionDescription}`,
        moduleName,
        'Denegado por RBAC (403)'
      );
      return false;
    }
    return true;
  }

  /**
   * Inserta un nuevo evento inmutable en la bitácora de auditoría.
   * @param {string} action
   * @param {string} module
   * @param {string} result
   * @param {string|null} customUser
   * @returns {AuditLog}
   */
  logEvent(action, module, result, customUser = null) {
    const now = new Date();
    const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    const id = `AUD-${900 + this.auditLogs.length + 1}`;
    const entry = new AuditLog({
      id,
      timestamp,
      user: customUser || this.getCurrentUser().name,
      action,
      module,
      result
    });
    this.auditLogs.unshift(entry);
    return entry;
  }
}

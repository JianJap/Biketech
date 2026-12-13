/**
 * Entidad UserRole: modela un perfil operativo RBAC del taller de bicicletas
 * con credenciales demo, token JWT simulado y permisos granulares.
 */
class UserRole extends BaseEntity {
  constructor({ id, code, name, email, password, token, permissions = [] }) {
    super(id || code);
    this.code = code;
    this.name = name;
    this.email = email;
    this.password = password;
    this.token = token;
    this.permissions = [...permissions];
  }

  /**
   * Verifica si el rol posee un permiso específico.
   * @param {string} permission
   * @returns {boolean}
   */
  hasPermission(permission) {
    return this.permissions.includes(permission);
  }

  /**
   * Valida las credenciales de inicio de sesión del usuario demo.
   * @param {string} email
   * @param {string} password
   * @returns {boolean}
   */
  validateCredentials(email, password) {
    return (
      String(email || '').trim().toLowerCase() === this.email.toLowerCase() &&
      String(password || '') === this.password
    );
  }

  /**
   * @override
   */
  getSummary() {
    return `${this.name} [${this.code}] (${this.email})`;
  }
}

/**
 * Clase base abstracta conceptual para todas las entidades del dominio SGIP-BikeTech.
 * Provee identidad única, marca temporal de creación y contrato polimórfico de resumen.
 */
class BaseEntity {
  constructor(id, createdAt = new Date().toISOString()) {
    this.id = id;
    this.createdAt = createdAt;
  }

  /**
   * Método polimórfico sobrescrito por las subclases para exponer un resumen legible.
   * @returns {string}
   */
  getSummary() {
    return `[${this.constructor.name}] ID: ${this.id}`;
  }

  /**
   * Serializa la instancia a un objeto plano JSON.
   * @returns {object}
   */
  toJSON() {
    return { ...this };
  }
}

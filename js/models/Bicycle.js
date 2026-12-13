/**
 * Entidad de valor Bicycle: representa la ficha técnica de la bicicleta ingresada al taller.
 */
class Bicycle {
  constructor({ brand, type, serial, color = 'No especificado' }) {
    this.brand = String(brand || '').trim();
    this.type = String(type || '').trim();
    this.serial = String(serial || '').trim().toUpperCase();
    this.color = String(color || 'No especificado').trim();
  }

  /**
   * Retorna la etiqueta descriptiva completa de la bicicleta.
   * @returns {string}
   */
  getFullLabel() {
    return `${this.brand} (${this.type}) — Serial: ${this.serial}`;
  }

  /**
   * Valida que los campos técnicos obligatorios de la bicicleta estén diligenciados.
   * @returns {boolean}
   */
  isValid() {
    return Boolean(this.brand && this.type && this.serial);
  }
}

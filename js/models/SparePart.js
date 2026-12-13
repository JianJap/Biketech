/**
 * Entidad SparePart: representa un repuesto o insumo especializado de ciclismo
 * con control de stock mínimo, costo promedio ponderado y bloqueo transaccional.
 */
class SparePart extends BaseEntity {
  constructor({ sku, name, category, brand, location, avgCost, price, stock, minStock }) {
    super(sku);
    this.sku = sku;
    this.name = name;
    this.category = category;
    this.brand = brand;
    this.location = location;
    this.avgCost = Number(avgCost);
    this.price = Number(price);
    this.stock = Number(stock);
    this.minStock = Number(minStock);
  }

  /**
   * Evalúa el semáforo de existencias respecto al stock mínimo.
   * @returns {'CRITICO'|'ALERTA'|'OPTIMO'}
   */
  getStockStatus() {
    if (this.stock < this.minStock) return 'CRITICO';
    if (this.stock === this.minStock) return 'ALERTA';
    return 'OPTIMO';
  }

  /**
   * Verifica si existen unidades suficientes para atender una solicitud.
   * @param {number} qty
   * @returns {boolean}
   */
  hasAvailableStock(qty) {
    return qty > 0 && this.stock >= qty;
  }

  /**
   * Descuenta existencias simulando bloqueo pesimista a nivel de fila (ACID).
   * Lanza una excepción si el saldo es insuficiente.
   * @param {number} qty
   * @returns {{ prevStock: number, newStock: number }}
   */
  deductStock(qty) {
    const amount = Number(qty);
    if (!this.hasAvailableStock(amount)) {
      throw new Error(
        `BLOQUEO ACID: Stock insuficiente para ${this.name} (Disponible: ${this.stock}).`
      );
    }
    const prevStock = this.stock;
    this.stock -= amount;
    return { prevStock, newStock: this.stock };
  }

  /**
   * Registra una entrada por compra recalculando el costo promedio ponderado.
   * @param {number} qty
   * @param {number} newUnitCost
   * @returns {{ prevStock: number, newStock: number }}
   */
  addStock(qty, newUnitCost) {
    const amount = Number(qty);
    if (amount <= 0) {
      throw new Error('La cantidad de entrada debe ser mayor que cero.');
    }
    const prevStock = this.stock;
    const totalCurrentVal = prevStock * this.avgCost;
    const incomingVal = amount * Number(newUnitCost);
    this.stock = prevStock + amount;
    if (this.stock > 0 && Number(newUnitCost) > 0) {
      this.avgCost = Math.round((totalCurrentVal + incomingVal) / this.stock);
    }
    return { prevStock, newStock: this.stock };
  }

  /**
   * Calcula el valor total del inventario disponible para este SKU al costo promedio.
   * @returns {number}
   */
  getInventoryValue() {
    return this.stock * this.avgCost;
  }

  /**
   * @override
   */
  getSummary() {
    return `${this.sku} - ${this.name} (Stock: ${this.stock})`;
  }
}

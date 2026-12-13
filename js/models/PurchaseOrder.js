/**
 * Entidad PurchaseOrder (OC): representa una orden de compra emitida a un distribuidor de ciclismo.
 */
class PurchaseOrder extends BaseEntity {
  constructor({ id, date, supplier, nit, status = 'Borrador', items = [], total = null }) {
    super(id, date);
    this.date = date;
    this.supplier = supplier;
    this.nit = nit;
    this.status = status;
    this.items = items.map(i => ({ ...i }));
    this.total = total !== null ? Number(total) : this.calculateTotal();
  }

  /**
   * Calcula el valor total de la orden de compra a partir de sus renglones.
   * @returns {number}
   */
  calculateTotal() {
    return this.items.reduce((acc, item) => acc + Number(item.qty) * Number(item.unitCost), 0);
  }

  /**
   * Indica si la orden aún puede recibirse en bodega.
   * @returns {boolean}
   */
  canReceive() {
    return this.status !== 'Recibida en Bodega';
  }

  /**
   * Marca la orden como recibida en bodega.
   */
  markAsReceived() {
    if (!this.canReceive()) {
      throw new Error(`La orden ${this.id} ya fue recibida en bodega.`);
    }
    this.status = 'Recibida en Bodega';
  }

  /**
   * @override
   */
  getSummary() {
    return `${this.id} — ${this.supplier} (${this.status})`;
  }
}

/**
 * Entidad inmutable KardexEntry: registra cada movimiento físico y valorizado del inventario.
 */
class KardexEntry extends BaseEntity {
  constructor({ id, date, sku, item, type, ref, prevStock, delta, newStock, unitCost, user }) {
    super(id, date);
    this.date = date;
    this.sku = sku;
    this.item = item;
    this.type = type;
    this.ref = ref;
    this.prevStock = Number(prevStock);
    this.delta = Number(delta);
    this.newStock = Number(newStock);
    this.unitCost = Number(unitCost);
    this.user = user;
    Object.freeze(this);
  }

  /**
   * @override
   */
  getSummary() {
    const sign = this.delta > 0 ? `+${this.delta}` : `${this.delta}`;
    return `${this.id} | ${this.sku} | ${this.type} (${sign}) -> Saldo: ${this.newStock}`;
  }
}

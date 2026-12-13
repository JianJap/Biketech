/**
 * Servicio InventoryService: gestiona el catálogo de repuestos (SparePart),
 * el Kardex inmutable (KardexEntry) y las órdenes de compra a proveedores (PurchaseOrder).
 */
class InventoryService {
  constructor(initialParts = [], initialKardex = [], initialPOs = []) {
    this.inventory = initialParts.map(p => (p instanceof SparePart ? p : new SparePart(p)));
    this.kardex = initialKardex.map(k => (k instanceof KardexEntry ? k : new KardexEntry(k)));
    this.purchaseOrders = initialPOs.map(po =>
      po instanceof PurchaseOrder ? po : new PurchaseOrder(po)
    );
  }

  /**
   * Busca un repuesto por su código SKU.
   * @param {string} sku
   * @returns {SparePart|undefined}
   */
  findBySku(sku) {
    return this.inventory.find(item => item.sku === sku);
  }

  /**
   * Descuenta existencias de forma atómica y genera su registro inmutable en el Kardex.
   * @param {string} sku
   * @param {number} qty
   * @param {string} refOrderId
   * @param {string} userName
   * @returns {{ part: SparePart, kardexEntry: KardexEntry }}
   */
  consumePartAtomically(sku, qty, refOrderId, userName) {
    const part = this.findBySku(sku);
    if (!part) {
      throw new Error(`SKU no encontrado en catálogo: ${sku}`);
    }
    const { prevStock, newStock } = part.deductStock(qty);
    const kardexEntry = this.appendKardex({
      sku: part.sku,
      item: part.name,
      type: 'SALIDA TALLER',
      ref: refOrderId,
      prevStock,
      delta: -Number(qty),
      newStock,
      unitCost: part.avgCost,
      user: userName
    });
    return { part, kardexEntry };
  }

  /**
   * Procesa la recepción física en bodega de una orden de compra, sumando stock al catálogo y al Kardex.
   * @param {string} poId
   * @param {string} userName
   * @returns {PurchaseOrder}
   */
  receivePurchaseOrder(poId, userName) {
    const po = this.purchaseOrders.find(p => p.id === poId);
    if (!po) {
      throw new Error(`Orden de compra no encontrada: ${poId}`);
    }
    po.markAsReceived();

    po.items.forEach(item => {
      const part = this.findBySku(item.sku);
      if (part) {
        const { prevStock, newStock } = part.addStock(item.qty, item.unitCost);
        this.appendKardex({
          sku: part.sku,
          item: part.name,
          type: 'ENTRADA COMPRA',
          ref: po.id,
          prevStock,
          delta: Number(item.qty),
          newStock,
          unitCost: item.unitCost,
          user: userName
        });
      }
    });

    return po;
  }

  /**
   * Agrega un nuevo asiento inmutable al historial del Kardex.
   */
  appendKardex({ sku, item, type, ref, prevStock, delta, newStock, unitCost, user }) {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const entry = new KardexEntry({
      id: `KDX-${405 + this.kardex.length}`,
      date,
      sku,
      item,
      type,
      ref,
      prevStock,
      delta,
      newStock,
      unitCost,
      user
    });
    this.kardex.unshift(entry);
    return entry;
  }

  /**
   * Retorna el valor total del inventario valorizado por costo promedio ponderado.
   * @returns {number}
   */
  getTotalInventoryValue() {
    return this.inventory.reduce((acc, part) => acc + part.getInventoryValue(), 0);
  }

  /**
   * Retorna el conteo de SKUs cuyo stock es menor o igual al stock mínimo.
   * @returns {number}
   */
  getCriticalPartsCount() {
    return this.inventory.filter(part => part.getStockStatus() !== 'OPTIMO').length;
  }
}

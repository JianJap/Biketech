/**
 * Servicio PosService: gestiona la liquidación de órdenes en caja, el cálculo fiscal interno (IVA 19%),
 * el registro de pagos en mostrador y la exportación estructurada JSON/XML.
 */
class PosService {
  constructor(initialTransactions = [], workshopService, authService) {
    this.workshopService = workshopService;
    this.authService = authService;
    this.transactions = initialTransactions.map(tx =>
      tx instanceof PosTransaction ? tx : new PosTransaction(tx)
    );
  }

  /**
   * Calcula la vista previa fiscal (subtotal, descuento, base gravable e IVA 19%) para una orden.
   * @param {string} ostId
   * @param {number} discountPct
   * @returns {{ order: ServiceOrder, calc: object }}
   */
  previewLiquidation(ostId, discountPct = 0) {
    const order = this.workshopService.findById(ostId) || this.workshopService.serviceOrders[0];
    if (!order) {
      throw new Error('No hay órdenes disponibles para liquidar.');
    }
    const tempTx = new PosTransaction({
      id: 'PREVIEW',
      date: '',
      ostRef: order.id,
      client: order.clientName,
      subtotalParts: order.getPartsSubtotal(),
      subtotalLabor: order.laborCost,
      discountPct,
      paymentMethod: 'Vista Previa',
      cashier: ''
    });
    return { order, calc: tempTx.calculateLiquidation() };
  }

  /**
   * Registra un pago interno en mostrador, cierra la orden como Entregada y guarda el comprobante.
   * @param {string} ostId
   * @param {number} discountPct
   * @param {string} paymentMethod
   * @returns {PosTransaction}
   */
  registerPayment(ostId, discountPct, paymentMethod) {
    const order = this.workshopService.findById(ostId) || this.workshopService.serviceOrders[0];
    if (!order) {
      throw new Error('Orden de servicio no encontrada para pago.');
    }
    const shortCashier = this.authService.getCurrentUser().name.split('(')[0].trim();
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const txId = `POS-2026-0${880 + this.transactions.length + 1}`;
    const tx = new PosTransaction({
      id: txId,
      date: dateStr,
      ostRef: order.id,
      client: order.clientName,
      subtotalParts: order.getPartsSubtotal(),
      subtotalLabor: order.laborCost,
      discountPct,
      paymentMethod,
      cashier: shortCashier
    });

    order.updateStatus('Entregada');
    this.transactions.unshift(tx);
    this.authService.logEvent(
      `Liquidación POS Orden ${order.id} ($${tx.totalPaid.toLocaleString('es-CO')} IVA incl.) - ${paymentMethod}`,
      'POS (HU-06)',
      `Comprobante #${tx.id}`
    );
    return tx;
  }

  /**
   * Genera la exportación contable en JSON o XML para la orden en vista previa.
   * @param {string} ostId
   * @param {number} discountPct
   * @param {'JSON'|'XML'} format
   * @returns {string}
   */
  exportStructuredData(ostId, discountPct = 0, format = 'JSON') {
    const order = this.workshopService.findById(ostId) || this.workshopService.serviceOrders[0];
    const tx = new PosTransaction({
      id: `EXP-${order.id}`,
      date: new Date().toISOString(),
      ostRef: order.id,
      client: order.clientName,
      subtotalParts: order.getPartsSubtotal(),
      subtotalLabor: order.laborCost,
      discountPct,
      paymentMethod: 'Exportación Contable',
      cashier: this.authService.getCurrentUser().name.split('(')[0].trim()
    });
    return format === 'XML' ? tx.exportAsXML() : tx.exportAsJSON();
  }
}

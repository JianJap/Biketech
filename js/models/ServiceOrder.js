/**
 * Entidad ServiceOrder (OST): modela la orden de servicio técnico de una bicicleta,
 * compuesta por una instancia Bicycle, una lista de chequeo y los repuestos imputados.
 */
class ServiceOrder extends BaseEntity {
  constructor({
    id,
    date,
    deliveryDate,
    clientName,
    clientDoc = 'CC Registrada',
    clientPhone,
    bicycle,
    serviceType,
    mechanic,
    status = 'Recibida',
    diagnosis,
    checklist = null,
    laborCost = 65000,
    parts = []
  }) {
    super(id, date);
    this.date = date;
    this.deliveryDate = deliveryDate;
    this.clientName = clientName;
    this.clientDoc = clientDoc;
    this.clientPhone = clientPhone;
    this.bicycle = bicycle instanceof Bicycle ? bicycle : new Bicycle(bicycle);
    this.serviceType = serviceType;
    this.mechanic = mechanic;
    this.status = status;
    this.diagnosis = diagnosis;
    this.checklist = checklist || {
      frenos: false,
      transmision: false,
      rodamientos: false,
      centradoRines: false,
      torqueSeguridad: false
    };
    this.laborCost = Number(laborCost);
    this.parts = parts.map(p => ({ ...p }));
  }

  /**
   * Agrega o incrementa un repuesto imputado a esta orden de servicio.
   * @param {SparePart} sparePart
   * @param {number} qty
   */
  addPart(sparePart, qty) {
    const amount = Number(qty);
    const existing = this.parts.find(p => p.sku === sparePart.sku);
    if (existing) {
      existing.qty += amount;
    } else {
      this.parts.push({
        sku: sparePart.sku,
        name: sparePart.name,
        qty: amount,
        unitPrice: sparePart.price
      });
    }
  }

  /**
   * Calcula el subtotal de repuestos e insumos imputados a la bicicleta.
   * @returns {number}
   */
  getPartsSubtotal() {
    return this.parts.reduce((acc, p) => acc + p.qty * p.unitPrice, 0);
  }

  /**
   * Calcula el total de la orden (mano de obra + repuestos) antes de IVA.
   * @returns {number}
   */
  getTotalBeforeTax() {
    return this.laborCost + this.getPartsSubtotal();
  }

  /**
   * Actualiza el estado de flujo Kanban de la orden.
   * @param {string} newStatus
   */
  updateStatus(newStatus) {
    const allowed = ['Recibida', 'En Diagnóstico', 'En Reparación', 'Lista para Entrega', 'Entregada'];
    if (!allowed.includes(newStatus)) {
      throw new Error(`Estado no válido para OST: ${newStatus}`);
    }
    this.status = newStatus;
  }

  /**
   * Alterna un ítem de la lista de chequeo mecánico.
   * @param {string} field
   */
  toggleChecklistItem(field) {
    if (Object.prototype.hasOwnProperty.call(this.checklist, field)) {
      this.checklist[field] = !this.checklist[field];
    }
  }

  /**
   * @override
   */
  getSummary() {
    return `${this.id} — ${this.clientName} (${this.bicycle.brand}) [${this.status}]`;
  }
}

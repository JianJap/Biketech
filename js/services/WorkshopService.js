/**
 * Servicio WorkshopService: orquesta la recepción de bicicletas, el tablero Kanban de estados
 * y la imputación transaccional de repuestos mediante inyección de InventoryService y AuthService.
 */
class WorkshopService {
  constructor(initialOrders = [], inventoryService, authService) {
    this.inventoryService = inventoryService;
    this.authService = authService;
    this.serviceOrders = initialOrders.map(o =>
      o instanceof ServiceOrder ? o : new ServiceOrder(o)
    );
  }

  /**
   * Busca una orden de servicio por su identificador OST.
   * @param {string} ostId
   * @returns {ServiceOrder|undefined}
   */
  findById(ostId) {
    return this.serviceOrders.find(o => o.id === ostId);
  }

  /**
   * Filtra órdenes de servicio por código, cliente, marca, serial o estado.
   * @param {string} query
   * @returns {ServiceOrder[]}
   */
  filterOrders(query = '') {
    const q = String(query).trim().toLowerCase();
    if (!q) return this.serviceOrders;
    return this.serviceOrders.filter(
      o =>
        o.id.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q) ||
        o.bicycle.brand.toLowerCase().includes(q) ||
        o.bicycle.serial.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
    );
  }

  /**
   * Crea y registra una nueva Orden de Servicio Técnico (OST) para una bicicleta.
   * @param {object} payload
   * @returns {ServiceOrder}
   */
  createOrder(payload) {
    const bicycle = new Bicycle({
      brand: payload.bikeBrand,
      type: payload.bikeType,
      serial: payload.bikeSerial,
      color: payload.bikeColor || 'Registrado en ingreso'
    });

    if (!payload.clientName || !payload.clientPhone || !bicycle.isValid() || !payload.diagnosis) {
      throw new Error('Complete todos los campos obligatorios de la bicicleta y cliente.');
    }

    const newId = `OST-2026-0${100 + this.serviceOrders.length}`;
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const order = new ServiceOrder({
      id: newId,
      date: dateStr,
      deliveryDate: '2026-12-14 17:00',
      clientName: payload.clientName,
      clientPhone: payload.clientPhone,
      bicycle,
      serviceType: payload.serviceType,
      mechanic: payload.mechanic,
      status: 'Recibida',
      diagnosis: payload.diagnosis,
      laborCost: Number(payload.laborCost) || 65000
    });

    this.serviceOrders.unshift(order);
    this.authService.logEvent(
      `Apertura de orden ${order.id} para ${order.bicycle.getFullLabel()}`,
      'Recepción (HU-02)',
      'OST Registrada'
    );
    return order;
  }

  /**
   * Actualiza el estado de flujo de una orden en el taller.
   * @param {string} ostId
   * @param {string} newStatus
   * @returns {ServiceOrder}
   */
  updateOrderStatus(ostId, newStatus) {
    const order = this.findById(ostId);
    if (!order) {
      throw new Error(`Orden no encontrada: ${ostId}`);
    }
    order.updateStatus(newStatus);
    this.authService.logEvent(
      `Actualización de estado de ${ostId} a "${newStatus}"`,
      'Taller (HU-03)',
      'Estado Actualizado'
    );
    return order;
  }

  /**
   * Imputa un repuesto del inventario a la bicicleta en taller con descuento atómico.
   * @param {string} ostId
   * @param {string} sku
   * @param {number} qty
   * @returns {{ order: ServiceOrder, part: SparePart }}
   */
  assignPartToOrder(ostId, sku, qty) {
    const order = this.findById(ostId);
    if (!order) {
      throw new Error(`Orden de servicio no encontrada: ${ostId}`);
    }
    const shortUser = this.authService.getCurrentUser().name.split('(')[0].trim();
    const { part } = this.inventoryService.consumePartAtomically(sku, qty, order.id, shortUser);
    order.addPart(part, qty);
    this.authService.logEvent(
      `Imputación repuesto ${sku} (x${qty}) a orden ${order.id} con Row-Lock ACID`,
      'Taller (HU-03)',
      'Transacción ACID OK'
    );
    return { order, part };
  }
}

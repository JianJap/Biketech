/**
 * Controlador principal AppController:
 * Orquesta los servicios orientados a objetos (AuthService, InventoryService, WorkshopService, PosService),
 * gestiona la autenticación con cuentas demo, el enrutamiento de vistas (HU-01 a HU-07)
 * y el renderizado reactivo de la interfaz de usuario.
 */
class AppController {
  constructor() {
    this.screenMeta = {
      hu01: { title: 'Gestión de Acceso, Seguridad JWT y Roles (RBAC)', badge: 'HU-01 • Seguridad y Auditoría' },
      hu02: { title: 'Recepción de Bicicletas y Apertura de Órdenes (OST)', badge: 'HU-02 • Recepción Técnica' },
      hu03: { title: 'Tablero de Taller y Consumo Atómico de Repuestos', badge: 'HU-03 • Control de Taller' },
      hu04: { title: 'Catálogo de Ciclismo, Inventario y Kardex Inmutable', badge: 'HU-04 • Inventario y Kardex' },
      hu05: { title: 'Proveedores de Ciclismo y Órdenes de Compra', badge: 'HU-05 • Abastecimiento' },
      hu06: { title: 'Liquidación POS, Cálculo Fiscal Interno y Pagos', badge: 'HU-06 • Punto de Venta y Caja' },
      hu07: { title: 'Tablero Analítico de Gestión y Reportes (PDF/CSV)', badge: 'HU-07 • Analítica y KPIs' }
    };

    const seed = this.getSeedData();
    this.authService = new AuthService(seed.roles, seed.auditLogs);
    this.inventoryService = new InventoryService(seed.inventory, seed.kardex, seed.purchaseOrders);
    this.workshopService = new WorkshopService(seed.serviceOrders, this.inventoryService, this.authService);
    this.posService = new PosService(seed.posTransactions, this.workshopService, this.authService);

    this.selectedOstId = 'OST-2026-0101';
    this.selectedPosOstId = 'OST-2026-0101';
    this.activeScreen = 'hu01';
    this.toastTimer = null;
  }

  /**
   * Inicializa la aplicación al cargar el DOM, evaluando parámetros URL para acceso directo o mostrando Login.
   */
  init() {
    this.renderAll();

    const params = new URLSearchParams(window.location.search);
    const screenParam = params.get('screen');
    if (screenParam && this.screenMeta[screenParam]) {
      this.authService.switchRole('ADMIN');
      this.hideLoginOverlay();
      this.switchScreen(screenParam);
    } else {
      this.showLoginOverlay();
      this.switchScreen('hu01');
    }
  }

  /**
   * Formatea valores numéricos a pesos colombianos (COP).
   * @param {number} val
   * @returns {string}
   */
  formatCOP(val) {
    return '$' + Number(val || 0).toLocaleString('es-CO');
  }

  /**
   * Muestra una notificación flotante en la esquina inferior derecha.
   * @param {string} msg
   * @param {boolean} isError
   */
  showToast(msg, isError = false) {
    const toast = document.getElementById('app-toast');
    const text = document.getElementById('app-toast-text');
    const icon = document.getElementById('app-toast-icon');
    if (!toast || !text) return;

    text.textContent = msg;
    if (icon) icon.textContent = isError ? '⚠️' : '✅';
    toast.style.borderLeftColor = isError ? '#e11d48' : '#10b981';
    toast.style.display = 'flex';

    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.style.display = 'none';
    }, 3400);
  }

  showLoginOverlay() {
    const overlay = document.getElementById('login-overlay');
    if (overlay) overlay.classList.add('visible');
  }

  hideLoginOverlay() {
    const overlay = document.getElementById('login-overlay');
    if (overlay) overlay.classList.remove('visible');
  }

  /**
   * Carga automáticamente las credenciales de una cuenta demo en el formulario de Login.
   * @param {string} roleCode
   */
  fillDemoCredentials(roleCode) {
    const role = this.authService.roles[roleCode];
    if (!role) return;
    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-password');
    const errEl = document.getElementById('login-error');
    if (emailInput) emailInput.value = role.email;
    if (passInput) passInput.value = role.password;
    if (errEl) errEl.style.display = 'none';
  }

  /**
   * Procesa el formulario de inicio de sesión mediante AuthService.
   * @param {Event} event
   */
  onLoginSubmit(event) {
    event.preventDefault();
    const email = document.getElementById('login-email')?.value || '';
    const password = document.getElementById('login-password')?.value || '';
    const errEl = document.getElementById('login-error');

    try {
      const user = this.authService.login(email, password);
      if (errEl) errEl.style.display = 'none';
      this.hideLoginOverlay();
      this.renderAll();
      this.showToast(`Bienvenido(a), ${user.name}`);
    } catch (error) {
      if (errEl) {
        errEl.textContent = error.message;
        errEl.style.display = 'block';
      }
      this.renderHU01();
    }
  }

  /**
   * Cierra la sesión activa y muestra la pantalla de Login.
   */
  onLogout() {
    this.authService.logout();
    this.renderHU01();
    this.showLoginOverlay();
    this.showToast('Sesión cerrada correctamente.');
  }

  /**
   * Cambia el módulo visible de la SPA (HU-01 a HU-07).
   * @param {string} screenId
   */
  switchScreen(screenId) {
    if (!this.screenMeta[screenId]) screenId = 'hu01';
    this.activeScreen = screenId;

    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

    const targetSection = document.getElementById('view-' + screenId);
    const targetBtn = document.querySelector(`.nav-btn[data-screen="${screenId}"]`);
    if (targetSection) targetSection.classList.add('active');
    if (targetBtn) targetBtn.classList.add('active');

    const titleEl = document.getElementById('topbar-title');
    const badgeEl = document.getElementById('topbar-badge');
    if (titleEl) titleEl.textContent = this.screenMeta[screenId].title;
    if (badgeEl) badgeEl.textContent = this.screenMeta[screenId].badge;
  }

  /**
   * Cambia el rol activo desde el selector de simulación en el topbar.
   * @param {string} newRole
   */
  onChangeRole(newRole) {
    try {
      const role = this.authService.switchRole(newRole);
      this.renderAll();
      this.showToast(`Rol cambiado a: ${role.name}`);
    } catch (err) {
      this.showToast(err.message, true);
    }
  }

  /**
   * Crea una nueva Orden de Servicio Técnico (HU-02).
   * @param {Event} event
   */
  onCreateServiceOrder(event) {
    event.preventDefault();
    if (!this.authService.authorize('OST_CREATE', 'Recepción (HU-02)', 'Crear Orden de Servicio Técnico')) {
      this.renderHU01();
      this.showToast('Permiso denegado (403): El rol activo no puede crear órdenes OST.', true);
      return;
    }

    try {
      const order = this.workshopService.createOrder({
        clientName: document.getElementById('ost-client').value,
        clientPhone: document.getElementById('ost-phone').value,
        bikeBrand: document.getElementById('ost-bike').value,
        bikeType: document.getElementById('ost-type').value,
        bikeSerial: document.getElementById('ost-serial').value,
        serviceType: document.getElementById('ost-service').value,
        mechanic: document.getElementById('ost-mechanic').value,
        laborCost: document.getElementById('ost-labor').value,
        diagnosis: document.getElementById('ost-diag').value
      });
      this.selectedOstId = order.id;
      this.renderAll();
      event.target.reset();
      this.showToast(`Orden de Servicio ${order.id} creada exitosamente.`);
    } catch (err) {
      this.showToast(err.message, true);
    }
  }

  selectOstForWorkshop(ostId) {
    this.selectedOstId = ostId;
    this.renderHU03();
  }

  onUpdateOstStatus(ostId, newStatus) {
    if (!this.authService.authorize('OST_MANAGE', 'Taller (HU-03)', `Cambiar estado de ${ostId}`)) {
      this.renderAll();
      this.showToast('Permiso denegado (403): Solo Admin o Mecánico pueden cambiar estados en taller.', true);
      return;
    }
    try {
      this.workshopService.updateOrderStatus(ostId, newStatus);
      this.renderAll();
      this.showToast(`Estado de ${ostId} actualizado a: ${newStatus}`);
    } catch (err) {
      this.showToast(err.message, true);
    }
  }

  onToggleChecklist(ostId, field) {
    const order = this.workshopService.findById(ostId);
    if (order) order.toggleChecklistItem(field);
  }

  onAssignPartToOst(event) {
    event.preventDefault();
    if (!this.authService.authorize('OST_MANAGE', 'Taller (HU-03)', 'Imputar repuesto a orden')) {
      this.renderHU01();
      this.showToast('Permiso denegado (403): Su rol no tiene permiso para imputar repuestos.', true);
      return;
    }

    const sku = document.getElementById('hu03-part-select').value;
    const qty = Number(document.getElementById('hu03-part-qty').value) || 1;
    try {
      const { order, part } = this.workshopService.assignPartToOrder(this.selectedOstId, sku, qty);
      this.renderAll();
      this.showToast(`Repuesto ${part.sku} (x${qty}) imputado a ${order.id} y descontado del Kardex.`);
    } catch (err) {
      this.showToast(err.message, true);
    }
  }

  onReceivePurchaseOrder(poId) {
    if (!this.authService.authorize('OC_APPROVE', 'Compras (HU-05)', `Recibir Orden de Compra ${poId}`)) {
      this.renderHU01();
      this.showToast('Permiso denegado (403): Solo Almacenista o Admin pueden recibir mercancía.', true);
      return;
    }

    try {
      const shortUser = this.authService.getCurrentUser().name.split('(')[0].trim();
      this.inventoryService.receivePurchaseOrder(poId, shortUser);
      this.authService.logEvent(`Recepción en bodega de ${poId}`, 'Compras (HU-05)', 'Kardex Actualizado');
      this.renderAll();
      this.showToast(`Orden ${poId} recibida en bodega. Stock y Kardex actualizados.`);
    } catch (err) {
      this.showToast(err.message, true);
    }
  }

  onSelectPosOrder(ostId) {
    this.selectedPosOstId = ostId;
    this.renderHU06();
  }

  onRegisterInternalPayment(event) {
    event.preventDefault();
    if (!this.authService.authorize('POS_LIQUIDATE', 'POS (HU-06)', 'Liquidar pago en mostrador')) {
      this.renderHU01();
      this.showToast('Permiso denegado (403): Solo Cajero o Admin pueden liquidar pagos en caja.', true);
      return;
    }

    const paymentMethod = document.getElementById('pos-payment-method').value;
    const discountPct = Number(document.getElementById('pos-discount-pct')?.value || 0);
    try {
      const tx = this.posService.registerPayment(this.selectedPosOstId, discountPct, paymentMethod);
      this.renderAll();
      this.showToast(`Pago interno registrado (${tx.id}) por ${this.formatCOP(tx.totalPaid)}. Orden ${tx.ostRef} cerrada.`);
    } catch (err) {
      this.showToast(err.message, true);
    }
  }

  onExportStructuredData(format = 'JSON') {
    const discountPct = Number(document.getElementById('pos-discount-pct')?.value || 0);
    const payload = this.posService.exportStructuredData(this.selectedPosOstId, discountPct, format);
    console.info(`[Exportación ${format} Contable]:\n`, payload);
    this.showToast(`Estructura ${format} contable generada correctamente (ver consola/descarga).`);
  }

  renderAll() {
    this.renderTopbarRole();
    this.renderHU01();
    this.renderHU02();
    this.renderHU03();
    this.renderHU04();
    this.renderHU05();
    this.renderHU06();
    this.renderHU07();
  }

  renderTopbarRole() {
    const roleObj = this.authService.getCurrentUser();
    const select = document.getElementById('role-switcher');
    if (select) select.value = roleObj.code;
    const tokenEl = document.getElementById('jwt-token-label');
    if (tokenEl) tokenEl.textContent = `Sesión Activa: ${roleObj.code} (${roleObj.token})`;
  }

  renderHU01() {
    const roleObj = this.authService.getCurrentUser();
    const activeRoleName = document.getElementById('hu01-active-role');
    if (activeRoleName) activeRoleName.textContent = roleObj.name;

    const auditBody = document.getElementById('hu01-audit-tbody');
    if (auditBody) {
      auditBody.innerHTML = this.authService.auditLogs
        .map(log => `
          <tr>
            <td><strong>${log.id}</strong></td>
            <td>${log.timestamp}</td>
            <td>${log.user}</td>
            <td>${log.module}</td>
            <td>${log.action}</td>
            <td><span class="badge ${log.isDenied() ? 'badge-danger' : 'badge-success'}">${log.result}</span></td>
          </tr>
        `)
        .join('');
    }
  }

  renderHU02() {
    const filterVal = document.getElementById('hu02-search')?.value || '';
    const tbody = document.getElementById('hu02-ost-tbody');
    if (!tbody) return;

    const filtered = this.workshopService.filterOrders(filterVal);
    tbody.innerHTML = filtered
      .map(o => {
        let badgeClass = 'badge-info';
        if (o.status === 'Lista para Entrega') badgeClass = 'badge-success';
        else if (o.status === 'En Reparación') badgeClass = 'badge-warning';
        else if (o.status === 'En Diagnóstico') badgeClass = 'badge-purple';
        else if (o.status === 'Entregada') badgeClass = 'badge-neutral';

        return `
          <tr>
            <td><strong>${o.id}</strong><br><span style="font-size:11px;color:#64748b">${o.date}</span></td>
            <td><strong>${o.clientName}</strong><br><span style="font-size:11px;color:#64748b">${o.clientPhone}</span></td>
            <td><strong>${o.bicycle.brand}</strong> (${o.bicycle.type})<br><span style="font-size:11px;color:#0f172a">Serial: <code>${o.bicycle.serial}</code></span></td>
            <td>${o.serviceType}</td>
            <td>${o.mechanic}</td>
            <td><span class="badge ${badgeClass}">${o.status}</span></td>
            <td><strong>${this.formatCOP(o.getTotalBeforeTax())}</strong></td>
          </tr>
        `;
      })
      .join('');
  }

  renderHU03() {
    const statuses = ['Recibida', 'En Diagnóstico', 'En Reparación', 'Lista para Entrega'];
    statuses.forEach((st, idx) => {
      const colEl = document.getElementById(`kanban-col-${idx}`);
      const countEl = document.getElementById(`kanban-count-${idx}`);
      if (!colEl) return;

      const items = this.workshopService.serviceOrders.filter(o => o.status === st);
      if (countEl) countEl.textContent = items.length;
      colEl.innerHTML = items
        .map(o => `
          <div class="kanban-card ${this.selectedOstId === o.id ? 'selected' : ''}" onclick="window.app.selectOstForWorkshop('${o.id}')">
            <div class="kanban-ost-id">${o.id} • ${o.bicycle.type}</div>
            <div class="kanban-bike">${o.bicycle.brand}</div>
            <div class="kanban-meta">Cliente: ${o.clientName}</div>
            <div class="kanban-meta">Técnico: <strong>${o.mechanic}</strong></div>
            <div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-info">${o.parts.length} repuestos</span>
              <span style="font-size:11px;font-weight:700;">${this.formatCOP(o.getTotalBeforeTax())}</span>
            </div>
          </div>
        `)
        .join('');
    });

    const ost = this.workshopService.findById(this.selectedOstId) || this.workshopService.serviceOrders[0];
    if (!ost) return;

    const detailBox = document.getElementById('hu03-ost-detail');
    if (detailBox) {
      detailBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
          <div>
            <span class="badge badge-info" style="margin-bottom:4px;">Orden Seleccionada: ${ost.id}</span>
            <h4 style="font-size:15px;font-weight:800;">${ost.bicycle.getFullLabel()}</h4>
            <p style="font-size:12px;color:#475569;">Cliente: <strong>${ost.clientName}</strong> (${ost.clientPhone}) | Mecánico: <strong>${ost.mechanic}</strong></p>
          </div>
          <div style="display:flex;gap:6px;">
            <select id="hu03-status-select" class="form-control" style="width:175px;font-weight:700;" onchange="window.app.onUpdateOstStatus('${ost.id}', this.value)">
              ${['Recibida', 'En Diagnóstico', 'En Reparación', 'Lista para Entrega', 'Entregada']
                .map(s => `<option value="${s}" ${ost.status === s ? 'selected' : ''}>Estado: ${s}</option>`)
                .join('')}
            </select>
          </div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:12px;">
          <strong>Diagnóstico Técnico e Inspección:</strong> ${ost.diagnosis}
          <div style="margin-top:8px;display:flex;gap:12px;flex-wrap:wrap;">
            <label><input type="checkbox" ${ost.checklist.frenos ? 'checked' : ''} onchange="window.app.onToggleChecklist('${ost.id}','frenos')"> Calibración Frenos</label>
            <label><input type="checkbox" ${ost.checklist.transmision ? 'checked' : ''} onchange="window.app.onToggleChecklist('${ost.id}','transmision')"> Sincronización Transmisión</label>
            <label><input type="checkbox" ${ost.checklist.rodamientos ? 'checked' : ''} onchange="window.app.onToggleChecklist('${ost.id}','rodamientos')"> Engrase Rodamientos</label>
            <label><input type="checkbox" ${ost.checklist.centradoRines ? 'checked' : ''} onchange="window.app.onToggleChecklist('${ost.id}','centradoRines')"> Centrado Rines</label>
            <label><input type="checkbox" ${ost.checklist.torqueSeguridad ? 'checked' : ''} onchange="window.app.onToggleChecklist('${ost.id}','torqueSeguridad')"> Torque con Torquímetro</label>
          </div>
        </div>
        <table class="data-table" style="margin-bottom:10px;">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Repuesto / Insumo Instalado en Bicicleta</th>
              <th>Cant.</th>
              <th>Precio Unit.</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${ost.parts
              .map(p => `
                <tr>
                  <td><code>${p.sku}</code></td>
                  <td><strong>${p.name}</strong></td>
                  <td>${p.qty}</td>
                  <td>${this.formatCOP(p.unitPrice)}</td>
                  <td><strong>${this.formatCOP(p.qty * p.unitPrice)}</strong></td>
                </tr>
              `)
              .join('')}
            <tr style="background:#eff6ff;">
              <td colspan="4"><strong>Mano de Obra Especializada (${ost.serviceType})</strong></td>
              <td><strong>${this.formatCOP(ost.laborCost)}</strong></td>
            </tr>
            <tr style="background:#ecfdf5;">
              <td colspan="4"><strong>TOTAL ACUMULADO ORDEN DE SERVICIO (Antes de IVA)</strong></td>
              <td><strong style="color:#059669;font-size:13.5px;">${this.formatCOP(ost.getTotalBeforeTax())}</strong></td>
            </tr>
          </tbody>
        </table>
      `;
    }

    const partSelect = document.getElementById('hu03-part-select');
    if (partSelect) {
      partSelect.innerHTML = this.inventoryService.inventory
        .map(item => `<option value="${item.sku}">${item.getSummary()} | ${this.formatCOP(item.price)}</option>`)
        .join('');
    }
  }

  renderHU04() {
    const invTbody = document.getElementById('hu04-inv-tbody');
    if (invTbody) {
      invTbody.innerHTML = this.inventoryService.inventory
        .map(item => {
          const st = item.getStockStatus();
          let statusBadge = '<span class="badge badge-success">Óptimo</span>';
          if (st === 'CRITICO') {
            statusBadge = '<span class="badge badge-danger">Crítico • Reabastecer</span>';
          } else if (st === 'ALERTA') {
            statusBadge = '<span class="badge badge-warning">Alerta Stock Mínimo</span>';
          }

          return `
            <tr>
              <td><code>${item.sku}</code></td>
              <td><strong>${item.name}</strong><br><span style="font-size:11px;color:#64748b">Marca: ${item.brand} • Ubicación: ${item.location}</span></td>
              <td>${item.category}</td>
              <td>${this.formatCOP(item.avgCost)}</td>
              <td><strong>${this.formatCOP(item.price)}</strong></td>
              <td><strong style="font-size:13.5px;">${item.stock}</strong> / <span style="color:#64748b">${item.minStock} mín</span></td>
              <td>${statusBadge}</td>
            </tr>
          `;
        })
        .join('');
    }

    const kdxTbody = document.getElementById('hu04-kardex-tbody');
    if (kdxTbody) {
      kdxTbody.innerHTML = this.inventoryService.kardex
        .map(k => {
          let badge = 'badge-info';
          if (k.type.includes('ENTRADA')) badge = 'badge-success';
          else if (k.type.includes('SALIDA')) badge = 'badge-warning';
          else if (k.type.includes('AJUSTE')) badge = 'badge-purple';

          return `
            <tr>
              <td><strong>${k.id}</strong></td>
              <td>${k.date}</td>
              <td><code>${k.sku}</code> — ${k.item}</td>
              <td><span class="badge ${badge}">${k.type}</span></td>
              <td><strong>${k.ref}</strong></td>
              <td>${k.prevStock}</td>
              <td><strong style="color:${k.delta > 0 ? '#059669' : '#e11d48'}">${k.delta > 0 ? '+' + k.delta : k.delta}</strong></td>
              <td><strong>${k.newStock}</strong></td>
              <td>${this.formatCOP(k.unitCost)}</td>
              <td>${k.user}</td>
            </tr>
          `;
        })
        .join('');
    }
  }

  renderHU05() {
    const poTbody = document.getElementById('hu05-po-tbody');
    if (!poTbody) return;

    poTbody.innerHTML = this.inventoryService.purchaseOrders
      .map(po => {
        let badge = 'badge-neutral';
        if (po.status === 'Recibida en Bodega') badge = 'badge-success';
        else if (po.status.includes('Emitida')) badge = 'badge-warning';

        const itemsDesc = po.items.map(i => `${i.name} (x${i.qty})`).join(', ');
        return `
          <tr>
            <td><strong>${po.id}</strong><br><span style="font-size:11px;color:#64748b">${po.date}</span></td>
            <td><strong>${po.supplier}</strong><br><span style="font-size:11px;color:#64748b">NIT: ${po.nit}</span></td>
            <td>${itemsDesc}</td>
            <td><strong>${this.formatCOP(po.total)}</strong></td>
            <td><span class="badge ${badge}">${po.status}</span></td>
            <td>
              ${po.canReceive()
                ? `<button class="btn btn-emerald btn-sm" onclick="window.app.onReceivePurchaseOrder('${po.id}')">Recibir Mercancía</button>`
                : `<span style="font-size:11px;color:#059669;font-weight:700;">✓ Ingresada al Kardex</span>`}
            </td>
          </tr>
        `;
      })
      .join('');
  }

  renderHU06() {
    const discountPct = Number(document.getElementById('pos-discount-pct')?.value || 0);
    const { order, calc } = this.posService.previewLiquidation(this.selectedPosOstId, discountPct);

    const receiptBox = document.getElementById('hu06-receipt-preview');
    if (receiptBox) {
      receiptBox.innerHTML = `
        <div class="receipt-header">
          <div style="font-size:14px;font-weight:800;">CICLOTALLER PRO • SGIP-BIKETECH</div>
          <div>NIT 901.584.210-4 • Régimen Ordinario (IVA 19%)</div>
          <div>Comprobante Interno de Servicio Técnico y Venta POS</div>
          <div style="font-size:10.5px;color:#475569;margin-top:2px;">Orden Asociada: <strong>${order.id}</strong> | Bicicleta: ${order.bicycle.brand} (${order.bicycle.serial})</div>
        </div>
        <div class="receipt-row"><span>Cliente:</span><strong>${order.clientName} (${order.clientDoc})</strong></div>
        <div class="receipt-row"><span>Técnico Responsable:</span><span>${order.mechanic}</span></div>
        <hr style="border:none;border-top:1px dashed #cbd5e1;margin:6px 0;">
        ${order.parts
          .map(p => `
            <div class="receipt-row">
              <span>${p.qty}x ${p.name.substring(0, 32)}</span>
              <span>${this.formatCOP(p.qty * p.unitPrice)}</span>
            </div>
          `)
          .join('')}
        <div class="receipt-row">
          <span>1x Mano de Obra (${order.serviceType.substring(0, 28)})</span>
          <span>${this.formatCOP(order.laborCost)}</span>
        </div>
        <hr style="border:none;border-top:1px dashed #cbd5e1;margin:6px 0;">
        <div class="receipt-row"><span>Subtotal Repuestos e Insumos:</span><span>${this.formatCOP(order.getPartsSubtotal())}</span></div>
        <div class="receipt-row"><span>Subtotal Mano de Obra Técnica:</span><span>${this.formatCOP(order.laborCost)}</span></div>
        <div class="receipt-row"><span>Descuento Comercial (${discountPct}%):</span><span>-${this.formatCOP(calc.discountVal)}</span></div>
        <div class="receipt-row"><span>Base Gravable Interna:</span><span>${this.formatCOP(calc.taxableBase)}</span></div>
        <div class="receipt-row" style="color:#1e3a8a;font-weight:700;"><span>Impuesto Calculado Internamente (IVA 19%):</span><span>${this.formatCOP(calc.ivaInternal)}</span></div>
        <div class="receipt-row receipt-total"><span>TOTAL A PAGAR EN MOSTRADOR:</span><span>${this.formatCOP(calc.totalPaid)}</span></div>
        <div style="margin-top:8px;font-size:10.5px;color:#475569;text-align:center;">
          * Documento operativo interno con cálculo fiscal local. Exportable en JSON/XML para software contable externo (Sin transmisión directa DIAN en Fase 1).
        </div>
      `;
    }

    const posHistTbody = document.getElementById('hu06-pos-tbody');
    if (posHistTbody) {
      posHistTbody.innerHTML = this.posService.transactions
        .map(tx => `
          <tr>
            <td><strong>${tx.id}</strong><br><span style="font-size:11px;color:#64748b">${tx.date}</span></td>
            <td><code>${tx.ostRef}</code> — ${tx.client}</td>
            <td>${this.formatCOP(tx.subtotalParts)}</td>
            <td>${this.formatCOP(tx.subtotalLabor)}</td>
            <td><strong>${this.formatCOP(tx.ivaInternal)}</strong></td>
            <td><strong style="color:#059669;">${this.formatCOP(tx.totalPaid)}</strong></td>
            <td><span class="badge badge-info">${tx.paymentMethod}</span></td>
          </tr>
        `)
        .join('');
    }
  }

  renderHU07() {
    const elInvVal = document.getElementById('hu07-inv-val');
    if (elInvVal) elInvVal.textContent = this.formatCOP(this.inventoryService.getTotalInventoryValue());
    const elCrit = document.getElementById('hu07-crit-count');
    if (elCrit) elCrit.textContent = `${this.inventoryService.getCriticalPartsCount()} SKUs en alerta`;
  }

  /**
   * Datos semilla iniciales del taller de servicio técnico de bicicletas.
   */
  getSeedData() {
    return {
      roles: {
        ADMIN: {
          code: 'ADMIN',
          name: 'Administrador General (Andrés Darío Rodríguez)',
          email: 'admin@ciclotaller.co',
          password: 'Admin2026*',
          token: 'JWT-HS256-98F2A...4E1B',
          permissions: ['RBAC_CONFIG', 'OST_CREATE', 'OST_MANAGE', 'INV_EDIT', 'INV_ADJUST', 'OC_APPROVE', 'POS_LIQUIDATE', 'REPORTS_EXPORT']
        },
        MECANICO: {
          code: 'MECANICO',
          name: 'Técnico Mecánico Líder (Carlos Andrés Mejía)',
          email: 'mecanico@ciclotaller.co',
          password: 'Mecanico2026*',
          token: 'JWT-HS256-31C8D...7A90',
          permissions: ['OST_CREATE', 'OST_MANAGE', 'INV_VIEW']
        },
        CAJERO: {
          code: 'CAJERO',
          name: 'Recepcionista / Cajero POS (Laura Valentina Gómez)',
          email: 'cajero@ciclotaller.co',
          password: 'Cajero2026*',
          token: 'JWT-HS256-74B1E...2F04',
          permissions: ['OST_CREATE', 'POS_LIQUIDATE', 'INV_VIEW']
        },
        ALMACEN: {
          code: 'ALMACEN',
          name: 'Almacenista de Repuestos (Julián David Vargas)',
          email: 'almacen@ciclotaller.co',
          password: 'Almacen2026*',
          token: 'JWT-HS256-59A4C...8D32',
          permissions: ['INV_EDIT', 'INV_ADJUST', 'OC_APPROVE', 'INV_VIEW']
        }
      },
      auditLogs: [
        { id: 'AUD-904', timestamp: '2026-12-13 10:42:10', user: 'Andrés Rodríguez (ADMIN)', action: 'Verificación de sesión JWT y permisos RBAC', module: 'Seguridad (HU-01)', result: 'Autorizado (28 ms)' },
        { id: 'AUD-903', timestamp: '2026-12-13 10:18:04', user: 'Carlos Mejía (MECANICO)', action: 'Imputación repuesto SKU-FR-001 (x2) a orden OST-2026-0101 con Row-Lock ACID', module: 'Taller (HU-03)', result: 'Transacción ACID OK' },
        { id: 'AUD-902', timestamp: '2026-12-13 09:50:22', user: 'Julián Vargas (ALMACEN)', action: 'Recepción en bodega Orden de Compra OC-2026-0041 (+10 discos Shimano RT-54)', module: 'Compras (HU-05)', result: 'Kardex Actualizado' },
        { id: 'AUD-901', timestamp: '2026-12-13 09:12:39', user: 'Laura Gómez (CAJERO)', action: 'Liquidación POS Orden OST-2026-0100 ($618.800 IVA incl.) - Pago Transferencia Nequi', module: 'POS (HU-06)', result: 'Comprobante #POS-881' },
        { id: 'AUD-900', timestamp: '2026-12-13 08:05:17', user: 'Carlos Mejía (MECANICO)', action: 'Intento de ajuste manual de costo unitario en catálogo SKU-TR-002', module: 'Inventario (HU-04)', result: 'Denegado por RBAC (403)' }
      ],
      serviceOrders: [
        {
          id: 'OST-2026-0101',
          date: '2026-12-12 09:30',
          deliveryDate: '2026-12-13 17:00',
          clientName: 'Mauricio Restrepo Cano',
          clientDoc: 'CC 80.145.920',
          clientPhone: '310-458-9210',
          bicycle: { brand: 'Trek Marlin 7 Gen 3', type: 'MTB (Rin 29")', serial: 'WTU2389014T', color: 'Rojo / Negro Mate' },
          serviceType: 'Mantenimiento General + Purgado Frenos Hidráulicos',
          mechanic: 'Carlos Andrés Mejía',
          status: 'Lista para Entrega',
          diagnosis: 'Desgaste del 85% en pastillas de freno delanteras/traseras, cadena elongada (>0.75%), presencia de burbujas en línea hidráulica trasera.',
          checklist: { frenos: true, transmision: true, rodamientos: true, centradoRines: true, torqueSeguridad: true },
          laborCost: 85000,
          parts: [
            { sku: 'SKU-FR-001', name: 'Pastillas Freno Shimano B05S-RX Resina (Par)', qty: 2, unitPrice: 42000 },
            { sku: 'SKU-TR-001', name: 'Cadena Shimano Deore CN-M6100 12v', qty: 1, unitPrice: 135000 },
            { sku: 'SKU-IN-002', name: 'Aceite Mineral Frenos Hidráulicos Shimano 100ml', qty: 1, unitPrice: 45000 }
          ]
        },
        {
          id: 'OST-2026-0102',
          date: '2026-12-13 08:15',
          deliveryDate: '2026-12-13 18:30',
          clientName: 'Diana Carolina Pineda',
          clientDoc: 'CC 52.891.304',
          clientPhone: '315-892-3341',
          bicycle: { brand: 'Specialized Allez E5', type: 'Ruta (Rin 700c)', serial: 'WSBC601094821N', color: 'Gris Titanio' },
          serviceType: 'Ajuste Electrónico/Mecánico de Transmisión + Cambio de Corazas',
          mechanic: 'Diego Fernando Soto',
          status: 'En Reparación',
          diagnosis: 'Corte lateral en coraza trasera 700x25c, desajuste de tensión en descarrilador delantero Shimano Claris.',
          checklist: { frenos: true, transmision: true, rodamientos: false, centradoRines: true, torqueSeguridad: false },
          laborCost: 55000,
          parts: [
            { sku: 'SKU-LL-002', name: 'Coraza Continental Ultra Sport III 700x25c', qty: 2, unitPrice: 130000 }
          ]
        },
        {
          id: 'OST-2026-0103',
          date: '2026-12-13 10:40',
          deliveryDate: '2026-12-14 12:00',
          clientName: 'Camilo Andrés Mora',
          clientDoc: 'CC 1.018.442.910',
          clientPhone: '300-712-6540',
          bicycle: { brand: 'Giant Talon 1', type: 'MTB (Rin 29")', serial: 'GNT9928410K', color: 'Azul Metálico' },
          serviceType: 'Mantenimiento Suspensión Delantera 50 Horas + Centrado de Rines',
          mechanic: 'Carlos Andrés Mejía',
          status: 'En Diagnóstico',
          diagnosis: 'Fuga leve de lubricación en retenes de barras de 32mm; rin trasero con desviación lateral de 2.5mm.',
          checklist: { frenos: true, transmision: false, rodamientos: false, centradoRines: false, torqueSeguridad: false },
          laborCost: 75000,
          parts: [
            { sku: 'SKU-SU-001', name: 'Kit Retenes y Guardapolvos Suspensión RockShox 32mm', qty: 1, unitPrice: 125000 }
          ]
        },
        {
          id: 'OST-2026-0104',
          date: '2026-12-13 11:20',
          deliveryDate: '2026-12-14 16:00',
          clientName: 'Natalia Ospina Ríos',
          clientDoc: 'CC 1.032.776.105',
          clientPhone: '320-654-1189',
          bicycle: { brand: 'GW Sacramento Gravel', type: 'Gravel (Rin 700c)', serial: 'GW77412098B', color: 'Verde Oliva' },
          serviceType: 'Mantenimiento Preventivo + Conversión Tubeless',
          mechanic: 'Diego Fernando Soto',
          status: 'Recibida',
          diagnosis: 'Lavado ultrasónico de transmisión, engrase de caja centro Hollowtech II y recarga de líquido sellante.',
          checklist: { frenos: false, transmision: false, rodamientos: false, centradoRines: false, torqueSeguridad: false },
          laborCost: 60000,
          parts: [
            { sku: 'SKU-IN-001', name: "Líquido Sellante Tubeless Stan's NoTubes 500ml", qty: 1, unitPrice: 75000 }
          ]
        },
        {
          id: 'OST-2026-0100',
          date: '2026-12-11 11:00',
          deliveryDate: '2026-12-12 16:00',
          clientName: 'Sebastián Vargas Pardo',
          clientDoc: 'CC 79.941.002',
          clientPhone: '311-234-8890',
          bicycle: { brand: 'Scott Scale 980', type: 'MTB (Rin 29")', serial: 'SCT4489102M', color: 'Negro / Amarillo Neón' },
          serviceType: 'Cambio de Relación (Pacha + Cadena 12v) y Alistamiento Competencia',
          mechanic: 'Carlos Andrés Mejía',
          status: 'Entregada',
          diagnosis: 'Cambio preventivo de transmisión completa de 12 velocidades y ajuste de línea de cadena.',
          checklist: { frenos: true, transmision: true, rodamientos: true, centradoRines: true, torqueSeguridad: true },
          laborCost: 45000,
          parts: [
            { sku: 'SKU-TR-002', name: 'Pacha Cassette Shimano Deore CS-M6100 12v (10-51T)', qty: 1, unitPrice: 340000 },
            { sku: 'SKU-TR-001', name: 'Cadena Shimano Deore CN-M6100 12v', qty: 1, unitPrice: 135000 }
          ]
        }
      ],
      inventory: [
        { sku: 'SKU-TR-001', name: 'Cadena Shimano Deore CN-M6100 12v (126 Eslabones)', category: 'Transmisión', brand: 'Shimano', location: 'Estante A-01', avgCost: 92000, price: 135000, stock: 8, minStock: 5 },
        { sku: 'SKU-TR-002', name: 'Pacha Cassette Shimano Deore CS-M6100 12v 10-51T', category: 'Transmisión', brand: 'Shimano', location: 'Estante A-02', avgCost: 245000, price: 340000, stock: 2, minStock: 4 },
        { sku: 'SKU-FR-001', name: 'Pastillas de Freno Shimano B05S-RX Resina (Par)', category: 'Frenos', brand: 'Shimano', location: 'Estante B-01', avgCost: 24000, price: 42000, stock: 3, minStock: 6 },
        { sku: 'SKU-FR-002', name: 'Disco de Freno Shimano RT-54 Center Lock 160mm', category: 'Frenos', brand: 'Shimano', location: 'Estante B-03', avgCost: 52000, price: 82000, stock: 10, minStock: 4 },
        { sku: 'SKU-LL-001', name: 'Coraza Maxxis Ikon 29x2.20 EXO TR Tubeless Ready', category: 'Llantas y Neumáticos', brand: 'Maxxis', location: 'Rack C-01', avgCost: 135000, price: 195000, stock: 2, minStock: 4 },
        { sku: 'SKU-LL-002', name: 'Coraza Continental Ultra Sport III 700x25c', category: 'Llantas y Neumáticos', brand: 'Continental', location: 'Rack C-02', avgCost: 88000, price: 130000, stock: 9, minStock: 4 },
        { sku: 'SKU-LL-003', name: 'Neumático Kenda 29x1.95/2.125 Válvula Presta 48mm', category: 'Llantas y Neumáticos', brand: 'Kenda', location: 'Estante C-04', avgCost: 14500, price: 26000, stock: 18, minStock: 10 },
        { sku: 'SKU-SU-001', name: 'Kit Retenes y Guardapolvos Suspensión RockShox 32mm', category: 'Suspensión', brand: 'RockShox', location: 'Gaveta D-01', avgCost: 78000, price: 125000, stock: 3, minStock: 3 },
        { sku: 'SKU-IN-001', name: "Líquido Sellante Tubeless Stan's NoTubes 500ml", category: 'Lubricantes e Insumos', brand: "Stan's", location: 'Estante E-01', avgCost: 48000, price: 75000, stock: 7, minStock: 4 },
        { sku: 'SKU-IN-002', name: 'Aceite Mineral Frenos Hidráulicos Shimano 100ml', category: 'Lubricantes e Insumos', brand: 'Shimano', location: 'Estante E-02', avgCost: 28000, price: 45000, stock: 6, minStock: 3 }
      ],
      kardex: [
        { id: 'KDX-409', date: '2026-12-13 10:18', sku: 'SKU-FR-001', item: 'Pastillas Freno Shimano B05S-RX', type: 'SALIDA TALLER', ref: 'OST-2026-0101', prevStock: 5, delta: -2, newStock: 3, unitCost: 24000, user: 'Carlos Mejía' },
        { id: 'KDX-408', date: '2026-12-13 09:50', sku: 'SKU-FR-002', item: 'Disco Freno Shimano RT-54 160mm', type: 'ENTRADA COMPRA', ref: 'OC-2026-0041', prevStock: 0, delta: 10, newStock: 10, unitCost: 52000, user: 'Julián Vargas' },
        { id: 'KDX-407', date: '2026-12-13 09:30', sku: 'SKU-SU-001', item: 'Kit Retenes RockShox 32mm', type: 'SALIDA TALLER', ref: 'OST-2026-0103', prevStock: 4, delta: -1, newStock: 3, unitCost: 78000, user: 'Carlos Mejía' },
        { id: 'KDX-406', date: '2026-12-13 08:40', sku: 'SKU-LL-002', item: 'Coraza Continental Ultra Sport 700x25c', type: 'SALIDA TALLER', ref: 'OST-2026-0102', prevStock: 11, delta: -2, newStock: 9, unitCost: 88000, user: 'Diego Soto' },
        { id: 'KDX-405', date: '2026-12-12 17:40', sku: 'SKU-LL-003', item: 'Neumático Kenda 29" Presta 48mm', type: 'AJUSTE FÍSICO', ref: 'AUD-INV-11', prevStock: 19, delta: -1, newStock: 18, unitCost: 14500, user: 'Julián Vargas' }
      ],
      purchaseOrders: [
        {
          id: 'OC-2026-0042',
          date: '2026-12-13',
          supplier: 'HA Bicicletas S.A.S. (Distribuidor Oficial Shimano)',
          nit: '890.903.412-1',
          status: 'Emitida / En Tránsito',
          items: [
            { sku: 'SKU-TR-002', name: 'Pacha Cassette Shimano Deore CS-M6100 12v', qty: 6, unitCost: 245000 },
            { sku: 'SKU-FR-001', name: 'Pastillas de Freno Shimano B05S-RX Resina (Par)', qty: 15, unitCost: 24000 }
          ],
          total: 1830000
        },
        {
          id: 'OC-2026-0043',
          date: '2026-12-13',
          supplier: 'Maxxis & RockShox Latam Distribuciones',
          nit: '900.412.889-5',
          status: 'Borrador',
          items: [
            { sku: 'SKU-LL-001', name: 'Coraza Maxxis Ikon 29x2.20 EXO TR Tubeless Ready', qty: 8, unitCost: 135000 },
            { sku: 'SKU-SU-001', name: 'Kit Retenes y Guardapolvos Suspensión RockShox 32mm', qty: 5, unitCost: 78000 }
          ],
          total: 1470000
        },
        {
          id: 'OC-2026-0041',
          date: '2026-12-10',
          supplier: 'HA Bicicletas S.A.S. (Distribuidor Oficial Shimano)',
          nit: '890.903.412-1',
          status: 'Recibida en Bodega',
          items: [
            { sku: 'SKU-FR-002', name: 'Disco de Freno Shimano RT-54 Center Lock 160mm', qty: 10, unitCost: 52000 },
            { sku: 'SKU-TR-001', name: 'Cadena Shimano Deore CN-M6100 12v', qty: 6, unitCost: 92000 }
          ],
          total: 1072000
        }
      ],
      posTransactions: [
        {
          id: 'POS-2026-0881',
          date: '2026-12-13 09:12',
          ostRef: 'OST-2026-0100',
          client: 'Sebastián Vargas Pardo',
          subtotalParts: 475000,
          subtotalLabor: 45000,
          discount: 0,
          ivaInternal: 98800,
          totalPaid: 618800,
          paymentMethod: 'Transferencia Interna (Nequi / QR)',
          cashier: 'Laura Valentina Gómez'
        },
        {
          id: 'POS-2026-0880',
          date: '2026-12-12 16:45',
          ostRef: 'VENTA-MOSTRADOR',
          client: 'Andrés Felipe Lozano',
          subtotalParts: 156000,
          subtotalLabor: 0,
          discount: 5000,
          ivaInternal: 28690,
          totalPaid: 179690,
          paymentMethod: 'Efectivo en Caja',
          cashier: 'Laura Valentina Gómez'
        }
      ]
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new AppController();
  window.app.init();
});

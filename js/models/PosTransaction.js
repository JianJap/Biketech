/**
 * Entidad PosTransaction: encapsula la liquidación de caja, el cálculo fiscal interno (IVA 19%)
 * y la exportación estructurada en JSON y XML para contabilidad externa.
 */
class PosTransaction extends BaseEntity {
  constructor({
    id,
    date,
    ostRef,
    client,
    subtotalParts,
    subtotalLabor,
    discount = 0,
    discountPct = 0,
    ivaInternal = null,
    totalPaid = null,
    paymentMethod,
    cashier
  }) {
    super(id, date);
    this.date = date;
    this.ostRef = ostRef;
    this.client = client;
    this.subtotalParts = Number(subtotalParts);
    this.subtotalLabor = Number(subtotalLabor);
    this.discountPct = Number(discountPct);
    this.paymentMethod = paymentMethod;
    this.cashier = cashier;

    if (ivaInternal !== null && totalPaid !== null) {
      this.discount = Number(discount);
      this.ivaInternal = Number(ivaInternal);
      this.totalPaid = Number(totalPaid);
    } else {
      const calc = this.calculateLiquidation();
      this.discount = calc.discountVal;
      this.ivaInternal = calc.ivaInternal;
      this.totalPaid = calc.totalPaid;
    }
  }

  /**
   * Ejecuta el cálculo fiscal interno (descuento comercial, base gravable e IVA 19%).
   * @returns {{ grossSubtotal: number, discountVal: number, taxableBase: number, ivaInternal: number, totalPaid: number }}
   */
  calculateLiquidation() {
    const grossSubtotal = this.subtotalParts + this.subtotalLabor;
    const discountVal = Math.round(grossSubtotal * (this.discountPct / 100));
    const taxableBase = grossSubtotal - discountVal;
    const ivaInternal = Math.round(taxableBase * 0.19);
    const totalPaid = taxableBase + ivaInternal;
    return { grossSubtotal, discountVal, taxableBase, ivaInternal, totalPaid };
  }

  /**
   * Exporta la transacción en formato JSON estructurado para software contable externo.
   * @returns {string}
   */
  exportAsJSON() {
    return JSON.stringify(
      {
        comprobante: this.id,
        fecha: this.date,
        ordenServicio: this.ostRef,
        cliente: this.client,
        subtotalRepuestos: this.subtotalParts,
        subtotalManoObra: this.subtotalLabor,
        descuento: this.discount,
        ivaInterno19: this.ivaInternal,
        totalPagado: this.totalPaid,
        medioPagoInterno: this.paymentMethod,
        cajero: this.cashier,
        alcanceFase1: 'Calculo fiscal interno sin transmision directa DIAN'
      },
      null,
      2
    );
  }

  /**
   * Exporta la transacción en formato XML estructurado para integración contable.
   * @returns {string}
   */
  exportAsXML() {
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<ComprobantePOS>',
      `  <Id>${this.id}</Id>`,
      `  <Fecha>${this.date}</Fecha>`,
      `  <OrdenReferencia>${this.ostRef}</OrdenReferencia>`,
      `  <Cliente>${this.client}</Cliente>`,
      `  <SubtotalRepuestos>${this.subtotalParts}</SubtotalRepuestos>`,
      `  <SubtotalManoObra>${this.subtotalLabor}</SubtotalManoObra>`,
      `  <Descuento>${this.discount}</Descuento>`,
      `  <IVAInterno19>${this.ivaInternal}</IVAInterno19>`,
      `  <TotalPagado>${this.totalPaid}</TotalPagado>`,
      `  <MedioPago>${this.paymentMethod}</MedioPago>`,
      '</ComprobantePOS>'
    ].join('\n');
  }

  /**
   * @override
   */
  getSummary() {
    return `${this.id} | ${this.ostRef} | Total: $${this.totalPaid.toLocaleString('es-CO')}`;
  }
}

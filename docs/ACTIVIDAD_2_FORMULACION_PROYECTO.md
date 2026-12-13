# Actividad 2: Formulación y Refinamiento del Proyecto de Software (SGIP-BikeTech)

**Autor:** Andrés Darío Rodríguez Dacuara  
**Institución:** Corporación Universitaria Iberoamericana  
**Dominio del Proyecto:** Negocio independiente de servicio técnico, mantenimiento especializado y repuestos para bicicletas (`CicloTaller Pro | SGIP-BikeTech`)

---

## 1. Delimitación del Problema

Un negocio independiente de servicio técnico y mantenimiento de bicicletas articula dos flujos transaccionales acoplados: la prestación de servicios mecánicos por orden de trabajo (recepción de bicicleta, diagnóstico técnico, reparación, control de calidad y entrega) y la administración de un inventario especializado de repuestos de ciclismo (transmisiones, frenos hidráulicos, llantas, retenes de suspensión e insumos de taller). La operación manual mediante talonarios y planillas aisladas ocasiona:

1. **Recepción de bicicletas sin trazabilidad técnica ni control de estados:** ausencia de registro estandarizado del serial del marco, modalidad (`MTB`, `Ruta`, `Gravel`, `E-Bike`), diagnóstico de ingreso y mecánico asignado.
2. **Desincronización entre el banco de trabajo mecánico y el almacén de repuestos:** riesgo de condiciones de carrera (sobreventa del mismo SKU) u omisiones de cobro al liquidar la orden.
3. **Gestión reactiva de compras y quiebres de stock:** pedidos tardíos a distribuidores mayoristas por falta de alertas de stock mínimo.
4. **Mermas no cuantificadas e inconsistencia contable:** carencia de un Kardex inmutable con costo promedio ponderado.

## 2. Alcance del Proyecto (Fase 1 — 16 Semanas)

| Dominio Funcional | Dentro del Alcance (Fase 1) | Fuera del Alcance (Excluido en Fase 1) |
| :--- | :--- | :--- |
| **Operaciones Fiscales** | Cálculo fiscal interno en el POS (base gravable, descuentos e IVA 19%), comprobante interno de servicio/venta y exportación estructurada en `JSON/XML` para software contable externo. | Facturación electrónica fiscal con validación previa y firma digital directa ante la DIAN. |
| **Registro de Pagos** | Registro interno de pagos en mostrador (`Efectivo`, `Transferencia Nequi/Daviplata/QR` y `Datáfono físico`) para conciliación de caja. | Pasarela de pago e-commerce B2C pública en línea. |
| **Servicio Técnico** | Recepción con serial de marco, Orden de Servicio Técnico (`OST`), tablero Kanban de 4 estados, checklist mecánico e imputación atómica de repuestos (`ACID`). | Telemetría IoT en bicicletas eléctricas o app móvil nativa para clientes finales. |
| **Inventario y Analítica** | Catálogo especializado por SKU, costo promedio ponderado, alertas de stock mínimo, órdenes de compra (`OC`), Kardex inmutable y reportes `PDF/CSV`. | Contabilidad general NIIF completa y nómina electrónica. |

## 3. Estructura de Desglose del Trabajo (EDT) Corregida

- **1.1 Gestión del Proyecto:** `1.1.1` Acta de Constitución, `1.1.2` Plan de Dirección, `1.1.3` Control de Sprints, `1.1.4` Gestión de Riesgos.
- **1.2 Análisis y Requisitos:** `1.2.1` Diagnóstico Operativo, `1.2.2` Historias de Usuario (`HU-01` a `HU-07`), `1.2.3` Documento SRS (ISO/IEC/IEEE 29148).
- **1.3 Diseño y Prototipado:** `1.3.1` Arquitectura SAD-C4, `1.3.2` Modelo de Datos ACID, `1.3.3` Contratos OpenAPI, `1.3.4` Prototipo Funcional.
- **1.4 Construcción Modular:** `1.4.1` Seguridad RBAC (`HU-01`), `1.4.2` Recepción OST (`HU-02`), `1.4.3` Taller Mecánico (`HU-03`), `1.4.4` Catálogo y Kardex (`HU-04`), `1.4.5` Compras OC (`HU-05`), `1.4.6` POS y Caja (`HU-06`), `1.4.7` Reportes y KPIs (`HU-07`).
- **1.5 Aseguramiento QA:** `1.5.1` Plan Maestro QA, `1.5.2` Pruebas Unitarias (`>80%`), `1.5.3` Pruebas Integración ACID/OWASP, `1.5.4` Pruebas de Estrés (50 usuarios, `<400 ms`), `1.5.5` Pruebas UAT y SUS (`>80`).
- **1.6 Despliegue y Cierre:** `1.6.1` Infraestructura Cloud, `1.6.2` Migración y Backups S3, `1.6.3` Capacitación y Guías, `1.6.4` Contingencia y Acta de Cierre.

![EDT Corregida SGIP-BikeTech](../screenshots/edt_corregida.png)

## 4. Matriz de Riesgos (Escala Uniforme $S = P \times I$)

*Escala:* **Bajo (1–6)** | **Medio (8–12)** | **Alto (15–16)** | **Crítico (20–25)**

| ID | Riesgo | Categoría | P | I | Severidad | Mitigación |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **R01** | Condiciones de carrera en stock de repuestos | Técnico | 3 | 5 | **15 (Alto)** | Bloqueo pesimista a nivel de fila (`SELECT FOR UPDATE`) en transacciones ACID. |
| **R02** | Resistencia al cambio del personal mecánico | Organizacional | 4 | 4 | **16 (Alto)** | Interfaz Kanban táctil de baja fricción y capacitación práctica en taller. |
| **R03** | Desbordamiento del alcance (DIAN / B2C) | Gestión | 4 | 3 | **12 (Medio)** | Delimitación contractual en SRS diferenciando cálculo fiscal interno vs. validación directa. |
| **R04** | Subestimación de tiempos de integración | Cronograma | 3 | 4 | **12 (Medio)** | Sprints quincenales con priorización MoSCoW en módulos medulares. |
| **R05** | Intermitencia de red en área de taller | Infraestructura | 3 | 3 | **9 (Medio)** | Caché local en cliente y sincronización diferida al restablecer red. |

## 5. Cronograma (16 Semanas), Presupuesto y Dimensionamiento Técnico

- **Dedicación horaria (16 semanas / 4 meses):** Arquitecto/Líder (`7.5 h/sem = 120 h × $25 = $3,000 USD`), Backend Full-Stack (`10 h/sem = 160 h × $18 = $2,880 USD`), Frontend/QA (`10 h/sem = 160 h × $16 = $2,560 USD`). **Subtotal Ingeniería:** `$8,440 USD` (440 horas).
- **Infraestructura Cloud y Reservas:** VPS 4 vCPU / 8 GB RAM (`$35/mes × 4 = $140`), Dominio/SSL (`$25`), Backups S3 (`$20`), Capacitación (`$200`) y Fondo de Contingencia 10% (`$882`). **Total Proyecto:** **`$9,707 USD`**.
- **Dimensionamiento Servidor ($35/mes):** Con 50 usuarios concurrentes (caudal sostenido $\sim 16.7\text{ req/s}$, ráfaga $50\text{ req/s}$), el consumo pico de RAM es de `4.25 GB` de `8 GB` disponibles (53.1%) y los 4 vCPU procesan hasta `380 req/s` sobre NVMe SSD, logrando una latencia **p95 de 38–95 ms** ($< 400\text{ ms}$).

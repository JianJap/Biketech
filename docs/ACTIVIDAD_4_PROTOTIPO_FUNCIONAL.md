# Actividad 4: Prototipo Funcional, Historias de Usuario y Criterios de Aceptación

**Proyecto:** `CicloTaller Pro | SGIP-BikeTech`  
**Autor:** Andrés Darío Rodríguez Dacuara  
**Versión comparativa original (Actividad 4):** [`docs/prototipo-actividad-4/index.html`](prototipo-actividad-4/index.html)

---

## 1. Matriz Resumen de Historias de Usuario y Cumplimiento

| ID HU | Historia de Usuario | Rol Principal | Paquete EDT | Criterios Evaluados | Cumplimiento | Evidencia Visual |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| **HU-01** | Autenticación Segura JWT y Control de Acceso por Roles (RBAC) | Administrador | `1.4.1` | `CA-01.1`, `CA-01.2`, `CA-01.3` | **SÍ (3/3)** | [hu01_rbac.png](../screenshots/hu01_rbac.png) |
| **HU-02** | Recepción Técnica de Bicicletas y Apertura de Orden (`OST`) | Recepcionista / Mecánico | `1.4.2` | `CA-02.1`, `CA-02.2`, `CA-02.3` | **SÍ (3/3)** | [hu02_recepcion_ost.png](../screenshots/hu02_recepcion_ost.png) |
| **HU-03** | Flujo Kanban del Taller y Consumo Transaccional de Repuestos | Técnico Mecánico | `1.4.3` | `CA-03.1`, `CA-03.2`, `CA-03.3` | **SÍ (3/3)** | [hu03_taller_repuestos.png](../screenshots/hu03_taller_repuestos.png) |
| **HU-04** | Catálogo Especializado de Ciclismo, Inventario y Kardex Inmutable | Almacenista / Admin | `1.4.4` | `CA-04.1`, `CA-04.2`, `CA-04.3` | **SÍ (3/3)** | [hu04_inventario_kardex.png](../screenshots/hu04_inventario_kardex.png) |
| **HU-05** | Gestión de Proveedores de Ciclismo y Órdenes de Compra (`OC`) | Administrador / Compras | `1.4.5` | `CA-05.1`, `CA-05.2`, `CA-05.3` | **SÍ (3/3)** | [hu05_compras_proveedores.png](../screenshots/hu05_compras_proveedores.png) |
| **HU-06** | Liquidación POS con Cálculo Fiscal Interno (IVA 19%) y Pagos | Cajero / Recepcionista | `1.4.6` | `CA-06.1`, `CA-06.2`, `CA-06.3` | **SÍ (3/3)** | [hu06_pos_liquidacion.png](../screenshots/hu06_pos_liquidacion.png) |
| **HU-07** | Tablero Analítico de Gestión (KPIs) y Reportes (`PDF/CSV`) | Propietario / Admin | `1.4.7` | `CA-07.1`, `CA-07.2`, `CA-07.3` | **SÍ (3/3)** | [hu07_dashboard_reportes.png](../screenshots/hu07_dashboard_reportes.png) |

---

## 2. Detalle de Criterios de Aceptación Verificados

- **HU-01 (Seguridad y RBAC):** Autenticación JWT activa (`CA-01.1`), matriz granular para 4 roles con bloqueo `403` (`CA-01.2`) y bitácora inmutable de auditoría (`CA-01.3`).
- **HU-02 (Recepción OST):** Validación obligatoria de datos del propietario, marca, modalidad/rin y serial del marco (`CA-02.1`), generación automática de consecutivo `OST` (`CA-02.2`) y búsqueda en tiempo real (`CA-02.3`).
- **HU-03 (Taller y Repuestos):** Tablero Kanban de 4 columnas + checklist de 5 puntos (`CA-03.1`), bloqueo por stock insuficiente con validación ACID (`CA-03.2`) y actualización automática de subtotal OST y Kardex (`CA-03.3`).
- **HU-04 (Catálogo y Kardex):** Catálogo maestro por SKU con costo promedio ponderado (`CA-04.1`), semáforo preventivo de stock mínimo (`CA-04.2`) e historial inmutable en Kardex (`CA-04.3`).
- **HU-05 (Proveedores y Compras):** Órdenes de compra multi-SKU con NIT de proveedor (`CA-05.1`), control de estados `Borrador`, `Emitida / En Tránsito` y `Recibida en Bodega` (`CA-05.2`) y carga automática al inventario/Kardex (`CA-05.3`).
- **HU-06 (POS y Caja):** Liquidación discriminando repuestos, mano de obra, descuento, base gravable e IVA 19% (`CA-06.1`), registro interno de pagos (`Efectivo`, `Transferencia`, `Datáfono`) cerrando la orden (`CA-06.2`) y exportación estructurada `JSON/XML` (`CA-06.3`).
- **HU-07 (Dashboard y Reportes):** KPIs financieros y de taller en tiempo real (`CA-07.1`), distribución de ingresos por servicio y productividad de mecánicos (`CA-07.2`) y exportación `PDF/CSV` con métricas `SUS: 88.5/100` (`CA-07.3`).

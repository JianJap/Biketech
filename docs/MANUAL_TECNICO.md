# Manual Técnico — Sistema SGIP-BikeTech (CicloTaller Pro)

**Versión:** 2.0 (Implementación Orientada a Objetos en JavaScript ES6+)  
**Autor:** Andrés Darío Rodríguez Dacuara  
**Institución:** Corporación Universitaria Iberoamericana  
**Despliegue en vivo (GitHub Pages):** https://jianjap.github.io/Biketech/  
**Repositorio GitHub:** https://github.com/JianJap/Biketech

---

## 1. Arquitectura del Sistema (Clean Architecture Orientada a Objetos)

La transcripción del prototipo funcional desde el enfoque procedimental (Actividad 4) hacia un modelo **Orientado a Objetos (POO)** en **JavaScript ES6+** separa estrictamente las responsabilidades en tres capas independientes:

1. **Capa de Modelos de Dominio (`js/models/`):** Encapsula el estado, las invariantes de negocio (como el bloqueo de stock ACID y el cálculo del IVA interno 19%) y las relaciones de herencia y composición entre entidades.
2. **Capa de Servicios (`js/services/`):** Orquesta los casos de uso mediante inyección de dependencias (`AuthService`, `InventoryService`, `WorkshopService`, `PosService`), aplicando reglas de autorización RBAC y atomicidad transaccional.
3. **Capa de Presentación y Controlador (`js/controllers/AppController.js` + `index.html` + `css/styles.css`):** Gestiona la interfaz gráfica (Login, Kanban de taller, catálogos, POS, dashboard), enlazando los eventos del usuario con los servicios de dominio.

### Diagrama de Clases (Mermaid)

```mermaid
classDiagram
    class BaseEntity {
        +string id
        +string createdAt
        +getSummary() string
        +toJSON() object
    }
    class UserRole {
        +string code
        +string name
        +string email
        +string password
        +string token
        +string[] permissions
        +hasPermission(permission) boolean
        +validateCredentials(email, password) boolean
    }
    class Bicycle {
        +string brand
        +string type
        +string serial
        +string color
        +getFullLabel() string
        +isValid() boolean
    }
    class SparePart {
        +string sku
        +string name
        +string category
        +number avgCost
        +number price
        +number stock
        +number minStock
        +getStockStatus() string
        +deductStock(qty) object
        +addStock(qty, cost) object
    }
    class ServiceOrder {
        +string clientName
        +Bicycle bicycle
        +string status
        +number laborCost
        +array parts
        +addPart(sparePart, qty) void
        +getTotalBeforeTax() number
        +updateStatus(status) void
    }
    class KardexEntry {
        +string sku
        +string type
        +number delta
        +number newStock
    }
    class PurchaseOrder {
        +string supplier
        +string status
        +array items
        +markAsReceived() void
    }
    class PosTransaction {
        +string ostRef
        +number subtotalParts
        +number subtotalLabor
        +number discountPct
        +calculateLiquidation() object
        +exportAsJSON() string
        +exportAsXML() string
    }
    class AuditLog {
        +string user
        +string action
        +string result
        +isDenied() boolean
    }

    BaseEntity <|-- UserRole
    BaseEntity <|-- SparePart
    BaseEntity <|-- ServiceOrder
    BaseEntity <|-- KardexEntry
    BaseEntity <|-- PurchaseOrder
    BaseEntity <|-- PosTransaction
    BaseEntity <|-- AuditLog
    ServiceOrder *-- Bicycle : composición
    ServiceOrder o-- SparePart : imputación
```

---

## 2. Estructura de Directorios del Repositorio

```text
biketech-servicio-bicicletas/
├── index.html                          # SPA principal con Login y módulos HU-01 a HU-07
├── README.md                           # Guía general, credenciales demo y enlaces
├── edt_corregida.html                  # Diagrama EDT corregido (nivel 0 a 2)
├── css/
│   └── styles.css                      # Hoja de estilos responsiva (Grid, Kanban, POS, Login)
├── js/
│   ├── models/                         # Capa de Entidades POO
│   │   ├── BaseEntity.js               # Clase base (herencia y polimorfismo getSummary)
│   │   ├── UserRole.js                 # Perfiles RBAC y validación de credenciales
│   │   ├── Bicycle.js                  # Ficha técnica de la bicicleta (marca, rin, serial)
│   │   ├── SparePart.js                # Repuestos con bloqueo ACID y costo promedio
│   │   ├── ServiceOrder.js             # Órdenes OST compuestas por Bicycle y repuestos
│   │   ├── KardexEntry.js              # Asiento inmutable (Object.freeze) de inventario
│   │   ├── PurchaseOrder.js            # Órdenes de compra a distribuidores de ciclismo
│   │   ├── PosTransaction.js           # Cálculo fiscal interno (IVA 19%) y JSON/XML
│   │   └── AuditLog.js                 # Bitácora inmutable de seguridad RBAC
│   ├── services/                       # Capa de Lógica de Negocio
│   │   ├── AuthService.js              # Login, logout, RBAC y auditoría
│   │   ├── InventoryService.js         # Consumo atómico de stock, Kardex y recepción OC
│   │   ├── WorkshopService.js          # Recepción OST, Kanban e imputación de piezas
│   │   └── PosService.js               # Liquidación de caja y exportación JSON/XML
│   └── controllers/
│       └── AppController.js            # Controlador principal y renderizado reactivo DOM
├── docs/
│   ├── ACTIVIDAD_2_FORMULACION_PROYECTO.md
│   ├── ACTIVIDAD_4_PROTOTIPO_FUNCIONAL.md
│   ├── MANUAL_TECNICO.md
│   └── prototipo-actividad-4/          # Copia íntegra de la Actividad 4 para comparación
└── screenshots/                        # Evidencias gráficas de EDT, Login y HU-01 a HU-07
```

---

## 3. Credenciales de Cuentas Demo (Seguridad RBAC)

Al abrir el sistema se despliega la pantalla de inicio de sesión controlada por `AuthService`. Se han configurado cuatro cuentas demo representativas del taller de bicicletas (cada tarjeta en el Login permite autocompletarlas con un clic):

| Rol RBAC | Correo Corporativo | Contraseña | Permisos Habilitados |
| :--- | :--- | :--- | :--- |
| **Administrador General (`ADMIN`)** | `admin@ciclotaller.co` | `Admin2026*` | Acceso total (`HU-01` a `HU-07`), RBAC, ajustes, compras, POS y reportes. |
| **Técnico Mecánico Líder (`MECANICO`)** | `mecanico@ciclotaller.co` | `Mecanico2026*` | Creación `OST`, gestión Kanban e imputación de repuestos (`HU-02`, `HU-03`). Bloqueo `403` en costos/POS/OC. |
| **Recepcionista / Cajero POS (`CAJERO`)** | `cajero@ciclotaller.co` | `Cajero2026*` | Recepción `OST` y liquidación en caja POS (`HU-02`, `HU-06`). Bloqueo `403` en inventario/OC. |
| **Almacenista de Repuestos (`ALMACEN`)** | `almacen@ciclotaller.co` | `Almacen2026*` | Catálogo, Kardex y recepción de órdenes de compra (`HU-04`, `HU-05`). Bloqueo `403` en POS. |

---

## 4. Principios de Programación Orientada a Objetos Aplicados

- **Encapsulamiento:** Las propiedades críticas del negocio (por ejemplo `stock` y `avgCost` en `SparePart`, o los cálculos de `PosTransaction`) solo se mutan mediante métodos validados (`deductStock()`, `addStock()`, `calculateLiquidation()`), impidiendo saldos negativos o inconsistentes. Las clases de auditoría (`KardexEntry` y `AuditLog`) aplican `Object.freeze(this)` para garantizar inmutabilidad real en memoria.
- **Herencia:** Ocho entidades extienden de `BaseEntity` heredando identidad (`id`), marca temporal (`createdAt`) y serialización (`toJSON()`).
- **Polimorfismo:** Cada subclase sobrescribe el método `getSummary()` para retornar su representación contextual sin acoplar al controlador a detalles internos de formato.
- **Composición e Inyección de Dependencias:** `ServiceOrder` contiene una instancia de `Bicycle`, mientras que `WorkshopService` y `PosService` reciben sus colaboradores (`InventoryService`, `AuthService`) vía constructor, replicando la arquitectura limpia definida en el documento de formulación.

---

## 5. Instrucciones de Ejecución Local y Despliegue

1. **Acceso en línea (GitHub Pages):** Visite `https://jianjap.github.io/Biketech/`.
2. **Acceso directo a módulos sin login (modo demostración por URL):** Añada `?screen=hu01` hasta `?screen=hu07` a la URL base.
3. **Ejecución local sin servidor adicional:**
   - Clone el repositorio: `git clone https://github.com/JianJap/Biketech.git`
   - Abra el archivo `index.html` directamente en Google Chrome, Microsoft Edge o Mozilla Firefox. Los scripts están cargados en orden de dependencia estándar sin requerir compiladores ni servidores Node.js para su evaluación inmediata.

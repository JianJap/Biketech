# CicloTaller Pro | SGIP-BikeTech (v2.0 POO)

**Sistema Web Orientado a Objetos para la Gestión Integral de Servicio Técnico, Mantenimiento, Inventario y POS de un Taller Independiente de Bicicletas**

- **Autor:** Andrés Darío Rodríguez Dacuara  
- **Institución:** Corporación Universitaria Iberoamericana  
- **Despliegue en Vivo (GitHub Pages):** https://jianjap.github.io/Biketech/  
- **Repositorio Oficial:** https://github.com/JianJap/Biketech

---

## 1. Credenciales de Cuentas Demo (Login RBAC)

Para ingresar y evaluar las restricciones por perfil operativo implementadas en `AuthService`, utilice cualquiera de las siguientes cuentas demo (o haga clic en el acceso rápido dentro de la pantalla de inicio de sesión):

| Perfil / Rol | Correo Electrónico | Contraseña | Alcance en el Taller |
| :--- | :--- | :--- | :--- |
| **Administrador General** | `admin@ciclotaller.co` | `Admin2026*` | Acceso completo (`HU-01` a `HU-07`) |
| **Técnico Mecánico Líder** | `mecanico@ciclotaller.co` | `Mecanico2026*` | Recepción `OST`, Kanban taller e imputación repuestos (`HU-02`, `HU-03`) |
| **Recepcionista / Cajero POS** | `cajero@ciclotaller.co` | `Cajero2026*` | Recepción `OST` y liquidación POS (`HU-02`, `HU-06`) |
| **Almacenista de Repuestos** | `almacen@ciclotaller.co` | `Almacen2026*` | Inventario, Kardex y órdenes de compra (`HU-04`, `HU-05`) |

---

## 2. Documentación del Proyecto Incluida en el Repositorio

| Entregable | Ubicación en el Repositorio | Descripción |
| :--- | :--- | :--- |
| **Manual Técnico Completo** | [`docs/MANUAL_TECNICO.md`](docs/MANUAL_TECNICO.md) | Arquitectura POO, diagrama de clases Mermaid, diccionario de clases y guía de despliegue. |
| **Actividad 2 (Continuidad Formulación)** | [`docs/ACTIVIDAD_2_FORMULACION_PROYECTO.md`](docs/ACTIVIDAD_2_FORMULACION_PROYECTO.md) | Delimitación al taller de bicicletas, alcance fiscal/pagos, EDT corregida, riesgos y presupuesto. |
| **Actividad 4 (Historias de Usuario y CA)** | [`docs/ACTIVIDAD_4_PROTOTIPO_FUNCIONAL.md`](docs/ACTIVIDAD_4_PROTOTIPO_FUNCIONAL.md) | Matriz de las 7 Historias de Usuario (`HU-01` a `HU-07`), 21 criterios de aceptación y capturas. |
| **Prototipo Original Actividad 4 (Comparativa)** | [`docs/prototipo-actividad-4/index.html`](docs/prototipo-actividad-4/index.html) | Copia preservada del prototipo procedimental previo para comparación directa frente a la versión POO. |

---

## 3. Arquitectura Orientada a Objetos (JavaScript ES6+)

El código fuente del prototipo funcional fue transcrito a una arquitectura orientada a objetos organizada en tres capas:

- **`js/models/`**: `BaseEntity`, `UserRole`, `Bicycle`, `SparePart`, `ServiceOrder`, `KardexEntry`, `PurchaseOrder`, `PosTransaction`, `AuditLog`.
- **`js/services/`**: `AuthService`, `InventoryService`, `WorkshopService`, `PosService`.
- **`js/controllers/`**: `AppController` (orquestación de eventos, Login y renderizado reactivo).

### Ejecución Rápida
Abra [`index.html`](index.html) en cualquier navegador moderno o acceda directamente mediante GitHub Pages en **https://jianjap.github.io/Biketech/**.

# AURA
Plataforma de Belleza y Bienestar

**Reporte de Proyecto Final**

**Materia:** Infraestructura de Plataformas  
**Universidad de Especialidades Espíritu Santo (UEES)**  
**Año:** 2025  

**Integrantes:**
- Jean Pierre Zambrano
- Valentina Tenesaca
- Ainara Galarraga
- Victoria Ronquillo
- Mía Yánez

---

## 1. Introducción y Antecedentes

### 1.1 Introducción
AURA es una plataforma digital diseñada para conectar a usuarios con spas, peluquerías y centros de bienestar en todo Ecuador. A través de un modelo inspirado en plataformas de corretaje de servicios, AURA actúa como intermediario entre el cliente y los establecimientos de belleza, facilitando el proceso de búsqueda, reserva y pago de servicios.

La plataforma permite al usuario acceder a una amplia oferta de servicios —masajes, faciales, maquillaje, manicure, entre otros— en cualquier ciudad del país, tomando decisiones informadas gracias a reseñas, calificaciones y tendencias del momento.

### 1.2 Antecedentes
En Ecuador, la industria de la belleza y el bienestar ha experimentado un crecimiento sostenido en los últimos años. Sin embargo, la mayoría de los establecimientos del sector siguen dependiendo de canales tradicionales —llamadas telefónicas, redes sociales informales o visitas directas— para gestionar sus reservas, lo que genera ineficiencias tanto para el negocio como para el cliente.

Plataformas internacionales como Fresha, Booksy o StyleSeat han demostrado que digitalizar este proceso genera valor real: reducción de citas perdidas, mayor visibilidad para los negocios y una experiencia de usuario más fluida. AURA nace con la visión de llenar este vacío en el mercado ecuatoriano, ofreciendo una solución localizada, accesible y fácil de usar.

---

## 2. Modelo de Negocio

AURA opera bajo un modelo de plataforma multilateral (*multi-sided platform*), similar al de marketplaces de servicios. La plataforma conecta dos actores principales:

*   **Establecimientos (oferta):** Spas, peluquerías, centros de estética y bienestar que publican sus servicios, horarios y precios en la plataforma.
*   **Usuarios (demanda):** Personas que buscan, reservan y pagan servicios de belleza en su ciudad o en cualquier punto del Ecuador.

### 2.1 Propuesta de Valor
*   **Para el usuario:** Acceso centralizado a cientos de establecimientos, con filtros por ciudad, tipo de servicio, precio y reseñas (*reviews*).
*   **Para el establecimiento:** Visibilidad digital, gestión de agenda automatizada y reducción de ausencias mediante confirmaciones y recordatorios.

### 2.2 Fuentes de Ingreso

| Fuente | Descripción |
| :--- | :--- |
| **Comisión por reserva** | Porcentaje sobre cada transacción completada a través de la plataforma. |
| **Suscripción premium (negocio)** | Plan mensual para establecimientos con mayor visibilidad y herramientas avanzadas de gestión. |
| **Publicidad destacada** | Establecimientos que pagan por aparecer primero en resultados de búsqueda. |
| **Pago en app** | Procesamiento de pagos con tarjeta de crédito/débito genera una comisión transaccional. |

---

## 3. Principios de Diseño

AURA fue diseñada considerando principios de usabilidad centrados en el usuario, asegurando que tanto clientes como establecimientos puedan operar la plataforma de forma intuitiva y eficiente.

### 3.1 Affordance
El *affordance* hace referencia a las propiedades de los elementos de interfaz que sugieren cómo deben ser usados. En AURA:
*   Los botones de reserva tienen forma prominente y colores contrastantes (violeta sobre blanco) para indicar que son accionables.
*   Las tarjetas de los establecimientos tienen efecto de elevación (sombra) al pasar el cursor, comunicando que son elementos clicables.
*   El ícono de calendario en el proceso de reserva indica visualmente que se está seleccionando una fecha.
*   Las estrellas de calificación son reconocibles universalmente como indicadores de valoración.

### 3.2 Simplificadores (Simplifiers)
Los simplificadores reducen la carga cognitiva del usuario, facilitando la toma de decisiones:
*   **Filtros inteligentes:** El usuario puede buscar por ciudad, tipo de servicio o precio con un solo clic.
*   **Proceso de reserva simplificado:** Elegir servicio $\rightarrow$ seleccionar profesional, fecha/hora $\rightarrow$ pago $\rightarrow$ confirmar.
*   **Historial de citas accesible:** Dashboard "Mi Agenda" interactivo mensual, eliminando la necesidad de recordar reservas pasadas.
*   **Opciones de pago claras:** Pago mediante pasarela digital de tarjeta en la app o pago presencial en el establecimiento.

### 3.3 Consistencia Visual
Se mantuvo una paleta de colores y tipografía uniforme (Outfit e Inter) en toda la aplicación, reforzando la identidad de AURA y reduciendo la curva de aprendizaje para nuevos usuarios.

---

## 4. Requerimientos Funcionales

Los requerimientos funcionales definen el comportamiento esperado de la plataforma AURA:

### 4.1 Módulo de Usuarios
*   **RF-01:** El usuario puede registrarse e iniciar sesión con correo electrónico o proveedor externo (Google OAuth).
*   **RF-02:** El usuario puede buscar establecimientos por nombre, ciudad o tipo de servicio.
*   **RF-03:** El usuario puede ver el perfil de cada establecimiento con fotos, servicios, precios y reviews.
*   **RF-04:** El usuario puede filtrar resultados por calificación, precio y disponibilidad.
*   **RF-05:** El usuario puede ver tendencias de servicios populares en su ciudad (vía simulación de feeds de tendencias de belleza).

### 4.2 Módulo de Reservas
*   **RF-06:** El usuario puede seleccionar un servicio, profesional, fecha y hora disponible.
*   **RF-07:** El sistema registra la reserva con un estado inicial `pending` (pendiente) y gatilla notificaciones en tiempo real al establecimiento.
*   **RF-08:** El usuario puede cancelar o reprogramar una cita directamente desde su agenda interactiva.
*   **RF-09:** El usuario puede elegir pagar en la app (ingresando tarjeta con validación de datos) o en el establecimiento (pago en local).

### 4.3 Módulo de Establecimientos (Partner Dashboard)
*   **RF-10:** El establecimiento puede registrar su perfil con nombre, dirección, fotos y servicios.
*   **RF-11:** El establecimiento puede gestionar su disponibilidad, catálogo de servicios (creación, edición, borrado) y profesionales asignados.
*   **RF-12:** El establecimiento puede ver un panel de reservas activas, cambiar el estado de las reservas (`approved` / `rejected`) y visualizar estadísticas básicas.

### 4.4 Módulo de Reviews e Interacciones
*   **RF-13:** El usuario puede dejar una reseña (calificación de 1 a 5 estrellas y comentario) tras completar una cita, actualizando el promedio del local en tiempo real.
*   **RF-14:** Las reviews son visibles en el perfil de cada establecimiento ordenadas cronológicamente.

### 4.5 Módulo de Campañas y Descuentos
*   **RF-15:** El sistema permite la activación de promociones globales (ej. banner interactivo de 20% de descuento "Oferta del Día"), calculando y desglosando en tiempo real el precio original, el descuento y el monto total neto antes del checkout.

---

## 5. Diseño y Flujo

El diseño de AURA fue estructurado optimizando la navegación móvil y web mediante flujos bien delimitados.

### 5.1 Flujo Principal del Usuario
El recorrido del usuario en la plataforma sigue la siguiente secuencia de pantallas y módulos:

| # | Pantalla / Paso | Descripción | Requerimientos Asociados |
| :-: | :--- | :--- | :--- |
| **1** | **Home / Explorador** | Categorías fotográficas (Maquillaje, Uñas, Cabello, Spa), barra de búsqueda, filtro por ciudad y banner dinámico de promoción diaria. | RF-02, RF-04, RF-05, RF-15 |
| **2** | **Perfil del Spa** | Portada del establecimiento, descripción, galería, listado interactivo de servicios y calificaciones de clientes. | RF-03, RF-14 |
| **3** | **Selección de Profesional** | El usuario escoge el estilista o cosmiatra de su preferencia de acuerdo con el servicio. | RF-06, RF-11 |
| **4** | **Agenda y Slots de Hora** | Calendario interactivo con horas disponibles en tiempo real según la agenda laboral del profesional. | RF-06, RF-11 |
| **5** | **Pantalla de Checkout/Pago** | Selección del método de pago (Tarjeta vs Pago en Local). Desglose interactivo del costo con aplicación automática de promociones. Formulario seguro para datos de tarjeta. | RF-09, RF-16 |
| **6** | **Mis Citas (Mi Agenda)** | Calendario interactivo de reservas mensual (June 2026). Marca los días con citas programadas y permite consultarlas detalladamente o cancelarlas. | RF-08, RF-17 |

### 5.2 Arquitectura de Infraestructura: Stack Tecnológico
El stack tecnológico fue elegido para asegurar una arquitectura serverless ágil, de alta disponibilidad y bajo costo operativo:

| Capa | Tecnología | Justificación |
| :--- | :--- | :--- |
| **Frontend / Full-stack** | Next.js 14 / React (App Router) | Renderizado híbrido (SSR/SSG), API Routes integradas y despliegue rápido optimizado en Vercel. |
| **Backend / BaaS** | Supabase | Proveedor Backend-as-a-Service para base de datos relacional, Auth y servicios en tiempo real. |
| **Base de Datos** | PostgreSQL (Supabase) | Motor relacional robusto para manejar con exactitud disponibilidad de slots, reservas de citas y RLS. |
| **Autenticación** | Supabase Auth | Manejo seguro de sesiones mediante Login por Correo/Password y Google OAuth de forma nativa. |
| **Manejo de Estado** | Zustand | Almacenamiento y sincronización de estados del cliente (filtros, promociones activas y checkout). |

#### 5.2.1 Flexibilidad Arquitectónica: Sandbox en Circuito Cerrado (Mock Mode)
Para garantizar la portabilidad académica y permitir pruebas sin depender de conexiones activas a la base de datos externa de producción, la infraestructura de AURA fue implementada con un **diseño híbrido en circuito cerrado (Mock Mode)**. 
Si las variables de entorno de Supabase no están definidas en el servidor, el cliente de base de datos (`supabase.ts`) conmuta automáticamente a un modo local seguro, persistiendo las citas en un caché del servidor Next.js y gestionando el estado de la app en un almacén reactivo de Zustand. Esto permite el funcionamiento offline completo de la aplicación.

---

## 6. Implementación y Flujo de Datos

### 6.1 Flujo Circular de Datos (Closed Loop / Circuito Cerrado)
El intercambio de información en la infraestructura de AURA se rige bajo un esquema de **flujo circular de datos**. En lugar de ser un flujo unidireccional y lineal, la confirmación y el estado de la reserva viajan en un ciclo de retroalimentación bidireccional continuo que se describe a continuación:

```mermaid
graph TD
    A[1. Cliente: Reserva Cita] -->|POST /api/citas| B(2. Servidor: DB citas_aura)
    B -->|Supabase Realtime| C[3. Panel Spa: Notificación de Reserva]
    C -->|Acción: Aprobar / Cancelar| D(4. Servidor: UPDATE citas_aura)
    D -->|Realtime / State Sync| E[5. Cliente: Actualización de Agenda]
    E -->|Feedback Visual al Usuario| A
```

1.  **Inicio (Cliente - Usuario):** El cliente interactúa con la interfaz de reserva de AURA, seleccionando el spa, servicio, profesional, fecha y hora. Al confirmar la reserva, la aplicación realiza un envío de datos mediante un método `POST` al endpoint `/api/citas`.
2.  **Persistencia (Base de Datos):** La información de la reserva se inserta de forma estructurada en la tabla relacional `citas_aura` con un estado por defecto `pending` (pendiente).
3.  **Transmisión Realtime (Establecimiento):** Mediante canales de suscripción en tiempo real de Supabase (*Realtime Listeners*), el panel del establecimiento (dashboard del spa) capta instantáneamente la nueva fila insertada sin necesidad de recargar la página.
4.  **Decisión (Establecimiento):** El profesional o dueño del spa revisa los detalles y hace clic en "Aceptar" o "Rechazar", enviando una solicitud `PATCH`/`PUT` que actualiza el estado de la cita en la tabla `citas_aura` de `pending` a `approved` o `rejected`.
5.  **Cierre de Circuito (Cliente - Usuario):** La actualización de la base de datos emite instantáneamente un evento de vuelta hacia el cliente del usuario final. La agenda interactiva (`/mis-citas`) detecta el cambio, actualiza la visualización (cambia el color de la cita y genera alertas/notificaciones en la app), cerrando así el ciclo circular del flujo de datos de la plataforma.

### 6.2 Estructura de Base de Datos (Supabase Schema)
Las tablas y las políticas de seguridad de la base de datos se configuran de la siguiente manera:
*   `users`: Perfiles de usuarios con roles definidos (`client`, `spa`, `admin`) y políticas RLS (*Row Level Security*) para que solo el propietario edite sus datos.
*   `spas`: Información física y de rating del establecimiento.
*   `services`: Catálogo de tratamientos ofertados, sus precios y duraciones.
*   `citas_aura`: Tabla principal que registra las citas confirmadas o pendientes, integrando los nuevos campos de `price_paid` y `payment_method` para soportar el flujo de checkout.

### 6.3 Fragmentos de Código Representativos

#### Consulta de Citas de un Spa (API Router / Database Query)
Consulta que extrae las citas programadas vigentes asociadas a un establecimiento en particular, ordenadas cronológicamente:

```typescript
// src/app/api/citas/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: Request) {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('citas_aura')
        .select('*')
        .order('date', { ascending: true });
        
      if (!error && data) {
        return NextResponse.json({ success: true, data });
      }
    }
    
    // Si no hay Supabase, responde con el circuito cerrado de pruebas local (Mock Mode)
    return NextResponse.json({ success: true, data: serverMockCitas });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

#### Manejo del Circuito Cerrado Local (Zustand Store)
Fragmento de código en la lógica del cliente que implementa el flujo híbrido local si no se detecta conexión activa a Supabase:

```typescript
// src/store/useStore.ts
confirmBooking: async () => {
  const { spaId, serviceId, employeeId, date, time } = get().bookingState;
  const { user } = get();

  if (!user || !spaId || !serviceId || !employeeId || !date || !time) return false;

  try {
    const response = await fetch('/api/citas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user.id,
        spa_id: spaId,
        service_id: serviceId,
        employee_id: employeeId,
        date,
        time,
        price_paid: get().services.find(s => s.id === serviceId)?.price || 0,
        payment_method: get().paymentMethod || 'local'
      }),
    });

    const resData = await response.json();

    if (resData.success && resData.data) {
      const createdCita: Appointment = resData.data;
      set((state) => ({
        appointments: [createdCita, ...state.appointments],
        bookingState: { spaId: null, serviceId: null, employeeId: null, date: null, time: null },
      }));
      return true;
    }
    return false;
  } catch (err) {
    console.error('Error al confirmar reserva en el circuito de la API:', err);
    return false;
  }
}
```

---

## 7. Bitácora del Proyecto

Registro de contribuciones y responsabilidades del equipo de desarrollo de AURA.

| Integrante | Rol y Aporte Principal | Firma / Validación |
| :--- | :--- | :--- |
| **Jean Pierre Zambrano** | Introducción, antecedentes y análisis de problemáticas del mercado de bienestar en Ecuador. | |
| **Valentina Tenesaca** | Definición del Modelo de Negocio (plataforma multilateral, flujo de ingresos y costos). | |
| **Ainara Galarraga** | Diseño UI/UX, definición de Affordances, Simplifiers y consistencia de marca. | |
| **Victoria Ronquillo** | Redacción y análisis de Requerimientos Funcionales y Casos de Uso. | |
| **Mía Yánez** | Desarrollo del código en Next.js, API routes, esquemas de bases de datos relacionales y Zustand store. | |

---
*UEES — Infraestructura de Plataformas — 2025*

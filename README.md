# 🎫 TicketMaster App — React Native

Prototipo de aplicación móvil accesible y responsiva para venta de boletos de conciertos y eventos.

---

## 🚀 Instalación y configuración

### Prerrequisitos
- Node.js 18+
- npm o yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go en tu dispositivo (iOS/Android) o emulador

### Pasos de instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo
npx expo start

# 3. Escanear el QR con Expo Go o presionar:
#    a → Android emulator
#    i → iOS simulator
#    w → Web browser
```

---

## 🔑 Credenciales de acceso (demo)

| Rol | Email | Contraseña | Acceso |
|-----|-------|-----------|--------|
| **Admin** | admin@ticketmaster.mx | admin123 | Panel completo + CRUD |
| **Usuario** | maria@email.com | user123 | Compra de boletos |
| **Usuario** | carlos@email.com | user123 | Compra de boletos |
| **Invitado** | — | — | Solo exploración |

---

## 📱 Funcionalidades implementadas

### Fase 1 — Fundación ✅
- Sistema de diseño completo (colors, typography, spacing, shadows)
- Contextos: Auth, Cart, Accessibility
- Hooks: useAuth, useResponsive
- Componentes UI base: Button, Input, Card, Badge, Typography

### Fase 2 — Autenticación ✅
- Login multi-rol (Usuario / Admin / Invitado)
- Registro de nuevos usuarios con validaciones
- Persistencia de sesión con AsyncStorage
- Navegación condicional por rol

### Fase 3 — Home y Catálogo ✅
- Banner de evento destacado con paginación
- Filtros por género musical (Pop, Rock, Electrónica, Regional, etc.)
- Grid responsivo (1-4 columnas según dispositivo/orientación)
- Cards de eventos con información detallada

### Fase 4 — Boletos y Asientos ✅
- 3 tipos de boleto: General, VIP, Platinum
- Mapa de asientos interactivo con estados
- CartContext para acumular artículos
- Pantalla de carrito con resumen y checkout mock

### Fase 5 — Tienda y Admin ✅
- Tienda de mercancía filtrada por evento/categoría
- Selector de tallas
- Panel Admin con CRUD de eventos y usuarios
- Rutas protegidas por rol

### Fase 6 — Perfil y Accesibilidad ✅
- Perfil con historial de compras
- Escala de texto: Pequeño / Normal / Grande / Extra Grande
- Modo alto contraste (paleta WCAG AA)
- Reducir animaciones
- Compatible con TalkBack y VoiceOver

---

## 🗂️ Estructura del proyecto

```
ticketmaster-app/
├── App.tsx                    ← Punto de entrada, providers
├── src/
│   ├── components/
│   │   ├── ui/               ← Button, Input, Card, Badge, Typography
│   │   ├── layout/           ← Header, TabBar
│   │   ├── events/           ← EventCard
│   │   └── tickets/          ← TicketCard, SeatMap
│   ├── context/
│   │   ├── AuthContext.tsx   ← Autenticación y rol
│   │   ├── CartContext.tsx   ← Carrito de compras
│   │   └── AccessibilityContext.tsx ← Preferencias de accesibilidad
│   ├── hooks/
│   │   ├── useAuth.ts        ← Hook de autenticación con permisos
│   │   └── useResponsive.ts  ← Detección de dispositivo/orientación
│   ├── navigation/
│   │   └── AppNavigator.tsx  ← Navegación con TabBar y stack
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── EventDetailScreen.tsx
│   │   ├── CartScreen.tsx
│   │   ├── MerchandiseScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   └── AdminScreen.tsx
│   ├── services/
│   │   ├── mockData.ts       ← Datos de prueba (8 eventos, artistas, merch)
│   │   ├── auth.service.ts
│   │   ├── events.service.ts
│   │   ├── tickets.service.ts
│   │   └── merchandise.service.ts
│   ├── theme/
│   │   ├── colors.ts         ← Paleta WCAG AA
│   │   ├── typography.ts     ← Escala tipográfica
│   │   ├── spacing.ts        ← Espaciado, breakpoints, grids
│   │   ├── shadows.ts
│   │   └── index.ts
│   ├── constants/
│   │   ├── roles.ts          ← ADMIN, USER, GUEST + permisos
│   │   └── ticketTypes.ts   ← GENERAL, VIP, PLATINUM
│   ├── types/
│   │   ├── user.types.ts
│   │   ├── event.types.ts
│   │   └── ticket.types.ts
│   └── utils/
│       ├── formatters.ts     ← Fechas, precios
│       └── accessibility.ts  ← Helpers a11y
```

---

## ♿ Accesibilidad implementada

### 1. Lectores de pantalla
- `accessibilityLabel` en todos los elementos interactivos
- `accessibilityHint` en botones de acción
- `accessibilityRole` correcto (button, tab, radio, switch, header, etc.)
- `accessibilityState` para estados (selected, disabled, checked)
- `accessibilityLiveRegion` en contadores dinámicos

### 2. Texto escalable
- 4 niveles: Pequeño (0.85x) / Normal (1.0x) / Grande (1.2x) / Extra Grande (1.45x)
- Se aplica globalmente desde AccessibilityContext
- Persistido en AsyncStorage entre sesiones

### 3. Colores WCAG AA
- Contraste mínimo 4.5:1 en texto normal
- Paleta alternativa de alto contraste
- Nunca se usa color como único indicador

---

## 📱 Responsividad

| Dispositivo | Orientación | Columnas Grid |
|-------------|-------------|---------------|
| Phone | Portrait | 1 |
| Phone | Landscape | 2 |
| Tablet | Portrait | 2 |
| Tablet | Landscape | 3 |

El hook `useResponsive` detecta automáticamente cambios de orientación en tiempo real.

---

## 🎟️ Tipos de boleto

| Tipo | Asiento | Precio base | Características |
|------|---------|------------|-----------------|
| **General** 🎟️ | Sin asignar | $750 | Área abierta, barras |
| **VIP** ⭐ | Asignado | $2,000 | Zona preferencial, bar, meet & greet |
| **Platinum** 💎 | Premium | $4,500 | Open bar, lounge, kit mercancía |

---

## 🔧 Escalabilidad

- **Backend real**: Los servicios en `src/services/` son la única capa que cambia
- **Nuevos roles**: Agregar en `constants/roles.ts` + ajustar permisos
- **Nuevos tipos de evento**: Extender `event.types.ts`
- **i18n**: Preparado para `react-i18next`
- **Pagos reales**: Conectar Stripe/MercadoPago en `CartScreen.tsx`
- **Push notifications**: Agregar `expo-notifications` sin reestructura

---

## 📦 Stack tecnológico

- **Framework**: React Native + Expo ~51
- **Lenguaje**: TypeScript
- **Estado global**: Context API (Auth, Cart, Accessibility)
- **Persistencia**: AsyncStorage
- **Navegación**: React Navigation (Stack + Bottom Tabs)
- **Gestures**: react-native-gesture-handler
- **Animaciones**: react-native-reanimated
- **SVG**: react-native-svg

---

*TicketMaster App v1.0 — Prototipo académico*

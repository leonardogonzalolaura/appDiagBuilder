# 🎨 Diagram Builder - Sistema de Diagramas Animados con React Flow

Un sistema completo para crear, visualizar y animar diagramas de arquitectura usando React 18+, TypeScript, y React Flow v12+.

## 🚀 Características Principales

### 🔧 Tecnologías Utilizadas
- **React 18+** con Vite como bundler
- **TypeScript** (modo estricto habilitado)
- **@xyflow/react** (React Flow v12+)
- **TailwindCSS** para estilos
- **Lucide React** para iconos
- **Zustand** para estado global
- **Patrón Redux/Flux** implementado en el hook `useDiagram`

### 🎨 Animaciones Implementadas
1. **Custom Edge Animada** - Círculo que viaja por la ruta con soporte para pausar/reanudar
2. **Clase Abstracta AnimationStrategy** con 3 implementaciones:
   - `DottedLineStrategy` - Línea punteada animada
   - `MovingObjectStrategy` - Objeto móvil que viaja por la ruta
   - `PulseStrategy` - Ondas de pulso que se propagan
3. **Sistema de Animación Completo** con control de velocidad y pausa individual

### 📊 Ejemplo AWS Incluido
- Diagrama completo de arquitectura AWS (S3 → Lambda → DynamoDB)
- 3 nodos completamente animados funcionando al iniciar
- Conexiones con diferentes tipos de animación

## 🚀 Instalación y Ejecución

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Construir para producción
npm run build

# Vista previa de producción
npm run preview
```

## 🎮 Uso Rápido

1. **Iniciar el proyecto**: `npm run dev`
2. **Ver diagrama AWS**: Se cargará automáticamente con 3 nodos animados
3. **Controles disponibles**:
   - Crear nuevos nodos AWS (S3, Lambda, DynamoDB)
   - Añadir conexiones animadas entre nodos
   - Controlar velocidad de animación global
   - Pausar/reanudar animaciones individuales
   - Cambiar tipo de animación (objeto móvil, línea punteada, pulso)

## 🏗️ Estructura del Proyecto

```
src/
├── components/
│   ├── Diagram.tsx          # Componente principal del diagrama
│   ├── CustomNode.tsx       # Nodos personalizados AWS
│   ├── AnimatedEdge.tsx     # Edge animada con controles
│   └── ControlPanel.tsx     # Panel de control lateral
├── hooks/
│   └── useDiagram.ts        # Hook con patrón Redux/Flux
├── store/
│   └── diagramStore.ts      # Store global con Zustand
├── types/
│   └── index.ts            # Tipos TypeScript
├── utils/
│   └── animationStrategies.ts # Estrategias de animación
└── App.tsx                 # Componente raíz
```

## 🧪 Principios SOLID Aplicados

### 1. **Single Responsibility Principle (SRP)**
- `AnimationStrategy`: Responsable única de definir comportamientos de animación
- `CustomNode`: Responsable única de renderizar nodos
- `AnimatedEdge`: Responsable única de renderizar edges animadas

### 2. **Open/Closed Principle (OCP)**
- Sistema de estrategias de animación abierto para extensión, cerrado para modificación
- Se pueden añadir nuevas `AnimationStrategy` sin modificar código existente

### 3. **Liskov Substitution Principle (LSP)**
- Todas las estrategias de animación implementan la misma interfaz `AnimationStrategy`
- Cualquier estrategia puede sustituir a otra sin romper el sistema

### 4. **Interface Segregation Principle (ISP)**
- Interfaces pequeñas y específicas (`NodeData`, `EdgeData`, `AnimationStrategy`)
- Los componentes solo dependen de lo que necesitan

### 5. **Dependency Inversion Principle (DIP)**
- Los componentes de alto nivel dependen de abstracciones, no de implementaciones concretas
- `AnimationStrategyFactory` crea estrategias basadas en abstracciones

## 🔍 Cómo Probar las Animaciones

1. **Iniciar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```

2. **Abrir navegador** en `http://localhost:5173`

3. **Interactuar con el diagrama**:
   - Click en botones de pausa/reanudar en cada edge
   - Usar el slider para ajustar velocidad global
   - Crear nuevos nodos y conexiones
   - Cambiar tipos de animación desde el panel de control

4. **Verificar que**:
   - Los 3 nodos AWS están visibles y conectados
   - Las animaciones están activas por defecto
   - Los controles de pausa funcionan individualmente
   - El cambio de velocidad afecta a todas las animaciones

## 🚀 Posibles Extensiones Futuras

### 1. **Exportación de Video Real**
- Usar `html2canvas` para capturar frames
- Integrar `ffmpeg.wasm` para generar videos MP4
- Añadir opciones de resolución y duración

### 2. **Colaboración en Tiempo Real**
- Integrar `Socket.io` o `WebSockets`
- Sistema de rooms para sesiones colaborativas
- Historial de cambios y undo/redo compartido

### 3. **Templates de Arquitectura**
- Templates predefinidos (AWS, GCP, Azure, Kubernetes)
- Import/export en formato JSON/YAML
- Validación de arquitecturas con reglas personalizadas

### 4. **Análisis y Métricas**
- Calculadora de costos AWS/GCP
- Análisis de rendimiento y cuellos de botella
- Generación de documentación automática

### 5. **Integración CI/CD**
- Exportación automática en pipelines
- Validación de cambios en PRs
- Generación de diagramas para documentación

## 🛠️ Scripts Disponibles

- `npm run dev` - Inicia servidor de desarrollo
- `npm run build` - Construye para producción
- `npm run preview` - Vista previa de producción
- `npm run lint` - Ejecuta ESLint
- `npm run type-check` - Verifica tipos TypeScript

## 📝 Notas de Desarrollo

- **TypeScript Strict Mode**: Habilitado para mayor seguridad de tipos
- **Patrón Redux/Flux**: Implementado en `useDiagram.ts` para estado inmutable
- **Renderizado Optimizado**: React.memo y useCallback donde sea necesario
- **Responsive Design**: Funciona en desktop y tablet
- **Accesibilidad**: ARIA labels y navegación por teclado

## 🤝 Contribución

1. Fork el repositorio
2. Crear rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles

## 🙏 Agradecimientos

- [React Flow](https://reactflow.dev/) por la excelente librería de diagramas
- [Zustand](https://github.com/pmndrs/zustand) por el store simple y efectivo
- [Lucide Icons](https://lucide.dev/) por los iconos de calidad
- [TailwindCSS](https://tailwindcss.com/) por el sistema de utilidades CSS

---

**✨ ¡Disfruta construyendo diagramas animados!** ✨
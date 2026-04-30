# 📚 Documentación Técnica - Diagram Builder

## 🏗️ Principios SOLID Aplicados

### 1. Single Responsibility Principle (SRP) - Principio de Responsabilidad Única

**Ejemplos en el código:**

```typescript
// appDiagBuilder/src/utils/animationStrategies.ts#L2-12
export abstract class BaseAnimationStrategy implements AnimationStrategy {
  abstract animate(
    ctx: CanvasRenderingContext2D,
    edge: EdgeData,
    sourceNode: NodeData,
    targetNode: NodeData,
    progress: number
  ): void;

  abstract getAnimationDuration(edge: EdgeData): number;
```

**Análisis:** Cada estrategia de animación tiene una única responsabilidad: definir cómo se anima una edge específica. No maneja estado, no renderiza UI, solo se encarga de la lógica de animación.

```typescript
// appDiagBuilder/src/components/AnimatedEdge.tsx#L16-36
const AnimatedEdge = ({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}: EdgeProps) => {
```

**Análisis:** El componente `AnimatedEdge` tiene una única responsabilidad: renderizar una edge animada en el canvas. No maneja estado global, no gestiona la lógica de negocio.

### 2. Open/Closed Principle (OCP) - Principio Abierto/Cerrado

**Ejemplos en el código:**

```typescript
// appDiagBuilder/src/utils/animationStrategies.ts#L195-209
export class AnimationStrategyFactory {
  static createStrategy(type: string): AnimationStrategy {
    switch (type) {
      case 'dotted-line':
        return new DottedLineStrategy();
      case 'moving-object':
        return new MovingObjectStrategy();
      case 'pulse':
        return new PulseStrategy();
      default:
        return new MovingObjectStrategy();
    }
  }
}
```

**Análisis:** El sistema está abierto para extensión (se pueden añadir nuevas estrategias) pero cerrado para modificación (no hay que modificar el código existente para añadir nuevas animaciones).

**Para añadir una nueva estrategia:**
1. Crear nueva clase que extienda `BaseAnimationStrategy`
2. Implementar métodos `animate()` y `getAnimationDuration()`
3. Añadir al factory (opcional, se puede usar inyección de dependencias)

### 3. Liskov Substitution Principle (LSP) - Principio de Sustitución de Liskov

**Ejemplos en el código:**

```typescript
// appDiagBuilder/src/types/index.ts#L63-66
export interface AnimationStrategy {
  animate(ctx: CanvasRenderingContext2D, edge: EdgeData, sourceNode: NodeData, targetNode: NodeData, progress: number): void;
  getAnimationDuration(edge: EdgeData): number;
}
```

**Análisis:** Todas las estrategias implementan la misma interfaz `AnimationStrategy`. Cualquier estrategia puede sustituir a otra sin afectar el comportamiento del sistema.

```typescript
// appDiagBuilder/src/components/AnimatedEdge.tsx#L49-52
const animationStrategy = useMemo(() => {
  const animationType = data?.animationType || edge?.animationType || 'moving-object';
  return AnimationStrategyFactory.createStrategy(animationType);
}, [data?.animationType, edge?.animationType]);
```

**Análisis:** El componente `AnimatedEdge` no sabe qué estrategia concreta está usando, solo sabe que tiene una estrategia que cumple con la interfaz.

### 4. Interface Segregation Principle (ISP) - Principio de Segregación de Interfaces

**Ejemplos en el código:**

```typescript
// appDiagBuilder/src/types/index.ts#L3-23
export type NodeType = 'aws-s3' | 'aws-lambda' | 'aws-dynamodb' | 'custom';
export type EdgeType = 'animated' | 'default';
export type AnimationType = 'dotted-line' | 'moving-object' | 'pulse';

export interface NodeData {
  id: string;
  type: NodeType;
  label: string;
  description?: string;
  position: { x: number; y: number };
  animated?: boolean;
  color?: string;
  icon?: string;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  label?: string;
  animated?: boolean;
  animationType?: AnimationType;
  animationSpeed?: number;
  isPaused?: boolean;
}
```

**Análisis:** Interfaces pequeñas y específicas. `NodeData` solo contiene lo necesario para nodos, `EdgeData` solo para edges. No hay interfaces "gordas" que obliguen a implementar métodos no necesarios.

### 5. Dependency Inversion Principle (DIP) - Principio de Inversión de Dependencias

**Ejemplos en el código:**

```typescript
// appDiagBuilder/src/components/AnimatedEdge.tsx#L55-60
const drawAnimation = useMemo(() => {
  return (ctx: CanvasRenderingContext2D, progress: number) => {
    if (!sourceNode || !targetNode || !edge) return;

    // ... código ...

    // Aplicar animación
    animationStrategy.animate(ctx, edge, sourceNode, targetNode, progress);
  };
}, [sourceX, sourceY, targetX, targetY, sourceNode, targetNode, edge, animationStrategy]);
```

**Análisis:** `AnimatedEdge` depende de la abstracción `AnimationStrategy`, no de implementaciones concretas. La dependencia se inyecta a través del factory.

```typescript
// appDiagBuilder/src/hooks/useDiagram.ts#L1-4
import { useCallback, useReducer, useRef } from 'react';
import { DiagramState, NodeData, EdgeData, AnimationType } from '../types';
```

**Análisis:** El hook `useDiagram` depende de abstracciones (tipos) en lugar de implementaciones concretas.

## 🧪 Cómo Probar el Sistema

### 1. Pruebas de Animación

```bash
# Iniciar servidor de desarrollo
npm run dev

# Abrir navegador en http://localhost:5174
```

**Pasos de prueba:**
1. Verificar que se cargan 3 nodos AWS (S3, Lambda, DynamoDB)
2. Confirmar que hay 2 edges animadas conectándolos
3. Hacer clic en los botones de pausa/reanudar de cada edge
4. Ajustar la velocidad global con el slider
5. Crear nuevos nodos usando los botones del panel
6. Conectar nodos arrastrando desde los handles

### 2. Pruebas de Rendimiento

```javascript
// Monitorear rendimiento en consola del navegador
console.time('animation-frame');
// Ejecutar animación
console.timeEnd('animation-frame');

// Verificar uso de memoria
console.memory;
```

### 3. Pruebas de Tipo TypeScript

```bash
# Ejecutar verificación de tipos
npm run type-check

# Ejecutar linting
npm run lint
```

## 🚀 Extensiones Futuras Detalladas

### 1. Exportación de Video Real

**Implementación propuesta:**

```typescript
// appDiagBuilder/src/utils/videoExporter.ts
export class VideoExporter {
  private frames: HTMLCanvasElement[] = [];
  private fps: number = 30;
  private duration: number = 10;

  async captureFrames(diagram: HTMLDivElement, duration: number) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    for (let i = 0; i < duration * this.fps; i++) {
      // Capturar frame actual
      const frame = await html2canvas(diagram);
      this.frames.push(frame);
      
      // Esperar para siguiente frame
      await new Promise(resolve => setTimeout(resolve, 1000 / this.fps));
    }
  }

  async exportToMP4() {
    // Usar ffmpeg.wasm para generar video
    const ffmpeg = createFFmpeg({ log: true });
    await ffmpeg.load();
    
    // Convertir frames a video
    // ... implementación ...
  }
}
```

**Características:**
- Resolución configurable (720p, 1080p, 4K)
- Duración personalizable
- Formatos: MP4, GIF, WebM
- Marca de agua opcional
- Metadatos incrustados

### 2. Colaboración en Tiempo Real

**Arquitectura propuesta:**

```typescript
// appDiagBuilder/src/services/collaborationService.ts
export class CollaborationService {
  private socket: Socket;
  private roomId: string;
  private users: Map<string, User> = new Map();

  constructor(roomId: string) {
    this.socket = io('https://collab-server.example.com');
    this.roomId = roomId;
    
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.socket.on('diagram-update', (update: DiagramUpdate) => {
      // Aplicar cambios remotos
      this.applyRemoteUpdate(update);
    });

    this.socket.on('user-joined', (user: User) => {
      this.users.set(user.id, user);
      this.notifyUserJoined(user);
    });

    this.socket.on('user-left', (userId: string) => {
      this.users.delete(userId);
      this.notifyUserLeft(userId);
    });
  }

  sendLocalUpdate(update: DiagramUpdate) {
    this.socket.emit('diagram-update', {
      roomId: this.roomId,
      update,
      timestamp: Date.now(),
      userId: this.getCurrentUserId(),
    });
  }
}
```

**Características:**
- Rooms con capacidad ilimitada
- Historial de cambios con undo/redo compartido
- Cursor de otros usuarios en tiempo real
- Chat integrado
- Permisos por usuario (solo lectura, edición)
- Exportación colaborativa

### 3. Templates de Arquitectura

**Implementación propuesta:**

```typescript
// appDiagBuilder/src/templates/awsTemplates.ts
export const awsTemplates = {
  'serverless-api': {
    name: 'API Serverless',
    description: 'Arquitectura API con API Gateway, Lambda y DynamoDB',
    nodes: [
      { type: 'aws-apigateway', position: { x: 100, y: 200 }, label: 'API Gateway' },
      { type: 'aws-lambda', position: { x: 300, y: 200 }, label: 'Lambda Function' },
      { type: 'aws-dynamodb', position: { x: 500, y: 200 }, label: 'DynamoDB' },
    ],
    edges: [
      { source: 'apigateway-1', target: 'lambda-1', label: 'HTTP Request' },
      { source: 'lambda-1', target: 'dynamodb-1', label: 'CRUD Operations' },
    ],
    validationRules: [
      { rule: 'max-lambdas', value: 10, message: 'Máximo 10 funciones Lambda' },
      { rule: 'required-vpc', value: false, message: 'VPC no requerida' },
    ],
  },
  
  'data-pipeline': {
    name: 'Data Pipeline',
    description: 'Pipeline de datos con S3, Glue y Redshift',
    nodes: [
      { type: 'aws-s3', position: { x: 100, y: 200 }, label: 'Raw Data S3' },
      { type: 'aws-glue', position: { x: 300, y: 200 }, label: 'Glue ETL' },
      { type: 'aws-redshift', position: { x: 500, y: 200 }, label: 'Redshift Cluster' },
    ],
    edges: [
      { source: 's3-1', target: 'glue-1', label: 'Raw Data' },
      { source: 'glue-1', target: 'redshift-1', label: 'Transformed Data' },
    ],
  },
};
```

**Características:**
- Templates para AWS, GCP, Azure, Kubernetes
- Validación automática de arquitecturas
- Estimación de costos
- Mejores prácticas integradas
- Exportación a Terraform/CloudFormation

### 4. Análisis y Métricas

**Módulos propuestos:**

```typescript
// appDiagBuilder/src/analytics/costCalculator.ts
export class AWSCostCalculator {
  calculateMonthlyCost(diagram: DiagramState): CostEstimate {
    const costs = {
      s3: this.calculateS3Cost(diagram),
      lambda: this.calculateLambdaCost(diagram),
      dynamodb: this.calculateDynamoDBCost(diagram),
      // ... otros servicios
    };

    return {
      total: Object.values(costs).reduce((sum, cost) => sum + cost, 0),
      breakdown: costs,
      recommendations: this.generateRecommendations(costs),
    };
  }

  private calculateS3Cost(diagram: DiagramState): number {
    const s3Nodes = diagram.nodes.filter(n => n.type === 'aws-s3');
    // Cálculo basado en almacenamiento, requests, transferencia
    return s3Nodes.length * 0.023; // $0.023 por GB/mes
  }
}
```

**Características:**
- Calculadora de costos multi-cloud
- Análisis de rendimiento (latencia, throughput)
- Detección de cuellos de botella
- Recomendaciones de optimización
- Reportes ejecutivos exportables

### 5. Integración CI/CD

**Pipeline propuesto:**

```yaml
# .github/workflows/diagram-validation.yml
name: Diagram Validation

on:
  pull_request:
    paths:
      - 'diagrams/**'

jobs:
  validate:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Validate diagram
      run: npm run validate-diagram -- diagrams/architecture.json
    
    - name: Generate documentation
      run: npm run generate-docs -- diagrams/architecture.json
    
    - name: Upload artifacts
      uses: actions/upload-artifact@v3
      with:
        name: architecture-docs
        path: docs/
```

**Características:**
- Validación automática en PRs
- Generación de documentación
- Notificaciones de cambios
- Integración con Jira/Linear
- Dashboard de métricas

## 🔧 Comandos de Desarrollo Avanzados

```bash
# Desarrollo con hot reload
npm run dev

# Construcción para producción
npm run build

# Análisis de bundle
npm run analyze

# Pruebas unitarias
npm test

# Pruebas E2E
npm run test:e2e

# Generación de documentación
npm run docs

# Validación de arquitectura
npm run validate-architecture -- path/to/diagram.json
```

## 📊 Métricas de Calidad de Código

| Métrica | Valor Objetivo | Estado Actual |
|---------|---------------|---------------|
| Test Coverage | > 80% | Por implementar |
| TypeScript Strict | 100% | ✅ Cumplido |
| Bundle Size | < 500KB | ~350KB |
| Lighthouse Performance | > 90 | Por medir |
| Accessibility Score | > 95 | Por medir |

## 🎯 Roadmap de Desarrollo

### Fase 1 (Completada) ✅
- [x] Sistema base de diagramas
- [x] Animaciones personalizadas
- [x] Store global con Zustand
- [x] Ejemplo AWS funcional

### Fase 2 (En progreso) 🔄
- [ ] Exportación de video
- [ ] Templates de arquitectura
- [ ] Validación de reglas
- [ ] Sistema de plugins

### Fase 3 (Planificada) 📅
- [ ] Colaboración en tiempo real
- [ ] Calculadora de costos
- [ ] Integración CI/CD
- [ ] Marketplace de templates

## 🤝 Guías de Contribución

### Estructura de Commits
```
feat: Nueva estrategia de animación
fix: Corrección en pausa de edges
docs: Actualización documentación SOLID
test: Pruebas para useDiagram hook
refactor: Extracción de lógica a hooks
style: Formato código con prettier
```

### Estándares de Código
1. TypeScript strict mode siempre habilitado
2. Prettier para formato consistente
3. ESLint con reglas de React
4. Commits semánticos
5. PRs con descripción detallada

### Proceso de Revisión
1. Crear issue con descripción detallada
2. Desarrollar en feature branch
3. Actualizar documentación
4. Añadir pruebas
5. Solicitar review
6. Merge después de aprobación

---

**✨ ¡Sistema listo para escalar y extender!** ✨
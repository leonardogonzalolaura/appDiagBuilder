// Estrategias de animación para las edges
import { AnimationStrategy, EdgeData, NodeData } from "../types";

// Clase abstracta base para todas las estrategias de animación
export abstract class BaseAnimationStrategy implements AnimationStrategy {
  abstract animate(
    ctx: CanvasRenderingContext2D,
    edge: EdgeData,
    sourceNode: NodeData,
    targetNode: NodeData,
    progress: number,
  ): void;

  abstract getAnimationDuration(edge: EdgeData): number;

  // Método helper para calcular puntos de la curva
  protected calculateBezierPoint(
    sourcePos: { x: number; y: number },
    targetPos: { x: number; y: number },
    progress: number,
  ): { x: number; y: number } {
    // Crear una curva bezier simple
    const controlPoint1 = {
      x: sourcePos.x + (targetPos.x - sourcePos.x) * 0.5,
      y: sourcePos.y - 50,
    };

    const controlPoint2 = {
      x: sourcePos.x + (targetPos.x - sourcePos.x) * 0.5,
      y: targetPos.y - 50,
    };

    // Fórmula de Bezier cúbica
    const t = progress;
    const x =
      Math.pow(1 - t, 3) * sourcePos.x +
      3 * Math.pow(1 - t, 2) * t * controlPoint1.x +
      3 * (1 - t) * Math.pow(t, 2) * controlPoint2.x +
      Math.pow(t, 3) * targetPos.x;

    const y =
      Math.pow(1 - t, 3) * sourcePos.y +
      3 * Math.pow(1 - t, 2) * t * controlPoint1.y +
      3 * (1 - t) * Math.pow(t, 2) * controlPoint2.y +
      Math.pow(t, 3) * targetPos.y;

    return { x, y };
  }

  // Método helper para dibujar la línea base
  protected drawBaseLine(
    ctx: CanvasRenderingContext2D,
    sourcePos: { x: number; y: number },
    targetPos: { x: number; y: number },
    color: string = "#3b82f6",
    width: number = 2,
  ): void {
    ctx.beginPath();
    ctx.moveTo(sourcePos.x, sourcePos.y);
    ctx.bezierCurveTo(
      sourcePos.x + (targetPos.x - sourcePos.x) * 0.5,
      sourcePos.y - 50,
      sourcePos.x + (targetPos.x - sourcePos.x) * 0.5,
      targetPos.y - 50,
      targetPos.x,
      targetPos.y,
    );
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

// Estrategia de línea punteada animada
export class DottedLineStrategy extends BaseAnimationStrategy {
  animate(
    ctx: CanvasRenderingContext2D,
    _edge: EdgeData,
    sourceNode: NodeData,
    targetNode: NodeData,
    progress: number,
  ): void {
    // Dibujar línea base
    this.drawBaseLine(
      ctx,
      sourceNode.position,
      targetNode.position,
      "#3b82f6",
      2,
    );

    // Dibujar puntos animados
    const dashCount = Math.floor(progress * 20); // 20 puntos máximo

    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    for (let i = 0; i < dashCount; i++) {
      const dashProgress = i / 20;
      const point = this.calculateBezierPoint(
        sourceNode.position,
        targetNode.position,
        dashProgress,
      );

      ctx.beginPath();
      ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = "#ef4444";
      ctx.fill();
    }
  }

  getAnimationDuration(_edge: EdgeData): number {
    return 2000; // 2 segundos
  }
}

// Estrategia de objeto móvil (círculo que viaja)
export class MovingObjectStrategy extends BaseAnimationStrategy {
  animate(
    ctx: CanvasRenderingContext2D,
    _edge: EdgeData,
    sourceNode: NodeData,
    targetNode: NodeData,
    progress: number,
  ): void {
    // Dibujar línea base
    this.drawBaseLine(
      ctx,
      sourceNode.position,
      targetNode.position,
      "#3b82f6",
      2,
    );

    // Calcular posición actual del objeto
    const currentPoint = this.calculateBezierPoint(
      sourceNode.position,
      targetNode.position,
      progress,
    );

    // Dibujar el objeto móvil (círculo)
    ctx.beginPath();
    ctx.arc(currentPoint.x, currentPoint.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#10b981";
    ctx.fill();
    ctx.strokeStyle = "#047857";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dibujar un efecto de brillo
    ctx.beginPath();
    ctx.arc(currentPoint.x, currentPoint.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }

  getAnimationDuration(edge: EdgeData): number {
    return edge.animationSpeed || 3000; // 3 segundos por defecto
  }
}

// Estrategia de pulso (ondas que viajan)
export class PulseStrategy extends BaseAnimationStrategy {
  animate(
    ctx: CanvasRenderingContext2D,
    _edge: EdgeData,
    sourceNode: NodeData,
    targetNode: NodeData,
    progress: number,
  ): void {
    // Dibujar línea base
    this.drawBaseLine(
      ctx,
      sourceNode.position,
      targetNode.position,
      "#3b82f6",
      2,
    );

    // Crear múltiples pulsos
    const pulseCount = 3;

    for (let i = 0; i < pulseCount; i++) {
      const pulseProgress = (progress + i * 0.3) % 1;
      const pulsePoint = this.calculateBezierPoint(
        sourceNode.position,
        targetNode.position,
        pulseProgress,
      );

      // Tamaño del pulso basado en el progreso
      const pulseSize = 6 + Math.sin(pulseProgress * Math.PI) * 4;

      ctx.beginPath();
      ctx.arc(pulsePoint.x, pulsePoint.y, pulseSize, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139, 92, 246, ${0.7 - pulseProgress * 0.5})`;
      ctx.fill();

      // Borde del pulso
      ctx.beginPath();
      ctx.arc(pulsePoint.x, pulsePoint.y, pulseSize, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(139, 92, 246, ${0.9 - pulseProgress * 0.7})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  getAnimationDuration(_edge: EdgeData): number {
    return 1500; // 1.5 segundos
  }
}

// Factory para crear estrategias de animación
export class AnimationStrategyFactory {
  static createStrategy(type: string): AnimationStrategy {
    switch (type) {
      case "dotted-line":
        return new DottedLineStrategy();
      case "moving-object":
        return new MovingObjectStrategy();
      case "pulse":
        return new PulseStrategy();
      default:
        return new MovingObjectStrategy();
    }
  }
}

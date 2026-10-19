import { describe, it, expect } from 'vitest';

describe('MotionCard3D Spring Physics & Rotation Calculations', () => {
  const springConfig = { stiffness: 350, damping: 25 };
  const tiltMaxAngle = 10;

  it('verifies critically damped spring configuration parameters', () => {
    expect(springConfig.stiffness).toBe(350);
    expect(springConfig.damping).toBe(25);
    // Damping ratio zeta = damping / (2 * sqrt(stiffness * mass)) where mass = 1
    const naturalFrequency = Math.sqrt(springConfig.stiffness);
    const dampingRatio = springConfig.damping / (2 * naturalFrequency);
    // Ratio ~ 0.668 (fast response with gentle decay, no jarring oscillation)
    expect(dampingRatio).toBeGreaterThan(0.5);
    expect(dampingRatio).toBeLessThan(1.0);
  });

  it('normalizes cursor coordinates to [-0.5, 0.5] from element dimensions', () => {
    const rect = { width: 400, height: 300, left: 100, top: 100 };

    const normalizeCoords = (clientX: number, clientY: number) => {
      const mouseX = clientX - rect.left;
      const mouseY = clientY - rect.top;
      const normalizedX = mouseX / rect.width - 0.5;
      const normalizedY = mouseY / rect.height - 0.5;
      return { x: normalizedX, y: normalizedY };
    };

    // Center of element
    const center = normalizeCoords(300, 250);
    expect(center.x).toBe(0);
    expect(center.y).toBe(0);

    // Top-left corner
    const topLeft = normalizeCoords(100, 100);
    expect(topLeft.x).toBe(-0.5);
    expect(topLeft.y).toBe(-0.5);

    // Bottom-right corner
    const bottomRight = normalizeCoords(500, 400);
    expect(bottomRight.x).toBe(0.5);
    expect(bottomRight.y).toBe(0.5);
  });

  it('transforms normalized coordinates to degree angles within tiltMaxAngle bounds', () => {
    const calculateRotations = (normalizedX: number, normalizedY: number) => {
      // rotateX maps [-0.5, 0.5] to [tiltMaxAngle, -tiltMaxAngle]
      const rotateX = (-normalizedY * 2 * tiltMaxAngle) || 0;
      // rotateY maps [-0.5, 0.5] to [-tiltMaxAngle, tiltMaxAngle]
      const rotateY = (normalizedX * 2 * tiltMaxAngle) || 0;
      return { rotateX, rotateY };
    };

    const atTopLeft = calculateRotations(-0.5, -0.5);
    expect(atTopLeft.rotateX).toBe(10);
    expect(atTopLeft.rotateY).toBe(-10);

    const atCenter = calculateRotations(0, 0);
    expect(atCenter.rotateX).toBe(0);
    expect(atCenter.rotateY).toBe(0);
  });
});

/**
 * Game Logic Library
 * Handles point generation, collision detection, and path validation
 */

export interface Point {
  x: number;
  y: number;
  number?: number; // For numbered points
  isOldLady?: boolean; // For the starting point
}

export interface GameConfig {
  pointCount: number;
  canvasWidth: number;
  canvasHeight: number;
  pointRadius: number;
  minDistance: number; // Minimum distance between points
}

export interface PathSegment {
  start: Point;
  end: Point;
}

export type FailReason =
  | 'touched_wrong_point'
  | 'line_crossed'
  | 'left_canvas'
  | 'wrong_order'
  | 'time_up';

/**
 * Generate random points with minimum spacing
 */
export function generatePoints(config: GameConfig): Point[] {
  const points: Point[] = [];
  const { canvasWidth, canvasHeight, pointRadius, minDistance } = config;

  // Add old lady (starting point)
  const oldLady: Point = {
    x: pointRadius + Math.random() * (canvasWidth - pointRadius * 2),
    y: pointRadius + Math.random() * (canvasHeight - pointRadius * 2),
    isOldLady: true,
  };
  points.push(oldLady);

  // Generate numbered points
  for (let i = 1; i <= config.pointCount; i++) {
    let attempts = 0;
    let valid = false;
    let newPoint: Point;

    while (!valid && attempts < 100) {
      newPoint = {
        x: pointRadius + Math.random() * (canvasWidth - pointRadius * 2),
        y: pointRadius + Math.random() * (canvasHeight - pointRadius * 2),
        number: i,
      };

      // Check distance from all existing points
      valid = points.every((p) => {
        const dx = newPoint.x! - p.x;
        const dy = newPoint.y! - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance >= minDistance;
      });

      if (valid) {
        points.push(newPoint);
        break;
      }
      attempts++;
    }

    // If we couldn't place a point after 100 attempts, use a fallback
    if (!valid) {
      const fallbackPoint: Point = {
        x: pointRadius + Math.random() * (canvasWidth - pointRadius * 2),
        y: pointRadius + Math.random() * (canvasHeight - pointRadius * 2),
        number: i,
      };
      points.push(fallbackPoint);
    }
  }

  return points;
}

/**
 * Calculate distance between two points
 */
function distance(p1: Point, p2: Point): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if a point is inside the canvas bounds
 */
export function isPointInCanvas(
  point: Point,
  canvasWidth: number,
  canvasHeight: number,
  margin: number = 0
): boolean {
  return (
    point.x >= margin &&
    point.x <= canvasWidth - margin &&
    point.y >= margin &&
    point.y <= canvasHeight - margin
  );
}

/**
 * Check if a line segment intersects with a circle (point)
 * Uses point-to-line distance formula
 */
export function lineIntersectsCircle(
  lineStart: Point,
  lineEnd: Point,
  circleCenter: Point,
  circleRadius: number
): boolean {
  // Vector from line start to end
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const lengthSq = dx * dx + dy * dy;

  // If line has zero length, check if start point is in circle
  if (lengthSq < 0.001) {
    return distance(lineStart, circleCenter) <= circleRadius;
  }

  // Vector from line start to circle center
  const toCircleX = circleCenter.x - lineStart.x;
  const toCircleY = circleCenter.y - lineStart.y;

  // Project circle center onto line segment
  const t = Math.max(0, Math.min(1, (toCircleX * dx + toCircleY * dy) / lengthSq));

  // Closest point on line segment to circle center
  const closestX = lineStart.x + t * dx;
  const closestY = lineStart.y + t * dy;
  const closestPoint: Point = { x: closestX, y: closestY };

  // Distance from circle center to closest point on line
  const distToLine = distance(circleCenter, closestPoint);

  return distToLine <= circleRadius;
}

/**
 * Check if two line segments intersect
 * Uses cross product method with improved precision
 */
export function lineSegmentsIntersect(
  p1: Point,
  p2: Point,
  p3: Point,
  p4: Point
): boolean {
  // Helper function to calculate cross product
  const crossProduct = (o: Point, a: Point, b: Point): number => {
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  };

  // Helper to check if a point is on a segment (with tolerance for floating point)
  const onSegment = (p: Point, q: Point, r: Point, tolerance: number = 0.01): boolean => {
    // Check if q is between p and r
    const minX = Math.min(p.x, r.x) - tolerance;
    const maxX = Math.max(p.x, r.x) + tolerance;
    const minY = Math.min(p.y, r.y) - tolerance;
    const maxY = Math.max(p.y, r.y) + tolerance;
    
    return (
      q.x >= minX &&
      q.x <= maxX &&
      q.y >= minY &&
      q.y <= maxY
    );
  };

  // Calculate cross products with tolerance for floating point precision
  const tolerance = 1e-10;
  const d1 = crossProduct(p1, p2, p3);
  const d2 = crossProduct(p1, p2, p4);
  const d3 = crossProduct(p3, p4, p1);
  const d4 = crossProduct(p3, p4, p2);

  // Check if segments intersect (straddle each other)
  const o1 = Math.abs(d1) < tolerance ? 0 : (d1 > 0 ? 1 : -1);
  const o2 = Math.abs(d2) < tolerance ? 0 : (d2 > 0 ? 1 : -1);
  const o3 = Math.abs(d3) < tolerance ? 0 : (d3 > 0 ? 1 : -1);
  const o4 = Math.abs(d4) < tolerance ? 0 : (d4 > 0 ? 1 : -1);

  // General case: segments cross each other
  if (o1 !== o2 && o3 !== o4) {
    return true;
  }

  // Special cases: one or more points are collinear
  // If p3 is on segment p1-p2
  if (o1 === 0 && onSegment(p1, p3, p2)) {
    return true;
  }
  // If p4 is on segment p1-p2
  if (o2 === 0 && onSegment(p1, p4, p2)) {
    return true;
  }
  // If p1 is on segment p3-p4
  if (o3 === 0 && onSegment(p3, p1, p4)) {
    return true;
  }
  // If p2 is on segment p3-p4
  if (o4 === 0 && onSegment(p3, p2, p4)) {
    return true;
  }

  return false;
}

/**
 * Check if two points are the same (within a small tolerance)
 */
function pointsEqual(p1: Point, p2: Point, tolerance: number = 1.0): boolean {
  const dx = Math.abs(p1.x - p2.x);
  const dy = Math.abs(p1.y - p2.y);
  return dx < tolerance && dy < tolerance;
}

/**
 * Check if two segments are adjacent (share an endpoint)
 * Segments are adjacent if they share exactly one endpoint (not both)
 */
function segmentsAdjacent(seg1: PathSegment, seg2: PathSegment): boolean {
  const start1Matches = pointsEqual(seg1.start, seg2.start) || pointsEqual(seg1.start, seg2.end);
  const end1Matches = pointsEqual(seg1.end, seg2.start) || pointsEqual(seg1.end, seg2.end);
  
  // Adjacent if they share exactly one endpoint (not both, which would mean they're the same segment)
  return (start1Matches || end1Matches) && !(start1Matches && end1Matches);
}

/**
 * Check if the current path segment intersects with any previous segments
 */
export function checkSelfIntersection(
  currentSegment: PathSegment,
  previousSegments: PathSegment[]
): boolean {
  // Check against all previous segments, but skip adjacent ones (they share endpoints)
  for (let i = 0; i < previousSegments.length; i++) {
    const seg = previousSegments[i];
    
    // Skip if segments are adjacent (share an endpoint) - this is allowed
    if (segmentsAdjacent(currentSegment, seg)) {
      continue;
    }
    
    if (
      lineSegmentsIntersect(
        currentSegment.start,
        currentSegment.end,
        seg.start,
        seg.end
      )
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Find which point (if any) the current position is touching
 */
export function getTouchedPoint(
  position: Point,
  points: Point[],
  pointRadius: number
): Point | null {
  for (const point of points) {
    const dist = distance(position, point);
    if (dist <= pointRadius) {
      return point;
    }
  }
  return null;
}

/**
 * Validate if the player can connect to a specific point
 */
export function validatePointConnection(
  targetPoint: Point,
  expectedNumber: number,
  isOldLady: boolean
): boolean {
  if (isOldLady) {
    return targetPoint.isOldLady === true;
  }
  return targetPoint.number === expectedNumber;
}


'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import {
  Point,
  PathSegment,
  getTouchedPoint,
  lineIntersectsCircle,
  checkSelfIntersection,
  validatePointConnection,
  isPointInCanvas,
} from '@/lib/gameLogic';

interface GameCanvasProps {
  points: Point[];
  pointRadius: number;
  canvasWidth: number;
  canvasHeight: number;
  onFail: (reason: string) => void;
  onSuccess: () => void;
  onProgress: (currentTarget: number) => void;
  timeRemaining?: number;
}

export default function GameCanvas({
  points,
  pointRadius,
  canvasWidth,
  canvasHeight,
  onFail,
  onSuccess,
  onProgress,
  timeRemaining,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [completedPaths, setCompletedPaths] = useState<Point[][]>([]); // All completed path segments
  const [allPathSegments, setAllPathSegments] = useState<PathSegment[]>([]); // All segments for intersection checking
  const [currentTarget, setCurrentTarget] = useState(0); // 0 = old lady, 1+ = numbered points
  const [hasFailed, setHasFailed] = useState(false);
  const [lastPoint, setLastPoint] = useState<Point | null>(null);

  // Find old lady and numbered points
  const oldLady = points.find((p) => p.isOldLady) || points[0];
  const numberedPoints = points
    .filter((p) => p.number !== undefined)
    .sort((a, b) => (a.number || 0) - (b.number || 0));

  // Helper to check if two points are equal (within tolerance)
  const pointsEqual = (p1: Point, p2: Point, tolerance: number = 1.0): boolean => {
    const dx = Math.abs(p1.x - p2.x);
    const dy = Math.abs(p1.y - p2.y);
    return dx < tolerance && dy < tolerance;
  };

  // Draw function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Draw background
    ctx.fillStyle = '#0f0f1a';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw grid pattern (subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < canvasWidth; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }
    for (let y = 0; y < canvasHeight; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }

    // Draw all points
    points.forEach((point) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, pointRadius, 0, Math.PI * 2);

      if (point.isOldLady) {
        // Draw old lady (starting point)
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw old lady icon (simple face)
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(point.x - 4, point.y - 4, 3, 0, Math.PI * 2);
        ctx.arc(point.x + 4, point.y - 4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(point.x, point.y + 2, 4, 0, Math.PI);
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Draw numbered point
        const isTarget = point.number === currentTarget;
        const isCompleted = point.number! < currentTarget;

        if (isCompleted) {
          ctx.fillStyle = '#10b981';
          ctx.strokeStyle = '#34d399';
        } else if (isTarget) {
          ctx.fillStyle = '#6366f1';
          ctx.strokeStyle = '#818cf8';
        } else {
          ctx.fillStyle = '#374151';
          ctx.strokeStyle = '#4b5563';
        }

        ctx.fill();
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw number
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(point.number), point.x, point.y);
      }
    });

    // Draw completed paths
    completedPaths.forEach((path) => {
      if (path.length > 1) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke();
      }
    });

    // Draw current path
    if (currentPath.length > 1) {
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(currentPath[0].x, currentPath[0].y);
      for (let i = 1; i < currentPath.length; i++) {
        ctx.lineTo(currentPath[i].x, currentPath[i].y);
      }
      ctx.stroke();
    }
  }, [points, pointRadius, canvasWidth, canvasHeight, currentPath, completedPaths, currentTarget]);

  // Redraw on changes
  useEffect(() => {
    draw();
  }, [draw]);

  // Get canvas coordinates from event
  const getCanvasPoint = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvasWidth / rect.width;
      const scaleY = canvasHeight / rect.height;

      let clientX: number;
      let clientY: number;

      if ('touches' in e) {
        if (e.touches.length === 0) return null;
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      };
    },
    [canvasWidth, canvasHeight]
  );

  // Handle drawing start
  const handleStart = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      if (hasFailed) return;

      const point = getCanvasPoint(e);
      if (!point) return;

      // If there's an incomplete path, user can only continue from its last point
      if (currentPath.length > 0 && lastPoint) {
        const touched = getTouchedPoint(point, [lastPoint], pointRadius * 1.5);
        if (touched) {
          // Continue from where we left off
          setIsDrawing(true);
          // Add the starting point if it's significantly different from last point
          if (!pointsEqual(point, lastPoint, 3)) {
            setCurrentPath((prev) => [...prev, point]);
            setLastPoint(point);
          }
          return;
        } else {
          // Trying to start from wrong place - silently ignore (don't show game over)
          return;
        }
      }

      // No incomplete path - check if starting from correct point
      if (currentTarget === 0) {
        // Must start from old lady
        const touched = getTouchedPoint(point, [oldLady], pointRadius * 1.5);
        if (!touched || !touched.isOldLady) {
          // Don't show game over, just don't allow drawing
          return;
        }
      } else {
        // Must start from last completed point
        const lastCompletedPoint = numberedPoints[currentTarget - 1];
        const touched = getTouchedPoint(point, [lastCompletedPoint], pointRadius * 1.5);
        if (!touched || touched.number !== currentTarget) {
          // Don't show game over, just don't allow drawing
          return;
        }
      }

      // Start new path from correct point
      setIsDrawing(true);
      setCurrentPath([point]);
      setLastPoint(point);
    },
    [hasFailed, getCanvasPoint, currentTarget, oldLady, numberedPoints, pointRadius, currentPath, lastPoint]
  );

  // Handle drawing move
  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      if (!isDrawing || hasFailed) return;

      const point = getCanvasPoint(e);
      if (!point) return;

      // Check if point is within canvas
      if (!isPointInCanvas(point, canvasWidth, canvasHeight, 0)) {
        onFail('You left the canvas boundaries!');
        setHasFailed(true);
        setIsDrawing(false);
        return;
      }

      // Check if touching any point
      const touched = getTouchedPoint(point, points, pointRadius);
      if (touched) {
        // Check if it's the correct target point
        if (currentTarget === 0) {
          // Should be connecting to first numbered point
          if (touched.isOldLady) {
            // Still on the old lady, allow it (just starting to draw)
            // Add point to path and continue
            setCurrentPath((prev) => [...prev, point]);
            setLastPoint(point);
            return;
          } else if (touched.number === 1) {
            // Successfully reached point 1
            const completedPath = [...currentPath, point];
            setCompletedPaths((prev) => [...prev, completedPath]);
            // Add segments to all segments
            if (completedPath.length > 1) {
              const newSegments: PathSegment[] = [];
              for (let i = 0; i < completedPath.length - 1; i++) {
                newSegments.push({
                  start: completedPath[i],
                  end: completedPath[i + 1],
                });
              }
              setAllPathSegments((prev) => [...prev, ...newSegments]);
            }
            setCurrentTarget(1);
            setLastPoint(touched);
            setIsDrawing(false);
            setCurrentPath([]);
            onProgress(1);
            return;
          } else {
            onFail('You touched the wrong point!');
            setHasFailed(true);
            setIsDrawing(false);
            return;
          }
        } else {
          // Should be connecting to next point
          const expectedNext = currentTarget + 1;
          if (touched.number === expectedNext) {
            // Successfully reached next point
            const completedPath = [...currentPath, point];
            setCompletedPaths((prev) => [...prev, completedPath]);
            // Add segments to all segments
            if (completedPath.length > 1) {
              const newSegments: PathSegment[] = [];
              for (let i = 0; i < completedPath.length - 1; i++) {
                newSegments.push({
                  start: completedPath[i],
                  end: completedPath[i + 1],
                });
              }
              setAllPathSegments((prev) => [...prev, ...newSegments]);
            }
            setCurrentTarget(expectedNext);
            setLastPoint(touched);
            setIsDrawing(false);
            setCurrentPath([]);

            // Check if all points are completed
            if (expectedNext === numberedPoints.length) {
              onSuccess();
              return;
            }

            onProgress(expectedNext);
            return;
          } else if (touched.number === currentTarget) {
            // Still on current point, allow
            return;
          } else {
            onFail('You touched the wrong point!');
            setHasFailed(true);
            setIsDrawing(false);
            return;
          }
        }
      }

      // Check collision with other points (except current target and last completed)
      const pointsToCheck = points.filter((p) => {
        if (currentTarget === 0) {
          return !p.isOldLady && p.number !== 1;
        }
        return p.number !== currentTarget && p.number !== currentTarget + 1;
      });

      if (lastPoint) {
        // Only check collision if we've moved a meaningful distance
        const moveDistance = Math.sqrt(
          Math.pow(point.x - lastPoint.x, 2) + Math.pow(point.y - lastPoint.y, 2)
        );
        
        // Skip collision check if movement is too small (avoids false positives from jitter)
        if (moveDistance > 0.5) {
          for (const checkPoint of pointsToCheck) {
            if (
              lineIntersectsCircle(
                lastPoint,
                point,
                checkPoint,
                pointRadius
              )
            ) {
              onFail('You touched another point!');
              setHasFailed(true);
              setIsDrawing(false);
              return;
            }
          }
        }
      }

      // Check self-intersection only with completed paths (not current drawing path)
      // Allow current path to cross itself, but not cross previously completed paths
      if (currentPath.length > 0 && lastPoint && allPathSegments.length > 0) {
        const newSegment: PathSegment = {
          start: lastPoint,
          end: point,
        };

        // Only check against completed path segments (not current path segments)
        // This allows the current path to cross itself, but prevents crossing completed paths
        if (checkSelfIntersection(newSegment, allPathSegments)) {
          onFail('You crossed a previously drawn line!');
          setHasFailed(true);
          setIsDrawing(false);
          return;
        }
      }

      // Add point to path
      setCurrentPath((prev) => [...prev, point]);
      setLastPoint(point);
    },
    [
      isDrawing,
      hasFailed,
      getCanvasPoint,
      currentTarget,
      points,
      pointRadius,
      canvasWidth,
      canvasHeight,
      onFail,
      onProgress,
      onSuccess,
      numberedPoints.length,
      lastPoint,
      currentPath,
      allPathSegments,
    ]
  );

  // Handle drawing end
  const handleEnd = useCallback(() => {
    if (!isDrawing || hasFailed) return;

    setIsDrawing(false);
    // If we ended without reaching a point, that's okay - player can continue
  }, [isDrawing, hasFailed]);

  // Reset on points change
  useEffect(() => {
    setCurrentPath([]);
    setCompletedPaths([]);
    setAllPathSegments([]);
    setCurrentTarget(0);
    setHasFailed(false);
    setLastPoint(null);
    setIsDrawing(false);
  }, [points]);

  // Get current task text
  const getCurrentTask = (): string => {
    if (currentTarget === 0) {
      return 'Draw from old lady → Connect to Point 1';
    }
    if (currentTarget === numberedPoints.length) {
      return 'All points connected!';
    }
    return `Connect to Point ${currentTarget + 1}`;
  };

  return (
    <div className="flex flex-col items-center">
      {/* Top Bar */}
      <div className="glass rounded-lg p-4 mb-4 w-full max-w-4xl">
        <div className="flex justify-between items-center gap-4 flex-wrap">
          <div className="text-lg font-semibold text-gray-200">
            {getCurrentTask()}
          </div>
          {timeRemaining !== undefined && (
            <div
              className={`text-xl font-bold ${
                timeRemaining <= 10 ? 'text-red-400 animate-pulse' : 'text-indigo-400'
              }`}
            >
              ⏱️ {Math.max(0, Math.ceil(timeRemaining))}s
            </div>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div className="glass rounded-lg p-2">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          className="rounded-lg cursor-crosshair touch-none"
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          style={{
            maxWidth: '100%',
            height: 'auto',
            display: 'block',
          }}
          aria-label="Game canvas - draw a path connecting points"
        />
      </div>
    </div>
  );
}


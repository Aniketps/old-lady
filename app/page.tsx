'use client';

import { useState, useEffect, useCallback } from 'react';
import StartScreen, { GameSettings } from '@/components/StartScreen';
import GameCanvas from '@/components/GameCanvas';
import ResultModal from '@/components/ResultModal';
import { generatePoints, GameConfig, Point } from '@/lib/gameLogic';

type GameState = 'menu' | 'playing' | 'result';

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [settings, setSettings] = useState<GameSettings | null>(null);
  const [points, setPoints] = useState<Point[]>([]);
  const [failReason, setFailReason] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | undefined>();
  const [currentTarget, setCurrentTarget] = useState(0);

  // Canvas dimensions
  const canvasWidth = 1000;
  const canvasHeight = 700;
  const pointRadius = 20;
  const minDistance = 80;

  // Handle game fail
  const handleFail = useCallback((reason: string) => {
    setFailReason(reason);
    setIsSuccess(false);
    setGameState('result');
  }, []);

  // Initialize game
  const initializeGame = useCallback(
    (gameSettings: GameSettings) => {
      const config: GameConfig = {
        pointCount: gameSettings.pointCount,
        canvasWidth,
        canvasHeight,
        pointRadius,
        minDistance,
      };

      const newPoints = generatePoints(config);
      setPoints(newPoints);
      setSettings(gameSettings);
      setGameState('playing');
      setFailReason('');
      setIsSuccess(false);
      setCurrentTarget(0);

      if (gameSettings.mode === 'timed' && gameSettings.timeLimit) {
        setTimeRemaining(gameSettings.timeLimit);
      } else {
        setTimeRemaining(undefined);
      }
    },
    [canvasWidth, canvasHeight, pointRadius, minDistance]
  );

  // Timer effect
  useEffect(() => {
    if (gameState !== 'playing' || timeRemaining === undefined) return;

    if (timeRemaining <= 0) {
      handleFail('Time is up!');
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === undefined || prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [gameState, timeRemaining, handleFail]);

  // Handle game start
  const handleStart = useCallback((gameSettings: GameSettings) => {
    initializeGame(gameSettings);
  }, [initializeGame]);

  // Handle game success
  const handleSuccess = useCallback(() => {
    setIsSuccess(true);
    setGameState('result');
  }, []);

  // Handle progress update
  const handleProgress = useCallback((target: number) => {
    setCurrentTarget(target);
  }, []);

  // Handle restart
  const handleRestart = useCallback(() => {
    if (settings) {
      initializeGame(settings);
    }
  }, [settings, initializeGame]);

  // Handle back to menu
  const handleBackToMenu = useCallback(() => {
    setGameState('menu');
    setSettings(null);
    setPoints([]);
    setTimeRemaining(undefined);
  }, []);

  return (
    <main className="min-h-screen">
      {gameState === 'menu' && <StartScreen onStart={handleStart} />}
      {gameState === 'playing' && points.length > 0 && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <GameCanvas
            points={points}
            pointRadius={pointRadius}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            onFail={handleFail}
            onSuccess={handleSuccess}
            onProgress={handleProgress}
            timeRemaining={timeRemaining}
          />
        </div>
      )}
      <ResultModal
        isOpen={gameState === 'result'}
        isSuccess={isSuccess}
        reason={failReason}
        onRestart={handleRestart}
        onBackToMenu={handleBackToMenu}
      />
    </main>
  );
}


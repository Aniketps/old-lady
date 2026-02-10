'use client';

import { useState } from 'react';

export interface GameSettings {
  pointCount: number;
  mode: 'untimed' | 'timed';
  timeLimit?: number;
}

interface StartScreenProps {
  onStart: (settings: GameSettings) => void;
}

export default function StartScreen({ onStart }: StartScreenProps) {
  const [pointCount, setPointCount] = useState(10);
  const [mode, setMode] = useState<'untimed' | 'timed'>('untimed');
  const [timeLimit, setTimeLimit] = useState<number>(60);

  const handleStart = () => {
    onStart({
      pointCount,
      mode,
      timeLimit: mode === 'timed' ? timeLimit : undefined,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass rounded-2xl p-8 md:p-12 max-w-2xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Old Lady Path Game
          </h1>
          <p className="text-lg text-gray-300">
            Draw a continuous path connecting the old lady to numbered points in
            order. Precision is key!
          </p>
        </div>

        <div className="space-y-6">
          {/* Points Count Selector */}
          <div>
            <label
              htmlFor="pointCount"
              className="block text-sm font-medium mb-3 text-gray-300"
            >
              Number of Points: <span className="text-indigo-400">{pointCount}</span>
            </label>
            <input
              id="pointCount"
              type="range"
              min="5"
              max="50"
              value={pointCount}
              onChange={(e) => setPointCount(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>5</span>
              <span>50</span>
            </div>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="block text-sm font-medium mb-3 text-gray-300">
              Game Mode
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setMode('untimed')}
                className={`glass rounded-lg p-4 text-center transition-all ${
                  mode === 'untimed'
                    ? 'ring-2 ring-indigo-500 bg-indigo-500/20'
                    : 'hover:bg-white/10'
                }`}
                aria-pressed={mode === 'untimed'}
              >
                <div className="text-2xl mb-2">∞</div>
                <div className="font-medium">Untimed</div>
                <div className="text-xs text-gray-400 mt-1">
                  Take your time
                </div>
              </button>
              <button
                onClick={() => setMode('timed')}
                className={`glass rounded-lg p-4 text-center transition-all ${
                  mode === 'timed'
                    ? 'ring-2 ring-indigo-500 bg-indigo-500/20'
                    : 'hover:bg-white/10'
                }`}
                aria-pressed={mode === 'timed'}
              >
                <div className="text-2xl mb-2">⏱️</div>
                <div className="font-medium">Timed</div>
                <div className="text-xs text-gray-400 mt-1">
                  Race against time
                </div>
              </button>
            </div>
          </div>

          {/* Time Limit Selector (only for timed mode) */}
          {mode === 'timed' && (
            <div className="animate-fadeIn">
              <label
                htmlFor="timeLimit"
                className="block text-sm font-medium mb-3 text-gray-300"
              >
                Time Limit: <span className="text-indigo-400">{timeLimit}s</span>
              </label>
              <div className="flex gap-2">
                {[30, 60, 120].map((time) => (
                  <button
                    key={time}
                    onClick={() => setTimeLimit(time)}
                    className={`flex-1 glass rounded-lg p-3 text-center transition-all ${
                      timeLimit === time
                        ? 'ring-2 ring-indigo-500 bg-indigo-500/20'
                        : 'hover:bg-white/10'
                    }`}
                    aria-pressed={timeLimit === time}
                  >
                    {time}s
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Start Button */}
          <button
            onClick={handleStart}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold py-4 px-8 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-indigo-500/50"
          >
            Start Game
          </button>
        </div>

        {/* Game Rules */}
        <div className="mt-8 pt-8 border-t border-white/10">
          <h2 className="text-lg font-semibold mb-3 text-gray-300">Rules</h2>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                Draw a continuous line from the old lady to points 1, 2, 3...
                in order
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Do not touch any other point</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Do not cross your own line</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Stay within the canvas boundaries</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}


'use client';

interface ResultModalProps {
  isOpen: boolean;
  isSuccess: boolean;
  reason?: string;
  onRestart: () => void;
  onBackToMenu: () => void;
}

export default function ResultModal({
  isOpen,
  isSuccess,
  reason,
  onRestart,
  onBackToMenu,
}: ResultModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="glass rounded-2xl p-8 md:p-12 max-w-md w-full transform transition-all">
        <div className="text-center">
          {isSuccess ? (
            <>
              <div className="text-6xl mb-4 animate-bounce">🎉</div>
              <h2 className="text-3xl font-bold mb-2 text-green-400">
                Success!
              </h2>
              <p className="text-gray-300 mb-6">
                You successfully connected all points!
              </p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">😞</div>
              <h2 className="text-3xl font-bold mb-2 text-red-400">
                Game Over
              </h2>
              <p className="text-gray-300 mb-2">{reason || 'You failed!'}</p>
              <p className="text-sm text-gray-400 mb-6">
                Try again to improve your precision!
              </p>
            </>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onRestart}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95"
            >
              Try Again
            </button>
            <button
              onClick={onBackToMenu}
              className="flex-1 glass hover:bg-white/10 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


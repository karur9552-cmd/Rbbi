import React, { useState, useEffect, useCallback } from 'react';
import { Delete, Lock, ShieldCheck } from 'lucide-react';

interface PinLockScreenProps {
  onUnlock: () => void;
}

const CORRECT_PIN = '998877';

export function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= 6 || success) return;

      const newPin = pin + digit;
      setPin(newPin);
      setError(false);

      if (newPin.length === 6) {
        if (newPin === CORRECT_PIN) {
          setSuccess(true);
          setTimeout(() => {
            onUnlock();
          }, 350);
        } else {
          setError(true);
          setShake(true);
          setTimeout(() => {
            setShake(false);
            setPin('');
          }, 600);
        }
      }
    },
    [pin, success, onUnlock]
  );

  const handleDelete = useCallback(() => {
    if (success) return;
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  }, [success]);

  // Support physical keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleDelete]);

  const keypadRows = [
    [
      { digit: '1', letters: '' },
      { digit: '2', letters: 'ABC' },
      { digit: '3', letters: 'DEF' },
    ],
    [
      { digit: '4', letters: 'GHI' },
      { digit: '5', letters: 'JKL' },
      { digit: '6', letters: 'MNO' },
    ],
    [
      { digit: '7', letters: 'PQRS' },
      { digit: '8', letters: 'TUV' },
      { digit: '9', letters: 'WXYZ' },
    ],
  ];

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-white text-neutral-800 p-6 select-none animate-fadeIn font-sans">
      {/* Top Section */}
      <div className="w-full flex flex-col items-center pt-8 sm:pt-12">
        {/* Gmail Logo */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 mb-4 rounded-2xl flex items-center justify-center shadow-xs">
          <img
            src="/icon-192x192.png"
            alt="Gmail"
            className="w-full h-full object-contain"
          />
        </div>

        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
          Gmail App Lock
        </h1>
        <p className="text-sm text-neutral-500 mt-1.5 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-neutral-400" />
          <span>Enter 6-digit PIN to open Gmail</span>
        </p>

        {/* 6 PIN Indicator Dots */}
        <div
          className={`flex items-center gap-4 mt-8 transition-transform duration-200 ${
            shake ? 'animate-shake' : ''
          }`}
        >
          {[0, 1, 2, 3, 4, 5].map((index) => {
            const isFilled = pin.length > index;
            return (
              <div
                key={index}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all duration-200 ${
                  success
                    ? 'bg-emerald-500 scale-110 shadow-sm shadow-emerald-200'
                    : error
                    ? 'bg-red-500 scale-105'
                    : isFilled
                    ? 'bg-[#0b57d0] scale-110 shadow-sm shadow-blue-200'
                    : 'border-2 border-neutral-300 bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {/* Status Message */}
        <div className="h-6 mt-3">
          {error && (
            <p className="text-xs font-medium text-red-600 animate-fadeIn">
              Incorrect PIN. Please try again.
            </p>
          )}
          {success && (
            <p className="text-xs font-medium text-emerald-600 flex items-center gap-1 animate-fadeIn">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>PIN Verified. Opening Gmail...</span>
            </p>
          )}
        </div>
      </div>

      {/* Keypad Section */}
      <div className="w-full max-w-[320px] pb-6 sm:pb-10 flex flex-col gap-3.5">
        {keypadRows.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-3 gap-3.5">
            {row.map((item) => (
              <button
                key={item.digit}
                type="button"
                onClick={() => handleDigit(item.digit)}
                className="h-16 sm:h-[70px] rounded-full bg-neutral-100 hover:bg-neutral-200/80 active:bg-neutral-300 active:scale-95 transition-all flex flex-col items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                <span className="text-2xl sm:text-3xl font-normal text-neutral-800 leading-tight">
                  {item.digit}
                </span>
                {item.letters && (
                  <span className="text-[10px] text-neutral-400 font-semibold tracking-wider">
                    {item.letters}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}

        {/* Bottom Row: Spacer, 0, Backspace */}
        <div className="grid grid-cols-3 gap-3.5">
          <div className="h-16 sm:h-[70px] flex items-center justify-center text-xs text-neutral-400">
            {/* Optional hint or lock indicator */}
            <Lock className="w-4 h-4 text-neutral-300" />
          </div>

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-16 sm:h-[70px] rounded-full bg-neutral-100 hover:bg-neutral-200/80 active:bg-neutral-300 active:scale-95 transition-all flex flex-col items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <span className="text-2xl sm:text-3xl font-normal text-neutral-800 leading-tight">
              0
            </span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            aria-label="Delete last digit"
            className="h-16 sm:h-[70px] rounded-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200 active:scale-95 transition-all focus:outline-none"
          >
            <Delete className="w-6 h-6 stroke-[1.75]" />
          </button>
        </div>
      </div>
    </div>
  );
}

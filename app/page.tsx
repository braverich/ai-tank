'use client';

import { useState, useEffect, useRef } from 'react';
import GameCanvas from '@/app/components/GameCanvas';

export default function Home() {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'paused' | 'gameOver'>('start');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-black/30 backdrop-blur-sm rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        {/* Game Header */}
        <div className="flex justify-between items-center p-4 bg-black/20 border-b border-white/10">
          <div className="flex items-center space-x-6">
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">坦克大战</h1>
            <div className="flex items-center space-x-2">
              <span className="text-yellow-300 font-bold">得分:</span>
              <span className="text-white font-mono text-xl">{score}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <span className="text-red-300 font-bold">生命:</span>
              <div className="flex space-x-1">
                {[...Array(lives)].map((_, i) => (
                  <div key={i} className="w-6 h-6 bg-red-500 rounded-full"></div>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-blue-300 font-bold">关卡:</span>
              <span className="text-white font-mono text-xl">{level}</span>
            </div>
          </div>
        </div>
        
        {/* Game Area */}
        <div className="relative w-full h-[70vh] flex items-center justify-center">
          {gameState === 'start' && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
              <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">坦克大战</h2>
              <p className="text-xl text-white/80 mb-8 text-center max-w-md">
                使用 WASD 或方向键移动坦克<br />
                使用空格键发射炮弹
              </p>
              <button 
                onClick={() => setGameState('playing')}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-full text-xl shadow-lg hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all duration-200"
              >
                开始游戏
              </button>
              <div className="mt-8 text-white/60 text-center">
                <p>使用 WASD 或方向键控制移动</p>
                <p className="mt-2">空格键射击</p>
              </div>
            </div>
          )}
          
          {gameState === 'gameOver' && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
              <h2 className="text-4xl font-bold text-red-500 mb-4 drop-shadow-lg">游戏结束</h2>
              <p className="text-2xl text-white mb-2">最终得分: <span className="font-bold text-yellow-300">{score}</span></p>
              <button 
                onClick={() => {
                  setGameState('playing');
                  setScore(0);
                  setLives(3);
                  setLevel(1);
                }}
                className="mt-6 px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold rounded-full text-xl shadow-lg hover:from-blue-600 hover:to-indigo-600 transform hover:scale-105 transition-all duration-200"
              >
                再玩一次
              </button>
            </div>
          )}
          
          <GameCanvas 
            gameState={gameState} 
            setGameState={setGameState}
            score={score}
            setScore={setScore}
            level={level}
            setLevel={setLevel}
            lives={lives}
            setLives={setLives}
          />
        </div>
        
        {/* Game Controls */}
        <div className="p-4 bg-black/20 border-t border-white/10">
          <div className="flex justify-between items-center">
            <div className="flex space-x-4">
              <button 
                onClick={() => setGameState(gameState === 'paused' ? 'playing' : 'paused')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                {gameState === 'paused' ? '继续' : '暂停'}
              </button>
            </div>
            
            <div className="text-white/80 text-sm">
              <p>使用 WASD 或方向键控制坦克移动，空格键射击</p>
            </div>
            
            <div className="flex space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span className="text-white text-sm">玩家</span>
              <div className="w-4 h-4 bg-red-500 rounded-full ml-4"></div>
              <span className="text-white text-sm">敌方</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 text-white/60 text-sm">
        <p>支持响应式设计，可在移动设备上游戏</p>
      </div>
    </div>
  );
}
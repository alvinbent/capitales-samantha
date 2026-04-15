/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Mic, 
  MicOff, 
  Play, 
  RotateCcw, 
  Trophy, 
  Pause, 
  BarChart3, 
  Volume2, 
  VolumeX,
  MapPin,
  CheckCircle2,
  XCircle,
  HelpCircle,
  SkipForward
} from 'lucide-react';
import { countries, Country } from './data/countries';
import { Map } from './components/Map';
import { useVoice } from './hooks/useVoice';
import { cn } from './lib/utils';
import { stringSimilarity } from 'string-similarity-js';

type GameState = 'START' | 'PLAYING' | 'PAUSED' | 'RESULTS';

interface Score {
  correct: number;
  incorrect: number;
  skipped: number;
  total: number;
  history: { country: string; capital: string; result: 'correct' | 'incorrect' | 'skipped' }[];
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [currentCountry, setCurrentCountry] = useState<Country | null>(null);
  const [remainingCountries, setRemainingCountries] = useState<Country[]>([...countries]);
  const [score, setScore] = useState<Score>({ correct: 0, incorrect: 0, skipped: 0, total: 0, history: [] });
  const [feedback, setFeedback] = useState<{ text: string; type: 'correct' | 'incorrect' | 'neutral' | 'listening' } | null>(null);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [lastTranscript, setLastTranscript] = useState('');
  const [selectedContinent, setSelectedContinent] = useState<string>('Cualquiera');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const gameActiveRef = useRef(false);

  const { isListening, startListening, stopListening, speak, setTranscript } = useVoice({
    language: 'es-ES',
    onResult: (text) => handleVoiceInput(text),
  });

  // Game Logic Functions
  const nextQuestion = useCallback(() => {
    if (remainingCountries.length === 0) {
      setGameState('RESULTS');
      speak("¡Felicidades Samantha! Has terminado la ronda. Vamos a ver tus resultados.");
      return;
    }

    const randomIndex = Math.floor(Math.random() * remainingCountries.length);
    const country = remainingCountries[randomIndex];
    
    setCurrentCountry(country);
    setRemainingCountries(prev => prev.filter((_, i) => i !== randomIndex));
    setFeedback({ text: 'Escuchando...', type: 'listening' });
    setTranscript('');

    const questionText = `Samantha, ¿cuál es la capital de ${country.name}?`;
    if (isVoiceEnabled) {
      speak(questionText);
    }

    // Set a timer for no response (8 seconds)
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      handleNoResponse(country);
    }, 8000);
  }, [remainingCountries, isVoiceEnabled, speak, setTranscript, gameState]);

  const handleNoResponse = (country: Country) => {
    if (gameState !== 'PLAYING') return;
    
    setScore(prev => ({
      ...prev,
      skipped: prev.skipped + 1,
      total: prev.total + 1,
      history: [...prev.history, { country: country.name, capital: country.capital, result: 'skipped' }]
    }));
    
    setFeedback({ text: `La capital de ${country.name} es ${country.capital}`, type: 'neutral' });
    speak(`La capital es ${country.capital}. Siguiente.`, () => {
      if (gameActiveRef.current) nextQuestion();
    });
  };

  const evaluateAnswer = (input: string, country: Country) => {
    const similarity = stringSimilarity(input.toLowerCase(), country.capital.toLowerCase());
    const isCorrect = similarity > 0.7; // High tolerance for voice transcription

    if (isCorrect) {
      setScore(prev => ({
        ...prev,
        correct: prev.correct + 1,
        total: prev.total + 1,
        history: [...prev.history, { country: country.name, capital: country.capital, result: 'correct' }]
      }));
      setFeedback({ text: `¡Muy bien! ${country.capital} es correcto.`, type: 'correct' });
      speak(`¡Muy bien! ${country.capital} es correcto.`, () => {
        if (gameActiveRef.current) nextQuestion();
      });
    } else {
      setScore(prev => ({
        ...prev,
        incorrect: prev.incorrect + 1,
        total: prev.total + 1,
        history: [...prev.history, { country: country.name, capital: country.capital, result: 'incorrect' }]
      }));
      setFeedback({ text: `No, es ${country.capital}`, type: 'incorrect' });
      speak(`No, la capital es ${country.capital}. Seguimos.`, () => {
        if (gameActiveRef.current) nextQuestion();
      });
    }

    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleVoiceInput = (text: string) => {
    const lowerText = text.toLowerCase();
    setLastTranscript(text);

    // Control Commands
    if (lowerText.includes('parar') || lowerText.includes('detener') || lowerText.includes('pausa') || lowerText.includes('pause')) {
      pauseGame();
      return;
    }
    if (lowerText.includes('continuar') || lowerText.includes('continue') || lowerText.includes('proceed')) {
      resumeGame();
      return;
    }
    if (lowerText.includes('reiniciar') || lowerText.includes('empezar de nuevo') || lowerText.includes('restart')) {
      startGame();
      return;
    }
    if (lowerText.includes('resultados') || lowerText.includes('terminar') || lowerText.includes('results')) {
      setGameState('RESULTS');
      return;
    }
    if (lowerText.includes('empezar') || lowerText.includes('iniciar') || lowerText.includes('vamos') || lowerText.includes('start game') || lowerText.includes('start')) {
      if (gameState === 'START') startGame();
      return;
    }

    // Answer Evaluation
    if (gameState === 'PLAYING' && currentCountry) {
      evaluateAnswer(text, currentCountry);
    }
  };

  const startGame = () => {
    setGameState('PLAYING');
    gameActiveRef.current = true;
    
    // Filter countries by continent
    const filtered = selectedContinent === 'Cualquiera' 
      ? countries 
      : countries.filter(c => c.continent.includes(selectedContinent));
      
    setRemainingCountries([...filtered]);
    setScore({ correct: 0, incorrect: 0, skipped: 0, total: 0, history: [] });
    startListening();
    
    // Small delay to let the user get ready
    setTimeout(() => {
      nextQuestion();
    }, 500);
  };

  const pauseGame = () => {
    setGameState('PAUSED');
    gameActiveRef.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);
    speak("Juego pausado. Di continuar cuando estés lista.");
  };

  const resumeGame = () => {
    setGameState('PLAYING');
    gameActiveRef.current = true;
    speak("¡Seguimos!");
    nextQuestion();
  };

  const resetGame = () => {
    setGameState('START');
    gameActiveRef.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);
    stopListening();
  };

  useEffect(() => {
    if (gameState === 'PLAYING' && !isListening) {
      startListening();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [gameState, isListening, startListening]);

  return (
    <div className="min-h-screen bg-bg font-sans text-text p-4 md:p-8 flex flex-col gap-4 md:gap-6 overflow-x-hidden">
      {/* Header */}
      <header className="max-w-7xl w-full mx-auto flex justify-between items-center bg-white p-4 md:p-5 rounded-[24px] shadow-[0_4px_0_rgba(0,0,0,0.05)] border border-slate-100">
        <div className="flex items-center gap-3 md:gap-4">
          <span className="text-4xl md:text-5xl">🌍</span>
          <div>
            <div className="text-[10px] md:text-xs uppercase font-bold text-slate-400 tracking-widest">Hola, Samantha</div>
            <h1 className="text-xl md:text-2xl font-black text-primary tracking-tight">CAPITALES DEL MUNDO</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3 md:gap-6">
          <button 
            onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
            className={cn(
              "p-3 md:p-4 rounded-full transition-all duration-300 active:scale-90",
              isVoiceEnabled ? "text-primary bg-orange-50" : "text-slate-300 bg-slate-50"
            )}
          >
            {isVoiceEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>
          
          <div className={cn(
            "flex items-center gap-3 px-5 py-3 rounded-full font-bold text-sm md:text-base transition-all duration-500 shadow-sm",
            isListening ? "bg-[#E0F2F1] text-secondary border border-secondary/20" : "bg-slate-100 text-slate-400 border border-slate-200"
          )}>
            <div className={cn(
              "w-3 h-3 md:w-4 md:h-4 rounded-full transition-all duration-300",
              isListening ? "bg-secondary shadow-[0_0_0_6px_rgba(77,182,172,0.2)]" : "bg-slate-300"
            )} />
            <span className="hidden sm:inline">{isListening ? "ESCUCHANDO..." : "MICRÓFONO APAGADO"}</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 flex-grow">
        
        {/* Map Section */}
        <div className="lg:col-span-7 xl:col-span-8 relative bg-[#BBDEFB] rounded-[40px] border-[10px] border-white shadow-[0_15px_35px_rgba(0,0,0,0.08)] overflow-hidden min-h-[450px] lg:min-h-0">
          <Map 
            highlightId={currentCountry?.id} 
            zoomTo={currentCountry?.coordinates}
          />
          
          {lastTranscript && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/85 text-white px-10 py-5 rounded-[30px] text-2xl md:text-3xl font-black backdrop-blur-xl flex items-center gap-5 z-30 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/20 w-[95%] max-w-3xl justify-center"
            >
              <div className="flex gap-2">
                <div className="w-3 h-3 bg-primary rounded-full animate-bounce" />
                <div className="w-3 h-3 bg-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-3 h-3 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
              <span className="truncate">Samantha: <span className="text-accent">"{lastTranscript}"</span></span>
            </motion.div>
          )}
        </div>

        {/* Info Panel */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5 md:gap-6">
          <AnimatePresence mode="wait">
            {gameState === 'START' ? (
              <motion.div 
                key="start"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white p-8 md:p-10 rounded-[40px] shadow-[0_15px_35px_rgba(0,0,0,0.05)] flex-grow flex flex-col items-center justify-center text-center border border-slate-100"
              >
                <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mb-8 shadow-inner">
                  <Play className="w-12 h-12 text-primary fill-primary" />
                </div>
                <h2 className="text-2xl font-black text-primary mb-2 uppercase tracking-widest">Welcome to the game</h2>
                <h3 className="text-4xl font-black text-slate-800 mb-6">¡Hola Samantha!</h3>
                
                <div className="w-full mb-10">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-[3px] mb-5">Elige un continente</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {['Cualquiera', 'América', 'Europa', 'Asia', 'África', 'Oceanía'].map(continent => (
                      <button
                        key={continent}
                        onClick={() => setSelectedContinent(continent)}
                        className={cn(
                          "px-6 py-3 rounded-2xl text-sm font-black transition-all border-2 active:scale-95 touch-manipulation",
                          selectedContinent === continent 
                            ? "bg-primary border-primary text-white shadow-lg shadow-orange-200" 
                            : "bg-white border-slate-100 text-slate-400 hover:border-primary/30"
                        )}
                      >
                        {continent}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-slate-500 mb-10 leading-relaxed italic text-lg">
                  ¿Lista para la aventura? Pulsa el botón grande para empezar.
                </p>
                <button 
                  onClick={startGame}
                  className="w-full py-6 bg-primary text-white rounded-[24px] font-black text-2xl shadow-[0_8px_0_#D84315] hover:translate-y-1 transition-all active:shadow-none active:translate-y-2 touch-manipulation flex items-center justify-center gap-3"
                >
                  <Mic className="w-8 h-8" />
                  ¡EMPEZAR AHORA!
                </button>
              </motion.div>
            ) : gameState === 'RESULTS' ? (
              <motion.div 
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-8 rounded-[40px] shadow-[0_15px_35px_rgba(0,0,0,0.05)] flex-grow flex flex-col border border-slate-100"
              >
                <div className="text-center mb-8">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-[4px] mb-2">Tu desempeño</div>
                  <h2 className="text-4xl font-black text-primary">¡BIEN HECHO!</h2>
                </div>

                <div className="grid grid-cols-2 gap-5 mb-8">
                  <div className="bg-[#F1F8E9] p-6 rounded-[28px] text-center border-2 border-correct shadow-sm">
                    <span className="block text-4xl font-black text-secondary">
                      {score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0}%
                    </span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Acierto</span>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[28px] text-center border border-slate-100 shadow-sm">
                    <span className="block text-4xl font-black text-text">{score.total}</span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total</span>
                  </div>
                </div>

                <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar mb-8">
                  <div className="space-y-3">
                    {score.history.map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl text-base border border-slate-100">
                        <span className="font-black text-slate-700">{item.country}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400 text-sm italic">{item.capital}</span>
                          {item.result === 'correct' ? <CheckCircle2 className="w-6 h-6 text-correct" /> : 
                           item.result === 'incorrect' ? <XCircle className="w-6 h-6 text-error" /> : 
                           <HelpCircle className="w-6 h-6 text-slate-300" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={startGame}
                  className="w-full py-6 bg-primary text-white rounded-[24px] font-black text-xl shadow-[0_8px_0_#D84315] hover:translate-y-1 transition-all active:shadow-none active:translate-y-2"
                >
                  JUGAR DE NUEVO
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="playing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-10 rounded-[40px] shadow-[0_15px_35px_rgba(0,0,0,0.05)] flex-grow flex flex-col items-center justify-center text-center border border-slate-100"
              >
                <div className="text-[16px] font-bold text-slate-400 uppercase tracking-[4px] mb-4">Pregunta actual</div>
                <h2 className="text-6xl font-black text-primary leading-tight mb-8 uppercase tracking-tight">{currentCountry?.name}</h2>
                
                <div className="bg-[#FFF9C4] p-6 rounded-[24px] text-2xl text-text italic mb-10 w-full shadow-sm border border-yellow-200/50">
                  "Samantha, ¿cuál es la capital de {currentCountry?.name}?"
                </div>

                <div className="min-h-[60px] flex items-center justify-center">
                  {feedback && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={cn(
                        "text-lg font-black uppercase tracking-[2px] px-6 py-2 rounded-full",
                        feedback.type === 'correct' ? "text-correct bg-emerald-50" :
                        feedback.type === 'incorrect' ? "text-error bg-rose-50" :
                        "text-secondary bg-teal-50"
                      )}
                    >
                      {feedback.type === 'correct' && "✨ "}
                      {feedback.text}
                    </motion.div>
                  )}
                </div>

                <button 
                  onClick={() => {
                    if (timerRef.current) clearTimeout(timerRef.current);
                    nextQuestion();
                  }}
                  className="mt-8 px-8 py-3 text-sm font-black text-slate-400 hover:text-primary transition-all flex items-center gap-2 bg-slate-50 rounded-full active:scale-95"
                >
                  SALTAR PREGUNTA <SkipForward className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-5">
            <motion.div 
              key={`correct-${score.correct}`}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.1, 1] }}
              className="bg-white p-5 rounded-[28px] text-center shadow-[0_8px_20px_rgba(0,0,0,0.03)] border border-slate-50"
            >
              <span className="block text-3xl font-black text-correct">{score.correct}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Correctas</span>
            </motion.div>
            <motion.div 
              key={`incorrect-${score.incorrect}`}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.1, 1] }}
              className="bg-white p-5 rounded-[28px] text-center shadow-[0_8px_20px_rgba(0,0,0,0.03)] border border-slate-50"
            >
              <span className="block text-3xl font-black text-error">{score.incorrect}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fallos</span>
            </motion.div>
          </div>

          {/* Footer Controls */}
          <div className="flex flex-wrap gap-4 justify-center">
            {gameState === 'PLAYING' && (
              <button 
                onClick={() => {
                  if (timerRef.current) clearTimeout(timerRef.current);
                  nextQuestion();
                }}
                className="px-8 py-5 bg-secondary text-white rounded-[20px] font-black text-base shadow-[0_6px_0_#398E85] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3 touch-manipulation"
              >
                <SkipForward className="w-5 h-5" />
                SIGUIENTE
              </button>
            )}
            <button 
              onClick={() => setGameState('RESULTS')}
              className="px-8 py-5 bg-white text-text rounded-[20px] font-black text-base shadow-[0_6px_0_#CFD8DC] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3 border border-slate-100 touch-manipulation"
            >
              <BarChart3 className="w-5 h-5" />
              RESULTADOS
            </button>
            <button 
              onClick={startGame}
              className="px-8 py-5 bg-primary text-white rounded-[20px] font-black text-base shadow-[0_6px_0_#D84315] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3 touch-manipulation"
            >
              <RotateCcw className="w-5 h-5" />
              REINICIAR
            </button>
          </div>
        </div>
      </main>

      <footer className="text-center text-sm font-bold text-slate-400 p-4 bg-white/30 backdrop-blur-sm rounded-full max-w-2xl mx-auto border border-white/50">
        Di "parar/pause", "continuar/continue", "resultados/results" o "start game".
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}

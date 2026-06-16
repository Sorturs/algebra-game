import React, { useState, useEffect } from 'react';
import { RefreshCw, Move, CheckCircle2, GripHorizontal, ArrowRightCircle, Flame, History } from 'lucide-react';

// Math utility to find Greatest Common Divisor for fraction simplification
const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  if (b === 0) return a;
  return gcd(b, a % b);
};

// Component to render simplified fractions beautifully
const Fraction = ({ num, den, variable = "" }) => {
  if (den === 1) return <span>{num}{variable}</span>;
  if (den === -1) return <span>{-num}{variable}</span>;
  if (num === 0) return <span>0</span>;
  
  const commonDivisor = gcd(num, den);
  let n = num / commonDivisor;
  let d = den / commonDivisor;

  let sign = "";
  if ((n < 0 && d > 0) || (n > 0 && d < 0)) sign = "-";
  n = Math.abs(n);
  d = Math.abs(d);

  if (d === 1) return <span>{sign}{n}{variable}</span>;

  return (
    <span className="inline-flex items-center mx-1">
      {sign}
      <div className="flex flex-col items-center justify-center text-center mx-1">
        <span className="border-b-2 border-slate-800 leading-none pb-[2px] px-1">{n}</span>
        <span className="leading-none pt-[2px] px-1">{d}</span>
      </div>
      {variable && <span className="ml-1">{variable}</span>}
    </span>
  );
};

// Component to render raw, unsimplified fractions
const RawFraction = ({ num, den, variable = "" }) => {
  return (
    <span className="inline-flex items-center mx-1">
      <div className="flex flex-col items-center justify-center text-center mx-1">
        <span className="border-b-2 border-slate-800 leading-none pb-[2px] px-1">{num}</span>
        <span className="leading-none pt-[2px] px-1">{den}</span>
      </div>
      {variable && <span className="ml-1">{variable}</span>}
    </span>
  );
};

// Component to render static states of the equation for the Solution Trail
const StaticEquation = ({ eq, stepState }) => {
  const { movedX, movedD, divided, simplified } = stepState;
  const currentC = eq.c + (movedD && eq.d !== 0 ? -eq.d : 0);

  if (simplified) {
    const finalConstNum = currentC;
    const finalConstDen = eq.b;
    const constIsPositive = (finalConstNum / finalConstDen) > 0;
    const constIsZero = finalConstNum === 0;

    return (
      <div className="flex items-center text-xl font-serif text-blue-700 font-bold whitespace-nowrap">
        <span className="italic mr-3">y</span> = 
        <span className="ml-3"><Fraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span>
        {!constIsZero && (
          <>
            <span className="mx-3">{constIsPositive ? "+" : "-"}</span>
            <Fraction num={Math.abs(finalConstNum)} den={Math.abs(finalConstDen)} />
          </>
        )}
      </div>
    );
  }

  if (divided && !simplified) {
    return (
      <div className="flex items-center text-xl font-serif text-blue-700 font-bold whitespace-nowrap">
        <span className="italic mr-3">y</span> = 
        <span className="ml-3"><RawFraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span>
        <span className="mx-3">+</span>
        <RawFraction num={currentC} den={eq.b} />
      </div>
    );
  }

  return (
    <div className="flex items-center text-xl font-serif text-slate-800 font-bold whitespace-nowrap">
      {/* Left Side */}
      {!movedX && <span className="mr-3"><Fraction num={eq.aNum} den={eq.aDen} variable="x" /></span>}
      <span>{eq.b > 0 && !movedX ? '+ ' : ''}{eq.b}y</span>
      {!movedD && eq.d !== 0 && <span className="ml-3">{eq.d > 0 ? '+ ' : '- '}{Math.abs(eq.d)}</span>}
      
      <span className="mx-4 text-slate-400">=</span>
      
      {/* Right Side */}
      <span>{currentC}</span>
      {movedX && (
        <span className="ml-3 text-blue-600">
          {eq.aNum > 0 ? '- ' : '+ '}<Fraction num={Math.abs(eq.aNum)} den={eq.aDen} variable="x" />
        </span>
      )}
    </div>
  );
};

export default function App() {
  // Gamification State
  const [streak, setStreak] = useState(0);
  
  // Derived Difficulty: 1 (Easy), 2 (Medium), 3 (Hard)
  const difficulty = streak < 2 ? 1 : streak < 4 ? 2 : 3;

  // Equation State: (aNum/aDen)x + By + D = C
  const [eq, setEq] = useState({ aNum: 2, aDen: 1, b: 3, d: 0, c: 12 });
  
  // Game Progression State
  const [movedX, setMovedX] = useState(false);
  const [movedD, setMovedD] = useState(true); // True by default if D doesn't exist
  const [divided, setDivided] = useState(false);
  const [simplified, setSimplified] = useState(false);
  const [history, setHistory] = useState([]);
  
  // UI Interaction State
  const [draggedItem, setDraggedItem] = useState(null);
  const [isHoveringDrop, setIsHoveringDrop] = useState(false);
  const [message, setMessage] = useState("");

  const generateEquation = (currentStreak) => {
    const diff = currentStreak < 2 ? 1 : currentStreak < 4 ? 2 : 3;

    // Generate X Coefficient (Numerator)
    let newANum = Math.floor(Math.random() * 8) + 2; 
    if (Math.random() > 0.5) newANum *= -1;
    
    // Generate X Coefficient (Denominator) - Only for Hard Mode
    let newADen = 1;
    if (diff === 3) {
      newADen = Math.floor(Math.random() * 4) + 2; // 2, 3, 4, 5
      // Pre-simplify to avoid massive fractions early on
      const div = gcd(newANum, newADen);
      newANum /= div;
      newADen /= div;
      if (newADen === 1) newADen = 2; // Force a fraction for Hard mode
    }

    // Generate Y Coefficient
    let newB = Math.floor(Math.random() * 8) + 2;
    if (Math.random() > 0.5) newB *= -1;
    
    // Create a 'C' that results in somewhat clean intercepts
    let newC = (Math.floor(Math.random() * 5) + 1) * Math.abs(newB); 
    if (Math.random() > 0.5) newC *= -1;

    // Create an extra 'D' constant on the left for Medium & Hard
    let newD = 0;
    if (diff >= 2) {
      newD = Math.floor(Math.random() * 10) + 1;
      if (Math.random() > 0.5) newD *= -1;
    }

    setEq({ aNum: newANum, aDen: newADen, b: newB, c: newC, d: newD });
    
    // Reset Progress
    setMovedX(false);
    setMovedD(diff < 2); // If Level 1, D is already considered "moved"
    setDivided(false);
    setSimplified(false);
    setHistory([{ movedX: false, movedD: diff < 2, divided: false, simplified: false, action: 'Start' }]);
    
    setMessage(`Goal: Isolate 'y'. ${diff >= 2 ? "Move the x-term AND the constant across the equals sign!" : "Grab the x-term and drag it across the equals sign!"}`);
    setDraggedItem(null);
    setIsHoveringDrop(false);
  };

  useEffect(() => {
    generateEquation(streak);
  }, [streak]);

  // --- Drag & Drop Handlers ---
  const handleDragStart = (e, itemType) => {
    setDraggedItem(itemType);
    e.dataTransfer.setData('text/plain', itemType);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => { e.target.classList.add('opacity-40', 'border-dashed'); }, 0);
  };

  const handleDragEnd = (e) => {
    setDraggedItem(null);
    setIsHoveringDrop(false);
    e.target.classList.remove('opacity-40', 'border-dashed');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isHoveringDrop) setIsHoveringDrop(true);
  };

  const handleDropPhase1 = (e) => {
    e.preventDefault();
    const item = e.dataTransfer.getData('text/plain');
    
    if (item === 'x') {
      setMovedX(true);
      setHistory(prev => [...prev, { 
        movedX: true, 
        movedD: prev[prev.length - 1].movedD, 
        divided: false, 
        simplified: false,
        action: eq.aNum > 0 ? 'Subtracted x-term from both sides' : 'Added x-term to both sides' 
      }]);
      if (!movedD) setMessage("Sign flipped! Now move the constant term.");
      else setMessage("Great! Now, grab the y-coefficient to divide everything.");
    }
    
    if (item === 'd') {
      setMovedD(true);
      setHistory(prev => [...prev, { 
        movedX: prev[prev.length - 1].movedX, 
        movedD: true, 
        divided: false, 
        simplified: false,
        action: eq.d > 0 ? 'Subtracted constant from both sides' : 'Added constant to both sides' 
      }]);
      if (!movedX) setMessage("Constants combined! Now move the x-term.");
      else setMessage("Great! Now, grab the y-coefficient to divide everything.");
    }
    
    setIsHoveringDrop(false);
    setDraggedItem(null);
  };

  const handleDropPhase2 = (e) => {
    e.preventDefault();
    const item = e.dataTransfer.getData('text/plain');
    if (item === 'b') {
      setDivided(true);
      setHistory(prev => [...prev, { 
        movedX: true, 
        movedD: true, 
        divided: true, 
        simplified: false,
        action: `Divided all terms by ${eq.b}` 
      }]);
      setMessage("Multiplication turned into division! Now, let's simplify those fractions.");
    }
    setIsHoveringDrop(false);
    setDraggedItem(null);
  };

  const handleSimplify = () => {
    setSimplified(true);
    setHistory(prev => [...prev, { 
      movedX: true, 
      movedD: true, 
      divided: true, 
      simplified: true,
      action: 'Simplified the fractions' 
    }]);
    setMessage("Awesome! The equation is now fully simplified in Slope-Intercept form.");
  };

  const handleNext = () => {
    setStreak(s => s + 1);
  };

  // Derived phases
  const isPhase1 = !movedX || !movedD;
  const isPhase2 = movedX && movedD && !divided;
  const isPhase3 = movedX && movedD && divided && !simplified;
  const isPhase4 = movedX && movedD && divided && simplified;

  // The current combined constant on the right side
  const currentC = eq.c + (movedD ? -eq.d : 0);

  // --- Render Helpers ---
  const renderInteractiveEquation = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] w-full py-8">
        
        {/* PHASE 1: Dragging X and D terms */}
        {isPhase1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 text-3xl md:text-4xl font-bold font-serif px-4">
            
            {/* Draggable X Term */}
            {!movedX && (
              <div 
                draggable
                onDragStart={(e) => handleDragStart(e, 'x')}
                onDragEnd={handleDragEnd}
                className="group relative cursor-grab active:cursor-grabbing px-4 py-3 bg-blue-100 text-blue-800 border-4 border-blue-400 rounded-2xl shadow-lg hover:-translate-y-1 transition-all flex items-center"
              >
                <GripHorizontal className="w-5 h-5 mr-2 opacity-50 group-hover:opacity-100" />
                <Fraction num={eq.aNum} den={eq.aDen} variable="x" />
              </div>
            )}
            
            {/* Static Y Term */}
            <div className="px-4 py-3 text-slate-700">
              {eq.b > 0 && !movedX ? '+' : ''} {eq.b}y
            </div>

            {/* Draggable D Term (Constants on Left) */}
            {!movedD && eq.d !== 0 && (
              <div 
                draggable
                onDragStart={(e) => handleDragStart(e, 'd')}
                onDragEnd={handleDragEnd}
                className="group relative cursor-grab active:cursor-grabbing px-4 py-3 bg-indigo-100 text-indigo-800 border-4 border-indigo-400 rounded-2xl shadow-lg hover:-translate-y-1 transition-all flex items-center"
              >
                <GripHorizontal className="w-5 h-5 mr-2 opacity-50 group-hover:opacity-100" />
                {eq.d > 0 ? '+' : '-'} {Math.abs(eq.d)}
              </div>
            )}

            {/* Equals */}
            <div className="px-4 py-3 text-slate-400">=</div>

            {/* Drop Zone (Right Side) */}
            <div 
              className={`relative flex items-center px-6 py-3 rounded-2xl border-4 transition-all duration-300 min-w-[100px] justify-center ${
                (draggedItem === 'x' || draggedItem === 'd')
                  ? isHoveringDrop ? 'bg-green-100 border-green-500 scale-105' : 'bg-green-50 border-dashed border-green-400 shadow-inner' 
                  : 'border-transparent'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={() => setIsHoveringDrop(false)}
              onDrop={handleDropPhase1}
            >
              <div className="text-slate-800 z-10 relative flex items-center whitespace-nowrap">
                {/* Always show current C */}
                {currentC}
                
                {/* Show X term if it has been moved */}
                {movedX && (
                  <span className="ml-4 text-blue-700">
                    {eq.aNum > 0 ? '-' : '+'} <Fraction num={Math.abs(eq.aNum)} den={eq.aDen} variable="x" />
                  </span>
                )}
              </div>
              
              {/* Ghost drops for visual feedback */}
              {draggedItem === 'x' && isHoveringDrop && (
                <div className="ml-4 text-2xl font-bold text-green-700 transition-all opacity-50">
                  {eq.aNum > 0 ? '-' : '+'} <Fraction num={Math.abs(eq.aNum)} den={eq.aDen} variable="x" />
                </div>
              )}
              {draggedItem === 'd' && isHoveringDrop && (
                <div className="ml-4 text-2xl font-bold text-green-700 transition-all opacity-50">
                  {eq.d > 0 ? '-' : '+'} {Math.abs(eq.d)}
                </div>
              )}

              {/* Bounce hint */}
              {(draggedItem === 'x' || draggedItem === 'd') && !isHoveringDrop && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-sans font-semibold text-green-600 bg-white px-3 py-1 rounded-full shadow-sm border border-green-200 animate-bounce">
                  Drop Here to Flip Sign
                </div>
              )}
            </div>
          </div>
        )}

        {/* PHASE 2: Dragging the Y Coefficient (Divide) */}
        {isPhase2 && (
          <div className="flex items-center space-x-2 md:space-x-4 text-3xl md:text-5xl font-bold font-serif animate-in fade-in zoom-in duration-500">
            
            {/* Draggable B Term & static y */}
            <div className="flex items-center">
              <div 
                draggable
                onDragStart={(e) => handleDragStart(e, 'b')}
                onDragEnd={handleDragEnd}
                className="group relative cursor-grab active:cursor-grabbing px-4 py-3 bg-purple-100 text-purple-800 border-4 border-purple-400 rounded-2xl shadow-lg hover:-translate-y-1 transition-all flex items-center"
              >
                <GripHorizontal className="w-5 h-5 mr-2 opacity-50 group-hover:opacity-100" />
                {eq.b}
              </div>
              <div className="px-4 py-3 text-slate-800 italic">y</div>
            </div>

            {/* Equals */}
            <div className="px-4 py-3 text-slate-400">=</div>

            {/* Right Side & Division Drop Zone */}
            <div className="flex flex-col items-center relative">
              
              {/* Numerator (What's currently on the right) */}
              <div className="flex items-center space-x-4 px-6 py-3 z-10 relative text-slate-800 whitespace-nowrap">
                {currentC}
                <span className="ml-4">
                  {eq.aNum > 0 ? '-' : '+'} <Fraction num={Math.abs(eq.aNum)} den={eq.aDen} variable="x" />
                </span>
              </div>

              {/* Division Drop Zone */}
              <div 
                className={`w-[120%] h-16 -mt-2 rounded-xl border-4 transition-all duration-300 flex items-center justify-center ${
                  draggedItem === 'b' 
                    ? isHoveringDrop ? 'bg-orange-100 border-orange-500 scale-105 shadow-md' : 'bg-orange-50 border-dashed border-orange-400' 
                    : 'border-transparent hidden'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={() => setIsHoveringDrop(false)}
                onDrop={handleDropPhase2}
              >
                {draggedItem === 'b' && (
                  <span className={`text-xl font-sans font-bold ${isHoveringDrop ? 'text-orange-700' : 'text-orange-600/60'}`}>
                    ÷ Divide everything by {eq.b}
                  </span>
                )}
              </div>
              
              {/* Drop hint label */}
              {draggedItem === 'b' && !isHoveringDrop && (
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-sans font-semibold text-orange-600 bg-white px-3 py-1 rounded-full shadow-sm border border-orange-200 animate-bounce">
                  Drop below to divide
                </div>
              )}
            </div>
          </div>
        )}

        {/* PHASE 3: Raw Division State */}
        {isPhase3 && (
          <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">
            <div className="text-3xl md:text-5xl font-bold font-serif text-blue-700 bg-blue-50 px-8 py-6 rounded-3xl border-2 border-blue-200 shadow-inner flex items-center whitespace-nowrap">
              <span className="italic mr-4">y</span> = 
              <span className="ml-4"><RawFraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span>
              <span className="mx-4">+</span>
              <RawFraction num={currentC} den={eq.b} />
            </div>
            
            <div className="mt-8 flex gap-4">
              <button 
                onClick={handleSimplify}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-2xl font-bold text-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-1 active:scale-95 active:translate-y-0"
              >
                Simplify Fractions
              </button>
            </div>
          </div>
        )}

        {/* PHASE 4: Solved State */}
        {isPhase4 && (() => {
          // Calculate final numbers for the solved state
          const finalConstNum = currentC;
          const finalConstDen = eq.b;
          const constIsPositive = (finalConstNum / finalConstDen) > 0;
          const constIsZero = finalConstNum === 0;

          return (
            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">
              <div className="text-3xl md:text-5xl font-bold font-serif text-blue-700 bg-blue-50 px-8 py-6 rounded-3xl border-2 border-blue-200 shadow-inner flex items-center whitespace-nowrap">
                <span className="italic mr-4">y</span> = 
                <span className="ml-4"><Fraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span>
                {!constIsZero && (
                  <>
                    <span className="mx-4">{constIsPositive ? "+" : "-"}</span>
                    <Fraction num={Math.abs(finalConstNum)} den={Math.abs(finalConstDen)} />
                  </>
                )}
              </div>
              
              <div className="mt-8 flex gap-4">
                <button 
                  onClick={handleNext}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold text-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-1 active:scale-95 active:translate-y-0"
                >
                  <RefreshCw className={isPhase4 ? "animate-spin-slow" : ""} /> Next Equation
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800 selection:bg-blue-200">
      <div className="max-w-6xl mx-auto">
        
        <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-4 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
              <Move className="text-blue-500 bg-blue-100 p-1.5 rounded-lg" size={40} />
              Drag & Drop Algebra
            </h1>
            <p className="text-slate-500 mt-2 font-medium">Physically move terms to transform the equation</p>
          </div>
          
          {/* Gamification HUD */}
          <div className="flex items-center gap-3 bg-white border border-slate-200 shadow-sm px-5 py-3 rounded-2xl">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Streak</span>
              <span className="text-2xl font-black text-slate-800 leading-none">{streak}</span>
            </div>
            <div className="w-px h-10 bg-slate-200 mx-2"></div>
            <div className="flex flex-col items-start">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Difficulty</span>
              <div className="flex text-orange-500">
                {[...Array(difficulty)].map((_, i) => (
                  <Flame key={i} size={20} className="fill-orange-500 animate-pulse" style={{animationDelay: `${i * 150}ms`}} />
                ))}
                {[...Array(3 - difficulty)].map((_, i) => (
                  <Flame key={i} size={20} className="text-slate-200" />
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Instruction/Feedback Bar */}
        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border shadow-sm transition-colors duration-500 ${
          isPhase1 ? 'bg-blue-50 border-blue-200 text-blue-800' :
          isPhase2 ? 'bg-indigo-50 border-indigo-200 text-indigo-800' :
          isPhase3 ? 'bg-orange-50 border-orange-200 text-orange-800' :
          'bg-green-50 border-green-200 text-green-800'
        }`}>
          {isPhase4 ? <CheckCircle2 className="shrink-0" /> : <ArrowRightCircle className="shrink-0 animate-pulse" />}
          <p className="font-semibold text-lg">{message}</p>
        </div>

        {/* Main Drag Sandbox */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden min-h-[400px]">
          <div className="bg-slate-100 px-6 py-3 border-b border-slate-200 font-bold text-slate-500 text-sm tracking-wider uppercase flex justify-between items-center">
            <span>Equation Workspace</span>
            <span className="bg-slate-200 px-2 py-1 rounded text-xs text-slate-600">
              {isPhase1 ? 'Step 1' : isPhase2 ? 'Step 2' : isPhase3 ? 'Simplify' : 'Solved'}
            </span>
          </div>
          <div className="flex-grow flex items-center justify-center p-4 md:p-8 bg-grid-slate-100 relative overflow-x-auto">
            {/* Decorative grid background */}
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)', backgroundSize: '20px 20px', opacity: 0.5 }}></div>
            
            <div className="z-10 w-full">
              {renderInteractiveEquation()}
            </div>
          </div>
        </div>

        {/* Solution Trail UI */}
        {history.length > 0 && (
          <div className="mt-8 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in duration-500">
            <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
              <History className="text-blue-500" size={24} />
              <h2 className="text-xl font-bold text-slate-800 tracking-wide">Solution Trail</h2>
            </div>
            <div className="p-4 md:p-6">
              <div className="flex flex-col space-y-4">
                {history.map((step, index) => (
                  <div key={index} className="flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm transition-all hover:shadow-md">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                      {index}
                    </div>
                    <div className="flex-grow overflow-x-auto overflow-y-hidden pb-2 md:pb-0">
                      <StaticEquation eq={eq} stepState={step} />
                    </div>
                    {index > 0 ? (
                      <div className="text-sm font-semibold text-slate-600 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200 shrink-0">
                        {step.action}
                      </div>
                    ) : (
                      <div className="text-sm font-semibold text-slate-400 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200 shrink-0">
                        Original Equation
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
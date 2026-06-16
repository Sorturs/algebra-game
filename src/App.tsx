import React, { useState, useEffect } from 'react';
import { RefreshCw, Move, CheckCircle2, GripHorizontal, ArrowRightCircle, Flame, History, Crosshair, Scale, Home, Calculator, ChevronRight, XCircle, AlertCircle, ArrowDown, MapPin, Target, Check, Zap, ArrowLeft } from 'lucide-react';

// --- MATH UTILITIES ---
const gcd = (a, b) => {
  a = Math.abs(a); b = Math.abs(b);
  if (b === 0) return a;
  return gcd(b, a % b);
};

const Fraction = ({ num, den, variable = "" }) => {
  if (den === 1) return <span>{num}{variable}</span>;
  if (den === -1) return <span>{-num}{variable}</span>;
  if (num === 0) return <span>0</span>;
  
  const commonDivisor = gcd(num, den);
  let n = num / commonDivisor;
  let d = den / commonDivisor;

  let sign = "";
  if ((n < 0 && d > 0) || (n > 0 && d < 0)) sign = "-";
  n = Math.abs(n); d = Math.abs(d);

  if (d === 1) return <span>{sign}{n}{variable}</span>;

  return (
    <span className="inline-flex items-center mx-1 align-middle">
      {sign}
      <div className="flex flex-col items-center justify-center text-center mx-1 text-[0.8em]">
        <span className="border-b-[1.5px] border-current leading-none pb-[2px] px-1">{n}</span>
        <span className="leading-none pt-[2px] px-1">{d}</span>
      </div>
      {variable && <span className="ml-1">{variable}</span>}
    </span>
  );
};

const RawFraction = ({ num, den, variable = "" }) => (
  <span className="inline-flex items-center mx-1 align-middle">
    <div className="flex flex-col items-center justify-center text-center mx-1 text-[0.8em]">
      <span className="border-b-[1.5px] border-current leading-none pb-[2px] px-1">{num}</span>
      <span className="leading-none pt-[2px] px-1">{den}</span>
    </div>
    {variable && <span className="ml-1">{variable}</span>}
  </span>
);

const fmtEq = (m, b) => `${m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`} ${b >= 0 ? '+' : '-'} ${Math.abs(b)}`;

// --- MODULE 1: EQUATION TRANSFORMER ---
const TransformGame = ({ onBack }) => {
  const [streak, setStreak] = useState(0);
  const difficulty = streak < 2 ? 1 : streak < 4 ? 2 : 3;
  const [eq, setEq] = useState({ aNum: 2, aDen: 1, b: 3, d: 0, c: 12 });
  const [movedX, setMovedX] = useState(false);
  const [movedD, setMovedD] = useState(true);
  const [divided, setDivided] = useState(false);
  const [simplified, setSimplified] = useState(false);
  const [history, setHistory] = useState([]);
  const [draggedItem, setDraggedItem] = useState(null);
  const [isHoveringDrop, setIsHoveringDrop] = useState(false);
  const [message, setMessage] = useState("");

  const generateEquation = (currentStreak) => {
    const diff = currentStreak < 2 ? 1 : currentStreak < 4 ? 2 : 3;
    let newANum = Math.floor(Math.random() * 8) + 2; 
    if (Math.random() > 0.5) newANum *= -1;
    let newADen = 1;
    if (diff === 3) {
      newADen = Math.floor(Math.random() * 4) + 2; 
      const div = gcd(newANum, newADen);
      newANum /= div; newADen /= div;
      if (newADen === 1) newADen = 2; 
    }
    let newB = Math.floor(Math.random() * 8) + 2;
    if (Math.random() > 0.5) newB *= -1;
    let newC = (Math.floor(Math.random() * 5) + 1) * Math.abs(newB); 
    if (Math.random() > 0.5) newC *= -1;
    let newD = 0;
    if (diff >= 2) {
      newD = Math.floor(Math.random() * 10) + 1;
      if (Math.random() > 0.5) newD *= -1;
    }

    setEq({ aNum: newANum, aDen: newADen, b: newB, c: newC, d: newD });
    setMovedX(false); setMovedD(diff < 2); setDivided(false); setSimplified(false);
    setHistory([{ movedX: false, movedD: diff < 2, divided: false, simplified: false, action: 'Start' }]);
    setMessage(`Goal: Isolate 'y'. ${diff >= 2 ? "Move the x-term AND the constant across the equals sign!" : "Grab the x-term and drag it across the equals sign!"}`);
    setDraggedItem(null); setIsHoveringDrop(false);
  };

  useEffect(() => { generateEquation(streak); }, [streak]);

  const isPhase1 = !movedX || !movedD;
  const isPhase2 = movedX && movedD && !divided;
  const isPhase3 = movedX && movedD && divided && !simplified;
  const isPhase4 = movedX && movedD && divided && simplified;
  const currentC = eq.c + (movedD ? -eq.d : 0);

  const handleDragStart = (e, itemType) => {
    setDraggedItem(itemType);
    e.dataTransfer.setData('text/plain', itemType);
    setTimeout(() => { e.target.classList.add('opacity-40', 'border-dashed'); }, 0);
  };
  const handleDragEnd = (e) => {
    setDraggedItem(null); setIsHoveringDrop(false);
    e.target.classList.remove('opacity-40', 'border-dashed');
  };

  const handleDropPhase1 = (e) => {
    e.preventDefault();
    const item = e.dataTransfer.getData('text/plain');
    if (item === 'x') {
      setMovedX(true);
      setHistory(prev => [...prev, { movedX: true, movedD: prev[prev.length - 1].movedD, divided: false, simplified: false, action: eq.aNum > 0 ? 'Subtracted x-term from both sides' : 'Added x-term to both sides' }]);
      setMessage(!movedD ? "Sign flipped! Now move the constant term." : "Great! Now, grab the y-coefficient to divide everything.");
    }
    if (item === 'd') {
      setMovedD(true);
      setHistory(prev => [...prev, { movedX: prev[prev.length - 1].movedX, movedD: true, divided: false, simplified: false, action: eq.d > 0 ? 'Subtracted constant from both sides' : 'Added constant to both sides' }]);
      setMessage(!movedX ? "Constants combined! Now move the x-term." : "Great! Now, grab the y-coefficient to divide everything.");
    }
    setIsHoveringDrop(false); setDraggedItem(null);
  };

  const handleDropPhase2 = (e) => {
    e.preventDefault();
    const item = e.dataTransfer.getData('text/plain');
    if (item === 'b') {
      setDivided(true);
      setHistory(prev => [...prev, { movedX: true, movedD: true, divided: true, simplified: false, action: `Divided all terms by ${eq.b}` }]);
      setMessage("Multiplication turned into division! Now, let's simplify those fractions.");
    }
    setIsHoveringDrop(false); setDraggedItem(null);
  };

  const StaticEquation = ({ stepState }) => {
    const { movedX: mx, movedD: md, divided: dv, simplified: sm } = stepState;
    const cC = eq.c + (md && eq.d !== 0 ? -eq.d : 0);
    if (sm) return (
      <div className="flex items-center font-serif text-blue-700 font-bold whitespace-nowrap text-xl">
        <span className="italic mr-2">y</span> = <span className="ml-2"><Fraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span>
        {cC !== 0 && <><span className="mx-2">{(cC / eq.b) > 0 ? "+" : "-"}</span><Fraction num={Math.abs(cC)} den={Math.abs(eq.b)} /></>}
      </div>
    );
    if (dv && !sm) return (
      <div className="flex items-center font-serif text-blue-700 font-bold whitespace-nowrap text-xl">
        <span className="italic mr-2">y</span> = <span className="ml-2"><RawFraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span><span className="mx-2">+</span><RawFraction num={cC} den={eq.b} />
      </div>
    );
    return (
      <div className="flex items-center font-serif text-slate-800 font-bold whitespace-nowrap text-xl">
        {!mx && <span className="mr-2"><Fraction num={eq.aNum} den={eq.aDen} variable="x" /></span>}
        <span>{eq.b > 0 && !mx ? '+ ' : ''}{eq.b}y</span>
        {!md && eq.d !== 0 && <span className="ml-2">{eq.d > 0 ? '+ ' : '- '}{Math.abs(eq.d)}</span>}
        <span className="mx-3 text-slate-400">=</span>
        <span>{cC}</span>
        {mx && <span className="ml-2 text-blue-600">{eq.aNum > 0 ? '- ' : '+ '}<Fraction num={Math.abs(eq.aNum)} den={eq.aDen} variable="x" /></span>}
      </div>
    );
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-6 flex justify-between items-center">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 transition-all">
          <Home size={18} /> Menu
        </button>
        <div className="flex items-center gap-3 bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl">
          <span className="text-xs font-bold text-slate-400 uppercase">Streak</span>
          <span className="text-xl font-black text-slate-800">{streak}</span>
          <div className="flex text-orange-500 ml-2">
            {[...Array(difficulty)].map((_, i) => <Flame key={i} size={18} className="fill-orange-500 animate-pulse" />)}
            {[...Array(3 - difficulty)].map((_, i) => <Flame key={i} size={18} className="text-slate-200" />)}
          </div>
        </div>
      </div>

      <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border shadow-sm transition-colors duration-500 ${isPhase1 ? 'bg-blue-50 border-blue-200 text-blue-800' : isPhase2 ? 'bg-indigo-50 border-indigo-200 text-indigo-800' : isPhase3 ? 'bg-orange-50 border-orange-200 text-orange-800' : 'bg-green-50 border-green-200 text-green-800'}`}>
        {isPhase4 ? <CheckCircle2 className="shrink-0" /> : <ArrowRightCircle className="shrink-0 animate-pulse" />}
        <p className="font-semibold text-lg">{message}</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden min-h-[400px]">
        <div className="bg-slate-100 px-6 py-3 border-b border-slate-200 font-bold text-slate-500 text-sm tracking-wider uppercase flex justify-between items-center">
          <span>Equation Workspace</span>
        </div>
        <div className="flex-grow flex flex-col items-center justify-center p-8 bg-grid-slate-100 relative">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)', backgroundSize: '20px 20px', opacity: 0.5 }}></div>
          <div className="z-10 w-full flex flex-col items-center">
            {isPhase1 && (
              <div className="flex flex-wrap items-center justify-center gap-4 text-3xl font-bold font-serif">
                {!movedX && (
                  <div draggable onDragStart={(e) => handleDragStart(e, 'x')} onDragEnd={handleDragEnd} className="cursor-grab px-4 py-3 bg-blue-100 text-blue-800 border-4 border-blue-400 rounded-2xl flex items-center shadow-md">
                    <GripHorizontal className="w-5 h-5 mr-2 opacity-50" /><Fraction num={eq.aNum} den={eq.aDen} variable="x" />
                  </div>
                )}
                <div className="px-4 py-3 text-slate-700">{eq.b > 0 && !movedX ? '+' : ''} {eq.b}y</div>
                {!movedD && eq.d !== 0 && (
                  <div draggable onDragStart={(e) => handleDragStart(e, 'd')} onDragEnd={handleDragEnd} className="cursor-grab px-4 py-3 bg-indigo-100 text-indigo-800 border-4 border-indigo-400 rounded-2xl flex items-center shadow-md">
                    <GripHorizontal className="w-5 h-5 mr-2 opacity-50" />{eq.d > 0 ? '+' : '-'} {Math.abs(eq.d)}
                  </div>
                )}
                <div className="text-slate-400">=</div>
                <div className={`relative flex items-center px-6 py-3 rounded-2xl border-4 transition-all min-w-[100px] justify-center ${draggedItem === 'x' || draggedItem === 'd' ? isHoveringDrop ? 'bg-green-100 border-green-500 scale-105' : 'bg-green-50 border-dashed border-green-400' : 'border-transparent'}`} onDragOver={(e) => { e.preventDefault(); setIsHoveringDrop(true); }} onDragLeave={() => setIsHoveringDrop(false)} onDrop={handleDropPhase1}>
                  <div className="text-slate-800 z-10 flex items-center whitespace-nowrap">
                    {currentC} {movedX && <span className="ml-4 text-blue-700">{eq.aNum > 0 ? '-' : '+'} <Fraction num={Math.abs(eq.aNum)} den={eq.aDen} variable="x" /></span>}
                  </div>
                </div>
              </div>
            )}
            {isPhase2 && (
              <div className="flex items-center space-x-4 text-4xl font-bold font-serif">
                <div className="flex items-center">
                  <div draggable onDragStart={(e) => handleDragStart(e, 'b')} onDragEnd={handleDragEnd} className="cursor-grab px-4 py-3 bg-purple-100 text-purple-800 border-4 border-purple-400 rounded-2xl flex items-center shadow-md">
                    <GripHorizontal className="w-5 h-5 mr-2 opacity-50" />{eq.b}
                  </div>
                  <div className="px-4 py-3 text-slate-800 italic">y</div>
                </div>
                <div className="text-slate-400">=</div>
                <div className="flex flex-col items-center relative">
                  <div className="flex items-center space-x-4 px-6 py-3 z-10 text-slate-800 whitespace-nowrap">
                    {currentC} <span className="ml-4">{eq.aNum > 0 ? '-' : '+'} <Fraction num={Math.abs(eq.aNum)} den={eq.aDen} variable="x" /></span>
                  </div>
                  <div className={`w-[120%] h-16 -mt-2 rounded-xl border-4 transition-all flex items-center justify-center ${draggedItem === 'b' ? isHoveringDrop ? 'bg-orange-100 border-orange-500 scale-105' : 'bg-orange-50 border-dashed border-orange-400' : 'border-transparent hidden'}`} onDragOver={(e) => { e.preventDefault(); setIsHoveringDrop(true); }} onDragLeave={() => setIsHoveringDrop(false)} onDrop={handleDropPhase2}>
                    {draggedItem === 'b' && <span className="font-sans font-bold text-orange-600/60">÷ Divide everything by {eq.b}</span>}
                  </div>
                </div>
              </div>
            )}
            {isPhase3 && (
              <div className="flex flex-col items-center text-4xl font-bold font-serif text-blue-700 bg-blue-50 px-8 py-6 rounded-3xl border-2 border-blue-200">
                <div className="flex items-center whitespace-nowrap">
                  <span className="italic mr-4">y</span> = <span className="ml-4"><RawFraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span><span className="mx-4">+</span><RawFraction num={currentC} den={eq.b} />
                </div>
                <button onClick={() => { setSimplified(true); setHistory(prev => [...prev, { movedX: true, movedD: true, divided: true, simplified: true, action: 'Simplified the fractions' }]); setMessage("Awesome! Fully simplified into Slope-Intercept form."); }} className="mt-8 bg-green-600 text-white font-sans text-xl px-8 py-3 rounded-xl shadow-md hover:bg-green-700 transition-all">Simplify Fractions</button>
              </div>
            )}
            {isPhase4 && (
              <div className="flex flex-col items-center">
                <div className="text-4xl font-bold font-serif text-blue-700 bg-blue-50 px-8 py-6 rounded-3xl border-2 border-blue-200 flex items-center whitespace-nowrap shadow-inner">
                  <span className="italic mr-4">y</span> = <span className="ml-4"><Fraction num={-eq.aNum} den={eq.aDen * eq.b} variable="x" /></span>
                  {currentC !== 0 && <><span className="mx-4">{(currentC / eq.b) > 0 ? "+" : "-"}</span><Fraction num={Math.abs(currentC)} den={Math.abs(eq.b)} /></>}
                </div>
                <button onClick={() => setStreak(s => s + 1)} className="mt-8 flex items-center gap-2 bg-blue-600 text-white font-sans text-xl px-8 py-4 rounded-2xl shadow-md hover:bg-blue-700 hover:-translate-y-1 transition-all"><RefreshCw className="animate-spin-slow" /> Next Equation</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MODULE 2: INTERSECTION TRUTH MACHINE (VISUAL POI) ---
const IntersectionGame = ({ onBack }) => {
  const [eq1, setEq1] = useState({ m: 2, b: -4 });
  const [eq2, setEq2] = useState({ m: -1, b: 5 });
  const [guess, setGuess] = useState({ x: 0, y: 0 });
  const [isSuccess, setIsSuccess] = useState(false);
  const [poiX, setPoiX] = useState(3);
  const scale = 15;

  const generateSystem = () => {
    const ix = Math.floor(Math.random() * 9) - 4;
    const iy = Math.floor(Math.random() * 9) - 4;
    let m1 = Math.floor(Math.random() * 5) - 2;
    let m2 = Math.floor(Math.random() * 5) - 2;
    while (m2 === m1) m2 = Math.floor(Math.random() * 5) - 2;
    
    setEq1({ m: m1, b: iy - (m1 * ix) });
    setEq2({ m: m2, b: iy - (m2 * ix) });
    setPoiX(ix);
    setGuess({ x: ix - 2, y: iy + 2 });
    setIsSuccess(false);
  };

  useEffect(() => { generateSystem(); }, []);

  const eq1_RHS = eq1.m * guess.x + eq1.b;
  const eq2_RHS = eq2.m * guess.x + eq2.b;
  const eq1_balanced = guess.y === eq1_RHS;
  const eq2_balanced = guess.y === eq2_RHS;

  useEffect(() => { setIsSuccess(eq1_balanced && eq2_balanced); }, [guess, eq1_balanced, eq2_balanced]);

  const handleGraphClick = (e) => {
    // Get the exact dimensions of the SVG element as it displays on the user's screen
    const rect = e.currentTarget.getBoundingClientRect();
    
    // Scale the mouse coordinates to the 400x400 SVG viewBox
    const scaleX = 400 / rect.width;
    const scaleY = 400 / rect.height;
    const svgX = (e.clientX - rect.left) * scaleX;
    const svgY = (e.clientY - rect.top) * scaleY;
    
    // Convert scaled coordinates to Cartesian grid coordinates
    const cartesianX = Math.round((svgX - 200) / scale);
    const cartesianY = Math.round(-(svgY - 200) / scale);
    
    // Keep it within bounds
    if(cartesianX >= -13 && cartesianX <= 13 && cartesianY >= -13 && cartesianY <= 13) {
      setGuess({ x: cartesianX, y: cartesianY });
    }
  };

  const tableRows = [-2, -1, 0, 1, 2].map(offset => poiX + offset);

  const TruthMachine = ({ eqName, m, b, rhsVal, isBalanced, colorTheme }) => {
    let rotation = 0;
    if (guess.y > rhsVal) rotation = -15;
    if (guess.y < rhsVal) rotation = 15;
    if (isBalanced) rotation = 0;

    const tColor = colorTheme === 'blue' ? 'text-blue-600' : 'text-pink-600';

    return (
      <div className={`p-4 rounded-2xl border-2 transition-all duration-500 ${isBalanced ? 'bg-green-50 border-green-400 shadow-md' : 'bg-white border-slate-200'} w-full`}>
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
          <span className={`font-bold ${isBalanced ? 'text-green-700' : tColor}`}>{eqName}</span>
          <span className={`text-xs font-bold uppercase tracking-wider ${isBalanced ? 'text-green-500' : 'text-slate-400'}`}>
            {isBalanced ? 'Balanced' : 'Unbalanced'}
          </span>
        </div>
        
        {/* Improved Substitution Display */}
        <div className="flex flex-col items-center justify-center font-mono text-sm mb-6 w-full px-2">
          {/* Equation Base Blueprint */}
          <div className="flex w-full justify-between items-center text-slate-400 font-bold mb-3 pb-3 border-b border-slate-100">
             <div className="w-1/3 text-center text-purple-400 text-lg">y</div>
             <div className="w-1/3 text-center">=</div>
             <div className="w-1/3 text-center text-blue-400 text-lg whitespace-nowrap">{fmtEq(m, b)}</div>
          </div>
          
          {/* Active Substitution Step */}
          <div className="flex w-full justify-between items-center">
             <div className={`w-1/3 text-center text-3xl font-black transition-colors ${isBalanced ? 'text-green-600' : 'text-purple-600'}`}>
                {guess.y}
             </div>
             <div className="w-1/3 flex justify-center items-center">
                {isBalanced ? <CheckCircle2 className="text-green-500 w-8 h-8" /> : <span className="text-slate-300 font-black text-2xl">?</span>}
             </div>
             <div className="w-1/3 text-center flex flex-col">
                <span className="text-slate-600 mb-1">{m}(<span className="text-blue-600 font-bold text-lg">{guess.x}</span>) {b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}</span>
                <span className={`text-2xl font-black border-t border-slate-200 pt-1 transition-colors ${isBalanced ? 'text-green-600' : 'text-orange-600'}`}>{rhsVal}</span>
             </div>
          </div>
        </div>

        {/* Balance Beam Visual */}
        <div className="relative h-20 flex items-end justify-center mb-2">
          <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-b-[20px] border-transparent border-b-slate-300 z-10"></div>
          <div className="absolute top-8 w-[80%] h-2 bg-slate-700 rounded-full transition-transform duration-500" style={{ transform: `rotate(${rotation}deg)` }}>
            {/* Left Pan (y) */}
            <div className="absolute -left-4 -top-6 flex flex-col items-center">
              <div className={`text-lg font-black rounded px-2 text-white shadow-sm transition-colors ${isBalanced ? 'bg-green-500' : 'bg-purple-500'}`}>{guess.y}</div>
              <div className="w-1 h-6 bg-slate-400"></div>
            </div>
            {/* Right Pan (mx+b) */}
            <div className="absolute -right-4 -top-6 flex flex-col items-center">
              <div className={`text-lg font-black rounded px-2 text-white shadow-sm transition-colors ${isBalanced ? 'bg-green-500' : 'bg-orange-500'}`}>{rhsVal}</div>
              <div className="w-1 h-6 bg-slate-400"></div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-6 flex justify-between items-center">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 transition-all">
          <Home size={18} /> Menu
        </button>
        <button onClick={generateSystem} className="flex items-center gap-2 bg-purple-50 text-purple-700 border border-purple-200 font-semibold px-4 py-2 rounded-xl hover:bg-purple-100 transition-colors">
          <RefreshCw size={18} /> New System
        </button>
      </div>

      <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border shadow-sm transition-all duration-500 ${isSuccess ? 'bg-green-50 border-green-200 text-green-800 scale-[1.01]' : 'bg-slate-800 border-slate-700 text-white'}`}>
        {isSuccess ? <CheckCircle2 className="shrink-0 w-8 h-8" /> : <Crosshair className="shrink-0 w-8 h-8 text-purple-400 animate-pulse" />}
        <div>
          <h2 className="font-bold text-lg">{isSuccess ? "System Solved!" : "Find the Solution"}</h2>
          <p className="opacity-90 font-medium">
            Click the graph <ArrowRightCircle size={16} className="inline mx-1"/> Make both Truth Machines turn <span className="font-bold text-green-400">GREEN</span> at the same time.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white p-4 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center relative overflow-hidden">
          <h3 className="font-bold text-slate-700 w-full mb-4 px-2">Interactive Graph</h3>
          <svg width="100%" viewBox="0 0 400 400" className="bg-slate-50 border border-slate-200 rounded-2xl cursor-crosshair shadow-inner" onClick={handleGraphClick}>
            {[...Array(27)].map((_, i) => {
              const val = i - 13; const pos = i * scale - 5;
              const showLabel = val !== 0 && (val % 5 === 0 || Math.abs(val) === 1);
              return (
              <g key={i}>
                <line x1={0} y1={pos} x2={400} y2={pos} stroke="#e2e8f0" strokeWidth="1" />
                <line x1={pos} y1={0} x2={pos} y2={400} stroke="#e2e8f0" strokeWidth="1" />
                {showLabel && <text x={200 + 8} y={pos + 4} className="text-[10px] font-mono fill-slate-400" textAnchor="start">{-val}</text>}
                {showLabel && <text x={pos} y={200 + 16} className="text-[10px] font-mono fill-slate-400" textAnchor="middle">{val}</text>}
              </g>
            )})}
            <line x1={0} y1={200} x2={400} y2={200} stroke="#94a3b8" strokeWidth="2" />
            <line x1={200} y1={0} x2={200} y2={400} stroke="#94a3b8" strokeWidth="2" />
            
            <line x1={200 + -15 * scale} y1={200 - (eq1.m * -15 + eq1.b) * scale} x2={200 + 15 * scale} y2={200 - (eq1.m * 15 + eq1.b) * scale} stroke="#3b82f6" strokeWidth="3" opacity="0.8" />
            <line x1={200 + -15 * scale} y1={200 - (eq2.m * -15 + eq2.b) * scale} x2={200 + 15 * scale} y2={200 - (eq2.m * 15 + eq2.b) * scale} stroke="#ec4899" strokeWidth="3" opacity="0.8" />

            <g transform={`translate(${200 + guess.x * scale}, ${200 - guess.y * scale})`} className="transition-all duration-300 ease-out">
              <circle cx="0" cy="0" r="14" fill={isSuccess ? "rgba(34, 197, 94, 0.3)" : "rgba(168, 85, 247, 0.3)"} className="animate-ping" />
              <circle cx="0" cy="0" r="6" fill={isSuccess ? "#22c55e" : "#a855f7"} />
            </g>
          </svg>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 flex flex-col md:flex-row items-center gap-6">
            <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-xs text-slate-500 uppercase font-bold mb-2">Test Point (Click Graph)</span>
              <div className="flex items-center gap-2 text-3xl font-mono font-black">
                (<span className="text-blue-600 bg-blue-100 px-2 rounded">{guess.x}</span>, 
                 <span className="text-purple-600 bg-purple-100 px-2 rounded">{guess.y}</span>)
              </div>
            </div>

            <div className="flex-grow w-full">
              <div className="grid grid-cols-2 gap-4 text-sm font-mono text-center">
                <div className="border border-blue-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-blue-100 text-blue-800 font-bold py-1">Line 1 (Blue)</div>
                  <div className="grid grid-cols-2 bg-slate-50 border-b border-blue-100 font-bold text-slate-400">
                    <div className="py-1">x</div><div className="py-1 border-l border-blue-100">y</div>
                  </div>
                  {tableRows.map(x => {
                    const isSelected = guess.x === x;
                    const y = eq1.m * x + eq1.b;
                    return (
                      <div key={x} className={`grid grid-cols-2 border-b border-slate-100 last:border-0 transition-colors ${isSelected ? 'bg-blue-500 text-white font-bold' : 'bg-white text-slate-700'}`}>
                        <div className="py-1">{x}</div>
                        <div className={`py-1 border-l ${isSelected ? 'border-blue-400' : 'border-slate-100'}`}>{y}</div>
                      </div>
                    )
                  })}
                </div>
                <div className="border border-pink-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-pink-100 text-pink-800 font-bold py-1">Line 2 (Pink)</div>
                  <div className="grid grid-cols-2 bg-slate-50 border-b border-pink-100 font-bold text-slate-400">
                    <div className="py-1">x</div><div className="py-1 border-l border-pink-100">y</div>
                  </div>
                  {tableRows.map(x => {
                    const isSelected = guess.x === x;
                    const y = eq2.m * x + eq2.b;
                    return (
                      <div key={x} className={`grid grid-cols-2 border-b border-slate-100 last:border-0 transition-colors ${isSelected ? 'bg-pink-500 text-white font-bold' : 'bg-white text-slate-700'}`}>
                        <div className="py-1">{x}</div>
                        <div className={`py-1 border-l ${isSelected ? 'border-pink-400' : 'border-slate-100'}`}>{y}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <TruthMachine eqName="Line 1" m={eq1.m} b={eq1.b} rhsVal={eq1_RHS} isBalanced={eq1_balanced} colorTheme="blue" />
            <TruthMachine eqName="Line 2" m={eq2.m} b={eq2.b} rhsVal={eq2_RHS} isBalanced={eq2_balanced} colorTheme="pink" />
          </div>
        </div>
      </div>
    </div>
  );
};


// --- MODULE 3: ALGEBRAIC SOLVER (ROADMAP + LHS = RHS) ---
const AlgebraicSolver = ({ onBack }) => {
  const problems = {
    1: {
      title: "Level 1: Lines & Output",
      icon: "🔥",
      text: "Line 1: This line has a Rate of Change of 3 and an Initial Value of -2.\nLine 2: This linear pattern is going up by 2 and figure 0 has an output of 4.",
      m1: 3, b1: -2, m2: 2, b2: 4,
    },
    2: {
      title: "Level 2: Visual Patterns",
      icon: "🔥🔥",
      text: "Pattern 1 (squares): Starts with 5 squares and decreases by 3 each time.\nPattern 2 (circles): Starts with 7 circles and decreases by 1 each time.",
      m1: -3, b1: 5, m2: -1, b2: 7,
    },
    3: {
      title: "Level 3: Real World Money",
      icon: "🔥🔥🔥",
      text: "Situation 1: You have $5 and spend $0.20 everyday.\nSituation 2: Your friend has $6 and spends $0.25 everyday.\nWhen will you each have the same amount of money?",
      m1: -0.20, b1: 5, m2: -0.25, b2: 6,
    }
  };

  const [level, setLevel] = useState(null);
  
  // Phase mapping for the roadmap timeline
  const phaseOrder = ['intro', 'extract', 'setup', 'solveX', 'solveY', 'success'];
  const [phase, setPhase] = useState('intro'); 
  const phaseIdx = phaseOrder.indexOf(phase);

  const [inputs, setInputs] = useState({ m1: "", b1: "", m2: "", b2: "" });
  const [errorMsg, setErrorMsg] = useState("");
  
  // Setup Phase State
  const [setupSlots, setSetupSlots] = useState({ lhs: null, rhs: null });
  const [draggedSetup, setDraggedSetup] = useState(null);

  // Solve Phase State (Sub-steps for trail)
  const [movedX, setMovedX] = useState(false);
  const [movedConst, setMovedConst] = useState(false);
  const [simplified, setSimplified] = useState(false);
  const [divided, setDivided] = useState(false);
  const [solveDragged, setSolveDragged] = useState(null);
  const [solveHistory, setSolveHistory] = useState([]); // Tracks specific actions for precise undo

  const prob = problems[level];
  const finalX = prob ? (prob.b2 - prob.b1) / (prob.m1 - prob.m2) : 0;
  const finalY = prob ? prob.m1 * finalX + prob.b1 : 0;
  
  const handleExtractCheck = () => {
    if (parseFloat(inputs.m1) === prob.m1 && parseFloat(inputs.b1) === prob.b1 && parseFloat(inputs.m2) === prob.m2 && parseFloat(inputs.b2) === prob.b2) {
      setErrorMsg("");
      setPhase('setup');
    } else {
      let hint = "Double check your numbers! ";
      if (level === 1) hint += "Rate of Change is your slope (m). Initial Value / Figure 0 is your y-intercept (b).";
      if (level === 2) hint += "How much it 'decreases by each time' is your slope (m). What it 'starts with' is your y-intercept (b). Remember negative signs!";
      if (level === 3) hint += "Money spent everyday is a negative slope (-m). The starting money is the y-intercept (b).";
      setErrorMsg(hint);
    }
  };

  // --- UNDO / STEP BACK LOGIC ---
  const handleUndo = () => {
    if (phase === 'success') {
      setPhase('solveY');
    } else if (phase === 'solveY') {
      setPhase('solveX');
    } else if (phase === 'solveX') {
      if (solveHistory.length > 0) {
        const lastAction = solveHistory[solveHistory.length - 1];
        if (lastAction === 'divided') setDivided(false);
        if (lastAction === 'simplified') setSimplified(false);
        if (lastAction === 'movedConst') setMovedConst(false);
        if (lastAction === 'movedX') setMovedX(false);
        setSolveHistory(prev => prev.slice(0, -1));
      } else {
        setPhase('setup');
      }
    } else if (phase === 'setup') {
      if (setupSlots.lhs || setupSlots.rhs) {
        setSetupSlots({lhs: null, rhs: null});
      } else {
        setPhase('extract');
      }
    } else if (phase === 'extract') {
      setPhase('intro');
      setLevel(null);
      setInputs({m1:"",b1:"",m2:"",b2:""});
      setErrorMsg("");
    }
  };

  // Drag Handlers for SETUP
  const handleSetupDragStart = (e, eqNum) => {
    setDraggedSetup(eqNum);
    e.dataTransfer.setData('text/plain', eqNum);
  };
  const handleSetupDrop = (e, slot) => {
    e.preventDefault();
    const item = e.dataTransfer.getData('text/plain');
    if(item === '1' || item === '2') {
      setSetupSlots(prev => ({ ...prev, [slot]: parseInt(item) }));
    }
    setDraggedSetup(null);
  };

  // Drag Handlers for SOLVE X
  const handleSolveDragStart = (e, type) => {
    setSolveDragged(type);
    e.dataTransfer.setData('text/plain', type);
  };
  const handleSolveDropLHS = (e) => {
    e.preventDefault();
    if(e.dataTransfer.getData('text/plain') === 'x_rhs' && !movedX) {
      setMovedX(true);
      setSolveHistory(prev => [...prev, 'movedX']);
    }
    setSolveDragged(null);
  };
  const handleSolveDropRHS = (e) => {
    e.preventDefault();
    if(e.dataTransfer.getData('text/plain') === 'const_lhs' && !movedConst) {
      setMovedConst(true);
      setSolveHistory(prev => [...prev, 'movedConst']);
    }
    if(e.dataTransfer.getData('text/plain') === 'coef_lhs' && simplified && !divided) {
      setDivided(true);
      setSolveHistory(prev => [...prev, 'divided']);
    }
    setSolveDragged(null);
  };

  const handleSimplify = () => {
    setSimplified(true);
    setSolveHistory(prev => [...prev, 'simplified']);
  };

  const resetMod = () => {
    setPhase('intro'); setLevel(null); setInputs({m1:"",b1:"",m2:"",b2:""});
    setSetupSlots({lhs:null,rhs:null}); setMovedX(false); setMovedConst(false);
    setSimplified(false); setDivided(false); setErrorMsg(""); setSolveHistory([]);
  }

  // Visual component for a term box
  const TermBox = ({ val, variable, draggable, onDragStart, type, color }) => (
    <div 
      draggable={draggable} 
      onDragStart={(e) => draggable && onDragStart(e, type)}
      className={`px-3 py-2 rounded-lg font-bold font-serif text-xl md:text-2xl shadow-sm border-2 ${draggable ? `cursor-grab border-${color}-400 bg-${color}-50 text-${color}-700 hover:-translate-y-1` : `border-transparent bg-slate-100 text-slate-600`} transition-all flex items-center gap-1`}
    >
      {draggable && <GripHorizontal size={16} className="opacity-40" />}
      {val > 0 ? '+' : ''}{val}{variable}
    </div>
  );

  // --- ROADMAP & SOLUTION TRAIL SIDEBAR ---
  const RoadmapSidebar = () => {
    const steps = [
      { 
        id: 'extract', num: 1, title: 'Gather Info', icon: <Check size={16}/>,
        isPast: phaseIdx > 1, isCurrent: phaseIdx === 1,
        content: phaseIdx > 1 && (
          <div className="mt-2 p-2 bg-slate-50 rounded-lg border border-slate-200 font-mono text-sm shadow-inner space-y-1">
            <div className="text-blue-600">y = {fmtEq(prob.m1, prob.b1)}</div>
            <div className="text-pink-600">y = {fmtEq(prob.m2, prob.b2)}</div>
          </div>
        )
      },
      { 
        id: 'setup', num: 2, title: 'Setup LHS = RHS', icon: <Scale size={16}/>,
        isPast: phaseIdx > 2, isCurrent: phaseIdx === 2,
        content: phaseIdx > 2 && (
          <div className="mt-2 p-2 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-200 font-mono text-sm font-bold shadow-inner text-center">
            {fmtEq(prob.m1, prob.b1)} = {fmtEq(prob.m2, prob.b2)}
          </div>
        )
      },
      { 
        id: 'solveX', num: 3, title: 'Solve for x', icon: <Move size={16}/>,
        isPast: phaseIdx > 3, isCurrent: phaseIdx === 3,
        content: (phaseIdx > 3 || movedX) && (
          <div className="mt-2 p-2 bg-slate-50 rounded-lg border border-slate-200 font-mono text-xs shadow-inner space-y-1">
            {movedX && <div className="text-slate-500">{prob.m1}x {prob.m2>0?'-':'+'} {Math.abs(prob.m2)}x {prob.b1>=0?'+':'-'} {Math.abs(prob.b1)} = {prob.b2}</div>}
            {movedConst && <div className="text-slate-500">{prob.m1}x {prob.m2>0?'-':'+'} {Math.abs(prob.m2)}x = {prob.b2} {prob.b1>0?'-':'+'} {Math.abs(prob.b1)}</div>}
            {simplified && <div className="text-slate-600 font-bold">{prob.m1-prob.m2}x = {prob.b2-prob.b1}</div>}
            {divided && <div className="text-green-600 font-bold bg-green-50 p-1 rounded mt-1 text-center text-sm border border-green-200">x = {finalX}</div>}
          </div>
        )
      },
      { 
        id: 'solveY', num: 4, title: 'Solve for y', icon: <ArrowDown size={16}/>,
        isPast: phaseIdx > 4, isCurrent: phaseIdx === 4,
        content: phaseIdx > 4 && (
          <div className="mt-2 p-2 bg-purple-50 text-purple-700 rounded-lg border border-purple-200 font-mono text-sm font-bold shadow-inner text-center">
            y = {finalY}
          </div>
        )
      },
      { 
        id: 'success', num: 5, title: 'Final Answer', icon: <MapPin size={16}/>,
        isPast: phaseIdx > 5, isCurrent: phaseIdx === 5,
        content: phaseIdx === 5 && (
          <div className="mt-2 p-2 bg-green-100 text-green-700 rounded-lg border-2 border-green-400 font-mono text-lg font-black shadow-inner text-center">
            ({finalX}, {finalY})
          </div>
        )
      }
    ];

    return (
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 h-full">
        <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
          <History size={16} className="text-indigo-500"/> Problem Roadmap
        </h3>
        
        <div className="relative border-l-2 border-slate-100 ml-4 space-y-6">
          {steps.map((step, idx) => {
            const isFuture = !step.isPast && !step.isCurrent;
            const colorClass = step.isPast ? "bg-indigo-500 text-white border-indigo-500" 
                             : step.isCurrent ? "bg-white text-indigo-600 border-4 border-indigo-400 scale-125" 
                             : "bg-slate-100 text-slate-400 border-slate-200";
            
            return (
              <div key={step.id} className="relative pl-6">
                <div className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300 ${colorClass}`}>
                  {step.isPast ? <Check size={12}/> : <div className="text-[10px] font-bold">{step.num}</div>}
                </div>
                <div>
                  <div className={`font-bold transition-colors ${step.isCurrent ? 'text-indigo-700 text-lg' : step.isPast ? 'text-slate-700' : 'text-slate-400'}`}>
                    {step.title}
                  </div>
                  {/* The actual Trail history populates here */}
                  <div className={`transition-all duration-500 overflow-hidden ${step.content ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
                    {step.content}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 transition-all">
            <Home size={18} /> Menu
          </button>
          {phase !== 'intro' && (
            <button onClick={handleUndo} className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl shadow-sm border border-indigo-200 transition-all animate-in zoom-in">
              <ArrowLeft size={18} /> Step Back
            </button>
          )}
        </div>
        {level && (
          <div className="px-4 py-2 bg-indigo-50 text-indigo-700 font-bold rounded-xl border border-indigo-200 flex items-center gap-2 hidden md:flex">
            <span>{prob.icon}</span> {prob.title}
          </div>
        )}
      </div>

      {phase === 'intro' && (
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 text-center max-w-2xl mx-auto">
          <Calculator size={48} className="text-indigo-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Algebraic System Solver</h2>
          <p className="text-slate-600 mb-8">Follow the exact algebraic steps to solve for the point of intersection. Watch your "Solution Trail" build up as you progress!</p>
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map(lvl => (
              <button key={lvl} onClick={() => setLevel(lvl) || setPhase('extract')} className="p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl font-bold text-slate-700 hover:text-indigo-700 transition-all flex items-center justify-between">
                <span>{problems[lvl].icon} {problems[lvl].title}</span>
                <ChevronRight size={20} />
              </button>
            ))}
          </div>
        </div>
      )}

      {phase !== 'intro' && (
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200">
          <div className="bg-slate-800 text-white p-6 border-b-4 border-indigo-500 flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2">Word Problem</h3>
              <p className="text-lg font-medium whitespace-pre-wrap">{prob.text}</p>
            </div>
          </div>
          
          <div className="p-4 md:p-6 bg-slate-50 min-h-[500px] flex flex-col lg:flex-row gap-6">
            
            {/* LEFT SIDEBAR: ROADMAP & TRAIL */}
            <div className="w-full lg:w-1/3 shrink-0">
              <RoadmapSidebar />
            </div>

            {/* RIGHT SIDE: ACTIVE WORKSPACE */}
            <div className="w-full lg:w-2/3 flex flex-col justify-center bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200">
              
              {/* PHASE 1: EXTRACT */}
              {phase === 'extract' && (
                <div className="animate-in slide-in-from-right-8 fade-in duration-500">
                  <div className="mb-6 p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-4 items-start">
                    <Target className="text-indigo-500 shrink-0 mt-1"/>
                    <div>
                      <h4 className="font-bold text-indigo-800">Goal: Find 'm' and 'b'</h4>
                      <p className="text-indigo-600 text-sm">Every line follows the blueprint <b>y = mx + b</b>. Extract the Rate of Change (m) and the Starting Amount (b) from the story above.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                    <div className="bg-slate-50 p-5 rounded-2xl border-2 border-blue-200 shadow-sm">
                      <h4 className="font-bold text-blue-600 mb-4 border-b pb-2">Equation 1</h4>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Rate of Change (m)</label>
                          <input type="number" step="0.01" value={inputs.m1} onChange={e=>setInputs({...inputs, m1: e.target.value})} className="w-full p-2 border-2 rounded-lg bg-white font-mono text-lg focus:border-blue-400 focus:outline-none" placeholder="m =" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Initial Value (b)</label>
                          <input type="number" step="0.01" value={inputs.b1} onChange={e=>setInputs({...inputs, b1: e.target.value})} className="w-full p-2 border-2 rounded-lg bg-white font-mono text-lg focus:border-blue-400 focus:outline-none" placeholder="b =" />
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-2xl border-2 border-pink-200 shadow-sm">
                      <h4 className="font-bold text-pink-600 mb-4 border-b pb-2">Equation 2</h4>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Rate of Change (m)</label>
                          <input type="number" step="0.01" value={inputs.m2} onChange={e=>setInputs({...inputs, m2: e.target.value})} className="w-full p-2 border-2 rounded-lg bg-white font-mono text-lg focus:border-pink-400 focus:outline-none" placeholder="m =" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Initial Value (b)</label>
                          <input type="number" step="0.01" value={inputs.b2} onChange={e=>setInputs({...inputs, b2: e.target.value})} className="w-full p-2 border-2 rounded-lg bg-white font-mono text-lg focus:border-pink-400 focus:outline-none" placeholder="b =" />
                        </div>
                      </div>
                    </div>
                  </div>
                  {errorMsg && <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl font-bold text-red-600 flex items-start gap-3 animate-in zoom-in-95"><AlertCircle className="shrink-0 mt-0.5" /> <div className="text-sm">{errorMsg}</div></div>}
                  <div className="mt-8 flex justify-end">
                    <button onClick={handleExtractCheck} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2">Verify Equations <ChevronRight size={18}/></button>
                  </div>
                </div>
              )}

              {/* PHASE 2: SETUP LHS=RHS */}
              {phase === 'setup' && (
                <div className="animate-in slide-in-from-right-8 fade-in duration-500 flex flex-col items-center">
                  <div className="w-full mb-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-4 items-start">
                    <Target className="text-indigo-500 shrink-0 mt-1"/>
                    <div>
                      <h4 className="font-bold text-indigo-800">Goal: Build the LHS = RHS Equation</h4>
                      <p className="text-indigo-600 text-sm">We are looking for the exact moment where <b>y = y</b>. Therefore, we can set their blueprints equal to each other! Drag the expressions into the slots below.</p>
                    </div>
                  </div>
                  
                  {/* Available Expressions */}
                  <div className="flex gap-4 mb-8">
                    {(!setupSlots.lhs && setupSlots.rhs !== 1) && (
                      <div draggable onDragStart={(e) => handleSetupDragStart(e, 1)} className="cursor-grab bg-blue-50 text-blue-700 border-2 border-blue-300 shadow-sm px-6 py-3 rounded-xl font-mono text-xl font-bold hover:-translate-y-1 transition-transform flex items-center gap-2">
                        <GripHorizontal size={18} className="opacity-50"/> {fmtEq(prob.m1, prob.b1)}
                      </div>
                    )}
                    {(!setupSlots.rhs && setupSlots.lhs !== 2) && (
                      <div draggable onDragStart={(e) => handleSetupDragStart(e, 2)} className="cursor-grab bg-pink-50 text-pink-700 border-2 border-pink-300 shadow-sm px-6 py-3 rounded-xl font-mono text-xl font-bold hover:-translate-y-1 transition-transform flex items-center gap-2">
                        <GripHorizontal size={18} className="opacity-50"/> {fmtEq(prob.m2, prob.b2)}
                      </div>
                    )}
                  </div>

                  {/* Drop Zones */}
                  <div className="flex flex-row flex-wrap justify-center items-center gap-4 w-full">
                    <div onDragOver={e => e.preventDefault()} onDrop={e => handleSetupDrop(e, 'lhs')} className={`flex-1 min-w-[200px] h-24 rounded-2xl border-4 border-dashed flex items-center justify-center transition-colors ${draggedSetup ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 bg-slate-50'}`}>
                      {setupSlots.lhs === 1 ? <span className="font-mono text-xl font-bold text-blue-700">{fmtEq(prob.m1, prob.b1)}</span> : 
                       setupSlots.lhs === 2 ? <span className="font-mono text-xl font-bold text-pink-700">{fmtEq(prob.m2, prob.b2)}</span> : 
                       <span className="text-slate-400 font-bold tracking-widest uppercase text-sm">LHS Drop</span>}
                    </div>
                    <div className="text-4xl font-black text-slate-300">=</div>
                    <div onDragOver={e => e.preventDefault()} onDrop={e => handleSetupDrop(e, 'rhs')} className={`flex-1 min-w-[200px] h-24 rounded-2xl border-4 border-dashed flex items-center justify-center transition-colors ${draggedSetup ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 bg-slate-50'}`}>
                      {setupSlots.rhs === 1 ? <span className="font-mono text-xl font-bold text-blue-700">{fmtEq(prob.m1, prob.b1)}</span> : 
                       setupSlots.rhs === 2 ? <span className="font-mono text-xl font-bold text-pink-700">{fmtEq(prob.m2, prob.b2)}</span> : 
                       <span className="text-slate-400 font-bold tracking-widest uppercase text-sm">RHS Drop</span>}
                    </div>
                  </div>

                  {setupSlots.lhs && setupSlots.rhs && (
                    <button onClick={() => setPhase('solveX')} className="mt-8 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2 animate-in zoom-in self-end">
                      Start Solving <ChevronRight size={18}/>
                    </button>
                  )}
                </div>
              )}

              {/* PHASE 3: SOLVE X (DRAG AND DROP ALGEBRA) */}
              {phase === 'solveX' && (
                <div className="animate-in slide-in-from-right-8 fade-in duration-500 flex flex-col items-center w-full">
                  
                  <div className="w-full mb-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-4 items-start">
                    <Target className="text-indigo-500 shrink-0 mt-1"/>
                    <div>
                      <h4 className="font-bold text-indigo-800">Goal: Isolate 'x'</h4>
                      <p className="text-indigo-600 text-sm font-medium">
                        {!movedX ? "Group the x-terms on the Left Side. Drag the right x-term across the equals sign." :
                         !movedConst ? "Group numbers on the Right Side. Drag the left constant across." :
                         !simplified ? "Math time! Simplify the terms on both sides." :
                         "Isolate x. Drag the coefficient under the right side to divide."}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Equation Area - Using flex-row flex-wrap to prevent vertical stacking */}
                  <div className={`w-full flex flex-row flex-wrap justify-center items-center gap-4 bg-slate-50 p-4 md:p-6 rounded-3xl border-2 transition-all duration-700 ${divided ? 'border-green-300 bg-green-50 scale-95 pointer-events-none' : 'border-slate-200'}`}>
                    
                    {/* LHS ZONE */}
                    <div className={`flex items-center gap-2 px-3 py-4 rounded-xl transition-all ${solveDragged && !movedX && solveDragged === 'x_rhs' ? 'bg-blue-100 border-2 border-dashed border-blue-400' : 'border-2 border-transparent'}`} onDragOver={e => e.preventDefault()} onDrop={handleSolveDropLHS}>
                      {!divided && (
                        <TermBox val={simplified ? (prob.m1 - prob.m2) : prob.m1} variable="x" type="coef_lhs" draggable={simplified && !divided} onDragStart={handleSolveDragStart} color="blue" />
                      )}
                      {divided && <div className="text-3xl md:text-4xl font-serif font-black text-blue-700 px-4">x</div>}

                      {!movedConst && !simplified && (
                        <TermBox val={prob.b1} variable="" type="const_lhs" draggable={movedX && !movedConst} onDragStart={handleSolveDragStart} color="purple" />
                      )}
                      {movedX && !simplified && (
                        <div className="text-blue-600 font-serif font-bold text-xl md:text-2xl px-2 animate-in slide-in-from-right">{prob.m2 > 0 ? '-' : '+'}{Math.abs(prob.m2)}x</div>
                      )}
                    </div>

                    <div className="text-3xl md:text-4xl font-black text-slate-300">=</div>

                    {/* RHS ZONE */}
                    <div className={`flex flex-col items-center justify-center min-w-[120px] gap-2 px-3 py-4 rounded-xl transition-all ${solveDragged && !movedConst && solveDragged === 'const_lhs' ? 'bg-orange-100 border-2 border-dashed border-orange-400' : solveDragged === 'coef_lhs' ? 'bg-green-100 border-2 border-dashed border-green-400' : 'border-2 border-transparent'}`} onDragOver={e => e.preventDefault()} onDrop={handleSolveDropRHS}>
                      <div className="flex items-center gap-2 z-10">
                        {!movedX && !simplified && (
                          <TermBox val={prob.m2} variable="x" type="x_rhs" draggable={!movedX} onDragStart={handleSolveDragStart} color="blue" />
                        )}
                        
                        <div className="font-serif font-bold text-xl md:text-2xl text-slate-700 px-2">
                          {simplified ? (prob.b2 - prob.b1) : prob.b2 > 0 && !movedX ? `+${prob.b2}` : prob.b2}
                        </div>

                        {movedConst && !simplified && (
                          <div className="text-orange-600 font-serif font-bold text-xl md:text-2xl px-2 animate-in slide-in-from-left">{prob.b1 > 0 ? '-' : '+'}{Math.abs(prob.b1)}</div>
                        )}
                      </div>

                      {/* Division line when coefficient dropped */}
                      {divided && (
                        <>
                          <div className="w-full h-1 bg-slate-800 rounded animate-in fade-in"></div>
                          <div className="font-serif font-bold text-xl md:text-2xl text-blue-700 animate-in slide-in-from-top">{prob.m1 - prob.m2}</div>
                        </>
                      )}
                    </div>
                  </div>

                  {movedX && movedConst && !simplified && (
                    <button onClick={handleSimplify} className="mt-8 px-8 py-3 bg-green-600 text-white font-bold rounded-xl shadow-md hover:bg-green-700 transition-all animate-in zoom-in">Simplify Terms</button>
                  )}

                  {divided && (
                    <button onClick={() => setPhase('solveY')} className="mt-8 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2 animate-in zoom-in self-end">
                      Next Step <ChevronRight size={18}/>
                    </button>
                  )}
                </div>
              )}

              {/* PHASE 4: SOLVE Y */}
              {phase === 'solveY' && (() => {
                return (
                  <div className="animate-in slide-in-from-right-8 fade-in duration-500 flex flex-col items-center w-full">
                    <div className="w-full mb-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-4 items-start">
                      <Target className="text-indigo-500 shrink-0 mt-1"/>
                      <div>
                        <h4 className="font-bold text-indigo-800">Goal: Find the 'y' value</h4>
                        <p className="text-indigo-600 text-sm">We proved they intersect at <strong className="bg-white px-1 rounded text-blue-600 border border-blue-200">x = {finalX}</strong>. Substitute this 'x' back into EITHER original equation to find 'y'.</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                        <h4 className="font-bold text-slate-400 mb-3 uppercase text-xs tracking-wider">Using Eq 1</h4>
                        <div className="font-serif text-slate-500 mb-2">y = {prob.m1}x {prob.b1 >= 0 ? '+' : '-'} {Math.abs(prob.b1)}</div>
                        <div className="font-serif font-bold text-slate-800 mb-2 border-l-4 border-blue-400 pl-3 bg-white py-1 shadow-sm">
                          y = {prob.m1}(<span className="text-blue-600">{finalX}</span>) {prob.b1 >= 0 ? '+' : '-'} {Math.abs(prob.b1)}
                        </div>
                        <div className="font-serif font-bold text-slate-500 border-l-4 border-slate-300 pl-3 py-1 text-opacity-50">
                          y = {prob.m1 * finalX} {prob.b1 >= 0 ? '+' : '-'} {Math.abs(prob.b1)}
                        </div>
                      </div>
                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                        <h4 className="font-bold text-slate-400 mb-3 uppercase text-xs tracking-wider">Using Eq 2</h4>
                        <div className="font-serif text-slate-500 mb-2">y = {prob.m2}x {prob.b2 >= 0 ? '+' : '-'} {Math.abs(prob.b2)}</div>
                        <div className="font-serif font-bold text-slate-800 mb-2 border-l-4 border-pink-400 pl-3 bg-white py-1 shadow-sm">
                          y = {prob.m2}(<span className="text-blue-600">{finalX}</span>) {prob.b2 >= 0 ? '+' : '-'} {Math.abs(prob.b2)}
                        </div>
                        <div className="font-serif font-bold text-slate-500 border-l-4 border-slate-300 pl-3 py-1 text-opacity-50">
                          y = {prob.m2 * finalX} {prob.b2 >= 0 ? '+' : '-'} {Math.abs(prob.b2)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-col items-center animate-in slide-in-from-bottom">
                      <ArrowDown className="text-slate-300 mb-2" />
                      <div className="text-3xl font-serif font-black text-purple-600 bg-purple-50 px-8 py-3 rounded-xl shadow-sm border border-purple-200">
                        y = {finalY}
                      </div>
                    </div>

                    <button onClick={() => setPhase('success')} className="mt-8 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-all animate-in zoom-in self-end flex gap-2 items-center">
                      Complete <Zap size={18}/>
                    </button>
                  </div>
                );
              })()}

              {/* PHASE 5: SUCCESS */}
              {phase === 'success' && (
                <div className="animate-in zoom-in fade-in duration-500 flex flex-col items-center text-center">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 size={40} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 mb-2">Problem Complete!</h2>
                  <p className="text-slate-600 mb-8">You successfully solved for the Point of Intersection using the LHS = RHS method.</p>
                  
                  <div className="bg-indigo-50 p-6 rounded-2xl shadow-sm border border-indigo-100 mb-8 w-full max-w-sm">
                    <span className="text-indigo-400 font-bold uppercase tracking-widest text-xs block mb-2">Final Target Reached</span>
                    <div className="text-4xl font-mono font-black text-indigo-700">
                      ({finalX}, {finalY})
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button onClick={resetMod} className="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all">Try Another Level</button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
};


// --- MAIN APP ENTRY (MENU) ---
export default function App() {
  const [currentView, setCurrentView] = useState('menu');

  if (currentView === 'transform') return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800 selection:bg-blue-200">
      <div className="max-w-7xl mx-auto"><TransformGame onBack={() => setCurrentView('menu')} /></div>
    </div>
  );

  if (currentView === 'intersect') return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800 selection:bg-purple-200">
      <div className="max-w-7xl mx-auto"><IntersectionGame onBack={() => setCurrentView('menu')} /></div>
    </div>
  );

  if (currentView === 'algebraic') return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800 selection:bg-indigo-200">
      <div className="max-w-7xl mx-auto"><AlgebraicSolver onBack={() => setCurrentView('menu')} /></div>
    </div>
  );

  // MAIN MENU RENDER
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 font-sans text-slate-800">
      <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 tracking-tight mb-4 drop-shadow-sm">
          Algebra Master Suite
        </h1>
        <p className="text-xl text-slate-500 font-medium">Interactive visualizers for Grade 9 Math</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl px-4 animate-in fade-in zoom-in-95 duration-500 delay-150">
        
        {/* Module 1 Card */}
        <div onClick={() => setCurrentView('transform')} className="group cursor-pointer bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border-2 border-transparent hover:border-blue-400 relative overflow-hidden flex flex-col">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="bg-blue-100 text-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-inner shrink-0">
            <Move size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">1. Transformer</h2>
          <p className="text-slate-600 leading-relaxed mb-6 flex-grow">
            Drag and drop algebraic terms across the equals sign to transform Standard Form into Slope-Intercept Form ($y=mx+b$).
          </p>
          <div className="text-blue-600 font-bold flex items-center gap-2 group-hover:gap-4 transition-all">Launch <ArrowRightCircle size={20} /></div>
        </div>

        {/* Module 2 Card */}
        <div onClick={() => setCurrentView('intersect')} className="group cursor-pointer bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border-2 border-transparent hover:border-purple-400 relative overflow-hidden flex flex-col">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="bg-purple-100 text-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-inner shrink-0">
            <Scale size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">2. Visual POI</h2>
          <p className="text-slate-600 leading-relaxed mb-6 flex-grow">
            Explore intersection visually. Use interactive Tables and Truth Machines to prove why LHS must equal RHS for a solution.
          </p>
          <div className="text-purple-600 font-bold flex items-center gap-2 group-hover:gap-4 transition-all">Launch <ArrowRightCircle size={20} /></div>
        </div>

        {/* Module 3 Card */}
        <div onClick={() => setCurrentView('algebraic')} className="group cursor-pointer bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border-2 border-transparent hover:border-indigo-400 relative overflow-hidden flex flex-col">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="bg-indigo-100 text-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-inner shrink-0">
            <Calculator size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">3. Algebraic Solver</h2>
          <p className="text-slate-600 leading-relaxed mb-6 flex-grow">
            Step-by-step interactive algebra. Drag and drop terms across the equals sign to isolate variables and solve systems.
          </p>
          <div className="text-indigo-600 font-bold flex items-center gap-2 group-hover:gap-4 transition-all">Launch <ArrowRightCircle size={20} /></div>
        </div>

      </div>
    </div>
  );
}

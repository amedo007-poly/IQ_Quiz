import React, { useState } from 'react';
import { Brain, Clock, CheckCircle, AlertCircle, Trophy, Zap, Target, Crown } from 'lucide-react';

export default function IQTest() {
  const [testMode, setTestMode] = useState(null); // 'quick', 'standard', 'expert'
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState({});
  const [currentQuestionStartTime, setCurrentQuestionStartTime] = useState(Date.now());

  // Centralized reset to menu to avoid any ordering issues of multiple setState calls
  const resetToMenu = React.useCallback(() => {
    setFinished(false);
    setShowResults(false);
    setStarted(false);
    setCurrentQuestion(0);
    setAnswers({});
    setQuestionStartTime({});
    setCurrentQuestionStartTime(Date.now());
    setTimeLeft(0);
    // Ensure this runs last so the guard (!testMode) kicks in immediately
    setTestMode(null);
  }, []);

  // Quick Test - 30 questions, 40 minutes (Progressive: Medium → Hard)
  const quickQuestions = [
    // Start with Medium (1.5 pts each)
    { id: 1, type: "Pattern", question: "2, 6, 12, 20, 30, ?", options: ["40", "42", "44", "46"], correct: 1, difficulty: "medium" },
    { id: 2, type: "Analogy", question: "BIRD is to NEST as BEAR is to:", options: ["Cave", "Forest", "Den", "Mountain"], correct: 2, difficulty: "medium" },
    { id: 3, type: "Math", question: "What is 15% of 80?", options: ["10", "11", "12", "13"], correct: 2, difficulty: "medium" },
    { id: 4, type: "Geometry", question: "A triangle has angles 60°, 60°. What is the third angle?", options: ["30°", "45°", "60°", "90°"], correct: 2, difficulty: "medium" },
    { id: 5, type: "Sequence", question: "1, 4, 9, 16, 25, ?", options: ["30", "32", "35", "36"], correct: 3, difficulty: "medium" },
    { id: 6, type: "Word", question: "If 5 apples cost $10, how much do 8 apples cost?", options: ["$14", "$15", "$16", "$18"], correct: 2, difficulty: "medium" },
    { id: 7, type: "Logic", question: "All cats are mammals. All mammals are animals. Therefore:", options: ["All animals are cats", "All cats are animals", "Some animals are mammals", "Cannot determine"], correct: 1, difficulty: "medium" },
    { id: 8, type: "Percentage", question: "What is 25% of 25% of 400?", options: ["20", "25", "30", "35"], correct: 1, difficulty: "medium" },
    { id: 9, type: "Math", question: "72 ÷ 8 × 2 = ?", options: ["8", "12", "16", "18"], correct: 3, difficulty: "medium" },
    { id: 10, type: "Pattern", question: "J, F, M, A, M, J, ?", options: ["J", "A", "S", "N"], correct: 0, difficulty: "medium" },
    
    // Progress to Hard (2 pts each)
    { id: 11, type: "Pattern", question: "5, 17, 37, 65, 101, ?", options: ["137", "141", "145", "149"], correct: 2, difficulty: "hard" },
    { id: 12, type: "Vocabulary", question: "EFFERVESCENT is to BUBBLING as TACITURN is to:", options: ["Silent", "Talkative", "Reserved", "Quiet"], correct: 2, difficulty: "hard" },
    { id: 13, type: "Math", question: "What number is both a perfect square and perfect cube?", options: ["36", "64", "81", "100"], correct: 1, difficulty: "hard" },
    { id: 14, type: "Logic", question: "All X are Y. Some Y are Z. No Z are W. Which CAN'T be true?", options: ["Some X are Z", "Some X are W", "All Y are X", "Some Z are Y"], correct: 1, difficulty: "hard" },
    { id: 15, type: "Time", question: "At what time between 2 and 3 are the hands exactly opposite?", options: ["2:43:38", "2:45:00", "2:43:06", "2:44:44"], correct: 0, difficulty: "hard" },
    { id: 16, type: "Geometry", question: "Rectangle is twice as long as wide. Perimeter is 60. What's the area?", options: ["100", "150", "200", "250"], correct: 2, difficulty: "hard" },
    { id: 17, type: "Series", question: "2, 5, 11, 23, 47, ?", options: ["91", "93", "95", "97"], correct: 2, difficulty: "hard" },
    { id: 18, type: "Probability", question: "Rolling two dice, probability of getting sum of 7?", options: ["1/6", "1/9", "1/12", "5/36"], correct: 0, difficulty: "hard" },
    { id: 19, type: "Function", question: "If f(x) = 3x-2 and f(a) = 10, what is a?", options: ["3", "4", "5", "6"], correct: 1, difficulty: "hard" },
    { id: 20, type: "Primes", question: "How many prime numbers between 60 and 80?", options: ["4", "5", "6", "7"], correct: 1, difficulty: "hard" },
    
    // End with Very Hard (3 pts each)
    { id: 21, type: "Pattern", question: "2, 12, 36, 80, 150, 252, ?", options: ["380", "392", "400", "420"], correct: 1, difficulty: "very hard" },
    { id: 22, type: "Cryptarithmetic", question: "SEND + MORE = MONEY. What is M?", options: ["0", "1", "2", "9"], correct: 1, difficulty: "very hard" },
    { id: 23, type: "Spatial", question: "4×4×4 cube painted, cut into 64 cubes. How many with exactly one painted face?", options: ["16", "24", "32", "36"], correct: 1, difficulty: "very hard" },
    { id: 24, type: "Series", question: "Sum of infinite series: 1 + 1/2 + 1/4 + 1/8 + ...?", options: ["1", "2", "4", "infinity"], correct: 1, difficulty: "very hard" },
    { id: 25, type: "Algebra", question: "If x² + 1/x² = 7, what is x + 1/x?", options: ["2", "3", "4", "5"], correct: 1, difficulty: "very hard" },
    { id: 26, type: "Sequence", question: "1, 11, 21, 1211, 111221, 312211, ?", options: ["13112221", "13211231", "132112", "13122111"], correct: 0, difficulty: "very hard" },
    { id: 27, type: "Counting", question: "How many triangles in a pentagram (5-pointed star)?", options: ["10", "15", "25", "35"], correct: 3, difficulty: "very hard" },
    { id: 28, type: "Matrix", question: "Matrix: [1,2,3][2,4,6][3,6,?]. What completes it?", options: ["8", "9", "10", "12"], correct: 1, difficulty: "very hard" },
    { id: 29, type: "Age", question: "I'm 3× as old as you were when I was your age. I'm 40. How old are you?", options: ["20", "24", "25", "28"], correct: 1, difficulty: "very hard" },
    { id: 30, type: "Tournament", question: "Everyone plays everyone once. 45 games played. How many people?", options: ["9", "10", "11", "12"], correct: 1, difficulty: "very hard" }
  ];

  // Standard Test - 45 questions, 50 minutes
  const standardQuestions = [
    ...quickQuestions,
    { id: 31, type: "Sequence", question: "3, 8, 15, 24, 35, ?", options: ["45", "48", "49", "50"], correct: 1, difficulty: "hard" },
    { id: 32, type: "Pattern", question: "7, 26, 63, 124, 215, ?", options: ["342", "344", "350", "360"], correct: 0, difficulty: "hard" },
    { id: 33, type: "Logic", question: "If it rains, grass is wet. Grass is wet. Therefore:", options: ["It rained", "It might have rained", "It didn't rain", "Cannot say"], correct: 1, difficulty: "hard" },
    { id: 34, type: "Optimization", question: "Maximum area of rectangle with perimeter 40?", options: ["80", "100", "120", "150"], correct: 1, difficulty: "hard" },
    { id: 35, type: "Sets", question: "Set A has 5 elements, Set B has 7. Max elements in A∪B?", options: ["7", "10", "12", "35"], correct: 2, difficulty: "hard" },
    { id: 36, type: "Advanced Pattern", question: "What comes next: 1, 8, 27, 64, 125, ?", options: ["196", "216", "243", "256"], correct: 1, difficulty: "very hard" },
    { id: 37, type: "Probability", question: "3 coins: normal, double-heads, double-tails. Pick random, flip heads. Probability it's normal?", options: ["1/3", "1/2", "2/3", "1/4"], correct: 0, difficulty: "very hard" },
    { id: 38, type: "Number Theory", question: "Smallest integer with remainder 1 when divided by 2,3,4,5,6 but divisible by 7?", options: ["301", "343", "371", "420"], correct: 0, difficulty: "very hard" },
    { id: 39, type: "Geometry", question: "Circle chord length 8 at distance 3 from center. What's the radius?", options: ["4", "5", "6", "7"], correct: 1, difficulty: "very hard" },
    { id: 40, type: "Speed", question: "Train travels 100km. First half at 40km/h, second half at 60km/h. Average speed?", options: ["48 km/h", "50 km/h", "52 km/h", "55 km/h"], correct: 0, difficulty: "very hard" },
    { id: 41, type: "Logic", question: "If ¬(P→Q) is true, which MUST be true?", options: ["P is true", "P and ¬Q both true", "Q is true", "¬P is true"], correct: 1, difficulty: "very hard" },
    { id: 42, type: "Combinatorics", question: "Ways to arrange AABBCC with no identical letters adjacent?", options: ["0", "6", "12", "30"], correct: 3, difficulty: "very hard" },
    { id: 43, type: "Abstract", question: "1, 2, 4, 8, 16, 31, ?", options: ["57", "62", "64", "69"], correct: 0, difficulty: "very hard" },
    { id: 44, type: "Counting", question: "Book has 500 pages. How many times does digit 1 appear?", options: ["100", "150", "200", "250"], correct: 2, difficulty: "very hard" },
    { id: 45, type: "Ratio", question: "Bag: 5 red, 4 blue, 3 green balls. Min draws to guarantee 3 same color?", options: ["7", "8", "9", "10"], correct: 0, difficulty: "very hard" }
  ];

  // Expert Test - 60 questions, 60 minutes
  const expertQuestions = [
    ...quickQuestions.slice(0, 10),
    { id: 11, type: "Missing", question: "3, 6, 9, 12, ?, 18", options: ["13", "14", "15", "16"], correct: 2, difficulty: "medium" },
    { id: 12, type: "Fraction", question: "2/3 + 1/6 = ?", options: ["3/6", "4/6", "5/6", "6/6"], correct: 2, difficulty: "medium" },
    { id: 13, type: "Average", question: "Average of 10, 20, 30?", options: ["15", "20", "25", "30"], correct: 1, difficulty: "medium" },
    { id: 14, type: "Speed", question: "Car travels 120km in 2 hours. Speed?", options: ["50 km/h", "60 km/h", "70 km/h", "80 km/h"], correct: 1, difficulty: "medium" },
    { id: 15, type: "Area", question: "Area of square with side 7?", options: ["14", "28", "49", "56"], correct: 2, difficulty: "medium" },
    { id: 16, type: "Pattern", question: "5, 17, 37, 65, 101, ?", options: ["137", "141", "145", "149"], correct: 2, difficulty: "hard" },
    { id: 17, type: "Word", question: "EFFERVESCENT is to BUBBLING as TACITURN is to:", options: ["Silent", "Talkative", "Reserved", "Quiet"], correct: 2, difficulty: "hard" },
    { id: 18, type: "Math", question: "Number that's both perfect square and cube?", options: ["36", "64", "81", "100"], correct: 1, difficulty: "hard" },
    { id: 19, type: "Logic", question: "All X are Y. Some Y are Z. No Z are W. Which CAN'T be true?", options: ["Some X are Z", "Some X are W", "All Y are X", "Some Z are Y"], correct: 1, difficulty: "hard" },
    { id: 20, type: "Clock", question: "Between 2-3, when are hands exactly opposite?", options: ["2:43:38", "2:45:00", "2:43:06", "2:44:44"], correct: 0, difficulty: "hard" },
    { id: 21, type: "Geometry", question: "Rectangle 2× as long as wide. Perimeter 60. Area?", options: ["100", "150", "200", "250"], correct: 2, difficulty: "hard" },
    { id: 22, type: "Series", question: "2, 5, 11, 23, 47, ?", options: ["91", "93", "95", "97"], correct: 2, difficulty: "hard" },
    { id: 23, type: "Probability", question: "Two dice, probability of sum 7?", options: ["1/6", "1/9", "1/12", "5/36"], correct: 0, difficulty: "hard" },
    { id: 24, type: "Coding", question: "If CAT=24, DOG=26, what is BIRD?", options: ["30", "34", "36", "40"], correct: 2, difficulty: "hard" },
    { id: 25, type: "Ratio", question: "3:2 water to juice. Adding 5L water makes 2:1. Original amount?", options: ["15L", "20L", "25L", "30L"], correct: 2, difficulty: "hard" },
    { id: 26, type: "Sequence", question: "3, 8, 15, 24, 35, ?", options: ["45", "48", "49", "50"], correct: 1, difficulty: "hard" },
    { id: 27, type: "Pattern", question: "7, 26, 63, 124, 215, ?", options: ["342", "344", "350", "360"], correct: 0, difficulty: "hard" },
    { id: 28, type: "Function", question: "f(x)=3x-2 and f(a)=10. What is a?", options: ["3", "4", "5", "6"], correct: 1, difficulty: "hard" },
    { id: 29, type: "Primes", question: "Primes between 60-80?", options: ["4", "5", "6", "7"], correct: 1, difficulty: "hard" },
    { id: 30, type: "Sets", question: "Set A: 5 elements, B: 7. Max in A∪B?", options: ["7", "10", "12", "35"], correct: 2, difficulty: "hard" },
    { id: 31, type: "Division", question: "Number÷13 gives remainder 11. Remainder when ÷26?", options: ["11", "22", "24", "11 or 24"], correct: 3, difficulty: "hard" },
    { id: 32, type: "Age", question: "I'm 3× old as you were when I was your age. I'm 40. You?", options: ["20", "24", "25", "28"], correct: 1, difficulty: "hard" },
    { id: 33, type: "Network", question: "Tournament: everyone plays once. 45 games. How many people?", options: ["9", "10", "11", "12"], correct: 1, difficulty: "hard" },
    { id: 34, type: "Optimization", question: "Max area rectangle with perimeter 40?", options: ["80", "100", "120", "150"], correct: 1, difficulty: "hard" },
    { id: 35, type: "Logic", question: "If rains→wet grass. Grass wet. Therefore:", options: ["It rained", "Might have rained", "Didn't rain", "Cannot say"], correct: 1, difficulty: "hard" },
    { id: 36, type: "Pattern", question: "2, 12, 36, 80, 150, 252, ?", options: ["380", "392", "400", "420"], correct: 1, difficulty: "very hard" },
    { id: 37, type: "Crypto", question: "SEND+MORE=MONEY. What is M?", options: ["0", "1", "2", "9"], correct: 1, difficulty: "very hard" },
    { id: 38, type: "Spatial", question: "4×4×4 cube painted, cut to 64. How many with 1 painted face?", options: ["16", "24", "32", "36"], correct: 1, difficulty: "very hard" },
    { id: 39, type: "Series", question: "1+1/2+1/4+1/8+... = ?", options: ["1", "2", "4", "∞"], correct: 1, difficulty: "very hard" },
    { id: 40, type: "Algebra", question: "x²+1/x²=7. What is x+1/x?", options: ["2", "3", "4", "5"], correct: 1, difficulty: "very hard" },
    { id: 41, type: "Sequence", question: "1,11,21,1211,111221,312211,?", options: ["13112221", "13211231", "132112", "13122111"], correct: 0, difficulty: "very hard" },
    { id: 42, type: "Triangles", question: "Triangles in pentagram?", options: ["10", "15", "25", "35"], correct: 3, difficulty: "very hard" },
    { id: 43, type: "Matrix", question: "[1,2,3][2,4,6][3,6,?]", options: ["8", "9", "10", "12"], correct: 1, difficulty: "very hard" },
    { id: 44, type: "Cubes", question: "What comes next: 1,8,27,64,125,?", options: ["196", "216", "243", "256"], correct: 1, difficulty: "very hard" },
    { id: 45, type: "Probability", question: "3 coins: normal, 2H, 2T. Pick random, flip H. P(normal)?", options: ["1/3", "1/2", "2/3", "1/4"], correct: 0, difficulty: "very hard" },
    { id: 46, type: "Number", question: "Remainder 1 when ÷2,3,4,5,6 but ÷7. Smallest?", options: ["301", "343", "371", "420"], correct: 0, difficulty: "very hard" },
    { id: 47, type: "Geometry", question: "Chord length 8, distance 3 from center. Radius?", options: ["4", "5", "6", "7"], correct: 1, difficulty: "very hard" },
    { id: 48, type: "Speed", question: "100km: half at 40km/h, half at 60km/h. Avg speed?", options: ["48", "50", "52", "55"], correct: 0, difficulty: "very hard" },
    { id: 49, type: "Logic", question: "¬(P→Q) true. What MUST be true?", options: ["P true", "P∧¬Q true", "Q true", "¬P true"], correct: 1, difficulty: "very hard" },
    { id: 50, type: "Arrange", question: "AABBCC: no adjacent same letters. Ways?", options: ["0", "6", "12", "30"], correct: 3, difficulty: "very hard" },
    { id: 51, type: "Matrix Logic", question: "3×3 grid, rows/cols sum to 15. Has [5,_,3][_,5,_][7,_,_]. Position (2,3)?", options: ["4", "5", "6", "7"], correct: 1, difficulty: "extreme" },
    { id: 52, type: "Crypto", question: "ROT13 then reverse: 'URYYB' becomes?", options: ["HELLO", "OLLEH", "BYYRH", "HRLLO"], correct: 1, difficulty: "extreme" },
    { id: 53, type: "Abstract", question: "1,2,4,8,16,31,?", options: ["57", "62", "64", "69"], correct: 0, difficulty: "extreme" },
    { id: 54, type: "Complex Logic", question: "5 people (A,B,C,D,E) in row. A not at ends. B left of D. C right of A. E between B-D. Left end?", options: ["B", "C", "D", "Cannot determine"], correct: 0, difficulty: "extreme" },
    { id: 55, type: "Advanced Geo", question: "Circle chord 8, distance 3 from center. Radius?", options: ["4", "5", "6", "7"], correct: 1, difficulty: "extreme" },
    { id: 56, type: "Combinatorics", question: "AABBCC arranged, no adjacent identical. How many ways?", options: ["0", "6", "12", "30"], correct: 3, difficulty: "extreme" },
    { id: 57, type: "Game Theory", question: "Nim: piles of 3,5,7. Optimal first move?", options: ["Take 2 from 3", "Take 2 from 5", "Take 4 from 7", "Take 1 from 3"], correct: 1, difficulty: "extreme" },
    { id: 58, type: "Complex Count", question: "Triangles in pentagram?", options: ["10", "15", "25", "35"], correct: 3, difficulty: "extreme" },
    { id: 59, type: "Number Theory", question: "Smallest positive with remainder 1 when ÷2,3,4,5,6 but ÷7?", options: ["301", "343", "371", "420"], correct: 0, difficulty: "extreme" },
    { id: 60, type: "Probability", question: "3 coins (normal, 2H, 2T). Pick random, flip→heads. P(normal)?", options: ["1/3", "1/2", "2/3", "1/4"], correct: 0, difficulty: "extreme" }
  ];

  const getQuestionsForMode = () => {
    switch(testMode) {
      case 'quick': return quickQuestions;
      case 'standard': return standardQuestions;
      case 'expert': return expertQuestions;
      default: return [];
    }
  };

  const getTimeForMode = () => {
    switch(testMode) {
      case 'quick': return 2400;
      case 'standard': return 3000;
      case 'expert': return 3600;
      default: return 0;
    }
  };

  const questions = getQuestionsForMode();

  React.useEffect(() => {
    if (testMode && timeLeft === 0) {
      setTimeLeft(getTimeForMode());
    }
  }, [testMode]);

  React.useEffect(() => {
    if (started) {
      setCurrentQuestionStartTime(Date.now());
    }
  }, [currentQuestion, started]);

  React.useEffect(() => {
    if (started && !finished && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [started, finished, timeLeft]);

  const handleStart = () => {
    setStarted(true);
  };

  const handleExit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const confirmed = window.confirm('Are you sure you want to exit? Your progress will be lost.');
    if (confirmed) {
      resetToMenu();
    }
  };

  const handleAnswer = (questionId, answerIndex) => {
    const timeSpent = (Date.now() - currentQuestionStartTime) / 1000;
    setQuestionStartTime({ ...questionStartTime, [questionId]: timeSpent });
    setAnswers({ ...answers, [questionId]: answerIndex });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleFinish = () => {
    setFinished(true);
    setShowResults(true);
  };

  const calculateDetailedScore = () => {
    let totalPoints = 0;
    let maxPoints = 0;
    let speedBonus = 0;
    let accuracyByDifficulty = {
      extreme: { correct: 0, total: 0 },
      "very hard": { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 }
    };

    questions.forEach(q => {
      let points = 0;
      switch(q.difficulty) {
        case "extreme": points = 4; break;
        case "very hard": points = 3; break;
        case "hard": points = 2; break;
        case "medium": points = 1.5; break;
        default: points = 1;
      }
      
      maxPoints += points;
      accuracyByDifficulty[q.difficulty].total++;

      if (answers[q.id] === q.correct) {
        totalPoints += points;
        accuracyByDifficulty[q.difficulty].correct++;
        
        const timeSpent = questionStartTime[q.id] || 999;
        if (q.difficulty === "extreme" && timeSpent < 45) {
          speedBonus += 0.5;
        } else if (q.difficulty === "very hard" && timeSpent < 35) {
          speedBonus += 0.3;
        } else if (q.difficulty === "hard" && timeSpent < 25) {
          speedBonus += 0.2;
        }
      }
    });

    return { totalPoints, maxPoints, speedBonus, accuracyByDifficulty };
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct) {
        correct++;
      }
    });
    return correct;
  };

  const calculateIQ = () => {
    const { totalPoints, maxPoints, speedBonus } = calculateDetailedScore();
    
    const basePercentage = (totalPoints / maxPoints) * 100;
    
    const totalTime = getTimeForMode();
    const timeUsed = totalTime - timeLeft;
    let timeBonus = 0;
    
    if (testMode === 'quick') {
      if (timeUsed < 1800) timeBonus = 12;
      else if (timeUsed < 2100) timeBonus = 8;
      else if (timeUsed < 2400) timeBonus = 4;
    } else if (testMode === 'standard') {
      if (timeUsed < 2100) timeBonus = 13;
      else if (timeUsed < 2500) timeBonus = 9;
      else if (timeUsed < 2900) timeBonus = 5;
    } else if (testMode === 'expert') {
      if (timeUsed < 2400) timeBonus = 15;
      else if (timeUsed < 3000) timeBonus = 10;
      else if (timeUsed < 3500) timeBonus = 5;
    }

    const { accuracyByDifficulty } = calculateDetailedScore();
    let consistencyBonus = 0;
    
    if (testMode === 'expert') {
      const extremeAcc = accuracyByDifficulty.extreme.total > 0 
        ? accuracyByDifficulty.extreme.correct / accuracyByDifficulty.extreme.total : 0;
      const veryHardAcc = accuracyByDifficulty["very hard"].total > 0
        ? accuracyByDifficulty["very hard"].correct / accuracyByDifficulty["very hard"].total : 0;
      
      if (extremeAcc > 0.7 && veryHardAcc > 0.7) consistencyBonus = 10;
      else if (extremeAcc > 0.5 && veryHardAcc > 0.6) consistencyBonus = 5;
    }

    const baseIQ = 60 + (basePercentage / 100) * 85;
    const finalIQ = Math.min(180, Math.round(baseIQ + timeBonus + speedBonus + consistencyBonus));
    
    return finalIQ;
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getIQCategory = (iq) => {
    if (iq >= 160) return { label: "Exceptional Genius", color: "text-purple-700", percentile: "99.99th" };
    if (iq >= 145) return { label: "Genius", color: "text-purple-600", percentile: "99.9th" };
    if (iq >= 130) return { label: "Very Superior", color: "text-blue-600", percentile: "98th" };
    if (iq >= 120) return { label: "Superior", color: "text-blue-500", percentile: "91st" };
    if (iq >= 110) return { label: "High Average", color: "text-green-600", percentile: "75th" };
    if (iq >= 90) return { label: "Average", color: "text-yellow-600", percentile: "50th" };
    if (iq >= 80) return { label: "Low Average", color: "text-orange-600", percentile: "25th" };
    return { label: "Below Average", color: "text-red-600", percentile: "Below 25th" };
  };

  // Mode Selection Screen
  if (!testMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 flex items-center justify-center p-4">
        <div className="max-w-6xl w-full">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <Brain className="w-24 h-24 text-white" />
            </div>
            <h1 className="text-6xl font-bold text-white mb-4">
              IQ Assessment Center
            </h1>
            <p className="text-xl text-indigo-200">
              Choose your challenge level and discover your cognitive potential
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Quick Sprint */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 hover:transform hover:scale-105 transition-all duration-300 cursor-pointer border-4 border-transparent hover:border-green-400"
                 onClick={() => setTestMode('quick')}>
              <div className="flex justify-center mb-4">
                <Zap className="w-16 h-16 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
                Quick Sprint
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Fast-paced assessment for busy minds
              </p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span><strong>30 questions</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-5 h-5 text-green-600" />
                  <span><strong>40 minutes</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Target className="w-5 h-5 text-green-600" />
                  <span>Medium → Very Hard</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Trophy className="w-5 h-5 text-green-600" />
                  <span>IQ Range: 70-145</span>
                </div>
              </div>

              <button className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 rounded-xl transition-all">
                Start Quick Test
              </button>
            </div>

            {/* Standard Challenge */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 hover:transform hover:scale-105 transition-all duration-300 cursor-pointer border-4 border-transparent hover:border-blue-400"
                 onClick={() => setTestMode('standard')}>
              <div className="flex justify-center mb-4">
                <Target className="w-16 h-16 text-blue-600" />
              </div>
              <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
                Standard Challenge
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Comprehensive cognitive evaluation
              </p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                  <span><strong>45 questions</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span><strong>50 minutes</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span>Medium → Very Hard</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Trophy className="w-5 h-5 text-blue-600" />
                  <span>IQ Range: 70-155</span>
                </div>
              </div>

              <div className="mb-4 bg-blue-50 rounded-lg p-3 border-2 border-blue-200">
                <p className="text-xs text-blue-800 text-center font-semibold">
                  ⭐ RECOMMENDED FOR MOST
                </p>
              </div>

              <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 rounded-xl transition-all">
                Start Standard Test
              </button>
            </div>

            {/* Expert Marathon */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 hover:transform hover:scale-105 transition-all duration-300 cursor-pointer border-4 border-transparent hover:border-purple-400"
                 onClick={() => setTestMode('expert')}>
              <div className="flex justify-center mb-4">
                <Crown className="w-16 h-16 text-purple-600" />
              </div>
              <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
                Expert Marathon
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Ultimate test for brilliant minds
              </p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-5 h-5 text-purple-600" />
                  <span><strong>60 questions</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <span><strong>60 minutes</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Target className="w-5 h-5 text-purple-600" />
                  <span>Medium → Extreme</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Trophy className="w-5 h-5 text-purple-600" />
                  <span>IQ Range: 70-180</span>
                </div>
              </div>

              <div className="mb-4 bg-purple-50 rounded-lg p-3 border-2 border-purple-200">
                <p className="text-xs text-purple-800 text-center font-semibold">
                  🔥 EXTREME DIFFICULTY
                </p>
              </div>

              <button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-bold py-3 rounded-xl transition-all">
                Start Expert Test
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-indigo-200 text-sm">
            <p>All tests feature progressive difficulty and sophisticated scoring algorithms</p>
          </div>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
          <div className="flex items-center justify-center mb-6">
            <Brain className="w-16 h-16 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-bold text-center text-gray-800 mb-4">
            Professional IQ Assessment
          </h1>
          <p className="text-gray-600 text-center mb-8">
            This standardized test measures cognitive abilities including pattern recognition, 
            logical reasoning, spatial awareness, and verbal comprehension.
          </p>
          
          <div className="bg-indigo-50 rounded-lg p-6 mb-8">
            <h2 className="font-semibold text-lg mb-4 text-indigo-900">Test Information:</h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <CheckCircle className="w-5 h-5 text-indigo-600 mr-2 mt-0.5 flex-shrink-0" />
                <span><strong>15 questions</strong> covering multiple cognitive domains</span>
              </li>
              <li className="flex items-start">
                <Clock className="w-5 h-5 text-indigo-600 mr-2 mt-0.5 flex-shrink-0" />
                <span><strong>20 minutes</strong> time limit</span>
              </li>
              <li className="flex items-start">
                <AlertCircle className="w-5 h-5 text-indigo-600 mr-2 mt-0.5 flex-shrink-0" />
                <span>Work quickly but carefully - each question is timed</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="w-5 h-5 text-indigo-600 mr-2 mt-0.5 flex-shrink-0" />
                <span>You can review and change answers before submitting</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleStart}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-lg transition-colors duration-200 text-lg"
            >
              Begin Assessment
            </button>
            
            <button
              onClick={resetToMenu}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-colors duration-200"
            >
              ← Back to Mode Selection
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showResults) {
    const score = calculateScore();
    const iq = calculateIQ();
    const category = getIQCategory(iq);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
          <div className="text-center mb-8">
            <Brain className="w-20 h-20 text-indigo-600 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Test Complete</h1>
            <p className="text-gray-600">Your cognitive assessment results</p>
          </div>

          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-8 text-white mb-8">
            <div className="text-center">
              <p className="text-lg mb-2 opacity-90">Your Estimated IQ Score</p>
              <p className="text-6xl font-bold mb-2">{iq}</p>
              <p className={`text-xl font-semibold ${category.color.replace('text-', 'text-white opacity-')}`}>
                {category.label}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-gray-600 mb-1">Correct Answers</p>
              <p className="text-3xl font-bold text-green-600">{score}/{questions.length}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-gray-600 mb-1">Accuracy</p>
              <p className="text-3xl font-bold text-blue-600">
                {Math.round((score / questions.length) * 100)}%
              </p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-3 text-gray-800">Understanding Your Score:</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li><strong>130+:</strong> Very Superior Intelligence (Top 2%)</li>
              <li><strong>120-129:</strong> Superior Intelligence (Top 9%)</li>
              <li><strong>110-119:</strong> High Average (Top 25%)</li>
              <li><strong>90-109:</strong> Average (Middle 50%)</li>
              <li><strong>80-89:</strong> Low Average (Lower 25%)</li>
            </ul>
          </div>

          <button
            onClick={resetToMenu}
            className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors duration-200"
          >
            Take Test Again
          </button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-3xl mx-auto pt-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Brain className="w-6 h-6 text-indigo-600" />
              <span className="font-semibold text-gray-800">
                Question {currentQuestion + 1} of {questions.length}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-indigo-600 font-semibold">
                <Clock className="w-5 h-5" />
                {formatTime(timeLeft)}
              </div>
              <button
                onClick={resetToMenu}
                className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded-lg transition-colors duration-200 text-sm"
              >
                Exit Test
              </button>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="mb-6">
            <span className="inline-block bg-indigo-100 text-indigo-800 text-sm font-semibold px-3 py-1 rounded-full mb-4">
              {question.type}
            </span>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {question.question}
            </h2>
          </div>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(question.id, index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                  answers[question.id] === index
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center">
                  <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                    answers[question.id] === index
                      ? 'border-indigo-600 bg-indigo-600'
                      : 'border-gray-300'
                  }`}>
                    {answers[question.id] === index && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="text-lg text-gray-800">{option}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="px-6 py-3 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold text-gray-700 transition-colors duration-200"
          >
            Previous
          </button>
          
          {currentQuestion === questions.length - 1 ? (
            <button
              onClick={handleFinish}
              className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors duration-200"
            >
              Finish Test
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex-1 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors duration-200"
            >
              Next Question
            </button>
          )}
        </div>

        {/* Answer Progress */}
        <div className="mt-6 bg-white rounded-lg shadow-lg p-4">
          <p className="text-sm text-gray-600 mb-2">Questions Answered:</p>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className={`w-8 h-8 rounded flex items-center justify-center text-sm font-semibold ${
                  answers[q.id] !== undefined
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {idx + 1}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect, useRef } from "react";

export default function App() {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [darkMode, setDarkMode] = useState(false);

  // --- Cronômetro ---
  useEffect(() => {
    if (isActive) {
      intervalRef.current = window.setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else if (!isActive && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  // --- Relógio real ---
  useEffect(() => {
    const clock = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("pt-BR", { hour12: false }));
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  // --- Dark mode toggle ---
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      setDarkMode(true);
    }
  }, []);

  // --- Ações ---
  const start = () => setIsActive(true);
  const pause = () => setIsActive(false);
  const reset = () => {
    setIsActive(false);
    setSeconds(0);
  };

  // --- Formatar HH:MM:SS ---
  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;
    return [hours, minutes, seconds]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
  };

  // --- Indicador circular ---
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progress = (seconds % 60) / 60;
  const dashoffset = circumference - progress * circumference;

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center text-gray-900 dark:text-white transition-colors duration-700 ${
        darkMode
          ? "bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700"
          : "bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300"
      }`}
    >
      {/* Botão Dark Mode */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="absolute top-4 right-4 px-3 py-1 text-sm rounded bg-gray-800 text-white dark:bg-gray-200 dark:text-black shadow hover:scale-105 transition"
      >
        {darkMode ? "☀️ Claro" : "🌙 Escuro"}
      </button>

      <h1 className="text-4xl font-bold mb-8">⏱️ Cronômetro</h1>

      {/* Cronômetro + círculo */}
      <div className="relative flex items-center justify-center mb-6">
        <svg className="w-48 h-48 transform -rotate-90">
          <circle
            cx="96"
            cy="96"
            r={radius}
            stroke="gray"
            strokeWidth="10"
            fill="none"
            className="opacity-30"
          />
          <circle
            cx="96"
            cy="96"
            r={radius}
            stroke={darkMode ? "yellow" : "blue"}
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashoffset}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute text-4xl font-mono">{formatTime(seconds)}</div>
      </div>

      {/* Relógio real */}
      <div className="text-lg font-semibold mb-8">
        🕒 Hora atual: {currentTime}
      </div>

      {/* Botões */}
      <div className="flex gap-6">
        <button
          onClick={start}
          className="px-6 py-3 bg-green-600 text-white rounded-lg shadow-md transform transition hover:scale-110 active:scale-95 hover:bg-green-700"
        >
          ▶️ Start
        </button>
        <button
          onClick={pause}
          className="px-6 py-3 bg-yellow-500 text-white rounded-lg shadow-md transform transition hover:scale-110 active:scale-95 hover:bg-yellow-600"
        >
          ⏸️ Pause
        </button>
        <button
          onClick={reset}
          className="px-6 py-3 bg-red-600 text-white rounded-lg shadow-md transform transition hover:scale-110 active:scale-95 hover:bg-red-700"
        >
          🔄 Reset
        </button>
      </div>
    </div>
  );
}

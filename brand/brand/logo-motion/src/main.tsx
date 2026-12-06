import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react";
import { NaimishaLogo } from "./NaimishaLogo";
import { ForestSound } from "./forestSound";

const page: React.CSSProperties = {
  margin: 0,
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  background: "radial-gradient(120% 90% at 50% 35%, #1f4a3e 0%, #183B32 45%, #0F2a23 100%)",
  fontFamily: '"Noto Sans", "Trebuchet MS", system-ui, sans-serif',
  color: "#FFF3D6",
};

const pill = (active: boolean): React.CSSProperties => ({
  minHeight: 44,
  padding: "12px 22px",
  borderRadius: 999,
  font: "600 14px/1 inherit",
  fontFamily: "inherit",
  cursor: "pointer",
  border: active ? 0 : "2px solid #F5CF72",
  background: active ? "#F5CF72" : "transparent",
  color: active ? "#183B32" : "#F5CF72",
  boxShadow: active ? "0 4px 0 #D9A441" : "none",
});

function App() {
  const [run, setRun] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [animals, setAnimals] = useState(true);
  const sound = useRef<ForestSound | null>(null);

  const changeVolume = (v: number) => {
    setVolume(v);
    sound.current?.setVolume(v);
  };
  const toggleAnimals = () => {
    const next = !animals;
    setAnimals(next);
    sound.current?.setAnimals(next);
    if (next) sound.current?.call("koel"); // instant feedback
  };

  useEffect(() => () => sound.current?.stop(), []);

  const replay = () => {
    setRun((n) => n + 1);
    sound.current?.playIntro();
  };

  const toggleSound = async () => {
    if (soundOn) {
      sound.current?.stop();
      setSoundOn(false);
      return;
    }
    try {
      sound.current ??= new ForestSound();
      if (import.meta.env.DEV) (window as unknown as { __forest: ForestSound }).__forest = sound.current; // dev-only test hook
      sound.current.setVolume(volume);
      sound.current.setAnimals(animals);
      await sound.current.start();
      setSoundOn(true);
      replay(); // replay the logo so the intro cues are heard with it
    } catch (err) {
      console.warn("Sound unavailable:", err);
      setSoundOn(false);
    }
  };

  return (
    <main style={page}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 24 }}>
        <NaimishaLogo key={run} onJugnuTap={replay} />
        <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
          <motion.button type="button" onClick={replay} whileHover={{ y: -2 }} whileTap={{ y: 3 }} style={pill(true)}>
            ↻ Replay
          </motion.button>
          <motion.button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            whileHover={{ y: -2 }}
            whileTap={{ y: 3 }}
            style={pill(soundOn)}
          >
            {soundOn ? "🔊 Sound on" : "🔈 Sound off"}
          </motion.button>
          <motion.button
            type="button"
            onClick={toggleAnimals}
            aria-pressed={animals}
            disabled={!soundOn}
            whileHover={soundOn ? { y: -2 } : undefined}
            whileTap={soundOn ? { y: 3 } : undefined}
            style={{ ...pill(animals && soundOn), opacity: soundOn ? 1 : 0.45, cursor: soundOn ? "pointer" : "not-allowed" }}
          >
            {animals ? "🐦 Animals on" : "🐦 Animals off"}
          </motion.button>
        </div>
        <label
          style={{
            display: "flex", alignItems: "center", gap: 10, marginTop: 16, fontSize: 14,
            opacity: soundOn ? 1 : 0.45, minHeight: 44,
          }}
        >
          Volume
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            disabled={!soundOn}
            onChange={(e) => changeVolume(Number(e.target.value))}
            style={{ width: 180, accentColor: "#F5CF72" }}
          />
          <span style={{ width: 36, textAlign: "right" }}>{Math.round(volume * 100)}%</span>
        </label>
      </div>
    </main>
  );
}

document.body.style.margin = "0";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

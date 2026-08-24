import { useEffect, useRef, useState } from "react";
import { GameEngine } from "@/game/engine";
import { useGameUI } from "@/game/store";
import { OverlayRoot } from "./overlays";

export function GameApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mode = useGameUI((s) => s.mode);
  const onTitle = mode === "boot" || mode === "title" || mode === "ending";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas);
    engineRef.current = engine;
    window.__game = engine;
    let cancelled = false;
    engine
      .init()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load");
      });
    return () => {
      cancelled = true;
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  return (
    <main
      className="relative h-[100dvh] w-full overflow-hidden bg-bg text-fg"
      style={
        onTitle
          ? {
              backgroundImage: "url(/game/bg/title.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        style={{
          imageRendering: "pixelated",
          opacity: onTitle ? 0 : 1,
        }}
      />
      <OverlayRoot engineRef={engineRef} ready={ready} error={error} />
    </main>
  );
}

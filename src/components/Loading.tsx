"use client";

import { classNames } from "primereact/utils";
import { useEffect, useState } from "react";
import { ProgressSpinner } from "primereact/progressspinner";

type LoadingProps = {
  text?: string;
  overlay?: boolean;
};

export default function Loading({ text = "Cargando...", overlay = true }: LoadingProps) {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length < 3 ? prev + "." : "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={classNames(
        "flex flex-column align-items-center justify-content-center gap-3",
        overlay && "fixed top-0 left-0 w-full h-full bg-white/60 z-50"
      )}
    >
      {/* Spinner moderno */}
      <ProgressSpinner
        style={{ width: "60px", height: "60px" }}
        strokeWidth="4"
        animationDuration=".8s"
      />

      {/* Texto animado */}
      <span className="text-xl font-medium text-gray-700">{text}{dots}</span>
    </div>
  );
}

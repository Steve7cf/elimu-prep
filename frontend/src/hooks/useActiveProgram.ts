import { useContext } from "react";
import { ProgramContext } from "../context/ProgramContext";

export function useActiveProgram() {
  const context = useContext(ProgramContext);
  if (!context) {
    throw new Error("useActiveProgram must be used within a ProgramProvider");
  }
  return context;
}

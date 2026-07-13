import { useState } from "react";
import type { ReactNode } from "react";
import { ProgramContext } from "./ProgramContext";

const STORAGE_KEY = "elimu_prep_active_program";

export function ProgramProvider({ children }: { children: ReactNode }) {
  const [programId, setProgramIdState] = useState(
    () => localStorage.getItem(STORAGE_KEY) ?? "",
  );

  const setProgramId = (id: string) => {
    setProgramIdState(id);
    localStorage.setItem(STORAGE_KEY, id);
  };

  return (
    <ProgramContext.Provider value={{ programId, setProgramId }}>
      {children}
    </ProgramContext.Provider>
  );
}

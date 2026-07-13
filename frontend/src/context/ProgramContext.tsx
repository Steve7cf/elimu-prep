import { createContext } from "react";

export interface ProgramContextValue {
  programId: string;
  setProgramId: (id: string) => void;
}

export const ProgramContext = createContext<ProgramContextValue | undefined>(
  undefined,
);

import { createContext, useContext } from "react";

export const SessionContext = createContext(null);

export function useMemberSession() {
  return useContext(SessionContext);
}

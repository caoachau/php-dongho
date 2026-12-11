import { useCallback, useEffect, useState } from "react";
import {
  getMember,
  memberApiEnabled,
  signIn,
  signOut,
} from "../../services/member.js";
import { SessionContext } from "./sessionContext.js";

export default function MemberSessionProvider({ children }) {
  const [session, setSession] = useState({
    status: memberApiEnabled ? "checking" : "guest",
  });
  const [attempt, setAttempt] = useState(0);
  const expire = useCallback(() => setSession({ status: "guest" }), []);

  useEffect(() => {
    if (!memberApiEnabled) return;
    const controller = new AbortController();
    getMember({ signal: controller.signal }).then(
      (user) => {
        if (!controller.signal.aborted)
          setSession(user ? { status: "member", user } : { status: "guest" });
      },
      () => {
        if (!controller.signal.aborted) setSession({ status: "error" });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setSession({ status: "checking" });
    setAttempt((current) => current + 1);
  }

  async function login(form) {
    const user = await signIn(form);
    setSession({ status: "member", user });
  }

  async function logout() {
    try {
      await signOut();
    } catch (error) {
      if (error.cause?.response?.status !== 401) throw error;
    }
    expire();
  }

  return (
    <SessionContext.Provider
      value={{
        ...session,
        enabled: memberApiEnabled,
        login,
        logout,
        expire,
        retry,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

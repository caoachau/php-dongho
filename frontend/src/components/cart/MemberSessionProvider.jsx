import { useCallback, useEffect, useState } from "react";
import {
  getMember,
  memberApiEnabled,
  signIn,
  signOut,
  updateMemberProfile,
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

  async function saveProfile(details) {
    const user = await updateMemberProfile(details);
    if (String(user.id) !== String(session.user?.id)) {
      throw new Error("API trả về hồ sơ của tài khoản khác.");
    }
    setSession((current) =>
      current.status === "member" && String(current.user.id) === String(user.id)
        ? { status: "member", user }
        : current,
    );
    return user;
  }

  return (
    <SessionContext.Provider
      value={{
        ...session,
        enabled: memberApiEnabled,
        login,
        logout,
        saveProfile,
        expire,
        retry,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

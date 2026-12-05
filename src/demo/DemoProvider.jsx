import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAccount } from "../utils/api/account";
import { setDemoMode } from "./adapter";
import Spinner from "../utils/Spinner";
import DemoBanner from "./DemoBanner";

const DemoContext = createContext(false);
export const useDemo = () => useContext(DemoContext);
// False while the demo/live decision is pending. Outside a provider (tests,
// public pages) there is nothing to wait for.
const ReadyContext = createContext(true);
export const useDemoReady = () => useContext(ReadyContext);

// Keys that belong to the session itself, not to account data.
const SESSION_KEYS = new Set(["authenticated-user", "account"]);

// Decides whether the signed-in user is a demo account (company pending
// approval) and switches the API layer accordingly. Page content renders only
// once that is known, so no data request goes out in the wrong mode. `header`
// (the app nav) renders straight away, above the demo banner; it reads
// useDemoReady() to hold back its own account-data requests until then.
// `userLoading`: the signed-in user is still being read. Until then nobody is
// known, and rendering pages would send live requests for a demo account.
export default function DemoProvider({ user, userLoading = false, header = null, children }) {
  const queryClient = useQueryClient();
  const userId = user?.user_id ?? null;

  const { data: account, isLoading } = useQuery(
    ["account", userId],
    getAccount,
    { enabled: !!userId, retry: 1, staleTime: 5 * 60 * 1000 },
  );

  // Without an account answer (signed out, or the check failed) the app runs
  // normally; the backend still refuses demo writes on its own.
  const isDemo = !!userId && !!account?.is_demo;
  setDemoMode(isDemo); // module flag read by the axios interceptor

  // Data cached in the other mode (or for another user signed in earlier in
  // this tab) must not show here, so the cache is cleared whenever the mode
  // is first known and whenever it changes.
  const modeKey = userId && !isLoading ? `${userId}:${isDemo}` : null;
  const [appliedKey, setAppliedKey] = useState(null);
  useEffect(() => {
    if (modeKey === null || appliedKey === modeKey) return;
    queryClient.removeQueries({
      predicate: (q) => !SESSION_KEYS.has(q.queryKey[0]),
    });
    setAppliedKey(modeKey);
  }, [appliedKey, modeKey, queryClient]);

  const ready = !userLoading && (!userId || (!isLoading && appliedKey === modeKey));

  return (
    <DemoContext.Provider value={isDemo}>
      <ReadyContext.Provider value={ready}>
        {header}
        {!ready ? (
          <div className="flex justify-center items-center h-[60vh]">
            <Spinner />
          </div>
        ) : (
          <>
            {isDemo && <DemoBanner />}
            {children}
          </>
        )}
      </ReadyContext.Provider>
    </DemoContext.Provider>
  );
}

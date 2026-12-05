import { useQuery } from "@tanstack/react-query";
import { getAccount } from "../api/account";
import { useUser } from "./index";

// The signed-in user's /api/account/ answer ({ is_admin, company_status,
// is_demo }). Same query as DemoProvider, so it is served from that cache.
export function useAccount() {
  const user = useUser();
  const userId = user.data?.user_id ?? null;
  return useQuery(["account", userId], getAccount, {
    enabled: !!userId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
}

// A company account: the user works for a company (company_status is set).
// Only these can add a property, which is saved under that company; the
// backend refuses anyone else (PropertyCreateSerializer.validate).
export function useIsCompanyAccount() {
  const { data } = useAccount();
  return !!data?.company_status;
}

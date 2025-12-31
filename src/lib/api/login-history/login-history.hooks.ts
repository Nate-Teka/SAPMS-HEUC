// src/lib/api/login-history/login-history.hooks.ts

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getLoginHistory } from "./login-history.api";
import { LoginHistoryResponsePage } from "./login-history.types";

export const useGetLoginHistory = (
  page: number,
  size: number,
  search?: string
) => {
  return useQuery<LoginHistoryResponsePage>({
    queryKey: ["login-history", page, size, search],

    queryFn: () => getLoginHistory(page, size, search),

    placeholderData: keepPreviousData,
  });
};

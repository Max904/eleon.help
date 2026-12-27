import { createContext, useContext } from "react";

export type AppContext = {
  needsAppUpdate: boolean;
  updateApp: () => Promise<void>;
  closeMenu: () => void;
};

const AppContext = createContext<AppContext>({
  needsAppUpdate: false,
  updateApp: async () => {},
  closeMenu: () => {},
});

export const AppContextProvider = AppContext.Provider;

export function useAppContext(): AppContext {
  return useContext(AppContext);
}

import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

/** true/false quando se sabe; null enquanto o NetInfo ainda não respondeu. */
export function useOnline(): boolean | null {
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(
    () =>
      NetInfo.addEventListener((s) => {
        if (s.isConnected === null) return setOnline(null);
        setOnline(Boolean(s.isConnected) && s.isInternetReachable !== false);
      }),
    [],
  );
  return online;
}

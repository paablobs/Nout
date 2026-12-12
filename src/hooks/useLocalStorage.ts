import React from "react";
import { useReportError } from "../contexts/ErrorContext";
import {
  setLocalStorageItem,
  removeLocalStorageItem,
  getLocalStorageItem,
  useLocalStorageSubscribe,
  getLocalStorageServerSnapshot,
} from "../utils/localStorageHelper";

function parseStoredValue<T>(value: string | null, fallback: T): T {
  if (value === null) return fallback;

  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.warn("Invalid localStorage value", error);
    return fallback;
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const reportError = useReportError();
  const getSnapshot = () => getLocalStorageItem(key);

  const store = React.useSyncExternalStore(
    useLocalStorageSubscribe,
    getSnapshot,
    getLocalStorageServerSnapshot,
  );

  const setState = React.useCallback(
    (v: T | ((prev: T) => T)) => {
      try {
        const currentValue = parseStoredValue(
          getLocalStorageItem(key),
          initialValue,
        );
        const nextState =
          typeof v === "function" ? (v as (prev: T) => T)(currentValue) : v;

        if (nextState === undefined || nextState === null) {
          removeLocalStorageItem(key);
        } else {
          setLocalStorageItem(key, nextState);
        }
      } catch (e) {
        console.warn(e);
        reportError("Could not save changes to this browser");
      }
    },
    [key, initialValue, reportError],
  );

  return [parseStoredValue(store, initialValue), setState];
}

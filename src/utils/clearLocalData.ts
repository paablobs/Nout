import { removeLocalStorageItem } from "./localStorageHelper";
import { storageKeys } from "./storageKeys";

export function clearLocalData(): void {
  Object.values(storageKeys).forEach(removeLocalStorageItem);
}

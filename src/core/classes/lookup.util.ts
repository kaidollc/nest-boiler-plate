export class LookupUtil {
  static mapToLookupResponse<T>(list: T[], idKey: keyof T, nameKey: keyof T) {
    return list.map((item) => ({
      id: String(item[idKey]), // ensure string
      name: String(item[nameKey]),
    }));
  }
}

import cloneDeep from 'lodash/cloneDeep'

export function parseJson<T extends object>(
  objStr: JSONString<T> | T | string
): T {
  if (!objStr) return {} as T

  try {
    if (typeof objStr === 'string') {
      return JSON.parse(objStr as string)
    } else if (Object.prototype.toString.call(objStr) === '[object Object]') {
      return cloneDeep(objStr)
    } else if (Object.prototype.toString.call(objStr) === '[object Array]') {
      return cloneDeep(objStr)
    }
  } catch (e) {
    return objStr as T
  }
  return {} as T
}

export type JSONString<T = unknown> = string & { readonly __t: T }

import _debug from 'debug'

/** 统一日志命名空间 */
export const createLogger = (ns: string) => _debug(`vue2jsx:${ns}`)
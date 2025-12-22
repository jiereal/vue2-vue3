import { SFCBlock, SFCDescriptor } from '@vue/compiler-sfc'

export interface StyleResult {
  content: string
  lang: string
  scoped: boolean
  module?: string | boolean | undefined
}

export function handleStyle(descriptor: SFCDescriptor): StyleResult[] {
  return descriptor.styles.map((s: SFCBlock) => ({
    content: s.content,
    lang: s.lang || 'css',
    scoped: Boolean(s.scoped),
    module: s.module,
  }))
}

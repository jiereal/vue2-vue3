import { parse as babelParse } from '@babel/parser'
import type { File } from '@babel/types'
import { SFCDescriptor } from '@vue/compiler-sfc'

export interface ScriptResult {
  content: string
  lang: string
  setup: boolean
  ast?: File | undefined // 允许 undefined
}

/**
 * 提取并处理 SFC 中的 script 块，并生成对应的 Babel AST
 * @param descriptor - 整个 SFC 描述对象
 * @returns {ScriptResult | null}  返回脚本内容、语言、是否 setup 及 AST
 */
export function handleScript(descriptor: SFCDescriptor): ScriptResult | null {
  const block = descriptor.scriptSetup || descriptor.script
  if (!block) return null

  const plugins: Array<string> = []
  if (block.lang === 'ts') plugins.push('typescript')
  if (descriptor.scriptSetup) plugins.push('jsx')

  const ast: File | undefined = babelParse(block.content, {
    sourceType: 'module',
    plugins,
  })

  return {
    content: block.content,
    lang: block.lang || 'js',
    setup: Boolean(descriptor.scriptSetup),
    ast,
  }
}

import generate from '@babel/generator'
import * as t from '@babel/types'
import { SFCDescriptor } from '@vue/compiler-sfc'
import { compile } from 'vue-template-compiler'
import { buildElement } from './element'
import { makeConditional } from './v-if'

export interface TemplateResult {
  content: string
  lang: string
  src?: string
}

/**
 * SFC template → JSX
 * @param descriptor SFC 描述对象
 * @returns 转换结果或 null
 */
export function handleTemplate(
  descriptor: SFCDescriptor
): TemplateResult | null {
  const tpl = descriptor.template
  if (!tpl) return null
  const { ast } = compile(tpl.content.trim())
  if (!ast) return null

  // 优先处理 v-if 链
  const jsxRoot =
    ast.ifConditions && ast.ifConditions.length > 0
      ? (makeConditional(ast) as any)
      : buildElement(ast)

  const { code } = generate(
    t.file(t.program([t.expressionStatement(jsxRoot as any)]))
  )

  return {
    content: code.replace(/;$/, ''),
    lang: 'jsx',
    src: tpl.src,
  }
}

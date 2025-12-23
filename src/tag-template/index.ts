import generate from '@babel/generator'
import * as t from '@babel/types'
import { compile } from 'vue-template-compiler'
import { buildElement } from './element'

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
export function handleTemplate(templateStr: string | null): string | null {
  if (typeof templateStr !== 'string') return null
  const trimmed = templateStr.trim()
  if (!trimmed) return null
  const { ast } = compile(trimmed)

  if (!ast) return null

  // 统一走 buildElement（v-if / v-for 均在内部及早 return）
  const jsxRoot = buildElement(ast)

  const { code } = generate(
    t.file(t.program([t.expressionStatement(jsxRoot as any)]))
  )

  return code
}
if (module === require.main) {
  console.log(
    handleTemplate(`<div class="test" :class="{[cls]: true, class2: var2}" data-test=1  v-show="vShow" :style="{background: this.backgroundColor}">
    <div :class="test" v-if="test">test </div>
    <div v-else-if="test2">test </div>
    <div v-else>else </div>
    </div>`)
  )
}

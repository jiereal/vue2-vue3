import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { buildElement } from './element'
import { createLogger } from './logger'
const debug = createLogger('v-if')

/**
 * 将 v-if / v-else-if / v-else 链条转换为 ConditionalExpression
 * 入口：el.ifConditions
 */
export function makeConditional(
  el: ASTElement
): t.ConditionalExpression | t.JSXElement {
  debug('makeConditional enter, ifConditions=%j', el.ifConditions?.length)
  if (!el.ifConditions || el.ifConditions.length === 0) {
    debug('no ifConditions, skip')
    // 无 v-if，回退到普通元素构建
    return null as any // 由外层兜底
  }
  const [first, ...rest] = el.ifConditions
  debug('processing first condition exp=%s', first.exp)
  const cond = t.conditionalExpression(
    first.exp ? t.identifier(first.exp) : t.booleanLiteral(true),
    buildElement(first.block), // 假设外部已实现 buildElement
    rest.length
      ? makeConditional({ ...el, ifConditions: rest } as any)
      : t.nullLiteral()
  )
  debug('makeConditional exit')
  return cond
}

import { kebabToCamel } from '@/utils/string'
import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('component')

/**
 * 将动态组件（<component :is="xxx">）转换为 JSX 动态标签
 * TODO: 未实现
 */
export function genComponent(el: ASTElement): t.JSXElement | null {
  debug('genComponent enter, tag=%s, component=%s', el.tag, el.component)

  // 1. 取 :is 表达式
  let isExp = el.attrsMap?.is || el.attrsMap?.['v-bind:is'] || el.component
  if (!isExp) {
    debug('genComponent exit — no :is expression')
    return null
  }
  debugger

  isExp = kebabToCamel(isExp)
  // 2. 构造动态标签名：<isExp ...>
  const opening = t.jsxOpeningElement(
    t.jsxIdentifier(isExp),
    [], // attributes 由外层统一收集，这里只负责标签名
    false // 非自闭合
  )
  const closing = t.jsxClosingElement(t.jsxIdentifier(isExp))

  // 3. 子节点由外层统一填充，这里只负责骨架
  const jsxEl = t.jsxElement(opening, closing, [], false)

  debug('genComponent exit')
  return jsxEl
}

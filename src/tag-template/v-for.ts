import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-for')

/**
 * 将 v-for 列表渲染转换为 .map() 箭头函数调用
 * 依赖外部 buildElement 完成内部节点构建
 *
 * */
export function wrapFor(
  el: ASTElement,
  inner: (e: ASTElement) => t.JSXElement | t.JSXFragment
): t.JSXFragment {
  debug(
    'wrapFor enter, for=%s, alias=%s, iterator1=%s',
    el.for,
    el.alias,
    el.iterator1
  )
  const iter = [
    t.identifier(el.alias),
    ...(el.iterator1 ? [t.identifier(el.iterator1)] : []),
  ]
  const mapCall = t.callExpression(
    t.memberExpression(t.identifier(el.for!), t.identifier('map')),
    [t.arrowFunctionExpression(iter, inner({ ...el, for: undefined }))]
  )
  debug('wrapFor exit')
  return t.jsxFragment(t.jsxOpeningFragment(), t.jsxClosingFragment(), [
    t.jsxExpressionContainer(mapCall),
  ])
}

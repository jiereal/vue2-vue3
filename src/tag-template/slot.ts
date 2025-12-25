import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { astNodeToJsx } from './element'
import { createLogger } from './logger'
const debug = createLogger('slot')

/**
 * 将 slot / scoped-slot 转换为 JSX  children 或 {props.children}
 * <slot>{{test}}</slot>  -> slots.default?.() || test
 * <slot name="test">Submit</slot>  -> slots.test?.() || 'Submit'
 * <slot v-bind:user="user"> {{ user.lastName }} </slot> -> slots.default?.({ user }) || user.lastName
 */
export function genSlot(el: ASTElement): t.JSXExpressionContainer | null {
  // 仅处理 <slot> 节点
  if (el.tag !== 'slot') return null

  debug(
    'genSlot enter, tag=%s, slotTarget=%s, slotScope=%s',
    el.tag,
    el.slotTarget,
    el.slotScope
  )

  // 1. 具名 or 默认
  const slotName =
    el.slotTarget && el.slotTarget !== 'default'
      ? t.stringLiteral(el.slotTarget)
      : t.stringLiteral('default')

  // 2. fallback：把子节点当纯表达式收集
  const fallbackExprs: t.Expression[] = (el.children || []).map(child => {
    const node = astNodeToJsx(child)
    // 把可能出现的 JSX 节点转表达式
    if (t.isJSXElement(node) || t.isJSXFragment(node)) {
      // 用 <>…</> 包一层 Fragment 当表达式
      return t.arrowFunctionExpression([], node)
    }
    if (t.isJSXExpressionContainer(node)) {
      return node.expression as t.Expression
    }

    if (t.isJSXText(node)) {
      return t.stringLiteral(node.value)
    }

    // 兜底
    return node
  })

  // 单个子元素直接返回，多个用逗号序列表达式
  const fallback: t.Expression | null =
    fallbackExprs.length === 0
      ? null
      : fallbackExprs.length === 1
        ? fallbackExprs[0]
        : t.sequenceExpression(fallbackExprs)

  // 3. 作用域参数
  const scopeParam = el.slotScope ? t.identifier(el.slotScope) : null

  // 4. 访问 slots[name]
  const slotAccess = t.optionalCallExpression(
    t.optionalMemberExpression(
      t.identifier('slots'),
      slotName,
      true, // computed
      true
    ),
    scopeParam ? [scopeParam] : [],
    false
  )

  // 5. 最终：slots[name]?.(scope) || fallback
  const expression = fallback
    ? t.logicalExpression('||', slotAccess, fallback)
    : slotAccess

  debug('genSlot exit')
  return t.jsxExpressionContainer(expression)
}

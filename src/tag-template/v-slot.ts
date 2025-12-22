import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-slot')

/**
 * 将 slot / scoped-slot 转换为 JSX children 或 render props
 * 返回 JSXExpressionContainer 供外层包裹
 */
export function genSlot(el: ASTElement): t.JSXExpressionContainer | null {
  debug(
    'genSlot enter, tag=%s, slotTarget=%s, slotScope=%s',
    el.tag,
    el.slotTarget,
    el.slotScope
  )

  if (!el.slotTarget && !el.scopedSlots) {
    debug('no slotTarget or scopedSlots, skip')
    return null
  }

  // 简单具名插槽：children 函数
  if (el.slotTarget && !el.slotScope) {
    return t.jsxExpressionContainer(
      t.objectExpression([
        t.objectProperty(
          t.identifier(el.slotTarget),
          t.arrowFunctionExpression([], t.arrayExpression([])) // 空 children 占位
        ),
      ])
    )
  }

  // 作用域插槽：带参数函数
  if (el.slotScope) {
    const scopeParam = t.identifier(el.slotScope)
    return t.jsxExpressionContainer(
      t.objectExpression([
        t.objectProperty(
          t.identifier(el.slotTarget || 'default'),
          t.arrowFunctionExpression([scopeParam], t.arrayExpression([]))
        ),
      ])
    )
  }

  debug('genSlot exit')
  return null
}

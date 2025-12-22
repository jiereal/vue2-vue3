import t from '@babel/types'
import { ASTElement, ASTNode } from 'vue-template-compiler'
import { genAttrs } from './attrs'
import { genComponent } from './component'
import { createLogger } from './logger'
import { genSlot } from './slot'
import { wrapFor } from './v-for'
import { makeConditional } from './v-if'
import { genModel } from './v-model'
import { genEvents } from './v-on'
const debug = createLogger('element')

/** 递归下降构建普通 JSXElement */
export function buildElement(el: ASTElement): t.JSXElement | t.JSXFragment {
  debug(
    'buildElement enter, tag=%s, for=%s, ifConditions=%j',
    el.tag,
    el.for,
    el.ifConditions?.length
  )
  // v-for 处理：仅包一层 map 外壳，内部仍用原节点（去掉 for）
  if (el.for) {
    debug('hit v-for, early return Fragment')
    // 直接返回 Fragment，不再走后续 buildElement
    return wrapFor(el, e => buildElement({ ...e, for: undefined }))
  }

  // 兜底：无 tag 直接返回空 Fragment
  if (!el.tag) {
    return t.jsxFragment(t.jsxOpeningFragment(), t.jsxClosingFragment(), [])
  }

  // v-if 链条
  if (el.ifConditions) {
    return makeConditional(el) as any
  }

  // 动态组件
  const dynamic = genComponent(el)
  if (dynamic) return dynamic

  // slot
  const slotNode = genSlot(el)
  if (slotNode) return slotNode as any

  // 1. 开标签（属性收口到 genAttrs）
  const opening = t.jsxOpeningElement(
    t.jsxIdentifier(el.tag),
    [
      ...genAttrs(el), // 静态属性 + class/style + v-show/v-text/v-html/v-once/v-pre/v-cloak
      ...genEvents(el), // v-on
      ...genModel(el), // v-model
    ].filter(Boolean) as t.JSXAttribute[],
    false
  )

  // 2. 闭标签
  const closing = t.jsxClosingElement(t.jsxIdentifier(el.tag))

  // 3. 子节点
  const children = (el.children || []).map(astNodeToJsx).filter(Boolean) as (
    | t.JSXElement
    | t.JSXExpressionContainer
    | t.JSXText
  )[]

  const jsx = t.jsxElement(opening, closing, children)
  debug('buildElement exit, tag=%s', el.tag)
  return jsx
}

/** ASTNode → JSX 的子节点 */
function astNodeToJsx(
  node: ASTNode
): t.JSXElement | t.JSXExpressionContainer | t.JSXText | null {
  switch (node.type) {
    case 1:
      return buildElement(node)
    case 2:
      return t.jsxExpressionContainer(t.identifier(node.expression))
    case 3:
      return t.jsxText(node.text)
    default:
      return null
  }
}

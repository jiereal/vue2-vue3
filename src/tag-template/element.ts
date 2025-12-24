import { isBuiltInElement } from '@/utils/ast-element'
import { kebabToCamel, upperFisrt } from '@/utils/string'
import * as t from '@babel/types'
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
export function buildElement(
  el: ASTElement,
  options: { skipIf?: boolean } = {}
): t.JSXElement | t.JSXFragment | t.JSXExpressionContainer {
  const tag = isBuiltInElement(el.tag)
    ? el.tag
    : upperFisrt(kebabToCamel(el.tag))
  debug(
    'buildElement enter, tag=%s, for=%s, ifConditions=%j',
    tag,
    el.for,
    el.ifConditions?.length
  )
  // v-for 处理：仅包一层 map 外壳，内部仍用原节点（去掉 for）
  if (el.for) {
    debug('hit v-for, early return Fragment')
    // 直接返回 Fragment，不再走后续 buildElement
    return wrapFor(
      el,
      e => buildElement({ ...e, for: undefined }) as t.JSXFragment
    )
  }

  // v-if 链处理：与 v-for 保持一致，及早 return
  if (!options.skipIf && el.ifConditions && el.ifConditions.length) {
    debug('hit v-if chain, early return ConditionalExpression')
    return makeConditional(el, options)
  }

  // 兜底：无 tag 直接返回空 Fragment
  if (!tag) {
    return t.jsxFragment(t.jsxOpeningFragment(), t.jsxClosingFragment(), [])
  }

  // v-if 链条交由外层处理，这里不再重复调用 makeConditional

  // 动态组件
  const dynamic = genComponent(el)
  if (dynamic) return dynamic

  // slot
  const slotNode = genSlot(el)
  if (slotNode) return slotNode

  // ----- 新增：静态根节点优化提示 -----
  let staticHint: 'staticRoot' | 'once' | null = null
  if (el.staticRoot) staticHint = 'staticRoot'
  if (el.once) staticHint = 'once'

  // 1. 开标签（属性收口到 genAttrs）
  const opening = t.jsxOpeningElement(
    t.jsxIdentifier(tag),
    [
      ...genAttrs(el), // 静态属性 + class/style + v-show/v-text/v-html/v-once/v-pre/v-cloak
      ...genEvents(el), // v-on
      ...genModel(el), // v-model
    ].filter(Boolean) as t.JSXAttribute[],
    false
  )

  // 2. 闭标签
  const closing = t.jsxClosingElement(t.jsxIdentifier(tag))

  // 3. 子节点
  const children = (el.children || []).map(astNodeToJsx).filter(Boolean) as (
    | t.JSXElement
    | t.JSXExpressionContainer
    | t.JSXText
  )[]

  // 4. 根节点优化：无 parent 时包一层 Fragment，避免 React 单根限制
  const jsx = el.parent
    ? t.jsxElement(opening, closing, children)
    : t.jsxFragment(t.jsxOpeningFragment(), t.jsxClosingFragment(), [
        t.jsxElement(opening, closing, children),
      ])

  debug('buildElement exit, tag=%s', tag)
  return jsx
}

/** 快捷工厂：带行内 style 的 element */
export function buildElementWithStyle(
  el: ASTElement,
  inlineStyle: Record<string, string | number>
): t.JSXElement | t.JSXFragment {
  const node = buildElement(el) as t.JSXElement
  // 给 openingElement 追加 style 属性
  node.openingElement.attributes.push(
    t.jsxAttribute(
      t.jsxIdentifier('style'),
      t.jsxExpressionContainer(
        t.objectExpression(
          Object.entries(inlineStyle).map(([k, v]) =>
            t.objectProperty(t.identifier(k), t.stringLiteral(String(v)))
          )
        )
      )
    )
  )
  return node
}

/** ASTNode → JSX 的子节点 */
function astNodeToJsx(
  node: ASTNode
): t.JSXElement | t.JSXFragment | t.JSXExpressionContainer | t.JSXText | null {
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

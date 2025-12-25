import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { parseString } from '../utils/string'
import { createLogger } from './logger'
import { genVBind } from './v-bind'
import { genVCloak } from './v-cloak'
import { genVCustom } from './v-directive'
import { genVHtml } from './v-html'
import { genVIs } from './v-is'
import { genVMemo } from './v-memo'
import { genVOnce } from './v-once'
import { genVPre } from './v-pre'
import { genVShow } from './v-show'
import { genVText } from './v-text'
const debug = createLogger('attrs')

/**
 * 将静态属性、class、style、v-show、v-text、v-html 等统一生成 JSXAttribute[]
 * 各子生成器优先返回 null，表示无可生成内容
 */
export function genAttrs(
  el: ASTElement
): (t.JSXAttribute | t.JSXSpreadAttribute)[] {
  debug('genAttrs enter, tag=%s, staticAttrs=%j', el.tag, el.attrs?.length)
  const attrs: (t.JSXAttribute | t.JSXSpreadAttribute)[] = []

  // 1. 动态属性（v-bind / :xxx）
  attrs.push(...genVBind(el))

  debugger

  // 2. 静态属性（非 v-bind / :xxx）
  Object.entries(el.attrsMap || {}).forEach(([name, value]) => {
    if (name.startsWith('v-')) return
    if (name.startsWith(':')) {
      attrs.push(
        ...parseString(String(value)).map(attr => {
          return t.jsxAttribute(
            t.jsxIdentifier(name.slice(1)),
            t.isJSXText(attr) ? t.stringLiteral(attr.value) : attr
          )
        })
      )
    } else {
      attrs.push(
        t.jsxAttribute(t.jsxIdentifier(name), t.stringLiteral(String(value)))
      )
    }
  })

  // 3. v-show → style.display
  const vShow = genVShow(el)
  if (vShow) attrs.push(vShow)

  // 4. v-text / v-html（若存在，生成对应 children 或属性）
  const vText = genVText(el)
  if (vText) attrs.push(vText)
  const vHtml = genVHtml(el)
  if (vHtml) attrs.push(vHtml)

  // 5. v-once / v-pre / v-cloak 标记
  const vOnce = genVOnce(el)
  if (vOnce) attrs.push(vOnce)
  const vPre = genVPre(el)
  if (vPre) attrs.push(vPre)
  const vCloak = genVCloak(el)
  if (vCloak) attrs.push(vCloak)

  // 6. Vue3 新增
  const vMemo = genVMemo(el)
  if (vMemo) attrs.push(vMemo)
  const vIs = genVIs(el)
  if (vIs) attrs.push(vIs)

  // 自定义指令：返回 withDirectives 所需二维数组
  const customDirs = genVCustom(el)
  if (customDirs)
    attrs.push(
      t.jsxAttribute(
        t.jsxIdentifier('data-v-custom-dirs'),
        t.jsxExpressionContainer(customDirs)
      )
    )

  debug('genAttrs exit, total=%d', attrs.length)
  return attrs
}

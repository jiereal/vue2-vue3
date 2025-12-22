import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
import { genVBind } from './v-bind'
import { genVCloak } from './v-cloak'
import { genVHtml } from './v-html'
import { genVOnce } from './v-once'
import { genVPre } from './v-pre'
import { genVShow } from './v-show'
import { genVText } from './v-text'
const debug = createLogger('attrs')

/**
 * 将静态属性、class、style、v-show、v-text、v-html 等统一生成 JSXAttribute[]
 * 各子生成器优先返回 null，表示无可生成内容
 */
export function genAttrs(el: ASTElement): t.JSXAttribute[] {
  debug('genAttrs enter, tag=%s, staticAttrs=%j', el.tag, el.attrs?.length)
  const list: t.JSXAttribute[] = []

  // 1. 静态 attrs
  list.push(
    ...(el.attrs || []).map(attr =>
      t.jsxAttribute(
        t.jsxIdentifier(attr.name),
        t.stringLiteral(String(attr.value))
      )
    )
  )

  // 2. 动态属性（v-bind / :xxx）
  list.push(...genVBind(el))

  // 3. v-show → style.display
  const vShow = genVShow(el)
  if (vShow) list.push(vShow)

  // 4. v-text / v-html（若存在，生成对应 children 或属性）
  const vText = genVText(el)
  if (vText) list.push(vText)
  const vHtml = genVHtml(el)
  if (vHtml) list.push(vHtml)

  // 5. v-once / v-pre / v-cloak 标记
  const vOnce = genVOnce(el)
  if (vOnce) list.push(vOnce)
  const vPre = genVPre(el)
  if (vPre) list.push(vPre)
  const vCloak = genVCloak(el)
  if (vCloak) list.push(vCloak)

  debug('genAttrs exit, total=%d', list.length)
  return list
}

import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-text')

/**
 * 将 v-text 转换为 dom 文本赋值
 * TODO: 未实现
 */
export function genVText(el: ASTElement): t.JSXAttribute | null {
  debug('genVText enter, tag=%s', el.tag)

  const textExp = el.attrsMap?.['v-text']
  if (!textExp) return null

  debug('genVText exit')
  // 返回 {textExp} 作为唯一子节点
  return t.jsxAttribute(
    t.jsxIdentifier('v-text'),
    t.jsxExpressionContainer(textExp)
  )
}

import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-bind')

/** 将 v-bind 动态属性 / :class / :style 转为 JSX 属性 */
export function genVBind(el: ASTElement): t.JSXAttribute[] {
  debug('genVBind enter, tag=%s', el.tag)
  const attrs: t.JSXAttribute[] = []

  // 1. 普通动态属性（不含 class/style）
  if (el.attrsMap) {
    Object.entries(el.attrsMap).forEach(([key, value]) => {
      if (key.startsWith('v-bind:') || key.startsWith(':')) {
        const name = key.replace(/^:?v-bind:/, '')
        // 简单按标识符解析，后期可扩展为完整表达式
        attrs.push(
          t.jsxAttribute(
            t.jsxIdentifier(name),
            t.jsxExpressionContainer(t.identifier(value))
          )
        )
      }
    })
  }

  // 2. :class 绑定
  if (el.classBinding) {
    attrs.push(
      t.jsxAttribute(
        t.jsxIdentifier('className'),
        t.jsxExpressionContainer(t.identifier(el.classBinding))
      )
    )
  }

  // 3. :style 绑定
  if (el.styleBinding) {
    attrs.push(
      t.jsxAttribute(
        t.jsxIdentifier('style'),
        t.jsxExpressionContainer(t.identifier(el.styleBinding))
      )
    )
  }

  debug('genVBind exit, count=%d', attrs.length)
  return attrs
}

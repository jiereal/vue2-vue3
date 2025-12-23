import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-bind')

/** 将 v-bind 动态属性 / :class / :style 转为 JSX 属性 */
export function genVBind(el: ASTElement): t.JSXAttribute[] {
  debug('genVBind enter, tag=%s', el.tag)
  const attrs: t.JSXAttribute[] = []

  debug('genVBind exit, count=%d', attrs.length)
  return attrs
}

import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('transition')

/**
 * 将 <transition> 转换为带过渡钩子的 JSX 包装
 * TODO: 未实现
 */
export function genTransition(el: ASTElement): t.JSXElement | null {
  debug('genTransition enter, tag=%s', el.tag)
  // TODO: 解析 transition 属性并生成对应 JSX 包裹
  debug('genTransition exit — not implemented')
  return null
}

/**
 * 将 <transition-group> 转换为列表过渡包装
 * TODO: 未实现
export function genTransitionGroup(el: ASTElement): t.JSXElement | null {
  debug('genTransitionGroup enter, tag=%s', el.tag)
  // TODO: 解析 tag/move-class 等属性
  debug('genTransitionGroup exit — not implemented')
  return null
}

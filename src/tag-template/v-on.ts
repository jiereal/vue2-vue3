import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-on')

/** 将 v-on 事件绑定转换为 JSX 事件属性（含修饰符） */
export function genEvents(el: ASTElement): t.JSXAttribute[] {
  debug('genEvents enter, tag=%s', el.tag)
  const attrs: t.JSXAttribute[] = []

  const events = el.events || {}
  Object.entries(events).forEach(([name, handler]) => {
    // 支持同一个事件多次绑定（数组）
    const handlers = Array.isArray(handler) ? handler : [handler]
    handlers.forEach(({ value, modifiers }) => {
      // JSX 事件名首字母大写
      const jsxEvent = 'on' + name.charAt(0).toUpperCase() + name.slice(1)
      let handler: t.Expression = t.identifier(value)

      // 简单修饰符包装（仅示例，后续可扩展）
      if (modifiers?.prevent) {
        handler = t.arrowFunctionExpression(
          [t.identifier('e')],
          t.blockStatement([
            t.expressionStatement(
              t.callExpression(
                t.memberExpression(
                  t.identifier('e'),
                  t.identifier('preventDefault')
                ),
                []
              )
            ),
            t.expressionStatement(t.callExpression(t.identifier(value), [])),
          ])
        )
      }

      attrs.push(
        t.jsxAttribute(
          t.jsxIdentifier(jsxEvent),
          t.jsxExpressionContainer(handler)
        )
      )
    })
  })

  debug('genEvents exit, count=%d', attrs.length)
  return attrs
}

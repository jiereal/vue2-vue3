/**
 * 自定义指令
 * <div v-demo:foo.a.b="message"></div>
 * <div v-mydirective:[argument]="value"></div>
 * <div v-demo="{ color: 'white', text: 'hello!' }"></div>
 *
 * 转换规则（参照注释）：
 * 1. 匹配所有以 v- 开头的属性，排除内置指令（v-if / v-for ... 由各自模块处理）
 * 2. 解析出指令名、参数、修饰符、绑定值
 *    例：v-my:foo.a.b="msg" -> name='my', argument='foo', modifiers={a:true,b:true}, value='msg'
 * 3. 返回结构供上层生成 withDirectives([[指令对象, 值, 参数, 修饰符], ...])
 * 4. 若同一元素多次使用同名指令，仅最后一个生效（与 Vue 运行时行为保持一致）
 */

import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'

const debug = createLogger('v-directive')

const BUILT_IN = new Set([
  'v-if',
  'v-else',
  'v-else-if',
  'v-for',
  'v-text',
  'v-html',
  'v-show',
  'v-model',
  'v-bind',
  'v-on',
  'v-slot',
  'v-pre',
  'v-cloak',
  'v-once',
  'v-memo',
  'v-is',
])

type CustomDir = {
  name: string // 去掉 v- 前缀
  argument: string | null
  modifiers: Record<string, true>
  value: string | null // 属性值字面量
}

/**
 * 从 Vue2 的 el.attrsMap 中收集所有自定义指令
 */
function pickCustomDirs(el: ASTElement): CustomDir[] {
  const list: CustomDir[] = []
  for (const fullName of Object.keys(el.attrsMap || {})) {
    if (!fullName.startsWith('v-')) continue
    if (BUILT_IN.has(fullName.split('.')[0])) continue // 简单过滤内置

    // 拆解  v-demo:foo.a.b
    const [raw, ...rest] = fullName.split(':') // ['v-demo', 'foo.a.b']
    const name = raw.slice(2) // demo
    const argument = rest[0] ? rest[0].split('.')[0] : null
    const modifiers: Record<string, true> = {}
    fullName
      .split('.')
      .slice(1)
      .forEach(m => {
        modifiers[m] = true
      })

    list.push({
      name,
      argument,
      modifiers,
      value: el.attrsMap[fullName], // 原始字面量
    })
  }
  return list
}

/**
 * 生成 withDirectives 所需的二维数组元素
 * 返回：t.arrayExpression([t.arrayExpression([dirObj, value, arg, mods])])
 * 上层再把整个数组塞进 withDirectives(el, dirs)
 */
export function genVCustom(el: ASTElement): t.ArrayExpression | null {
  debug('genVCustom enter, tag=%s', el.tag)
  const dirs = pickCustomDirs(el)
  if (!dirs.length) return null

  const elements = dirs.map(d =>
    t.arrayExpression([
      t.callExpression(t.identifier('resolveDirective'), [
        t.stringLiteral(d.name),
      ]),
      d.value ? t.identifier(d.value) : t.nullLiteral(),
      d.argument ? t.stringLiteral(d.argument) : t.nullLiteral(),
      t.objectExpression(
        Object.keys(d.modifiers).map(m =>
          t.objectProperty(t.stringLiteral(m), t.booleanLiteral(true))
        )
      ),
    ])
  )

  debug('genVCustom exit, count=%d', dirs.length)
  return t.arrayExpression(elements)
}

import { addAttr, replaceAttr } from '@/utils/ast-element'
import { kebabToCamel, upperFisrt } from '@/utils/string'
import { parseExpression } from '@babel/parser'
import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-bind')

/**
 * .prop -  DOM property  attribute
 * .camel - (2.1.0+) ? kebab-case attribute  camelCase?(? 2.1.0 )
 * .sync (2.3.0+)  v-on 
 * @example
 * <img v-bind:src="imageSrc">
   <button v-bind:[key]="value"></button>
   <div v-bind="{ id: someProp, 'other-attr': otherProp }"></div>
   <child-component v-bind="$props"></child-component>
   <svg :view-box.camel="viewBox"></svg>
 */
export function genVBind(
  el: ASTElement
): (t.JSXAttribute | t.JSXSpreadAttribute)[] {
  debug('genVBind enter, tag=%s', el.tag)
  const attrs: (t.JSXAttribute | t.JSXSpreadAttribute)[] = []

  attrs.push(
    ...Object.entries(el.attrsMap || {})
      .map(([key, value]) => {
        if (!key.startsWith('v-bind')) return

        let attrName = key.replace(/^(v-bind:?)/, '')

        // 从字符串解析修饰符（支持链式 :foo.camel.sync）
        const camel = attrName.includes('.camel')
        const sync = attrName.includes('.sync')
        const prop = attrName.includes('.prop')

        if (prop) {
          debug(
            'The prop attribute will not be processed temporarily, tag=%s',
            el.tag
          )
        }

        // 去掉所有修饰符后缀
        attrName = attrName.replace(/\.(camel|sync|prop)/g, '')

        // 动态参数 [key]
        let isDynamic = false
        if (attrName.startsWith('[') && attrName.endsWith(']')) {
          isDynamic = true
          attrName = attrName.slice(1, -1)
        }

        if (camel) attrName = kebabToCamel(attrName)

        if (isDynamic) {
          // <div v-bind:[key]="value"></div>
          // <div {...{ [key]: val }} />
          return t.jsxSpreadAttribute(
            parseExpression(`{ [${attrName}]: ${value} }`)
          )
        }
        const exp = parseExpression(value)

        if (sync) {
          // .sync 语法糖：生成 value 属性，事件由 v-on 模块处理

          if (attrName === '') {
            // <text-document v-bind.sync="doc"></text-document> 会把 doc 对象中的每一个 property (如 title) 都作为一个独立的 prop 传进去，然后各自添加用于更新的 v-on 监听器
            // <text-document {... {Object.keys(doc).reduce(function(key, value) {return {[key]: doc[key], [`onUpdate${key}`]: ($event) => doc[key] = $event}}, {})}}></text-document>
            return t.jsxSpreadAttribute(
              parseExpression(
                `Object.keys(${value}).reduce(function(key, value) {return {[key]: ${value}[key], [\`onUpdate\${key}\`]: ($event) => ${value}[key] = $event}}, {})`
              )
            )
          } else {
            // <text-document v-bind:title.sync="doc.title"></text-document>
            replaceAttr(el, key, { name: `:${attrName}`, value })
            addAttr(
              el,
              `v-on:update${upperFisrt(attrName)}`,
              `v => ${attrName} = v`
            )
          }

          debug('v-bind.sync: %s -> event update:%s', attrName, attrName)
          return
        } else {
          if (attrName === '') {
            // <div v-bind="$attrs" />
            // <div {...$attrs} />
            return t.jsxSpreadAttribute(parseExpression(value))
          }
        }

        const jsxName = t.jsxIdentifier(attrName)
        return t.jsxAttribute(jsxName, t.jsxExpressionContainer(exp))
      })
      .filter(Boolean)
  )

  debug('genVBind exit, count=%d', attrs.length)
  return attrs
}

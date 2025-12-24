import type { ASTElement } from 'vue-template-compiler'
import { kebabToCamel, upperFisrt } from './string'

export function getAttr(el: ASTElement, name: string): string | undefined {
  return el.attrsMap[name]
}

export function removeAttr(el: ASTElement, name: string): string | undefined {
  const value = el.attrsMap[name]
  delete el.attrsMap[name]
  return value
}

export function addAttr(el: ASTElement, name: string, value: string): string {
  el.attrsMap[name] = value
  return value
}

export function replaceAttr(
  el: ASTElement,
  name: string,
  newAttr: {
    name: string
    value: string
  }
): string | undefined {
  removeAttr(el, name)
  return addAttr(el, newAttr.name, newAttr.value)
}

export interface TraverseOptions {
  enter?: (node: ASTElement, parent?: ASTElement) => void
  exit?: (node: ASTElement, parent?: ASTElement) => void
  /** true 先序（默认），false 后序 */
  preorder?: boolean
}

/**
 * 遍历 Vue 2 模板 AST（ASTElement）
 * 默认先序，可通过 preorder=false 改为后序
 */
export function traverse(
  root: ASTElement | undefined,
  opts: TraverseOptions
): void {
  if (!root) return

  const { enter, exit, preorder = true } = opts

  function walk(node: ASTElement, parent?: ASTElement) {
    if (preorder && enter) enter(node, parent)

    if (node.children) {
      node.children.forEach(child => {
        if (child.type === 1 /* ASTElement */) {
          walk(child as ASTElement, node)
        }
      })
    }

    if (!preorder && exit) exit(node, parent)
  }

  walk(root)
}

/**
 * HTML 内置标签白名单
 */
const HTML_TAGS = new Set([
  'div',
  'span',
  'p',
  'a',
  'img',
  'button',
  'input',
  'form',
  'ul',
  'li',
  'ol',
  'table',
  'tr',
  'td',
  'th',
  'thead',
  'tbody',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'br',
  'hr',
  'section',
  'article',
  'aside',
  'header',
  'footer',
  'nav',
  'main',
  'aside',
  'article',
  'section',
  'details',
  'summary',
  'svg',
  'path',
  'circle',
  'rect',
  'g',
  'defs',
  'use',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'text',
  'tspan',
])

/**
 * 判断是否为内置 HTML 元素
 * @param tag - 标签名
 * @returns true 表示是内置 HTML 元素
 */
export function isBuiltInElement(tag: string): boolean {
  return HTML_TAGS.has(tag.toLowerCase())
}

/**
 * 判断 ASTElement 是否代表自定义组件
 * @param el - AST 元素节点
 * @returns true 表示是自定义组件
 */
export function isCustomComponent(el: ASTElement): boolean {
  const tag = el.tag

  // 1. 有动态组件标记的肯定是组件
  if (el.attrsMap?.is || el.attrsMap?.['v-bind:is'] || el.component) {
    return true
  }

  // 2. 包含连字符的通常是自定义组件
  if (tag.includes('-')) {
    return true
  }

  // 3. 首字母大写的通常是组件
  if (tag[0] && tag[0] === tag[0].toUpperCase()) {
    return true
  }

  // 4. 检查是否在 HTML 内置标签列表中
  return !isBuiltInElement(tag)
}

export function getTag(el: ASTElement): string {
  return isBuiltInElement(el.tag) ? el.tag : upperFisrt(kebabToCamel(el.tag))
}

import type { ASTElement } from 'vue-template-compiler'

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

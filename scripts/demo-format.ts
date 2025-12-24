import * as t from '@babel/types'
import { formatJS } from '@/utils/format-js'

// 示例 AST：const msg = 'Hello, Babel generator!'
const ast = t.variableDeclaration('const', [
  t.variableDeclarator(
    t.identifier('msg'),
    t.stringLiteral('Hello, Babel generator!')
  )
])

// 默认美化
console.log('=== default ===')
console.log(formatJS(ast))

// 紧凑模式
console.log('=== concise ===')
console.log(formatJS(ast, { concise: true }))

// 4 空格缩进
console.log('=== 4-space ===')
console.log(formatJS(ast, { indentWidth: 4 }))
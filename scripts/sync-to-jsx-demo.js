const { compile } = require('vue-template-compiler')

const tpl = `<text-document v-bind.sync="doc"/>`
const { ast } = compile(tpl)

// 观察 Vue2 把 .sync 展开了哪些属性/事件
console.log('attrsList:', JSON.stringify(ast.attrsList, null, 2))
console.log('attrsMap :', JSON.stringify(ast.attrsMap, null, 2))
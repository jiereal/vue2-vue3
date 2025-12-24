// 输入：Vue2 模板
const template = `<text-document v-bind.sync="doc"></text-document>`

// 1. 解析（伪代码，仅示意）
// vue-template-compiler 会把 sync 展开成：
//   :title="doc.title"
//   @update:title="val => doc.title = val"
//
// 2. 生成 JSX
const jsx =
`<TextDocument
  title={doc.title}
  onUpdateTitle={val => doc.title = val}
/>`

console.log(jsx)
// 运行结果：
// <TextDocument title={doc.title} onUpdateTitle={val => doc.title = val} />
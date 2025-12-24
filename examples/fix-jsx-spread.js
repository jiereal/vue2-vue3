import React from 'react'

function TextDocument(props) {
  return <div {...props} />
}

export default function App() {
  const doc = { title: 'Hi', visible: true }

  // ❌ 错误：空回调 + 表达式直接写在 JSX 里
  // <TextDocument {...Object.keys(doc).reduce(function(){}, {})} />

  // ✅ 正确：先算好对象，再展开
  const spreadProps = Object.keys(doc).reduce((acc, key) => {
    acc[key] = doc[key]
    return acc
  }, {})
  // 如需同步，再补上 onUpdate
  spreadProps.onUpdate = patch => Object.assign(doc, patch)

  return <TextDocument {...spreadProps} />
}
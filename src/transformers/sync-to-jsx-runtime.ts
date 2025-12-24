import { generate } from '@babel/generator'
import * as t from '@babel/types'

/**
 * 当字段列表未知时：
 * v-bind.sync="obj"  →  {...obj, onUpdate: (patch) => setObj(o => ({...o, ...patch }))}
 * 适用于 React 组件一次性接收所有 props 并内部调用 onUpdate(patch)
 */
export function genSyncRuntime(objExpr: string): string {
  const spread = t.jsxSpreadAttribute(t.identifier(objExpr))

  const onUpdate = t.jsxAttribute(
    t.jsxIdentifier('onUpdate'),
    t.jsxExpressionContainer(
      t.arrowFunctionExpression(
        [t.identifier('patch')],
        t.callExpression(t.identifier('setObj'), [
          t.arrowFunctionExpression(
            [t.identifier('o')],
            t.objectExpression([
              t.spreadElement(t.identifier('o')),
              t.spreadElement(t.identifier('patch')),
            ])
          ),
        ])
      )
    )
  )

  return generate(spread).code + '\n' + generate(onUpdate).code
}

// demo
if (require.main === module) {
  console.log(genSyncRuntime('doc'))
}

const parser = require('@babel/parser');
const t      = require('@babel/types');
const {generate} = require('@babel/generator');

const src = `
  const App = () => {
    return <text-document {...(Object.keys(doc).reduce(function(key, value) {return {[key]: doc[key], [\`onUpdate\${key}\`]: ($event) => doc[key] = $event}}, {}))}></text-document>;
  };
`;

const ast = parser.parse(`var a = {...(Object.keys(doc).reduce(function(key, value) {return {[key]: doc[key], [\`onUpdate\${key}\`]: ($event) => doc[key] = $event}}, {}))}`, {
  sourceType: 'module',
  plugins: ['jsx'],   // ← 关键
});


console.log('123', ast); 


const objExpression = t.objectExpression([t.objectProperty(t.identifier('test'), t.numericLiteral(1))]);
const container = t.jsxExpressionContainer(objExpression);


const code = generate(container).code;
debugger;

console.log(container)
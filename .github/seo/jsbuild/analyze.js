// Calcrely JS splitter, step 1. Analyse calculators.js into top-level units with declared names, referenced names, id tokens, purity.
const fs = require('fs');
const acorn = require('./vendor/acorn.js');
const walk = require('./vendor/walk.js');
const SRC = process.argv[2];
const OUT = process.argv[3];
const src = fs.readFileSync(SRC, 'utf8');
const ast = acorn.parse(src, {ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true});

function patNames(p, out) {
  if (!p) return;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach(q => patNames(q.type === 'RestElement' ? q.argument : q.value, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach(e => patNames(e, out));
  else if (p.type === 'RestElement') patNames(p.argument, out);
  else if (p.type === 'AssignmentPattern') patNames(p.left, out);
}
function pureExpr(n) {
  if (!n) return true;
  switch (n.type) {
    case 'Literal': case 'Identifier': case 'ArrowFunctionExpression': case 'FunctionExpression': case 'ClassExpression': case 'ThisExpression': return true;
    case 'TemplateLiteral': return n.expressions.every(pureExpr);
    case 'ArrayExpression': return n.elements.every(e => !e || (e.type === 'SpreadElement' ? pureExpr(e.argument) : pureExpr(e)));
    case 'ObjectExpression': return n.properties.every(p => p.type === 'SpreadElement' ? pureExpr(p.argument) : ((!p.computed || pureExpr(p.key)) && pureExpr(p.value)));
    case 'UnaryExpression': return n.operator !== 'delete' && pureExpr(n.argument);
    case 'BinaryExpression': case 'LogicalExpression': return pureExpr(n.left) && pureExpr(n.right);
    case 'ConditionalExpression': return pureExpr(n.test) && pureExpr(n.consequent) && pureExpr(n.alternate);
    case 'MemberExpression': return false;   // getters / window.x lookups: treat as effectful (conservative)
    default: return false;
  }
}
const units = [];
let prevEnd = 0;
for (const st of ast.body) {
  const decl = [];
  let pure = false;
  if (st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration') { decl.push(st.id.name); pure = true; }
  else if (st.type === 'VariableDeclaration') {
    st.declarations.forEach(d => patNames(d.id, decl));
    pure = st.declarations.every(d => d.id.type === 'Identifier' && pureExpr(d.init));
  }
  const refs = new Set(), strs = [];
  walk.fullAncestor(st, (node, _s, anc) => {
    if (node.type === 'Identifier') {
      const p = anc[anc.length - 2];
      if (p && p.type === 'MemberExpression' && p.property === node && !p.computed) return;
      if (p && (p.type === 'Property' || p.type === 'MethodDefinition' || p.type === 'PropertyDefinition') && p.key === node && !p.computed && p.value !== node) return;
      refs.add(node.name);
    } else if (node.type === 'Literal') {
      if (typeof node.value === 'string') strs.push(node.value);
      else if (node.regex) strs.push('/' + node.regex.pattern + '/' + node.regex.flags);
    } else if (node.type === 'TemplateElement') strs.push(node.value.cooked || node.value.raw);
  });
  units.push({i: units.length, start: prevEnd, sstart: st.start, end: st.end, line: src.slice(0, st.start).split('\n').length,
              type: st.type, decl, pure, refs: [...refs], strs, text: src.slice(st.start, st.end)});
  prevEnd = st.end;
}
// trailing text (comments) after the last statement
const tail = src.slice(prevEnd);
fs.writeFileSync(OUT, JSON.stringify({units, tailLen: tail.length, len: src.length}));
if (!process.env.QUIET) console.log('units', units.length, 'pure', units.filter(u => u.pure).length, 'roots', units.filter(u => !u.pure).length);

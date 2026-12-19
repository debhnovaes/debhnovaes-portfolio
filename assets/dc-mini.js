/* Renderizador mínimo para as partes interativas do portfólio (sc-for, sc-if, {{ }}). */
(function () {
  'use strict';
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var p = typeof patch === 'function' ? patch(this.state) : patch;
    for (var k in p) this.state[k] = p[k];
    if (this.__render) this.__render();
  };
  window.DCLogic = DCLogic;

  var ONE = /^\s*\{\{([^}]*)\}\}\s*$/, ANY = /\{\{([^}]*)\}\}/g;
  var BOOL = { autoplay: 1, muted: 1, loop: 1, playsinline: 1, controls: 1, disabled: 1, hidden: 1, checked: 1, open: 1 };
  function get(scope, expr) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return +expr;
    return expr.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, scope);
  }
  function txt(v) { return v == null || v === false ? '' : String(v); }
  function fill(s, scope) { return s.replace(ANY, function (m, e) { return txt(get(scope, e)); }); }
  function inner(attr) { var m = (attr || '').match(ONE); return m ? m[1] : ''; }

  function walk(node, scope) {
    if (node.nodeType === 3) { if (node.nodeValue.indexOf('{{') > -1) node.nodeValue = fill(node.nodeValue, scope); return [node]; }
    if (node.nodeType !== 1) return [node];
    var tag = node.tagName.toLowerCase(), out = [];
    if (tag === 'sc-for') {
      var list = get(scope, inner(node.getAttribute('list'))) || [], as = node.getAttribute('as') || 'item';
      list.forEach(function (item, i) {
        var s = Object.create(scope); s[as] = item; s.index = i;
        Array.prototype.forEach.call(node.childNodes, function (c) { walk(c.cloneNode(true), s).forEach(function (n) { out.push(n); }); });
      });
      return out;
    }
    if (tag === 'sc-if') {
      if (!get(scope, inner(node.getAttribute('value')))) return [];
      Array.prototype.slice.call(node.childNodes).forEach(function (c) { walk(c, scope).forEach(function (n) { out.push(n); }); });
      return out;
    }
    Array.prototype.slice.call(node.attributes).forEach(function (a) {
      var name = a.name, val = a.value;
      if (name.indexOf('hint-') === 0) { node.removeAttribute(name); return; }
      if (val.indexOf('{{') < 0) return;
      var one = val.match(ONE);
      if (name.indexOf('on') === 0) {
        node.removeAttribute(name);
        var fn = one && get(scope, one[1]);
        if (typeof fn === 'function') node.addEventListener(name.slice(2), fn);
        return;
      }
      if (one) {
        var v = get(scope, one[1]);
        if (BOOL[name]) { if (v) node.setAttribute(name, ''); else node.removeAttribute(name); try { node[name === 'playsinline' ? 'playsInline' : name] = !!v; } catch (e) {} }
        else if (v == null || (v === false && name.indexOf('aria-') !== 0)) node.removeAttribute(name);
        else node.setAttribute(name, String(v));
      } else node.setAttribute(name, fill(val, scope));
    });
    Array.prototype.slice.call(node.childNodes).forEach(function (c) {
      var rep = walk(c, scope);
      if (rep.length === 1 && rep[0] === c) return;
      rep.forEach(function (n) { node.insertBefore(n, c); });
      c.parentNode && c.parentNode.removeChild(c);
    });
    return [node];
  }
  function focusables(nodes) {
    var all = [];
    nodes.forEach(function (n) { if (n.querySelectorAll) all = all.concat(Array.prototype.slice.call(n.querySelectorAll('button, a[href], [tabindex]'))); });
    return all;
  }
  window.dcMount = function (tplId, Comp) {
    var tpl = document.getElementById(tplId), inst = new Comp({}), nodes = [];
    inst.__render = function () {
      var act = document.activeElement, idx = focusables(nodes).indexOf(act);
      var frag = tpl.content.cloneNode(true), fresh = [];
      Array.prototype.slice.call(frag.childNodes).forEach(function (c) { walk(c, inst.renderVals()).forEach(function (n) { fresh.push(n); }); });
      fresh.forEach(function (n) { tpl.parentNode.insertBefore(n, tpl); });
      nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
      nodes = fresh;
      if (idx > -1) { var f = focusables(nodes)[idx]; if (f) try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
    };
    inst.__render();
    if (inst.componentDidMount) inst.componentDidMount();
    return inst;
  };
  window.dcRun = function (Comp) { var inst = new Comp({}); inst.__render = function () {}; if (inst.componentDidMount) inst.componentDidMount(); return inst; };
})();

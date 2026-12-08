/**
* @vue/shared v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function bf(t) {
  const e = /* @__PURE__ */ Object.create(null);
  for (const n of t.split(",")) e[n] = 1;
  return (n) => n in e;
}
const xf = {}, wf = () => {
}, Tf = Object.assign, Sf = (t, e) => {
  const n = t.indexOf(e);
  n > -1 && t.splice(n, 1);
}, Cf = Object.prototype.hasOwnProperty, Dr = (t, e) => Cf.call(t, e), bn = Array.isArray, Di = (t) => es(t) === "[object Map]", Pf = (t) => es(t) === "[object Set]", Hs = (t) => typeof t == "function", Of = (t) => typeof t == "string", cr = (t) => typeof t == "symbol", hi = (t) => t !== null && typeof t == "object", Ef = Object.prototype.toString, es = (t) => Ef.call(t), Af = (t) => es(t).slice(8, -1), Mf = (t) => es(t) === "[object Object]", To = (t) => Of(t) && t !== "NaN" && t[0] !== "-" && "" + parseInt(t, 10) === t, xn = (t, e) => !Object.is(t, e), kf = (t, e, n, i = !1) => {
  Object.defineProperty(t, e, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: n
  });
};
/**
* @vue/reactivity v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let et;
class Rf {
  constructor(e = !1) {
    this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this.parent = et, !e && et && (this.index = (et.scopes || (et.scopes = [])).push(
      this
    ) - 1);
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let e, n;
      if (this.scopes)
        for (e = 0, n = this.scopes.length; e < n; e++)
          this.scopes[e].pause();
      for (e = 0, n = this.effects.length; e < n; e++)
        this.effects[e].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let e, n;
      if (this.scopes)
        for (e = 0, n = this.scopes.length; e < n; e++)
          this.scopes[e].resume();
      for (e = 0, n = this.effects.length; e < n; e++)
        this.effects[e].resume();
    }
  }
  run(e) {
    if (this._active) {
      const n = et;
      try {
        return et = this, e();
      } finally {
        et = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = et, et = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    this._on > 0 && --this._on === 0 && (et = this.prevScope, this.prevScope = void 0);
  }
  stop(e) {
    if (this._active) {
      this._active = !1;
      let n, i;
      for (n = 0, i = this.effects.length; n < i; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, i = this.cleanups.length; n < i; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        for (n = 0, i = this.scopes.length; n < i; n++)
          this.scopes[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !e) {
        const r = this.parent.scopes.pop();
        r && r !== this && (this.parent.scopes[this.index] = r, r.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function If() {
  return et;
}
let he;
const ys = /* @__PURE__ */ new WeakSet();
class La {
  constructor(e) {
    this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, et && et.active && et.effects.push(this);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, ys.has(this) && (ys.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || za(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, vl(this), Na(this);
    const e = he, n = At;
    he = this, At = !0;
    try {
      return this.fn();
    } finally {
      Va(this), he = e, At = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let e = this.deps; e; e = e.nextDep)
        Po(e);
      this.deps = this.depsTail = void 0, vl(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ys.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Ws(this) && this.run();
  }
  get dirty() {
    return Ws(this);
  }
}
let Ba = 0, Fi, $i;
function za(t, e = !1) {
  if (t.flags |= 8, e) {
    t.next = $i, $i = t;
    return;
  }
  t.next = Fi, Fi = t;
}
function So() {
  Ba++;
}
function Co() {
  if (--Ba > 0)
    return;
  if ($i) {
    let e = $i;
    for ($i = void 0; e; ) {
      const n = e.next;
      e.next = void 0, e.flags &= -9, e = n;
    }
  }
  let t;
  for (; Fi; ) {
    let e = Fi;
    for (Fi = void 0; e; ) {
      const n = e.next;
      if (e.next = void 0, e.flags &= -9, e.flags & 1)
        try {
          e.trigger();
        } catch (i) {
          t || (t = i);
        }
      e = n;
    }
  }
  if (t) throw t;
}
function Na(t) {
  for (let e = t.deps; e; e = e.nextDep)
    e.version = -1, e.prevActiveLink = e.dep.activeLink, e.dep.activeLink = e;
}
function Va(t) {
  let e, n = t.depsTail, i = n;
  for (; i; ) {
    const r = i.prevDep;
    i.version === -1 ? (i === n && (n = r), Po(i), Df(i)) : e = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = r;
  }
  t.deps = e, t.depsTail = n;
}
function Ws(t) {
  for (let e = t.deps; e; e = e.nextDep)
    if (e.dep.version !== e.version || e.dep.computed && (Ua(e.dep.computed) || e.dep.version !== e.version))
      return !0;
  return !!t._dirty;
}
function Ua(t) {
  if (t.flags & 4 && !(t.flags & 16) || (t.flags &= -17, t.globalVersion === Ki) || (t.globalVersion = Ki, !t.isSSR && t.flags & 128 && (!t.deps && !t._dirty || !Ws(t))))
    return;
  t.flags |= 2;
  const e = t.dep, n = he, i = At;
  he = t, At = !0;
  try {
    Na(t);
    const r = t.fn(t._value);
    (e.version === 0 || xn(r, t._value)) && (t.flags |= 128, t._value = r, e.version++);
  } catch (r) {
    throw e.version++, r;
  } finally {
    he = n, At = i, Va(t), t.flags &= -3;
  }
}
function Po(t, e = !1) {
  const { dep: n, prevSub: i, nextSub: r } = t;
  if (i && (i.nextSub = r, t.prevSub = void 0), r && (r.prevSub = i, t.nextSub = void 0), n.subs === t && (n.subs = i, !i && n.computed)) {
    n.computed.flags &= -5;
    for (let s = n.computed.deps; s; s = s.nextDep)
      Po(s, !0);
  }
  !e && !--n.sc && n.map && n.map.delete(n.key);
}
function Df(t) {
  const { prevDep: e, nextDep: n } = t;
  e && (e.nextDep = n, t.prevDep = void 0), n && (n.prevDep = e, t.nextDep = void 0);
}
let At = !0;
const ja = [];
function on() {
  ja.push(At), At = !1;
}
function ln() {
  const t = ja.pop();
  At = t === void 0 ? !0 : t;
}
function vl(t) {
  const { cleanup: e } = t;
  if (t.cleanup = void 0, e) {
    const n = he;
    he = void 0;
    try {
      e();
    } finally {
      he = n;
    }
  }
}
let Ki = 0;
class Ff {
  constructor(e, n) {
    this.sub = e, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Oo {
  // TODO isolatedDeclarations "__v_skip"
  constructor(e) {
    this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(e) {
    if (!he || !At || he === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== he)
      n = this.activeLink = new Ff(he, this), he.deps ? (n.prevDep = he.depsTail, he.depsTail.nextDep = n, he.depsTail = n) : he.deps = he.depsTail = n, Ha(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const i = n.nextDep;
      i.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = i), n.prevDep = he.depsTail, n.nextDep = void 0, he.depsTail.nextDep = n, he.depsTail = n, he.deps === n && (he.deps = i);
    }
    return n;
  }
  trigger(e) {
    this.version++, Ki++, this.notify(e);
  }
  notify(e) {
    So();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Co();
    }
  }
}
function Ha(t) {
  if (t.dep.sc++, t.sub.flags & 4) {
    const e = t.dep.computed;
    if (e && !t.dep.subs) {
      e.flags |= 20;
      for (let i = e.deps; i; i = i.nextDep)
        Ha(i);
    }
    const n = t.dep.subs;
    n !== t && (t.prevSub = n, n && (n.nextSub = t)), t.dep.subs = t;
  }
}
const Ys = /* @__PURE__ */ new WeakMap(), Nn = Symbol(
  ""
), Xs = Symbol(
  ""
), qi = Symbol(
  ""
);
function Be(t, e, n) {
  if (At && he) {
    let i = Ys.get(t);
    i || Ys.set(t, i = /* @__PURE__ */ new Map());
    let r = i.get(n);
    r || (i.set(n, r = new Oo()), r.map = i, r.key = n), r.track();
  }
}
function tn(t, e, n, i, r, s) {
  const o = Ys.get(t);
  if (!o) {
    Ki++;
    return;
  }
  const l = (a) => {
    a && a.trigger();
  };
  if (So(), e === "clear")
    o.forEach(l);
  else {
    const a = bn(t), c = a && To(n);
    if (a && n === "length") {
      const u = Number(i);
      o.forEach((f, d) => {
        (d === "length" || d === qi || !cr(d) && d >= u) && l(f);
      });
    } else
      switch ((n !== void 0 || o.has(void 0)) && l(o.get(n)), c && l(o.get(qi)), e) {
        case "add":
          a ? c && l(o.get("length")) : (l(o.get(Nn)), Di(t) && l(o.get(Xs)));
          break;
        case "delete":
          a || (l(o.get(Nn)), Di(t) && l(o.get(Xs)));
          break;
        case "set":
          Di(t) && l(o.get(Nn));
          break;
      }
  }
  Co();
}
function Jn(t) {
  const e = se(t);
  return e === t ? e : (Be(e, "iterate", qi), St(t) ? e : e.map(Fe));
}
function ts(t) {
  return Be(t = se(t), "iterate", qi), t;
}
const $f = {
  __proto__: null,
  [Symbol.iterator]() {
    return bs(this, Symbol.iterator, Fe);
  },
  concat(...t) {
    return Jn(this).concat(
      ...t.map((e) => bn(e) ? Jn(e) : e)
    );
  },
  entries() {
    return bs(this, "entries", (t) => (t[1] = Fe(t[1]), t));
  },
  every(t, e) {
    return qt(this, "every", t, e, void 0, arguments);
  },
  filter(t, e) {
    return qt(this, "filter", t, e, (n) => n.map(Fe), arguments);
  },
  find(t, e) {
    return qt(this, "find", t, e, Fe, arguments);
  },
  findIndex(t, e) {
    return qt(this, "findIndex", t, e, void 0, arguments);
  },
  findLast(t, e) {
    return qt(this, "findLast", t, e, Fe, arguments);
  },
  findLastIndex(t, e) {
    return qt(this, "findLastIndex", t, e, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(t, e) {
    return qt(this, "forEach", t, e, void 0, arguments);
  },
  includes(...t) {
    return xs(this, "includes", t);
  },
  indexOf(...t) {
    return xs(this, "indexOf", t);
  },
  join(t) {
    return Jn(this).join(t);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...t) {
    return xs(this, "lastIndexOf", t);
  },
  map(t, e) {
    return qt(this, "map", t, e, void 0, arguments);
  },
  pop() {
    return Si(this, "pop");
  },
  push(...t) {
    return Si(this, "push", t);
  },
  reduce(t, ...e) {
    return yl(this, "reduce", t, e);
  },
  reduceRight(t, ...e) {
    return yl(this, "reduceRight", t, e);
  },
  shift() {
    return Si(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(t, e) {
    return qt(this, "some", t, e, void 0, arguments);
  },
  splice(...t) {
    return Si(this, "splice", t);
  },
  toReversed() {
    return Jn(this).toReversed();
  },
  toSorted(t) {
    return Jn(this).toSorted(t);
  },
  toSpliced(...t) {
    return Jn(this).toSpliced(...t);
  },
  unshift(...t) {
    return Si(this, "unshift", t);
  },
  values() {
    return bs(this, "values", Fe);
  }
};
function bs(t, e, n) {
  const i = ts(t), r = i[e]();
  return i !== t && !St(t) && (r._next = r.next, r.next = () => {
    const s = r._next();
    return s.done || (s.value = n(s.value)), s;
  }), r;
}
const Lf = Array.prototype;
function qt(t, e, n, i, r, s) {
  const o = ts(t), l = o !== t && !St(t), a = o[e];
  if (a !== Lf[e]) {
    const f = a.apply(t, s);
    return l ? Fe(f) : f;
  }
  let c = n;
  o !== t && (l ? c = function(f, d) {
    return n.call(this, Fe(f), d, t);
  } : n.length > 2 && (c = function(f, d) {
    return n.call(this, f, d, t);
  }));
  const u = a.call(o, c, i);
  return l && r ? r(u) : u;
}
function yl(t, e, n, i) {
  const r = ts(t);
  let s = n;
  return r !== t && (St(t) ? n.length > 3 && (s = function(o, l, a) {
    return n.call(this, o, l, a, t);
  }) : s = function(o, l, a) {
    return n.call(this, o, Fe(l), a, t);
  }), r[e](s, ...i);
}
function xs(t, e, n) {
  const i = se(t);
  Be(i, "iterate", qi);
  const r = i[e](...n);
  return (r === -1 || r === !1) && Mo(n[0]) ? (n[0] = se(n[0]), i[e](...n)) : r;
}
function Si(t, e, n = []) {
  on(), So();
  const i = se(t)[e].apply(t, n);
  return Co(), ln(), i;
}
const Bf = /* @__PURE__ */ bf("__proto__,__v_isRef,__isVue"), Wa = new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((t) => t !== "arguments" && t !== "caller").map((t) => Symbol[t]).filter(cr)
);
function zf(t) {
  cr(t) || (t = String(t));
  const e = se(this);
  return Be(e, "has", t), e.hasOwnProperty(t);
}
class Ya {
  constructor(e = !1, n = !1) {
    this._isReadonly = e, this._isShallow = n;
  }
  get(e, n, i) {
    if (n === "__v_skip") return e.__v_skip;
    const r = this._isReadonly, s = this._isShallow;
    if (n === "__v_isReactive")
      return !r;
    if (n === "__v_isReadonly")
      return r;
    if (n === "__v_isShallow")
      return s;
    if (n === "__v_raw")
      return i === (r ? s ? qf : Ga : s ? qa : Ka).get(e) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(e) === Object.getPrototypeOf(i) ? e : void 0;
    const o = bn(e);
    if (!r) {
      let a;
      if (o && (a = $f[n]))
        return a;
      if (n === "hasOwnProperty")
        return zf;
    }
    const l = Reflect.get(
      e,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      $e(e) ? e : i
    );
    if ((cr(n) ? Wa.has(n) : Bf(n)) || (r || Be(e, "get", n), s))
      return l;
    if ($e(l)) {
      const a = o && To(n) ? l : l.value;
      return r && hi(a) ? Fr(a) : a;
    }
    return hi(l) ? r ? Fr(l) : Ct(l) : l;
  }
}
class Xa extends Ya {
  constructor(e = !1) {
    super(!1, e);
  }
  set(e, n, i, r) {
    let s = e[n];
    if (!this._isShallow) {
      const a = Cn(s);
      if (!St(i) && !Cn(i) && (s = se(s), i = se(i)), !bn(e) && $e(s) && !$e(i))
        return a || (s.value = i), !0;
    }
    const o = bn(e) && To(n) ? Number(n) < e.length : Dr(e, n), l = Reflect.set(
      e,
      n,
      i,
      $e(e) ? e : r
    );
    return e === se(r) && (o ? xn(i, s) && tn(e, "set", n, i) : tn(e, "add", n, i)), l;
  }
  deleteProperty(e, n) {
    const i = Dr(e, n);
    e[n];
    const r = Reflect.deleteProperty(e, n);
    return r && i && tn(e, "delete", n, void 0), r;
  }
  has(e, n) {
    const i = Reflect.has(e, n);
    return (!cr(n) || !Wa.has(n)) && Be(e, "has", n), i;
  }
  ownKeys(e) {
    return Be(
      e,
      "iterate",
      bn(e) ? "length" : Nn
    ), Reflect.ownKeys(e);
  }
}
class Nf extends Ya {
  constructor(e = !1) {
    super(!0, e);
  }
  set(e, n) {
    return !0;
  }
  deleteProperty(e, n) {
    return !0;
  }
}
const Vf = /* @__PURE__ */ new Xa(), Uf = /* @__PURE__ */ new Nf(), jf = /* @__PURE__ */ new Xa(!0);
const Ks = (t) => t, mr = (t) => Reflect.getPrototypeOf(t);
function Hf(t, e, n) {
  return function(...i) {
    const r = this.__v_raw, s = se(r), o = Di(s), l = t === "entries" || t === Symbol.iterator && o, a = t === "keys" && o, c = r[t](...i), u = n ? Ks : e ? $r : Fe;
    return !e && Be(
      s,
      "iterate",
      a ? Xs : Nn
    ), {
      // iterator protocol
      next() {
        const { value: f, done: d } = c.next();
        return d ? { value: f, done: d } : {
          value: l ? [u(f[0]), u(f[1])] : u(f),
          done: d
        };
      },
      // iterable protocol
      [Symbol.iterator]() {
        return this;
      }
    };
  };
}
function vr(t) {
  return function(...e) {
    return t === "delete" ? !1 : t === "clear" ? void 0 : this;
  };
}
function Wf(t, e) {
  const n = {
    get(r) {
      const s = this.__v_raw, o = se(s), l = se(r);
      t || (xn(r, l) && Be(o, "get", r), Be(o, "get", l));
      const { has: a } = mr(o), c = e ? Ks : t ? $r : Fe;
      if (a.call(o, r))
        return c(s.get(r));
      if (a.call(o, l))
        return c(s.get(l));
      s !== o && s.get(r);
    },
    get size() {
      const r = this.__v_raw;
      return !t && Be(se(r), "iterate", Nn), r.size;
    },
    has(r) {
      const s = this.__v_raw, o = se(s), l = se(r);
      return t || (xn(r, l) && Be(o, "has", r), Be(o, "has", l)), r === l ? s.has(r) : s.has(r) || s.has(l);
    },
    forEach(r, s) {
      const o = this, l = o.__v_raw, a = se(l), c = e ? Ks : t ? $r : Fe;
      return !t && Be(a, "iterate", Nn), l.forEach((u, f) => r.call(s, c(u), c(f), o));
    }
  };
  return Tf(
    n,
    t ? {
      add: vr("add"),
      set: vr("set"),
      delete: vr("delete"),
      clear: vr("clear")
    } : {
      add(r) {
        !e && !St(r) && !Cn(r) && (r = se(r));
        const s = se(this);
        return mr(s).has.call(s, r) || (s.add(r), tn(s, "add", r, r)), this;
      },
      set(r, s) {
        !e && !St(s) && !Cn(s) && (s = se(s));
        const o = se(this), { has: l, get: a } = mr(o);
        let c = l.call(o, r);
        c || (r = se(r), c = l.call(o, r));
        const u = a.call(o, r);
        return o.set(r, s), c ? xn(s, u) && tn(o, "set", r, s) : tn(o, "add", r, s), this;
      },
      delete(r) {
        const s = se(this), { has: o, get: l } = mr(s);
        let a = o.call(s, r);
        a || (r = se(r), a = o.call(s, r)), l && l.call(s, r);
        const c = s.delete(r);
        return a && tn(s, "delete", r, void 0), c;
      },
      clear() {
        const r = se(this), s = r.size !== 0, o = r.clear();
        return s && tn(
          r,
          "clear",
          void 0,
          void 0
        ), o;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((r) => {
    n[r] = Hf(r, t, e);
  }), n;
}
function Eo(t, e) {
  const n = Wf(t, e);
  return (i, r, s) => r === "__v_isReactive" ? !t : r === "__v_isReadonly" ? t : r === "__v_raw" ? i : Reflect.get(
    Dr(n, r) && r in i ? n : i,
    r,
    s
  );
}
const Yf = {
  get: /* @__PURE__ */ Eo(!1, !1)
}, Xf = {
  get: /* @__PURE__ */ Eo(!1, !0)
}, Kf = {
  get: /* @__PURE__ */ Eo(!0, !1)
};
const Ka = /* @__PURE__ */ new WeakMap(), qa = /* @__PURE__ */ new WeakMap(), Ga = /* @__PURE__ */ new WeakMap(), qf = /* @__PURE__ */ new WeakMap();
function Gf(t) {
  switch (t) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
function Zf(t) {
  return t.__v_skip || !Object.isExtensible(t) ? 0 : Gf(Af(t));
}
function Ct(t) {
  return Cn(t) ? t : Ao(
    t,
    !1,
    Vf,
    Yf,
    Ka
  );
}
function Jf(t) {
  return Ao(
    t,
    !1,
    jf,
    Xf,
    qa
  );
}
function Fr(t) {
  return Ao(
    t,
    !0,
    Uf,
    Kf,
    Ga
  );
}
function Ao(t, e, n, i, r) {
  if (!hi(t) || t.__v_raw && !(e && t.__v_isReactive))
    return t;
  const s = Zf(t);
  if (s === 0)
    return t;
  const o = r.get(t);
  if (o)
    return o;
  const l = new Proxy(
    t,
    s === 2 ? i : n
  );
  return r.set(t, l), l;
}
function si(t) {
  return Cn(t) ? si(t.__v_raw) : !!(t && t.__v_isReactive);
}
function Cn(t) {
  return !!(t && t.__v_isReadonly);
}
function St(t) {
  return !!(t && t.__v_isShallow);
}
function Mo(t) {
  return t ? !!t.__v_raw : !1;
}
function se(t) {
  const e = t && t.__v_raw;
  return e ? se(e) : t;
}
function Qf(t) {
  return !Dr(t, "__v_skip") && Object.isExtensible(t) && kf(t, "__v_skip", !0), t;
}
const Fe = (t) => hi(t) ? Ct(t) : t, $r = (t) => hi(t) ? Fr(t) : t;
function $e(t) {
  return t ? t.__v_isRef === !0 : !1;
}
function q(t) {
  return Za(t, !1);
}
function ed(t) {
  return Za(t, !0);
}
function Za(t, e) {
  return $e(t) ? t : new td(t, e);
}
class td {
  constructor(e, n) {
    this.dep = new Oo(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? e : se(e), this._value = n ? e : Fe(e), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(e) {
    const n = this._rawValue, i = this.__v_isShallow || St(e) || Cn(e);
    e = i ? e : se(e), xn(e, n) && (this._rawValue = e, this._value = i ? e : Fe(e), this.dep.trigger());
  }
}
function Wt(t) {
  return $e(t) ? t.value : t;
}
const nd = {
  get: (t, e, n) => e === "__v_raw" ? t : Wt(Reflect.get(t, e, n)),
  set: (t, e, n, i) => {
    const r = t[e];
    return $e(r) && !$e(n) ? (r.value = n, !0) : Reflect.set(t, e, n, i);
  }
};
function Ja(t) {
  return si(t) ? t : new Proxy(t, nd);
}
class id {
  constructor(e, n, i) {
    this.fn = e, this.setter = n, this._value = void 0, this.dep = new Oo(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ki - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    he !== this)
      return za(this, !0), !0;
  }
  get value() {
    const e = this.dep.track();
    return Ua(this), e && (e.version = this.dep.version), this._value;
  }
  set value(e) {
    this.setter && this.setter(e);
  }
}
function rd(t, e, n = !1) {
  let i, r;
  return Hs(t) ? i = t : (i = t.get, r = t.set), new id(i, r, n);
}
const yr = {}, Lr = /* @__PURE__ */ new WeakMap();
let $n;
function sd(t, e = !1, n = $n) {
  if (n) {
    let i = Lr.get(n);
    i || Lr.set(n, i = []), i.push(t);
  }
}
function od(t, e, n = xf) {
  const { immediate: i, deep: r, once: s, scheduler: o, augmentJob: l, call: a } = n, c = (x) => r ? x : St(x) || r === !1 || r === 0 ? nn(x, 1) : nn(x);
  let u, f, d, h, _ = !1, p = !1;
  if ($e(t) ? (f = () => t.value, _ = St(t)) : si(t) ? (f = () => c(t), _ = !0) : bn(t) ? (p = !0, _ = t.some((x) => si(x) || St(x)), f = () => t.map((x) => {
    if ($e(x))
      return x.value;
    if (si(x))
      return c(x);
    if (Hs(x))
      return a ? a(x, 2) : x();
  })) : Hs(t) ? e ? f = a ? () => a(t, 2) : t : f = () => {
    if (d) {
      on();
      try {
        d();
      } finally {
        ln();
      }
    }
    const x = $n;
    $n = u;
    try {
      return a ? a(t, 3, [h]) : t(h);
    } finally {
      $n = x;
    }
  } : f = wf, e && r) {
    const x = f, w = r === !0 ? 1 / 0 : r;
    f = () => nn(x(), w);
  }
  const m = If(), b = () => {
    u.stop(), m && m.active && Sf(m.effects, u);
  };
  if (s && e) {
    const x = e;
    e = (...w) => {
      x(...w), b();
    };
  }
  let C = p ? new Array(t.length).fill(yr) : yr;
  const S = (x) => {
    if (!(!(u.flags & 1) || !u.dirty && !x))
      if (e) {
        const w = u.run();
        if (r || _ || (p ? w.some((O, M) => xn(O, C[M])) : xn(w, C))) {
          d && d();
          const O = $n;
          $n = u;
          try {
            const M = [
              w,
              // pass undefined as the old value when it's changed for the first time
              C === yr ? void 0 : p && C[0] === yr ? [] : C,
              h
            ];
            C = w, a ? a(e, 3, M) : (
              // @ts-expect-error
              e(...M)
            );
          } finally {
            $n = O;
          }
        }
      } else
        u.run();
  };
  return l && l(S), u = new La(f), u.scheduler = o ? () => o(S, !1) : S, h = (x) => sd(x, !1, u), d = u.onStop = () => {
    const x = Lr.get(u);
    if (x) {
      if (a)
        a(x, 4);
      else
        for (const w of x) w();
      Lr.delete(u);
    }
  }, e ? i ? S(!0) : C = u.run() : o ? o(S.bind(null, !0), !0) : u.run(), b.pause = u.pause.bind(u), b.resume = u.resume.bind(u), b.stop = b, b;
}
function nn(t, e = 1 / 0, n) {
  if (e <= 0 || !hi(t) || t.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(t) || 0) >= e))
    return t;
  if (n.set(t, e), e--, $e(t))
    nn(t.value, e, n);
  else if (bn(t))
    for (let i = 0; i < t.length; i++)
      nn(t[i], e, n);
  else if (Pf(t) || Di(t))
    t.forEach((i) => {
      nn(i, e, n);
    });
  else if (Mf(t)) {
    for (const i in t)
      nn(t[i], e, n);
    for (const i of Object.getOwnPropertySymbols(t))
      Object.prototype.propertyIsEnumerable.call(t, i) && nn(t[i], e, n);
  }
  return t;
}
/**
* @vue/shared v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function ld(t) {
  const e = /* @__PURE__ */ Object.create(null);
  for (const n of t.split(",")) e[n] = 1;
  return (n) => n in e;
}
const _e = {}, oi = [], sn = () => {
}, Qa = () => !1, ko = (t) => t.charCodeAt(0) === 111 && t.charCodeAt(1) === 110 && // uppercase letter
(t.charCodeAt(2) > 122 || t.charCodeAt(2) < 97), eu = (t) => t.startsWith("onUpdate:"), st = Object.assign, tu = (t, e) => {
  const n = t.indexOf(e);
  n > -1 && t.splice(n, 1);
}, ad = Object.prototype.hasOwnProperty, pe = (t, e) => ad.call(t, e), ne = Array.isArray, ud = (t) => Ro(t) === "[object Map]", cd = (t) => Ro(t) === "[object Set]", ee = (t) => typeof t == "function", Ze = (t) => typeof t == "string", nu = (t) => typeof t == "symbol", Re = (t) => t !== null && typeof t == "object", iu = (t) => (Re(t) || ee(t)) && ee(t.then) && ee(t.catch), ru = Object.prototype.toString, Ro = (t) => ru.call(t), fd = (t) => Ro(t) === "[object Object]", Li = /* @__PURE__ */ ld(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), ns = (t) => {
  const e = /* @__PURE__ */ Object.create(null);
  return ((n) => e[n] || (e[n] = t(n)));
}, dd = /-\w/g, an = ns(
  (t) => t.replace(dd, (e) => e.slice(1).toUpperCase())
), hd = /\B([A-Z])/g, fr = ns(
  (t) => t.replace(hd, "-$1").toLowerCase()
), su = ns((t) => t.charAt(0).toUpperCase() + t.slice(1)), ws = ns(
  (t) => t ? `on${su(t)}` : ""
), Ts = (t, ...e) => {
  for (let n = 0; n < t.length; n++)
    t[n](...e);
}, pd = (t, e, n, i = !1) => {
  Object.defineProperty(t, e, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: n
  });
}, _d = (t) => {
  const e = parseFloat(t);
  return isNaN(e) ? t : e;
};
let bl;
const is = () => bl || (bl = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function pi(t) {
  if (ne(t)) {
    const e = {};
    for (let n = 0; n < t.length; n++) {
      const i = t[n], r = Ze(i) ? yd(i) : pi(i);
      if (r)
        for (const s in r)
          e[s] = r[s];
    }
    return e;
  } else if (Ze(t) || Re(t))
    return t;
}
const gd = /;(?![^(]*\))/g, md = /:([^]+)/, vd = /\/\*[^]*?\*\//g;
function yd(t) {
  const e = {};
  return t.replace(vd, "").split(gd).forEach((n) => {
    if (n) {
      const i = n.split(md);
      i.length > 1 && (e[i[0].trim()] = i[1].trim());
    }
  }), e;
}
function rs(t) {
  let e = "";
  if (Ze(t))
    e = t;
  else if (ne(t))
    for (let n = 0; n < t.length; n++) {
      const i = rs(t[n]);
      i && (e += i + " ");
    }
  else if (Re(t))
    for (const n in t)
      t[n] && (e += n + " ");
  return e.trim();
}
const ou = (t) => !!(t && t.__v_isRef === !0), Vn = (t) => Ze(t) ? t : t == null ? "" : ne(t) || Re(t) && (t.toString === ru || !ee(t.toString)) ? ou(t) ? Vn(t.value) : JSON.stringify(t, lu, 2) : String(t), lu = (t, e) => ou(e) ? lu(t, e.value) : ud(e) ? {
  [`Map(${e.size})`]: [...e.entries()].reduce(
    (n, [i, r], s) => (n[Ss(i, s) + " =>"] = r, n),
    {}
  )
} : cd(e) ? {
  [`Set(${e.size})`]: [...e.values()].map((n) => Ss(n))
} : nu(e) ? Ss(e) : Re(e) && !ne(e) && !fd(e) ? String(e) : e, Ss = (t, e = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    nu(t) ? `Symbol(${(n = t.description) != null ? n : e})` : t
  );
};
/**
* @vue/runtime-core v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function dr(t, e, n, i) {
  try {
    return i ? t(...i) : t();
  } catch (r) {
    ss(r, e, n);
  }
}
function Mt(t, e, n, i) {
  if (ee(t)) {
    const r = dr(t, e, n, i);
    return r && iu(r) && r.catch((s) => {
      ss(s, e, n);
    }), r;
  }
  if (ne(t)) {
    const r = [];
    for (let s = 0; s < t.length; s++)
      r.push(Mt(t[s], e, n, i));
    return r;
  }
}
function ss(t, e, n, i = !0) {
  const r = e ? e.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: o } = e && e.appContext.config || _e;
  if (e) {
    let l = e.parent;
    const a = e.proxy, c = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const u = l.ec;
      if (u) {
        for (let f = 0; f < u.length; f++)
          if (u[f](t, a, c) === !1)
            return;
      }
      l = l.parent;
    }
    if (s) {
      on(), dr(s, null, 10, [
        t,
        a,
        c
      ]), ln();
      return;
    }
  }
  bd(t, n, r, i, o);
}
function bd(t, e, n, i = !0, r = !1) {
  if (r)
    throw t;
  console.error(t);
}
const Ye = [];
let Bt = -1;
const li = [];
let _n = null, ni = 0;
const au = /* @__PURE__ */ Promise.resolve();
let Br = null;
function Pt(t) {
  const e = Br || au;
  return t ? e.then(this ? t.bind(this) : t) : e;
}
function xd(t) {
  let e = Bt + 1, n = Ye.length;
  for (; e < n; ) {
    const i = e + n >>> 1, r = Ye[i], s = Gi(r);
    s < t || s === t && r.flags & 2 ? e = i + 1 : n = i;
  }
  return e;
}
function Io(t) {
  if (!(t.flags & 1)) {
    const e = Gi(t), n = Ye[Ye.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(t.flags & 2) && e >= Gi(n) ? Ye.push(t) : Ye.splice(xd(e), 0, t), t.flags |= 1, uu();
  }
}
function uu() {
  Br || (Br = au.then(fu));
}
function wd(t) {
  ne(t) ? li.push(...t) : _n && t.id === -1 ? _n.splice(ni + 1, 0, t) : t.flags & 1 || (li.push(t), t.flags |= 1), uu();
}
function xl(t, e, n = Bt + 1) {
  for (; n < Ye.length; n++) {
    const i = Ye[n];
    if (i && i.flags & 2) {
      if (t && i.id !== t.uid)
        continue;
      Ye.splice(n, 1), n--, i.flags & 4 && (i.flags &= -2), i(), i.flags & 4 || (i.flags &= -2);
    }
  }
}
function cu(t) {
  if (li.length) {
    const e = [...new Set(li)].sort(
      (n, i) => Gi(n) - Gi(i)
    );
    if (li.length = 0, _n) {
      _n.push(...e);
      return;
    }
    for (_n = e, ni = 0; ni < _n.length; ni++) {
      const n = _n[ni];
      n.flags & 4 && (n.flags &= -2), n.flags & 8 || n(), n.flags &= -2;
    }
    _n = null, ni = 0;
  }
}
const Gi = (t) => t.id == null ? t.flags & 2 ? -1 : 1 / 0 : t.id;
function fu(t) {
  try {
    for (Bt = 0; Bt < Ye.length; Bt++) {
      const e = Ye[Bt];
      e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), dr(
        e,
        e.i,
        e.i ? 15 : 14
      ), e.flags & 4 || (e.flags &= -2));
    }
  } finally {
    for (; Bt < Ye.length; Bt++) {
      const e = Ye[Bt];
      e && (e.flags &= -2);
    }
    Bt = -1, Ye.length = 0, cu(), Br = null, (Ye.length || li.length) && fu();
  }
}
let ft = null, du = null;
function zr(t) {
  const e = ft;
  return ft = t, du = t && t.type.__scopeId || null, e;
}
function Do(t, e = ft, n) {
  if (!e || t._n)
    return t;
  const i = (...r) => {
    i._d && Ur(-1);
    const s = zr(e);
    let o;
    try {
      o = t(...r);
    } finally {
      zr(s), i._d && Ur(1);
    }
    return o;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function Zi(t, e) {
  if (ft === null)
    return t;
  const n = ds(ft), i = t.dirs || (t.dirs = []);
  for (let r = 0; r < e.length; r++) {
    let [s, o, l, a = _e] = e[r];
    s && (ee(s) && (s = {
      mounted: s,
      updated: s
    }), s.deep && nn(o), i.push({
      dir: s,
      instance: n,
      value: o,
      oldValue: void 0,
      arg: l,
      modifiers: a
    }));
  }
  return t;
}
function Mn(t, e, n, i) {
  const r = t.dirs, s = e && e.dirs;
  for (let o = 0; o < r.length; o++) {
    const l = r[o];
    s && (l.oldValue = s[o].value);
    let a = l.dir[i];
    a && (on(), Mt(a, n, 8, [
      t.el,
      l,
      t,
      e
    ]), ln());
  }
}
const hu = Symbol("_vte"), pu = (t) => t.__isTeleport, Bi = (t) => t && (t.disabled || t.disabled === ""), wl = (t) => t && (t.defer || t.defer === ""), Tl = (t) => typeof SVGElement < "u" && t instanceof SVGElement, Sl = (t) => typeof MathMLElement == "function" && t instanceof MathMLElement, qs = (t, e) => {
  const n = t && t.to;
  return Ze(n) ? e ? e(n) : null : n;
}, _u = {
  name: "Teleport",
  __isTeleport: !0,
  process(t, e, n, i, r, s, o, l, a, c) {
    const {
      mc: u,
      pc: f,
      pbc: d,
      o: { insert: h, querySelector: _, createText: p, createComment: m }
    } = c, b = Bi(e.props);
    let { shapeFlag: C, children: S, dynamicChildren: x } = e;
    if (t == null) {
      const w = e.el = p(""), O = e.anchor = p("");
      h(w, n, i), h(O, n, i);
      const M = (y, D) => {
        C & 16 && u(
          S,
          y,
          D,
          r,
          s,
          o,
          l,
          a
        );
      }, T = () => {
        const y = e.target = qs(e.props, _), D = gu(y, e, p, h);
        y && (o !== "svg" && Tl(y) ? o = "svg" : o !== "mathml" && Sl(y) && (o = "mathml"), r && r.isCE && (r.ce._teleportTargets || (r.ce._teleportTargets = /* @__PURE__ */ new Set())).add(y), b || (M(y, D), Or(e, !1)));
      };
      b && (M(n, O), Or(e, !0)), wl(e.props) ? (e.el.__isMounted = !1, je(() => {
        T(), delete e.el.__isMounted;
      }, s)) : T();
    } else {
      if (wl(e.props) && t.el.__isMounted === !1) {
        je(() => {
          _u.process(
            t,
            e,
            n,
            i,
            r,
            s,
            o,
            l,
            a,
            c
          );
        }, s);
        return;
      }
      e.el = t.el, e.targetStart = t.targetStart;
      const w = e.anchor = t.anchor, O = e.target = t.target, M = e.targetAnchor = t.targetAnchor, T = Bi(t.props), y = T ? n : O, D = T ? w : M;
      if (o === "svg" || Tl(O) ? o = "svg" : (o === "mathml" || Sl(O)) && (o = "mathml"), x ? (d(
        t.dynamicChildren,
        x,
        y,
        r,
        s,
        o,
        l
      ), zo(t, e, !0)) : a || f(
        t,
        e,
        y,
        D,
        r,
        s,
        o,
        l,
        !1
      ), b)
        T ? e.props && t.props && e.props.to !== t.props.to && (e.props.to = t.props.to) : br(
          e,
          n,
          w,
          c,
          1
        );
      else if ((e.props && e.props.to) !== (t.props && t.props.to)) {
        const A = e.target = qs(
          e.props,
          _
        );
        A && br(
          e,
          A,
          null,
          c,
          0
        );
      } else T && br(
        e,
        O,
        M,
        c,
        1
      );
      Or(e, b);
    }
  },
  remove(t, e, n, { um: i, o: { remove: r } }, s) {
    const {
      shapeFlag: o,
      children: l,
      anchor: a,
      targetStart: c,
      targetAnchor: u,
      target: f,
      props: d
    } = t;
    if (f && (r(c), r(u)), s && r(a), o & 16) {
      const h = s || !Bi(d);
      for (let _ = 0; _ < l.length; _++) {
        const p = l[_];
        i(
          p,
          e,
          n,
          h,
          !!p.dynamicChildren
        );
      }
    }
  },
  move: br,
  hydrate: Td
};
function br(t, e, n, { o: { insert: i }, m: r }, s = 2) {
  s === 0 && i(t.targetAnchor, e, n);
  const { el: o, anchor: l, shapeFlag: a, children: c, props: u } = t, f = s === 2;
  if (f && i(o, e, n), (!f || Bi(u)) && a & 16)
    for (let d = 0; d < c.length; d++)
      r(
        c[d],
        e,
        n,
        2
      );
  f && i(l, e, n);
}
function Td(t, e, n, i, r, s, {
  o: { nextSibling: o, parentNode: l, querySelector: a, insert: c, createText: u }
}, f) {
  function d(p, m, b, C) {
    m.anchor = f(
      o(p),
      m,
      l(p),
      n,
      i,
      r,
      s
    ), m.targetStart = b, m.targetAnchor = C;
  }
  const h = e.target = qs(
    e.props,
    a
  ), _ = Bi(e.props);
  if (h) {
    const p = h._lpa || h.firstChild;
    if (e.shapeFlag & 16)
      if (_)
        d(
          t,
          e,
          p,
          p && o(p)
        );
      else {
        e.anchor = o(t);
        let m = p;
        for (; m; ) {
          if (m && m.nodeType === 8) {
            if (m.data === "teleport start anchor")
              e.targetStart = m;
            else if (m.data === "teleport anchor") {
              e.targetAnchor = m, h._lpa = e.targetAnchor && o(e.targetAnchor);
              break;
            }
          }
          m = o(m);
        }
        e.targetAnchor || gu(h, e, u, c), f(
          p && o(p),
          e,
          h,
          n,
          i,
          r,
          s
        );
      }
    Or(e, _);
  } else _ && e.shapeFlag & 16 && d(t, e, t, o(t));
  return e.anchor && o(e.anchor);
}
const Fo = _u;
function Or(t, e) {
  const n = t.ctx;
  if (n && n.ut) {
    let i, r;
    for (e ? (i = t.el, r = t.anchor) : (i = t.targetStart, r = t.targetAnchor); i && i !== r; )
      i.nodeType === 1 && i.setAttribute("data-v-owner", n.uid), i = i.nextSibling;
    n.ut();
  }
}
function gu(t, e, n, i) {
  const r = e.targetStart = n(""), s = e.targetAnchor = n("");
  return r[hu] = s, t && (i(r, t), i(s, t)), s;
}
const Qt = Symbol("_leaveCb"), xr = Symbol("_enterCb");
function Sd() {
  const t = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return kt(() => {
    t.isMounted = !0;
  }), Rt(() => {
    t.isUnmounting = !0;
  }), t;
}
const yt = [Function, Array], mu = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: yt,
  onEnter: yt,
  onAfterEnter: yt,
  onEnterCancelled: yt,
  // leave
  onBeforeLeave: yt,
  onLeave: yt,
  onAfterLeave: yt,
  onLeaveCancelled: yt,
  // appear
  onBeforeAppear: yt,
  onAppear: yt,
  onAfterAppear: yt,
  onAppearCancelled: yt
}, vu = (t) => {
  const e = t.subTree;
  return e.component ? vu(e.component) : e;
}, Cd = {
  name: "BaseTransition",
  props: mu,
  setup(t, { slots: e }) {
    const n = qn(), i = Sd();
    return () => {
      const r = e.default && xu(e.default(), !0);
      if (!r || !r.length)
        return;
      const s = yu(r), o = se(t), { mode: l } = o;
      if (i.isLeaving)
        return Cs(s);
      const a = Cl(s);
      if (!a)
        return Cs(s);
      let c = Gs(
        a,
        o,
        i,
        n,
        // #11061, ensure enterHooks is fresh after clone
        (f) => c = f
      );
      a.type !== Ke && Ji(a, c);
      let u = n.subTree && Cl(n.subTree);
      if (u && u.type !== Ke && !Bn(u, a) && vu(n).type !== Ke) {
        let f = Gs(
          u,
          o,
          i,
          n
        );
        if (Ji(u, f), l === "out-in" && a.type !== Ke)
          return i.isLeaving = !0, f.afterLeave = () => {
            i.isLeaving = !1, n.job.flags & 8 || n.update(), delete f.afterLeave, u = void 0;
          }, Cs(s);
        l === "in-out" && a.type !== Ke ? f.delayLeave = (d, h, _) => {
          const p = bu(
            i,
            u
          );
          p[String(u.key)] = u, d[Qt] = () => {
            h(), d[Qt] = void 0, delete c.delayedLeave, u = void 0;
          }, c.delayedLeave = () => {
            _(), delete c.delayedLeave, u = void 0;
          };
        } : u = void 0;
      } else u && (u = void 0);
      return s;
    };
  }
};
function yu(t) {
  let e = t[0];
  if (t.length > 1) {
    for (const n of t)
      if (n.type !== Ke) {
        e = n;
        break;
      }
  }
  return e;
}
const Pd = Cd;
function bu(t, e) {
  const { leavingVNodes: n } = t;
  let i = n.get(e.type);
  return i || (i = /* @__PURE__ */ Object.create(null), n.set(e.type, i)), i;
}
function Gs(t, e, n, i, r) {
  const {
    appear: s,
    mode: o,
    persisted: l = !1,
    onBeforeEnter: a,
    onEnter: c,
    onAfterEnter: u,
    onEnterCancelled: f,
    onBeforeLeave: d,
    onLeave: h,
    onAfterLeave: _,
    onLeaveCancelled: p,
    onBeforeAppear: m,
    onAppear: b,
    onAfterAppear: C,
    onAppearCancelled: S
  } = e, x = String(t.key), w = bu(n, t), O = (y, D) => {
    y && Mt(
      y,
      i,
      9,
      D
    );
  }, M = (y, D) => {
    const A = D[1];
    O(y, D), ne(y) ? y.every((P) => P.length <= 1) && A() : y.length <= 1 && A();
  }, T = {
    mode: o,
    persisted: l,
    beforeEnter(y) {
      let D = a;
      if (!n.isMounted)
        if (s)
          D = m || a;
        else
          return;
      y[Qt] && y[Qt](
        !0
        /* cancelled */
      );
      const A = w[x];
      A && Bn(t, A) && A.el[Qt] && A.el[Qt](), O(D, [y]);
    },
    enter(y) {
      let D = c, A = u, P = f;
      if (!n.isMounted)
        if (s)
          D = b || c, A = C || u, P = S || f;
        else
          return;
      let L = !1;
      const X = y[xr] = (Q) => {
        L || (L = !0, Q ? O(P, [y]) : O(A, [y]), T.delayedLeave && T.delayedLeave(), y[xr] = void 0);
      };
      D ? M(D, [y, X]) : X();
    },
    leave(y, D) {
      const A = String(t.key);
      if (y[xr] && y[xr](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return D();
      O(d, [y]);
      let P = !1;
      const L = y[Qt] = (X) => {
        P || (P = !0, D(), X ? O(p, [y]) : O(_, [y]), y[Qt] = void 0, w[A] === t && delete w[A]);
      };
      w[A] = t, h ? M(h, [y, L]) : L();
    },
    clone(y) {
      const D = Gs(
        y,
        e,
        n,
        i,
        r
      );
      return r && r(D), D;
    }
  };
  return T;
}
function Cs(t) {
  if (os(t))
    return t = Pn(t), t.children = null, t;
}
function Cl(t) {
  if (!os(t))
    return pu(t.type) && t.children ? yu(t.children) : t;
  if (t.component)
    return t.component.subTree;
  const { shapeFlag: e, children: n } = t;
  if (n) {
    if (e & 16)
      return n[0];
    if (e & 32 && ee(n.default))
      return n.default();
  }
}
function Ji(t, e) {
  t.shapeFlag & 6 && t.component ? (t.transition = e, Ji(t.component.subTree, e)) : t.shapeFlag & 128 ? (t.ssContent.transition = e.clone(t.ssContent), t.ssFallback.transition = e.clone(t.ssFallback)) : t.transition = e;
}
function xu(t, e = !1, n) {
  let i = [], r = 0;
  for (let s = 0; s < t.length; s++) {
    let o = t[s];
    const l = n == null ? o.key : String(n) + String(o.key != null ? o.key : s);
    o.type === ke ? (o.patchFlag & 128 && r++, i = i.concat(
      xu(o.children, e, l)
    )) : (e || o.type !== Ke) && i.push(l != null ? Pn(o, { key: l }) : o);
  }
  if (r > 1)
    for (let s = 0; s < i.length; s++)
      i[s].patchFlag = -2;
  return i;
}
// @__NO_SIDE_EFFECTS__
function mt(t, e) {
  return ee(t) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    st({ name: t.name }, e, { setup: t })
  ) : t;
}
function wu(t) {
  t.ids = [t.ids[0] + t.ids[2]++ + "-", 0, 0];
}
const Nr = /* @__PURE__ */ new WeakMap();
function zi(t, e, n, i, r = !1) {
  if (ne(t)) {
    t.forEach(
      (_, p) => zi(
        _,
        e && (ne(e) ? e[p] : e),
        n,
        i,
        r
      )
    );
    return;
  }
  if (Ni(i) && !r) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && zi(t, e, n, i.component.subTree);
    return;
  }
  const s = i.shapeFlag & 4 ? ds(i.component) : i.el, o = r ? null : s, { i: l, r: a } = t, c = e && e.r, u = l.refs === _e ? l.refs = {} : l.refs, f = l.setupState, d = se(f), h = f === _e ? Qa : (_) => pe(d, _);
  if (c != null && c !== a) {
    if (Pl(e), Ze(c))
      u[c] = null, h(c) && (f[c] = null);
    else if ($e(c)) {
      c.value = null;
      const _ = e;
      _.k && (u[_.k] = null);
    }
  }
  if (ee(a))
    dr(a, l, 12, [o, u]);
  else {
    const _ = Ze(a), p = $e(a);
    if (_ || p) {
      const m = () => {
        if (t.f) {
          const b = _ ? h(a) ? f[a] : u[a] : a.value;
          if (r)
            ne(b) && tu(b, s);
          else if (ne(b))
            b.includes(s) || b.push(s);
          else if (_)
            u[a] = [s], h(a) && (f[a] = u[a]);
          else {
            const C = [s];
            a.value = C, t.k && (u[t.k] = C);
          }
        } else _ ? (u[a] = o, h(a) && (f[a] = o)) : p && (a.value = o, t.k && (u[t.k] = o));
      };
      if (o) {
        const b = () => {
          m(), Nr.delete(t);
        };
        b.id = -1, Nr.set(t, b), je(b, n);
      } else
        Pl(t), m();
    }
  }
}
function Pl(t) {
  const e = Nr.get(t);
  e && (e.flags |= 8, Nr.delete(t));
}
is().requestIdleCallback;
is().cancelIdleCallback;
const Ni = (t) => !!t.type.__asyncLoader, os = (t) => t.type.__isKeepAlive;
function ls(t, e) {
  Tu(t, "a", e);
}
function hr(t, e) {
  Tu(t, "da", e);
}
function Tu(t, e, n = ze) {
  const i = t.__wdc || (t.__wdc = () => {
    let r = n;
    for (; r; ) {
      if (r.isDeactivated)
        return;
      r = r.parent;
    }
    return t();
  });
  if (as(e, i, n), n) {
    let r = n.parent;
    for (; r && r.parent; )
      os(r.parent.vnode) && Od(i, e, n, r), r = r.parent;
  }
}
function Od(t, e, n, i) {
  const r = as(
    e,
    t,
    i,
    !0
    /* prepend */
  );
  us(() => {
    tu(i[e], r);
  }, n);
}
function as(t, e, n = ze, i = !1) {
  if (n) {
    const r = n[t] || (n[t] = []), s = e.__weh || (e.__weh = (...o) => {
      on();
      const l = pr(n), a = Mt(e, n, t, o);
      return l(), ln(), a;
    });
    return i ? r.unshift(s) : r.push(s), s;
  }
}
const dn = (t) => (e, n = ze) => {
  (!tr || t === "sp") && as(t, (...i) => e(...i), n);
}, Ed = dn("bm"), kt = dn("m"), Ad = dn(
  "bu"
), Md = dn("u"), Rt = dn(
  "bum"
), us = dn("um"), kd = dn(
  "sp"
), Rd = dn("rtg"), Id = dn("rtc");
function Dd(t, e = ze) {
  as("ec", t, e);
}
const Fd = "directives", $d = Symbol.for("v-ndc");
function Ld(t) {
  return Bd(Fd, t);
}
function Bd(t, e, n = !0, i = !1) {
  const r = ft || ze;
  if (r) {
    const s = r.type, o = (
      // local registration
      // check instance[type] first which is resolved for options API
      Ol(r[t] || s[t], e) || // global registration
      Ol(r.appContext[t], e)
    );
    return !o && i ? s : o;
  }
}
function Ol(t, e) {
  return t && (t[e] || t[an(e)] || t[su(an(e))]);
}
function Ps(t, e, n, i) {
  let r;
  const s = n, o = ne(t);
  if (o || Ze(t)) {
    const l = o && si(t);
    let a = !1, c = !1;
    l && (a = !St(t), c = Cn(t), t = ts(t)), r = new Array(t.length);
    for (let u = 0, f = t.length; u < f; u++)
      r[u] = e(
        a ? c ? $r(Fe(t[u])) : Fe(t[u]) : t[u],
        u,
        void 0,
        s
      );
  } else if (typeof t == "number") {
    r = new Array(t);
    for (let l = 0; l < t; l++)
      r[l] = e(l + 1, l, void 0, s);
  } else if (Re(t))
    if (t[Symbol.iterator])
      r = Array.from(
        t,
        (l, a) => e(l, a, void 0, s)
      );
    else {
      const l = Object.keys(t);
      r = new Array(l.length);
      for (let a = 0, c = l.length; a < c; a++) {
        const u = l[a];
        r[a] = e(t[u], u, a, s);
      }
    }
  else
    r = [];
  return r;
}
const Zs = (t) => t ? Uu(t) ? ds(t) : Zs(t.parent) : null, Vi = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ st(/* @__PURE__ */ Object.create(null), {
    $: (t) => t,
    $el: (t) => t.vnode.el,
    $data: (t) => t.data,
    $props: (t) => t.props,
    $attrs: (t) => t.attrs,
    $slots: (t) => t.slots,
    $refs: (t) => t.refs,
    $parent: (t) => Zs(t.parent),
    $root: (t) => Zs(t.root),
    $host: (t) => t.ce,
    $emit: (t) => t.emit,
    $options: (t) => Cu(t),
    $forceUpdate: (t) => t.f || (t.f = () => {
      Io(t.update);
    }),
    $nextTick: (t) => t.n || (t.n = Pt.bind(t.proxy)),
    $watch: (t) => sh.bind(t)
  })
), Os = (t, e) => t !== _e && !t.__isScriptSetup && pe(t, e), zd = {
  get({ _: t }, e) {
    if (e === "__v_skip")
      return !0;
    const { ctx: n, setupState: i, data: r, props: s, accessCache: o, type: l, appContext: a } = t;
    let c;
    if (e[0] !== "$") {
      const h = o[e];
      if (h !== void 0)
        switch (h) {
          case 1:
            return i[e];
          case 2:
            return r[e];
          case 4:
            return n[e];
          case 3:
            return s[e];
        }
      else {
        if (Os(i, e))
          return o[e] = 1, i[e];
        if (r !== _e && pe(r, e))
          return o[e] = 2, r[e];
        if (
          // only cache other properties when instance has declared (thus stable)
          // props
          (c = t.propsOptions[0]) && pe(c, e)
        )
          return o[e] = 3, s[e];
        if (n !== _e && pe(n, e))
          return o[e] = 4, n[e];
        Js && (o[e] = 0);
      }
    }
    const u = Vi[e];
    let f, d;
    if (u)
      return e === "$attrs" && Be(t.attrs, "get", ""), u(t);
    if (
      // css module (injected by vue-loader)
      (f = l.__cssModules) && (f = f[e])
    )
      return f;
    if (n !== _e && pe(n, e))
      return o[e] = 4, n[e];
    if (
      // global properties
      d = a.config.globalProperties, pe(d, e)
    )
      return d[e];
  },
  set({ _: t }, e, n) {
    const { data: i, setupState: r, ctx: s } = t;
    return Os(r, e) ? (r[e] = n, !0) : i !== _e && pe(i, e) ? (i[e] = n, !0) : pe(t.props, e) || e[0] === "$" && e.slice(1) in t ? !1 : (s[e] = n, !0);
  },
  has({
    _: { data: t, setupState: e, accessCache: n, ctx: i, appContext: r, propsOptions: s, type: o }
  }, l) {
    let a, c;
    return !!(n[l] || t !== _e && l[0] !== "$" && pe(t, l) || Os(e, l) || (a = s[0]) && pe(a, l) || pe(i, l) || pe(Vi, l) || pe(r.config.globalProperties, l) || (c = o.__cssModules) && c[l]);
  },
  defineProperty(t, e, n) {
    return n.get != null ? t._.accessCache[e] = 0 : pe(n, "value") && this.set(t, e, n.value, null), Reflect.defineProperty(t, e, n);
  }
};
function El(t) {
  return ne(t) ? t.reduce(
    (e, n) => (e[n] = null, e),
    {}
  ) : t;
}
let Js = !0;
function Nd(t) {
  const e = Cu(t), n = t.proxy, i = t.ctx;
  Js = !1, e.beforeCreate && Al(e.beforeCreate, t, "bc");
  const {
    // state
    data: r,
    computed: s,
    methods: o,
    watch: l,
    provide: a,
    inject: c,
    // lifecycle
    created: u,
    beforeMount: f,
    mounted: d,
    beforeUpdate: h,
    updated: _,
    activated: p,
    deactivated: m,
    beforeDestroy: b,
    beforeUnmount: C,
    destroyed: S,
    unmounted: x,
    render: w,
    renderTracked: O,
    renderTriggered: M,
    errorCaptured: T,
    serverPrefetch: y,
    // public API
    expose: D,
    inheritAttrs: A,
    // assets
    components: P,
    directives: L,
    filters: X
  } = e;
  if (c && Vd(c, i, null), o)
    for (const B in o) {
      const U = o[B];
      ee(U) && (i[B] = U.bind(n));
    }
  if (r) {
    const B = r.call(n, n);
    Re(B) && (t.data = Ct(B));
  }
  if (Js = !0, s)
    for (const B in s) {
      const U = s[B], te = ee(U) ? U.bind(n, n) : ee(U.get) ? U.get.bind(n, n) : sn, oe = !ee(U) && ee(U.set) ? U.set.bind(n) : sn, H = Se({
        get: te,
        set: oe
      });
      Object.defineProperty(i, B, {
        enumerable: !0,
        configurable: !0,
        get: () => H.value,
        set: (G) => H.value = G
      });
    }
  if (l)
    for (const B in l)
      Su(l[B], i, n, B);
  if (a) {
    const B = ee(a) ? a.call(n) : a;
    Reflect.ownKeys(B).forEach((U) => {
      $o(U, B[U]);
    });
  }
  u && Al(u, t, "c");
  function k(B, U) {
    ne(U) ? U.forEach((te) => B(te.bind(n))) : U && B(U.bind(n));
  }
  if (k(Ed, f), k(kt, d), k(Ad, h), k(Md, _), k(ls, p), k(hr, m), k(Dd, T), k(Id, O), k(Rd, M), k(Rt, C), k(us, x), k(kd, y), ne(D))
    if (D.length) {
      const B = t.exposed || (t.exposed = {});
      D.forEach((U) => {
        Object.defineProperty(B, U, {
          get: () => n[U],
          set: (te) => n[U] = te,
          enumerable: !0
        });
      });
    } else t.exposed || (t.exposed = {});
  w && t.render === sn && (t.render = w), A != null && (t.inheritAttrs = A), P && (t.components = P), L && (t.directives = L), y && wu(t);
}
function Vd(t, e, n = sn) {
  ne(t) && (t = Qs(t));
  for (const i in t) {
    const r = t[i];
    let s;
    Re(r) ? "default" in r ? s = wn(
      r.from || i,
      r.default,
      !0
    ) : s = wn(r.from || i) : s = wn(r), $e(s) ? Object.defineProperty(e, i, {
      enumerable: !0,
      configurable: !0,
      get: () => s.value,
      set: (o) => s.value = o
    }) : e[i] = s;
  }
}
function Al(t, e, n) {
  Mt(
    ne(t) ? t.map((i) => i.bind(e.proxy)) : t.bind(e.proxy),
    e,
    n
  );
}
function Su(t, e, n, i) {
  let r = i.includes(".") ? Lu(n, i) : () => n[i];
  if (Ze(t)) {
    const s = e[t];
    ee(s) && ge(r, s);
  } else if (ee(t))
    ge(r, t.bind(n));
  else if (Re(t))
    if (ne(t))
      t.forEach((s) => Su(s, e, n, i));
    else {
      const s = ee(t.handler) ? t.handler.bind(n) : e[t.handler];
      ee(s) && ge(r, s, t);
    }
}
function Cu(t) {
  const e = t.type, { mixins: n, extends: i } = e, {
    mixins: r,
    optionsCache: s,
    config: { optionMergeStrategies: o }
  } = t.appContext, l = s.get(e);
  let a;
  return l ? a = l : !r.length && !n && !i ? a = e : (a = {}, r.length && r.forEach(
    (c) => Vr(a, c, o, !0)
  ), Vr(a, e, o)), Re(e) && s.set(e, a), a;
}
function Vr(t, e, n, i = !1) {
  const { mixins: r, extends: s } = e;
  s && Vr(t, s, n, !0), r && r.forEach(
    (o) => Vr(t, o, n, !0)
  );
  for (const o in e)
    if (!(i && o === "expose")) {
      const l = Ud[o] || n && n[o];
      t[o] = l ? l(t[o], e[o]) : e[o];
    }
  return t;
}
const Ud = {
  data: Ml,
  props: kl,
  emits: kl,
  // objects
  methods: Ai,
  computed: Ai,
  // lifecycle
  beforeCreate: Ue,
  created: Ue,
  beforeMount: Ue,
  mounted: Ue,
  beforeUpdate: Ue,
  updated: Ue,
  beforeDestroy: Ue,
  beforeUnmount: Ue,
  destroyed: Ue,
  unmounted: Ue,
  activated: Ue,
  deactivated: Ue,
  errorCaptured: Ue,
  serverPrefetch: Ue,
  // assets
  components: Ai,
  directives: Ai,
  // watch
  watch: Hd,
  // provide / inject
  provide: Ml,
  inject: jd
};
function Ml(t, e) {
  return e ? t ? function() {
    return st(
      ee(t) ? t.call(this, this) : t,
      ee(e) ? e.call(this, this) : e
    );
  } : e : t;
}
function jd(t, e) {
  return Ai(Qs(t), Qs(e));
}
function Qs(t) {
  if (ne(t)) {
    const e = {};
    for (let n = 0; n < t.length; n++)
      e[t[n]] = t[n];
    return e;
  }
  return t;
}
function Ue(t, e) {
  return t ? [...new Set([].concat(t, e))] : e;
}
function Ai(t, e) {
  return t ? st(/* @__PURE__ */ Object.create(null), t, e) : e;
}
function kl(t, e) {
  return t ? ne(t) && ne(e) ? [.../* @__PURE__ */ new Set([...t, ...e])] : st(
    /* @__PURE__ */ Object.create(null),
    El(t),
    El(e ?? {})
  ) : e;
}
function Hd(t, e) {
  if (!t) return e;
  if (!e) return t;
  const n = st(/* @__PURE__ */ Object.create(null), t);
  for (const i in e)
    n[i] = Ue(t[i], e[i]);
  return n;
}
function Pu() {
  return {
    app: null,
    config: {
      isNativeTag: Qa,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let Wd = 0;
function Yd(t, e) {
  return function(i, r = null) {
    ee(i) || (i = st({}, i)), r != null && !Re(r) && (r = null);
    const s = Pu(), o = /* @__PURE__ */ new WeakSet(), l = [];
    let a = !1;
    const c = s.app = {
      _uid: Wd++,
      _component: i,
      _props: r,
      _container: null,
      _context: s,
      _instance: null,
      version: Ph,
      get config() {
        return s.config;
      },
      set config(u) {
      },
      use(u, ...f) {
        return o.has(u) || (u && ee(u.install) ? (o.add(u), u.install(c, ...f)) : ee(u) && (o.add(u), u(c, ...f))), c;
      },
      mixin(u) {
        return s.mixins.includes(u) || s.mixins.push(u), c;
      },
      component(u, f) {
        return f ? (s.components[u] = f, c) : s.components[u];
      },
      directive(u, f) {
        return f ? (s.directives[u] = f, c) : s.directives[u];
      },
      mount(u, f, d) {
        if (!a) {
          const h = c._ceVNode || z(i, r);
          return h.appContext = s, d === !0 ? d = "svg" : d === !1 && (d = void 0), t(h, u, d), a = !0, c._container = u, u.__vue_app__ = c, ds(h.component);
        }
      },
      onUnmount(u) {
        l.push(u);
      },
      unmount() {
        a && (Mt(
          l,
          c._instance,
          16
        ), t(null, c._container), delete c._container.__vue_app__);
      },
      provide(u, f) {
        return s.provides[u] = f, c;
      },
      runWithContext(u) {
        const f = ai;
        ai = c;
        try {
          return u();
        } finally {
          ai = f;
        }
      }
    };
    return c;
  };
}
let ai = null;
function $o(t, e) {
  if (ze) {
    let n = ze.provides;
    const i = ze.parent && ze.parent.provides;
    i === n && (n = ze.provides = Object.create(i)), n[t] = e;
  }
}
function wn(t, e, n = !1) {
  const i = qn();
  if (i || ai) {
    let r = ai ? ai._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (r && t in r)
      return r[t];
    if (arguments.length > 1)
      return n && ee(e) ? e.call(i && i.proxy) : e;
  }
}
const Ou = {}, Eu = () => Object.create(Ou), Au = (t) => Object.getPrototypeOf(t) === Ou;
function Xd(t, e, n, i = !1) {
  const r = {}, s = Eu();
  t.propsDefaults = /* @__PURE__ */ Object.create(null), Mu(t, e, r, s);
  for (const o in t.propsOptions[0])
    o in r || (r[o] = void 0);
  n ? t.props = i ? r : Jf(r) : t.type.props ? t.props = r : t.props = s, t.attrs = s;
}
function Kd(t, e, n, i) {
  const {
    props: r,
    attrs: s,
    vnode: { patchFlag: o }
  } = t, l = se(r), [a] = t.propsOptions;
  let c = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || o > 0) && !(o & 16)
  ) {
    if (o & 8) {
      const u = t.vnode.dynamicProps;
      for (let f = 0; f < u.length; f++) {
        let d = u[f];
        if (cs(t.emitsOptions, d))
          continue;
        const h = e[d];
        if (a)
          if (pe(s, d))
            h !== s[d] && (s[d] = h, c = !0);
          else {
            const _ = an(d);
            r[_] = eo(
              a,
              l,
              _,
              h,
              t,
              !1
            );
          }
        else
          h !== s[d] && (s[d] = h, c = !0);
      }
    }
  } else {
    Mu(t, e, r, s) && (c = !0);
    let u;
    for (const f in l)
      (!e || // for camelCase
      !pe(e, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = fr(f)) === f || !pe(e, u))) && (a ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[u] !== void 0) && (r[f] = eo(
        a,
        l,
        f,
        void 0,
        t,
        !0
      )) : delete r[f]);
    if (s !== l)
      for (const f in s)
        (!e || !pe(e, f)) && (delete s[f], c = !0);
  }
  c && tn(t.attrs, "set", "");
}
function Mu(t, e, n, i) {
  const [r, s] = t.propsOptions;
  let o = !1, l;
  if (e)
    for (let a in e) {
      if (Li(a))
        continue;
      const c = e[a];
      let u;
      r && pe(r, u = an(a)) ? !s || !s.includes(u) ? n[u] = c : (l || (l = {}))[u] = c : cs(t.emitsOptions, a) || (!(a in i) || c !== i[a]) && (i[a] = c, o = !0);
    }
  if (s) {
    const a = se(n), c = l || _e;
    for (let u = 0; u < s.length; u++) {
      const f = s[u];
      n[f] = eo(
        r,
        a,
        f,
        c[f],
        t,
        !pe(c, f)
      );
    }
  }
  return o;
}
function eo(t, e, n, i, r, s) {
  const o = t[n];
  if (o != null) {
    const l = pe(o, "default");
    if (l && i === void 0) {
      const a = o.default;
      if (o.type !== Function && !o.skipFactory && ee(a)) {
        const { propsDefaults: c } = r;
        if (n in c)
          i = c[n];
        else {
          const u = pr(r);
          i = c[n] = a.call(
            null,
            e
          ), u();
        }
      } else
        i = a;
      r.ce && r.ce._setProp(n, i);
    }
    o[
      0
      /* shouldCast */
    ] && (s && !l ? i = !1 : o[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === fr(n)) && (i = !0));
  }
  return i;
}
const qd = /* @__PURE__ */ new WeakMap();
function ku(t, e, n = !1) {
  const i = n ? qd : e.propsCache, r = i.get(t);
  if (r)
    return r;
  const s = t.props, o = {}, l = [];
  let a = !1;
  if (!ee(t)) {
    const u = (f) => {
      a = !0;
      const [d, h] = ku(f, e, !0);
      st(o, d), h && l.push(...h);
    };
    !n && e.mixins.length && e.mixins.forEach(u), t.extends && u(t.extends), t.mixins && t.mixins.forEach(u);
  }
  if (!s && !a)
    return Re(t) && i.set(t, oi), oi;
  if (ne(s))
    for (let u = 0; u < s.length; u++) {
      const f = an(s[u]);
      Rl(f) && (o[f] = _e);
    }
  else if (s)
    for (const u in s) {
      const f = an(u);
      if (Rl(f)) {
        const d = s[u], h = o[f] = ne(d) || ee(d) ? { type: d } : st({}, d), _ = h.type;
        let p = !1, m = !0;
        if (ne(_))
          for (let b = 0; b < _.length; ++b) {
            const C = _[b], S = ee(C) && C.name;
            if (S === "Boolean") {
              p = !0;
              break;
            } else S === "String" && (m = !1);
          }
        else
          p = ee(_) && _.name === "Boolean";
        h[
          0
          /* shouldCast */
        ] = p, h[
          1
          /* shouldCastTrue */
        ] = m, (p || pe(h, "default")) && l.push(f);
      }
    }
  const c = [o, l];
  return Re(t) && i.set(t, c), c;
}
function Rl(t) {
  return t[0] !== "$" && !Li(t);
}
const Lo = (t) => t === "_" || t === "_ctx" || t === "$stable", Bo = (t) => ne(t) ? t.map(Ut) : [Ut(t)], Gd = (t, e, n) => {
  if (e._n)
    return e;
  const i = Do((...r) => Bo(e(...r)), n);
  return i._c = !1, i;
}, Ru = (t, e, n) => {
  const i = t._ctx;
  for (const r in t) {
    if (Lo(r)) continue;
    const s = t[r];
    if (ee(s))
      e[r] = Gd(r, s, i);
    else if (s != null) {
      const o = Bo(s);
      e[r] = () => o;
    }
  }
}, Iu = (t, e) => {
  const n = Bo(e);
  t.slots.default = () => n;
}, Du = (t, e, n) => {
  for (const i in e)
    (n || !Lo(i)) && (t[i] = e[i]);
}, Zd = (t, e, n) => {
  const i = t.slots = Eu();
  if (t.vnode.shapeFlag & 32) {
    const r = e._;
    r ? (Du(i, e, n), n && pd(i, "_", r, !0)) : Ru(e, i);
  } else e && Iu(t, e);
}, Jd = (t, e, n) => {
  const { vnode: i, slots: r } = t;
  let s = !0, o = _e;
  if (i.shapeFlag & 32) {
    const l = e._;
    l ? n && l === 1 ? s = !1 : Du(r, e, n) : (s = !e.$stable, Ru(e, r)), o = e;
  } else e && (Iu(t, e), o = { default: 1 });
  if (s)
    for (const l in r)
      !Lo(l) && o[l] == null && delete r[l];
}, je = hh;
function Qd(t) {
  return eh(t);
}
function eh(t, e) {
  const n = is();
  n.__VUE__ = !0;
  const {
    insert: i,
    remove: r,
    patchProp: s,
    createElement: o,
    createText: l,
    createComment: a,
    setText: c,
    setElementText: u,
    parentNode: f,
    nextSibling: d,
    setScopeId: h = sn,
    insertStaticContent: _
  } = t, p = (g, v, E, F = null, R = null, I = null, j = void 0, V = null, N = !!v.dynamicChildren) => {
    if (g === v)
      return;
    g && !Bn(g, v) && (F = hn(g), G(g, R, I, !0), g = null), v.patchFlag === -2 && (N = !1, v.dynamicChildren = null);
    const { type: $, ref: K, shapeFlag: W } = v;
    switch ($) {
      case fs:
        m(g, v, E, F);
        break;
      case Ke:
        b(g, v, E, F);
        break;
      case As:
        g == null && C(v, E, F, j);
        break;
      case ke:
        P(
          g,
          v,
          E,
          F,
          R,
          I,
          j,
          V,
          N
        );
        break;
      default:
        W & 1 ? w(
          g,
          v,
          E,
          F,
          R,
          I,
          j,
          V,
          N
        ) : W & 6 ? L(
          g,
          v,
          E,
          F,
          R,
          I,
          j,
          V,
          N
        ) : (W & 64 || W & 128) && $.process(
          g,
          v,
          E,
          F,
          R,
          I,
          j,
          V,
          N,
          wi
        );
    }
    K != null && R ? zi(K, g && g.ref, I, v || g, !v) : K == null && g && g.ref != null && zi(g.ref, null, I, g, !0);
  }, m = (g, v, E, F) => {
    if (g == null)
      i(
        v.el = l(v.children),
        E,
        F
      );
    else {
      const R = v.el = g.el;
      v.children !== g.children && c(R, v.children);
    }
  }, b = (g, v, E, F) => {
    g == null ? i(
      v.el = a(v.children || ""),
      E,
      F
    ) : v.el = g.el;
  }, C = (g, v, E, F) => {
    [g.el, g.anchor] = _(
      g.children,
      v,
      E,
      F,
      g.el,
      g.anchor
    );
  }, S = ({ el: g, anchor: v }, E, F) => {
    let R;
    for (; g && g !== v; )
      R = d(g), i(g, E, F), g = R;
    i(v, E, F);
  }, x = ({ el: g, anchor: v }) => {
    let E;
    for (; g && g !== v; )
      E = d(g), r(g), g = E;
    r(v);
  }, w = (g, v, E, F, R, I, j, V, N) => {
    v.type === "svg" ? j = "svg" : v.type === "math" && (j = "mathml"), g == null ? O(
      v,
      E,
      F,
      R,
      I,
      j,
      V,
      N
    ) : y(
      g,
      v,
      R,
      I,
      j,
      V,
      N
    );
  }, O = (g, v, E, F, R, I, j, V) => {
    let N, $;
    const { props: K, shapeFlag: W, transition: Y, dirs: J } = g;
    if (N = g.el = o(
      g.type,
      I,
      K && K.is,
      K
    ), W & 8 ? u(N, g.children) : W & 16 && T(
      g.children,
      N,
      null,
      F,
      R,
      Es(g, I),
      j,
      V
    ), J && Mn(g, null, F, "created"), M(N, g, g.scopeId, j, F), K) {
      for (const de in K)
        de !== "value" && !Li(de) && s(N, de, null, K[de], I, F);
      "value" in K && s(N, "value", null, K.value, I), ($ = K.onVnodeBeforeMount) && Lt($, F, g);
    }
    J && Mn(g, null, F, "beforeMount");
    const re = th(R, Y);
    re && Y.beforeEnter(N), i(N, v, E), (($ = K && K.onVnodeMounted) || re || J) && je(() => {
      $ && Lt($, F, g), re && Y.enter(N), J && Mn(g, null, F, "mounted");
    }, R);
  }, M = (g, v, E, F, R) => {
    if (E && h(g, E), F)
      for (let I = 0; I < F.length; I++)
        h(g, F[I]);
    if (R) {
      let I = R.subTree;
      if (v === I || zu(I.type) && (I.ssContent === v || I.ssFallback === v)) {
        const j = R.vnode;
        M(
          g,
          j,
          j.scopeId,
          j.slotScopeIds,
          R.parent
        );
      }
    }
  }, T = (g, v, E, F, R, I, j, V, N = 0) => {
    for (let $ = N; $ < g.length; $++) {
      const K = g[$] = V ? gn(g[$]) : Ut(g[$]);
      p(
        null,
        K,
        v,
        E,
        F,
        R,
        I,
        j,
        V
      );
    }
  }, y = (g, v, E, F, R, I, j) => {
    const V = v.el = g.el;
    let { patchFlag: N, dynamicChildren: $, dirs: K } = v;
    N |= g.patchFlag & 16;
    const W = g.props || _e, Y = v.props || _e;
    let J;
    if (E && kn(E, !1), (J = Y.onVnodeBeforeUpdate) && Lt(J, E, v, g), K && Mn(v, g, E, "beforeUpdate"), E && kn(E, !0), (W.innerHTML && Y.innerHTML == null || W.textContent && Y.textContent == null) && u(V, ""), $ ? D(
      g.dynamicChildren,
      $,
      V,
      E,
      F,
      Es(v, R),
      I
    ) : j || U(
      g,
      v,
      V,
      null,
      E,
      F,
      Es(v, R),
      I,
      !1
    ), N > 0) {
      if (N & 16)
        A(V, W, Y, E, R);
      else if (N & 2 && W.class !== Y.class && s(V, "class", null, Y.class, R), N & 4 && s(V, "style", W.style, Y.style, R), N & 8) {
        const re = v.dynamicProps;
        for (let de = 0; de < re.length; de++) {
          const le = re[de], Je = W[le], Qe = Y[le];
          (Qe !== Je || le === "value") && s(V, le, Je, Qe, R, E);
        }
      }
      N & 1 && g.children !== v.children && u(V, v.children);
    } else !j && $ == null && A(V, W, Y, E, R);
    ((J = Y.onVnodeUpdated) || K) && je(() => {
      J && Lt(J, E, v, g), K && Mn(v, g, E, "updated");
    }, F);
  }, D = (g, v, E, F, R, I, j) => {
    for (let V = 0; V < v.length; V++) {
      const N = g[V], $ = v[V], K = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        N.el && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (N.type === ke || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Bn(N, $) || // - In the case of a component, it could contain anything.
        N.shapeFlag & 198) ? f(N.el) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          E
        )
      );
      p(
        N,
        $,
        K,
        null,
        F,
        R,
        I,
        j,
        !0
      );
    }
  }, A = (g, v, E, F, R) => {
    if (v !== E) {
      if (v !== _e)
        for (const I in v)
          !Li(I) && !(I in E) && s(
            g,
            I,
            v[I],
            null,
            R,
            F
          );
      for (const I in E) {
        if (Li(I)) continue;
        const j = E[I], V = v[I];
        j !== V && I !== "value" && s(g, I, V, j, R, F);
      }
      "value" in E && s(g, "value", v.value, E.value, R);
    }
  }, P = (g, v, E, F, R, I, j, V, N) => {
    const $ = v.el = g ? g.el : l(""), K = v.anchor = g ? g.anchor : l("");
    let { patchFlag: W, dynamicChildren: Y, slotScopeIds: J } = v;
    J && (V = V ? V.concat(J) : J), g == null ? (i($, E, F), i(K, E, F), T(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      v.children || [],
      E,
      K,
      R,
      I,
      j,
      V,
      N
    )) : W > 0 && W & 64 && Y && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    g.dynamicChildren ? (D(
      g.dynamicChildren,
      Y,
      E,
      R,
      I,
      j,
      V
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (v.key != null || R && v === R.subTree) && zo(
      g,
      v,
      !0
      /* shallow */
    )) : U(
      g,
      v,
      E,
      K,
      R,
      I,
      j,
      V,
      N
    );
  }, L = (g, v, E, F, R, I, j, V, N) => {
    v.slotScopeIds = V, g == null ? v.shapeFlag & 512 ? R.ctx.activate(
      v,
      E,
      F,
      j,
      N
    ) : X(
      v,
      E,
      F,
      R,
      I,
      j,
      N
    ) : Q(g, v, N);
  }, X = (g, v, E, F, R, I, j) => {
    const V = g.component = yh(
      g,
      F,
      R
    );
    if (os(g) && (V.ctx.renderer = wi), bh(V, !1, j), V.asyncDep) {
      if (R && R.registerDep(V, k, j), !g.el) {
        const N = V.subTree = z(Ke);
        b(null, N, v, E), g.placeholder = N.el;
      }
    } else
      k(
        V,
        g,
        v,
        E,
        R,
        I,
        j
      );
  }, Q = (g, v, E) => {
    const F = v.component = g.component;
    if (fh(g, v, E))
      if (F.asyncDep && !F.asyncResolved) {
        B(F, v, E);
        return;
      } else
        F.next = v, F.update();
    else
      v.el = g.el, F.vnode = v;
  }, k = (g, v, E, F, R, I, j) => {
    const V = () => {
      if (g.isMounted) {
        let { next: W, bu: Y, u: J, parent: re, vnode: de } = g;
        {
          const Ft = Fu(g);
          if (Ft) {
            W && (W.el = de.el, B(g, W, j)), Ft.asyncDep.then(() => {
              g.isUnmounted || V();
            });
            return;
          }
        }
        let le = W, Je;
        kn(g, !1), W ? (W.el = de.el, B(g, W, j)) : W = de, Y && Ts(Y), (Je = W.props && W.props.onVnodeBeforeUpdate) && Lt(Je, re, W, de), kn(g, !0);
        const Qe = Dl(g), Dt = g.subTree;
        g.subTree = Qe, p(
          Dt,
          Qe,
          // parent may have changed if it's in a teleport
          f(Dt.el),
          // anchor may have changed if it's in a fragment
          hn(Dt),
          g,
          R,
          I
        ), W.el = Qe.el, le === null && dh(g, Qe.el), J && je(J, R), (Je = W.props && W.props.onVnodeUpdated) && je(
          () => Lt(Je, re, W, de),
          R
        );
      } else {
        let W;
        const { el: Y, props: J } = v, { bm: re, m: de, parent: le, root: Je, type: Qe } = g, Dt = Ni(v);
        kn(g, !1), re && Ts(re), !Dt && (W = J && J.onVnodeBeforeMount) && Lt(W, le, v), kn(g, !0);
        {
          Je.ce && // @ts-expect-error _def is private
          Je.ce._def.shadowRoot !== !1 && Je.ce._injectChildStyle(Qe);
          const Ft = g.subTree = Dl(g);
          p(
            null,
            Ft,
            E,
            F,
            g,
            R,
            I
          ), v.el = Ft.el;
        }
        if (de && je(de, R), !Dt && (W = J && J.onVnodeMounted)) {
          const Ft = v;
          je(
            () => Lt(W, le, Ft),
            R
          );
        }
        (v.shapeFlag & 256 || le && Ni(le.vnode) && le.vnode.shapeFlag & 256) && g.a && je(g.a, R), g.isMounted = !0, v = E = F = null;
      }
    };
    g.scope.on();
    const N = g.effect = new La(V);
    g.scope.off();
    const $ = g.update = N.run.bind(N), K = g.job = N.runIfDirty.bind(N);
    K.i = g, K.id = g.uid, N.scheduler = () => Io(K), kn(g, !0), $();
  }, B = (g, v, E) => {
    v.component = g;
    const F = g.vnode.props;
    g.vnode = v, g.next = null, Kd(g, v.props, F, E), Jd(g, v.children, E), on(), xl(g), ln();
  }, U = (g, v, E, F, R, I, j, V, N = !1) => {
    const $ = g && g.children, K = g ? g.shapeFlag : 0, W = v.children, { patchFlag: Y, shapeFlag: J } = v;
    if (Y > 0) {
      if (Y & 128) {
        oe(
          $,
          W,
          E,
          F,
          R,
          I,
          j,
          V,
          N
        );
        return;
      } else if (Y & 256) {
        te(
          $,
          W,
          E,
          F,
          R,
          I,
          j,
          V,
          N
        );
        return;
      }
    }
    J & 8 ? (K & 16 && Et($, R, I), W !== $ && u(E, W)) : K & 16 ? J & 16 ? oe(
      $,
      W,
      E,
      F,
      R,
      I,
      j,
      V,
      N
    ) : Et($, R, I, !0) : (K & 8 && u(E, ""), J & 16 && T(
      W,
      E,
      F,
      R,
      I,
      j,
      V,
      N
    ));
  }, te = (g, v, E, F, R, I, j, V, N) => {
    g = g || oi, v = v || oi;
    const $ = g.length, K = v.length, W = Math.min($, K);
    let Y;
    for (Y = 0; Y < W; Y++) {
      const J = v[Y] = N ? gn(v[Y]) : Ut(v[Y]);
      p(
        g[Y],
        J,
        E,
        null,
        R,
        I,
        j,
        V,
        N
      );
    }
    $ > K ? Et(
      g,
      R,
      I,
      !0,
      !1,
      W
    ) : T(
      v,
      E,
      F,
      R,
      I,
      j,
      V,
      N,
      W
    );
  }, oe = (g, v, E, F, R, I, j, V, N) => {
    let $ = 0;
    const K = v.length;
    let W = g.length - 1, Y = K - 1;
    for (; $ <= W && $ <= Y; ) {
      const J = g[$], re = v[$] = N ? gn(v[$]) : Ut(v[$]);
      if (Bn(J, re))
        p(
          J,
          re,
          E,
          null,
          R,
          I,
          j,
          V,
          N
        );
      else
        break;
      $++;
    }
    for (; $ <= W && $ <= Y; ) {
      const J = g[W], re = v[Y] = N ? gn(v[Y]) : Ut(v[Y]);
      if (Bn(J, re))
        p(
          J,
          re,
          E,
          null,
          R,
          I,
          j,
          V,
          N
        );
      else
        break;
      W--, Y--;
    }
    if ($ > W) {
      if ($ <= Y) {
        const J = Y + 1, re = J < K ? v[J].el : F;
        for (; $ <= Y; )
          p(
            null,
            v[$] = N ? gn(v[$]) : Ut(v[$]),
            E,
            re,
            R,
            I,
            j,
            V,
            N
          ), $++;
      }
    } else if ($ > Y)
      for (; $ <= W; )
        G(g[$], R, I, !0), $++;
    else {
      const J = $, re = $, de = /* @__PURE__ */ new Map();
      for ($ = re; $ <= Y; $++) {
        const lt = v[$] = N ? gn(v[$]) : Ut(v[$]);
        lt.key != null && de.set(lt.key, $);
      }
      let le, Je = 0;
      const Qe = Y - re + 1;
      let Dt = !1, Ft = 0;
      const Ti = new Array(Qe);
      for ($ = 0; $ < Qe; $++) Ti[$] = 0;
      for ($ = J; $ <= W; $++) {
        const lt = g[$];
        if (Je >= Qe) {
          G(lt, R, I, !0);
          continue;
        }
        let $t;
        if (lt.key != null)
          $t = de.get(lt.key);
        else
          for (le = re; le <= Y; le++)
            if (Ti[le - re] === 0 && Bn(lt, v[le])) {
              $t = le;
              break;
            }
        $t === void 0 ? G(lt, R, I, !0) : (Ti[$t - re] = $ + 1, $t >= Ft ? Ft = $t : Dt = !0, p(
          lt,
          v[$t],
          E,
          null,
          R,
          I,
          j,
          V,
          N
        ), Je++);
      }
      const _l = Dt ? nh(Ti) : oi;
      for (le = _l.length - 1, $ = Qe - 1; $ >= 0; $--) {
        const lt = re + $, $t = v[lt], gl = v[lt + 1], ml = lt + 1 < K ? (
          // #13559, fallback to el placeholder for unresolved async component
          gl.el || gl.placeholder
        ) : F;
        Ti[$] === 0 ? p(
          null,
          $t,
          E,
          ml,
          R,
          I,
          j,
          V,
          N
        ) : Dt && (le < 0 || $ !== _l[le] ? H($t, E, ml, 2) : le--);
      }
    }
  }, H = (g, v, E, F, R = null) => {
    const { el: I, type: j, transition: V, children: N, shapeFlag: $ } = g;
    if ($ & 6) {
      H(g.component.subTree, v, E, F);
      return;
    }
    if ($ & 128) {
      g.suspense.move(v, E, F);
      return;
    }
    if ($ & 64) {
      j.move(g, v, E, wi);
      return;
    }
    if (j === ke) {
      i(I, v, E);
      for (let W = 0; W < N.length; W++)
        H(N[W], v, E, F);
      i(g.anchor, v, E);
      return;
    }
    if (j === As) {
      S(g, v, E);
      return;
    }
    if (F !== 2 && $ & 1 && V)
      if (F === 0)
        V.beforeEnter(I), i(I, v, E), je(() => V.enter(I), R);
      else {
        const { leave: W, delayLeave: Y, afterLeave: J } = V, re = () => {
          g.ctx.isUnmounted ? r(I) : i(I, v, E);
        }, de = () => {
          I._isLeaving && I[Qt](
            !0
            /* cancelled */
          ), W(I, () => {
            re(), J && J();
          });
        };
        Y ? Y(I, re, de) : de();
      }
    else
      i(I, v, E);
  }, G = (g, v, E, F = !1, R = !1) => {
    const {
      type: I,
      props: j,
      ref: V,
      children: N,
      dynamicChildren: $,
      shapeFlag: K,
      patchFlag: W,
      dirs: Y,
      cacheIndex: J
    } = g;
    if (W === -2 && (R = !1), V != null && (on(), zi(V, null, E, g, !0), ln()), J != null && (v.renderCache[J] = void 0), K & 256) {
      v.ctx.deactivate(g);
      return;
    }
    const re = K & 1 && Y, de = !Ni(g);
    let le;
    if (de && (le = j && j.onVnodeBeforeUnmount) && Lt(le, v, g), K & 6)
      xe(g.component, E, F);
    else {
      if (K & 128) {
        g.suspense.unmount(E, F);
        return;
      }
      re && Mn(g, null, v, "beforeUnmount"), K & 64 ? g.type.remove(
        g,
        v,
        E,
        wi,
        F
      ) : $ && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !$.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (I !== ke || W > 0 && W & 64) ? Et(
        $,
        v,
        E,
        !1,
        !0
      ) : (I === ke && W & 384 || !R && K & 16) && Et(N, v, E), F && ae(g);
    }
    (de && (le = j && j.onVnodeUnmounted) || re) && je(() => {
      le && Lt(le, v, g), re && Mn(g, null, v, "unmounted");
    }, E);
  }, ae = (g) => {
    const { type: v, el: E, anchor: F, transition: R } = g;
    if (v === ke) {
      me(E, F);
      return;
    }
    if (v === As) {
      x(g);
      return;
    }
    const I = () => {
      r(E), R && !R.persisted && R.afterLeave && R.afterLeave();
    };
    if (g.shapeFlag & 1 && R && !R.persisted) {
      const { leave: j, delayLeave: V } = R, N = () => j(E, I);
      V ? V(g.el, I, N) : N();
    } else
      I();
  }, me = (g, v) => {
    let E;
    for (; g !== v; )
      E = d(g), r(g), g = E;
    r(v);
  }, xe = (g, v, E) => {
    const { bum: F, scope: R, job: I, subTree: j, um: V, m: N, a: $ } = g;
    Il(N), Il($), F && Ts(F), R.stop(), I && (I.flags |= 8, G(j, g, v, E)), V && je(V, v), je(() => {
      g.isUnmounted = !0;
    }, v);
  }, Et = (g, v, E, F = !1, R = !1, I = 0) => {
    for (let j = I; j < g.length; j++)
      G(g[j], v, E, F, R);
  }, hn = (g) => {
    if (g.shapeFlag & 6)
      return hn(g.component.subTree);
    if (g.shapeFlag & 128)
      return g.suspense.next();
    const v = d(g.anchor || g.el), E = v && v[hu];
    return E ? d(E) : v;
  };
  let vs = !1;
  const pl = (g, v, E) => {
    g == null ? v._vnode && G(v._vnode, null, null, !0) : p(
      v._vnode || null,
      g,
      v,
      null,
      null,
      null,
      E
    ), v._vnode = g, vs || (vs = !0, xl(), cu(), vs = !1);
  }, wi = {
    p,
    um: G,
    m: H,
    r: ae,
    mt: X,
    mc: T,
    pc: U,
    pbc: D,
    n: hn,
    o: t
  };
  return {
    render: pl,
    hydrate: void 0,
    createApp: Yd(pl)
  };
}
function Es({ type: t, props: e }, n) {
  return n === "svg" && t === "foreignObject" || n === "mathml" && t === "annotation-xml" && e && e.encoding && e.encoding.includes("html") ? void 0 : n;
}
function kn({ effect: t, job: e }, n) {
  n ? (t.flags |= 32, e.flags |= 4) : (t.flags &= -33, e.flags &= -5);
}
function th(t, e) {
  return (!t || t && !t.pendingBranch) && e && !e.persisted;
}
function zo(t, e, n = !1) {
  const i = t.children, r = e.children;
  if (ne(i) && ne(r))
    for (let s = 0; s < i.length; s++) {
      const o = i[s];
      let l = r[s];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = r[s] = gn(r[s]), l.el = o.el), !n && l.patchFlag !== -2 && zo(o, l)), l.type === fs && // avoid cached text nodes retaining detached dom nodes
      l.patchFlag !== -1 && (l.el = o.el), l.type === Ke && !l.el && (l.el = o.el);
    }
}
function nh(t) {
  const e = t.slice(), n = [0];
  let i, r, s, o, l;
  const a = t.length;
  for (i = 0; i < a; i++) {
    const c = t[i];
    if (c !== 0) {
      if (r = n[n.length - 1], t[r] < c) {
        e[i] = r, n.push(i);
        continue;
      }
      for (s = 0, o = n.length - 1; s < o; )
        l = s + o >> 1, t[n[l]] < c ? s = l + 1 : o = l;
      c < t[n[s]] && (s > 0 && (e[i] = n[s - 1]), n[s] = i);
    }
  }
  for (s = n.length, o = n[s - 1]; s-- > 0; )
    n[s] = o, o = e[o];
  return n;
}
function Fu(t) {
  const e = t.subTree.component;
  if (e)
    return e.asyncDep && !e.asyncResolved ? e : Fu(e);
}
function Il(t) {
  if (t)
    for (let e = 0; e < t.length; e++)
      t[e].flags |= 8;
}
const ih = Symbol.for("v-scx"), rh = () => wn(ih);
function ge(t, e, n) {
  return $u(t, e, n);
}
function $u(t, e, n = _e) {
  const { immediate: i, deep: r, flush: s, once: o } = n, l = st({}, n), a = e && i || !e && s !== "post";
  let c;
  if (tr) {
    if (s === "sync") {
      const h = rh();
      c = h.__watcherHandles || (h.__watcherHandles = []);
    } else if (!a) {
      const h = () => {
      };
      return h.stop = sn, h.resume = sn, h.pause = sn, h;
    }
  }
  const u = ze;
  l.call = (h, _, p) => Mt(h, u, _, p);
  let f = !1;
  s === "post" ? l.scheduler = (h) => {
    je(h, u && u.suspense);
  } : s !== "sync" && (f = !0, l.scheduler = (h, _) => {
    _ ? h() : Io(h);
  }), l.augmentJob = (h) => {
    e && (h.flags |= 4), f && (h.flags |= 2, u && (h.id = u.uid, h.i = u));
  };
  const d = od(t, e, l);
  return tr && (c ? c.push(d) : a && d()), d;
}
function sh(t, e, n) {
  const i = this.proxy, r = Ze(t) ? t.includes(".") ? Lu(i, t) : () => i[t] : t.bind(i, i);
  let s;
  ee(e) ? s = e : (s = e.handler, n = e);
  const o = pr(this), l = $u(r, s.bind(i), n);
  return o(), l;
}
function Lu(t, e) {
  const n = e.split(".");
  return () => {
    let i = t;
    for (let r = 0; r < n.length && i; r++)
      i = i[n[r]];
    return i;
  };
}
const oh = (t, e) => e === "modelValue" || e === "model-value" ? t.modelModifiers : t[`${e}Modifiers`] || t[`${an(e)}Modifiers`] || t[`${fr(e)}Modifiers`];
function lh(t, e, ...n) {
  if (t.isUnmounted) return;
  const i = t.vnode.props || _e;
  let r = n;
  const s = e.startsWith("update:"), o = s && oh(i, e.slice(7));
  o && (o.trim && (r = n.map((u) => Ze(u) ? u.trim() : u)), o.number && (r = n.map(_d)));
  let l, a = i[l = ws(e)] || // also try camelCase event handler (#2249)
  i[l = ws(an(e))];
  !a && s && (a = i[l = ws(fr(e))]), a && Mt(
    a,
    t,
    6,
    r
  );
  const c = i[l + "Once"];
  if (c) {
    if (!t.emitted)
      t.emitted = {};
    else if (t.emitted[l])
      return;
    t.emitted[l] = !0, Mt(
      c,
      t,
      6,
      r
    );
  }
}
const ah = /* @__PURE__ */ new WeakMap();
function Bu(t, e, n = !1) {
  const i = n ? ah : e.emitsCache, r = i.get(t);
  if (r !== void 0)
    return r;
  const s = t.emits;
  let o = {}, l = !1;
  if (!ee(t)) {
    const a = (c) => {
      const u = Bu(c, e, !0);
      u && (l = !0, st(o, u));
    };
    !n && e.mixins.length && e.mixins.forEach(a), t.extends && a(t.extends), t.mixins && t.mixins.forEach(a);
  }
  return !s && !l ? (Re(t) && i.set(t, null), null) : (ne(s) ? s.forEach((a) => o[a] = null) : st(o, s), Re(t) && i.set(t, o), o);
}
function cs(t, e) {
  return !t || !ko(e) ? !1 : (e = e.slice(2).replace(/Once$/, ""), pe(t, e[0].toLowerCase() + e.slice(1)) || pe(t, fr(e)) || pe(t, e));
}
function Dl(t) {
  const {
    type: e,
    vnode: n,
    proxy: i,
    withProxy: r,
    propsOptions: [s],
    slots: o,
    attrs: l,
    emit: a,
    render: c,
    renderCache: u,
    props: f,
    data: d,
    setupState: h,
    ctx: _,
    inheritAttrs: p
  } = t, m = zr(t);
  let b, C;
  try {
    if (n.shapeFlag & 4) {
      const x = r || i, w = x;
      b = Ut(
        c.call(
          w,
          x,
          u,
          f,
          h,
          d,
          _
        )
      ), C = l;
    } else {
      const x = e;
      b = Ut(
        x.length > 1 ? x(
          f,
          { attrs: l, slots: o, emit: a }
        ) : x(
          f,
          null
        )
      ), C = e.props ? l : uh(l);
    }
  } catch (x) {
    Ui.length = 0, ss(x, t, 1), b = z(Ke);
  }
  let S = b;
  if (C && p !== !1) {
    const x = Object.keys(C), { shapeFlag: w } = S;
    x.length && w & 7 && (s && x.some(eu) && (C = ch(
      C,
      s
    )), S = Pn(S, C, !1, !0));
  }
  return n.dirs && (S = Pn(S, null, !1, !0), S.dirs = S.dirs ? S.dirs.concat(n.dirs) : n.dirs), n.transition && Ji(S, n.transition), b = S, zr(m), b;
}
const uh = (t) => {
  let e;
  for (const n in t)
    (n === "class" || n === "style" || ko(n)) && ((e || (e = {}))[n] = t[n]);
  return e;
}, ch = (t, e) => {
  const n = {};
  for (const i in t)
    (!eu(i) || !(i.slice(9) in e)) && (n[i] = t[i]);
  return n;
};
function fh(t, e, n) {
  const { props: i, children: r, component: s } = t, { props: o, children: l, patchFlag: a } = e, c = s.emitsOptions;
  if (e.dirs || e.transition)
    return !0;
  if (n && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return i ? Fl(i, o, c) : !!o;
    if (a & 8) {
      const u = e.dynamicProps;
      for (let f = 0; f < u.length; f++) {
        const d = u[f];
        if (o[d] !== i[d] && !cs(c, d))
          return !0;
      }
    }
  } else
    return (r || l) && (!l || !l.$stable) ? !0 : i === o ? !1 : i ? o ? Fl(i, o, c) : !0 : !!o;
  return !1;
}
function Fl(t, e, n) {
  const i = Object.keys(e);
  if (i.length !== Object.keys(t).length)
    return !0;
  for (let r = 0; r < i.length; r++) {
    const s = i[r];
    if (e[s] !== t[s] && !cs(n, s))
      return !0;
  }
  return !1;
}
function dh({ vnode: t, parent: e }, n) {
  for (; e; ) {
    const i = e.subTree;
    if (i.suspense && i.suspense.activeBranch === t && (i.el = t.el), i === t)
      (t = e.vnode).el = n, e = e.parent;
    else
      break;
  }
}
const zu = (t) => t.__isSuspense;
function hh(t, e) {
  e && e.pendingBranch ? ne(t) ? e.effects.push(...t) : e.effects.push(t) : wd(t);
}
const ke = Symbol.for("v-fgt"), fs = Symbol.for("v-txt"), Ke = Symbol.for("v-cmt"), As = Symbol.for("v-stc"), Ui = [];
let dt = null;
function ce(t = !1) {
  Ui.push(dt = t ? null : []);
}
function ph() {
  Ui.pop(), dt = Ui[Ui.length - 1] || null;
}
let Qi = 1;
function Ur(t, e = !1) {
  Qi += t, t < 0 && dt && e && (dt.hasOnce = !0);
}
function Nu(t) {
  return t.dynamicChildren = Qi > 0 ? dt || oi : null, ph(), Qi > 0 && dt && dt.push(t), t;
}
function ve(t, e, n, i, r, s) {
  return Nu(
    Z(
      t,
      e,
      n,
      i,
      r,
      s,
      !0
    )
  );
}
function to(t, e, n, i, r) {
  return Nu(
    z(
      t,
      e,
      n,
      i,
      r,
      !0
    )
  );
}
function er(t) {
  return t ? t.__v_isVNode === !0 : !1;
}
function Bn(t, e) {
  return t.type === e.type && t.key === e.key;
}
const Vu = ({ key: t }) => t ?? null, Er = ({
  ref: t,
  ref_key: e,
  ref_for: n
}) => (typeof t == "number" && (t = "" + t), t != null ? Ze(t) || $e(t) || ee(t) ? { i: ft, r: t, k: e, f: !!n } : t : null);
function Z(t, e = null, n = null, i = 0, r = null, s = t === ke ? 0 : 1, o = !1, l = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: t,
    props: e,
    key: e && Vu(e),
    ref: e && Er(e),
    scopeId: du,
    slotScopeIds: null,
    children: n,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: s,
    patchFlag: i,
    dynamicProps: r,
    dynamicChildren: null,
    appContext: null,
    ctx: ft
  };
  return l ? (No(a, n), s & 128 && t.normalize(a)) : n && (a.shapeFlag |= Ze(n) ? 8 : 16), Qi > 0 && // avoid a block node from tracking itself
  !o && // has current parent block
  dt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || s & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && dt.push(a), a;
}
const z = _h;
function _h(t, e = null, n = null, i = 0, r = null, s = !1) {
  if ((!t || t === $d) && (t = Ke), er(t)) {
    const l = Pn(
      t,
      e,
      !0
      /* mergeRef: true */
    );
    return n && No(l, n), Qi > 0 && !s && dt && (l.shapeFlag & 6 ? dt[dt.indexOf(t)] = l : dt.push(l)), l.patchFlag = -2, l;
  }
  if (Sh(t) && (t = t.__vccOpts), e) {
    e = gh(e);
    let { class: l, style: a } = e;
    l && !Ze(l) && (e.class = rs(l)), Re(a) && (Mo(a) && !ne(a) && (a = st({}, a)), e.style = pi(a));
  }
  const o = Ze(t) ? 1 : zu(t) ? 128 : pu(t) ? 64 : Re(t) ? 4 : ee(t) ? 2 : 0;
  return Z(
    t,
    e,
    n,
    i,
    r,
    o,
    s,
    !0
  );
}
function gh(t) {
  return t ? Mo(t) || Au(t) ? st({}, t) : t : null;
}
function Pn(t, e, n = !1, i = !1) {
  const { props: r, ref: s, patchFlag: o, children: l, transition: a } = t, c = e ? Ot(r || {}, e) : r, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: t.type,
    props: c,
    key: c && Vu(c),
    ref: e && e.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && s ? ne(s) ? s.concat(Er(e)) : [s, Er(e)] : Er(e)
    ) : s,
    scopeId: t.scopeId,
    slotScopeIds: t.slotScopeIds,
    children: l,
    target: t.target,
    targetStart: t.targetStart,
    targetAnchor: t.targetAnchor,
    staticCount: t.staticCount,
    shapeFlag: t.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: e && t.type !== ke ? o === -1 ? 16 : o | 16 : o,
    dynamicProps: t.dynamicProps,
    dynamicChildren: t.dynamicChildren,
    appContext: t.appContext,
    dirs: t.dirs,
    transition: a,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: t.component,
    suspense: t.suspense,
    ssContent: t.ssContent && Pn(t.ssContent),
    ssFallback: t.ssFallback && Pn(t.ssFallback),
    placeholder: t.placeholder,
    el: t.el,
    anchor: t.anchor,
    ctx: t.ctx,
    ce: t.ce
  };
  return a && i && Ji(
    u,
    a.clone(u)
  ), u;
}
function no(t = " ", e = 0) {
  return z(fs, null, t, e);
}
function ji(t = "", e = !1) {
  return e ? (ce(), to(Ke, null, t)) : z(Ke, null, t);
}
function Ut(t) {
  return t == null || typeof t == "boolean" ? z(Ke) : ne(t) ? z(
    ke,
    null,
    // #3666, avoid reference pollution when reusing vnode
    t.slice()
  ) : er(t) ? gn(t) : z(fs, null, String(t));
}
function gn(t) {
  return t.el === null && t.patchFlag !== -1 || t.memo ? t : Pn(t);
}
function No(t, e) {
  let n = 0;
  const { shapeFlag: i } = t;
  if (e == null)
    e = null;
  else if (ne(e))
    n = 16;
  else if (typeof e == "object")
    if (i & 65) {
      const r = e.default;
      r && (r._c && (r._d = !1), No(t, r()), r._c && (r._d = !0));
      return;
    } else {
      n = 32;
      const r = e._;
      !r && !Au(e) ? e._ctx = ft : r === 3 && ft && (ft.slots._ === 1 ? e._ = 1 : (e._ = 2, t.patchFlag |= 1024));
    }
  else ee(e) ? (e = { default: e, _ctx: ft }, n = 32) : (e = String(e), i & 64 ? (n = 16, e = [no(e)]) : n = 8);
  t.children = e, t.shapeFlag |= n;
}
function Ot(...t) {
  const e = {};
  for (let n = 0; n < t.length; n++) {
    const i = t[n];
    for (const r in i)
      if (r === "class")
        e.class !== i.class && (e.class = rs([e.class, i.class]));
      else if (r === "style")
        e.style = pi([e.style, i.style]);
      else if (ko(r)) {
        const s = e[r], o = i[r];
        o && s !== o && !(ne(s) && s.includes(o)) && (e[r] = s ? [].concat(s, o) : o);
      } else r !== "" && (e[r] = i[r]);
  }
  return e;
}
function Lt(t, e, n, i = null) {
  Mt(t, e, 7, [
    n,
    i
  ]);
}
const mh = Pu();
let vh = 0;
function yh(t, e, n) {
  const i = t.type, r = (e ? e.appContext : t.appContext) || mh, s = {
    uid: vh++,
    vnode: t,
    type: i,
    parent: e,
    appContext: r,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Rf(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: e ? e.provides : Object.create(r.provides),
    ids: e ? e.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: ku(i, r),
    emitsOptions: Bu(i, r),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: _e,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: _e,
    data: _e,
    props: _e,
    attrs: _e,
    slots: _e,
    refs: _e,
    setupState: _e,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return s.ctx = { _: s }, s.root = e ? e.root : s, s.emit = lh.bind(null, s), t.ce && t.ce(s), s;
}
let ze = null;
const qn = () => ze || ft;
let jr, io;
{
  const t = is(), e = (n, i) => {
    let r;
    return (r = t[n]) || (r = t[n] = []), r.push(i), (s) => {
      r.length > 1 ? r.forEach((o) => o(s)) : r[0](s);
    };
  };
  jr = e(
    "__VUE_INSTANCE_SETTERS__",
    (n) => ze = n
  ), io = e(
    "__VUE_SSR_SETTERS__",
    (n) => tr = n
  );
}
const pr = (t) => {
  const e = ze;
  return jr(t), t.scope.on(), () => {
    t.scope.off(), jr(e);
  };
}, $l = () => {
  ze && ze.scope.off(), jr(null);
};
function Uu(t) {
  return t.vnode.shapeFlag & 4;
}
let tr = !1;
function bh(t, e = !1, n = !1) {
  e && io(e);
  const { props: i, children: r } = t.vnode, s = Uu(t);
  Xd(t, i, s, e), Zd(t, r, n || e);
  const o = s ? xh(t, e) : void 0;
  return e && io(!1), o;
}
function xh(t, e) {
  const n = t.type;
  t.accessCache = /* @__PURE__ */ Object.create(null), t.proxy = new Proxy(t.ctx, zd);
  const { setup: i } = n;
  if (i) {
    on();
    const r = t.setupContext = i.length > 1 ? Th(t) : null, s = pr(t), o = dr(
      i,
      t,
      0,
      [
        t.props,
        r
      ]
    ), l = iu(o);
    if (ln(), s(), (l || t.sp) && !Ni(t) && wu(t), l) {
      if (o.then($l, $l), e)
        return o.then((a) => {
          Ll(t, a);
        }).catch((a) => {
          ss(a, t, 0);
        });
      t.asyncDep = o;
    } else
      Ll(t, o);
  } else
    ju(t);
}
function Ll(t, e, n) {
  ee(e) ? t.type.__ssrInlineRender ? t.ssrRender = e : t.render = e : Re(e) && (t.setupState = Ja(e)), ju(t);
}
function ju(t, e, n) {
  const i = t.type;
  t.render || (t.render = i.render || sn);
  {
    const r = pr(t);
    on();
    try {
      Nd(t);
    } finally {
      ln(), r();
    }
  }
}
const wh = {
  get(t, e) {
    return Be(t, "get", ""), t[e];
  }
};
function Th(t) {
  const e = (n) => {
    t.exposed = n || {};
  };
  return {
    attrs: new Proxy(t.attrs, wh),
    slots: t.slots,
    emit: t.emit,
    expose: e
  };
}
function ds(t) {
  return t.exposed ? t.exposeProxy || (t.exposeProxy = new Proxy(Ja(Qf(t.exposed)), {
    get(e, n) {
      if (n in e)
        return e[n];
      if (n in Vi)
        return Vi[n](t);
    },
    has(e, n) {
      return n in e || n in Vi;
    }
  })) : t.proxy;
}
function Sh(t) {
  return ee(t) && "__vccOpts" in t;
}
const Se = (t, e) => rd(t, e, tr);
function Ch(t, e, n) {
  try {
    Ur(-1);
    const i = arguments.length;
    return i === 2 ? Re(e) && !ne(e) ? er(e) ? z(t, null, [e]) : z(t, e) : z(t, null, e) : (i > 3 ? n = Array.prototype.slice.call(arguments, 2) : i === 3 && er(n) && (n = [n]), z(t, e, n));
  } finally {
    Ur(1);
  }
}
const Ph = "3.5.22";
/**
* @vue/shared v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Oh(t) {
  const e = /* @__PURE__ */ Object.create(null);
  for (const n of t.split(",")) e[n] = 1;
  return (n) => n in e;
}
const Eh = (t) => t.charCodeAt(0) === 111 && t.charCodeAt(1) === 110 && // uppercase letter
(t.charCodeAt(2) > 122 || t.charCodeAt(2) < 97), Ah = (t) => t.startsWith("onUpdate:"), Vo = Object.assign, hs = Array.isArray, Hu = (t) => typeof t == "function", _i = (t) => typeof t == "string", Mh = (t) => typeof t == "symbol", kh = (t) => t !== null && typeof t == "object", Uo = (t) => {
  const e = /* @__PURE__ */ Object.create(null);
  return ((n) => e[n] || (e[n] = t(n)));
}, Rh = /-\w/g, Ih = Uo(
  (t) => t.replace(Rh, (e) => e.slice(1).toUpperCase())
), Dh = /\B([A-Z])/g, Wu = Uo(
  (t) => t.replace(Dh, "-$1").toLowerCase()
), Fh = Uo((t) => t.charAt(0).toUpperCase() + t.slice(1)), $h = (t) => {
  const e = _i(t) ? Number(t) : NaN;
  return isNaN(e) ? t : e;
}, Lh = "itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,readonly", Bh = /* @__PURE__ */ Oh(Lh);
function Yu(t) {
  return !!t || t === "";
}
/**
* @vue/runtime-dom v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ro;
const Bl = typeof window < "u" && window.trustedTypes;
if (Bl)
  try {
    ro = /* @__PURE__ */ Bl.createPolicy("vue", {
      createHTML: (t) => t
    });
  } catch {
  }
const Xu = ro ? (t) => ro.createHTML(t) : (t) => t, zh = "http://www.w3.org/2000/svg", Nh = "http://www.w3.org/1998/Math/MathML", Zt = typeof document < "u" ? document : null, zl = Zt && /* @__PURE__ */ Zt.createElement("template"), Vh = {
  insert: (t, e, n) => {
    e.insertBefore(t, n || null);
  },
  remove: (t) => {
    const e = t.parentNode;
    e && e.removeChild(t);
  },
  createElement: (t, e, n, i) => {
    const r = e === "svg" ? Zt.createElementNS(zh, t) : e === "mathml" ? Zt.createElementNS(Nh, t) : n ? Zt.createElement(t, { is: n }) : Zt.createElement(t);
    return t === "select" && i && i.multiple != null && r.setAttribute("multiple", i.multiple), r;
  },
  createText: (t) => Zt.createTextNode(t),
  createComment: (t) => Zt.createComment(t),
  setText: (t, e) => {
    t.nodeValue = e;
  },
  setElementText: (t, e) => {
    t.textContent = e;
  },
  parentNode: (t) => t.parentNode,
  nextSibling: (t) => t.nextSibling,
  querySelector: (t) => Zt.querySelector(t),
  setScopeId(t, e) {
    t.setAttribute(e, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(t, e, n, i, r, s) {
    const o = n ? n.previousSibling : e.lastChild;
    if (r && (r === s || r.nextSibling))
      for (; e.insertBefore(r.cloneNode(!0), n), !(r === s || !(r = r.nextSibling)); )
        ;
    else {
      zl.innerHTML = Xu(
        i === "svg" ? `<svg>${t}</svg>` : i === "mathml" ? `<math>${t}</math>` : t
      );
      const l = zl.content;
      if (i === "svg" || i === "mathml") {
        const a = l.firstChild;
        for (; a.firstChild; )
          l.appendChild(a.firstChild);
        l.removeChild(a);
      }
      e.insertBefore(l, n);
    }
    return [
      // first
      o ? o.nextSibling : e.firstChild,
      // last
      n ? n.previousSibling : e.lastChild
    ];
  }
}, pn = "transition", Ci = "animation", nr = Symbol("_vtc"), Ku = {
  name: String,
  type: String,
  css: {
    type: Boolean,
    default: !0
  },
  duration: [String, Number, Object],
  enterFromClass: String,
  enterActiveClass: String,
  enterToClass: String,
  appearFromClass: String,
  appearActiveClass: String,
  appearToClass: String,
  leaveFromClass: String,
  leaveActiveClass: String,
  leaveToClass: String
}, Uh = /* @__PURE__ */ Vo(
  {},
  mu,
  Ku
), jh = (t) => (t.displayName = "Transition", t.props = Uh, t), qu = /* @__PURE__ */ jh(
  (t, { slots: e }) => Ch(Pd, Hh(t), e)
), Rn = (t, e = []) => {
  hs(t) ? t.forEach((n) => n(...e)) : t && t(...e);
}, Nl = (t) => t ? hs(t) ? t.some((e) => e.length > 1) : t.length > 1 : !1;
function Hh(t) {
  const e = {};
  for (const P in t)
    P in Ku || (e[P] = t[P]);
  if (t.css === !1)
    return e;
  const {
    name: n = "v",
    type: i,
    duration: r,
    enterFromClass: s = `${n}-enter-from`,
    enterActiveClass: o = `${n}-enter-active`,
    enterToClass: l = `${n}-enter-to`,
    appearFromClass: a = s,
    appearActiveClass: c = o,
    appearToClass: u = l,
    leaveFromClass: f = `${n}-leave-from`,
    leaveActiveClass: d = `${n}-leave-active`,
    leaveToClass: h = `${n}-leave-to`
  } = t, _ = Wh(r), p = _ && _[0], m = _ && _[1], {
    onBeforeEnter: b,
    onEnter: C,
    onEnterCancelled: S,
    onLeave: x,
    onLeaveCancelled: w,
    onBeforeAppear: O = b,
    onAppear: M = C,
    onAppearCancelled: T = S
  } = e, y = (P, L, X, Q) => {
    P._enterCancelled = Q, In(P, L ? u : l), In(P, L ? c : o), X && X();
  }, D = (P, L) => {
    P._isLeaving = !1, In(P, f), In(P, h), In(P, d), L && L();
  }, A = (P) => (L, X) => {
    const Q = P ? M : C, k = () => y(L, P, X);
    Rn(Q, [L, k]), Vl(() => {
      In(L, P ? a : s), Gt(L, P ? u : l), Nl(Q) || Ul(L, i, p, k);
    });
  };
  return Vo(e, {
    onBeforeEnter(P) {
      Rn(b, [P]), Gt(P, s), Gt(P, o);
    },
    onBeforeAppear(P) {
      Rn(O, [P]), Gt(P, a), Gt(P, c);
    },
    onEnter: A(!1),
    onAppear: A(!0),
    onLeave(P, L) {
      P._isLeaving = !0;
      const X = () => D(P, L);
      Gt(P, f), P._enterCancelled ? (Gt(P, d), Wl(P)) : (Wl(P), Gt(P, d)), Vl(() => {
        P._isLeaving && (In(P, f), Gt(P, h), Nl(x) || Ul(P, i, m, X));
      }), Rn(x, [P, X]);
    },
    onEnterCancelled(P) {
      y(P, !1, void 0, !0), Rn(S, [P]);
    },
    onAppearCancelled(P) {
      y(P, !0, void 0, !0), Rn(T, [P]);
    },
    onLeaveCancelled(P) {
      D(P), Rn(w, [P]);
    }
  });
}
function Wh(t) {
  if (t == null)
    return null;
  if (kh(t))
    return [Ms(t.enter), Ms(t.leave)];
  {
    const e = Ms(t);
    return [e, e];
  }
}
function Ms(t) {
  return $h(t);
}
function Gt(t, e) {
  e.split(/\s+/).forEach((n) => n && t.classList.add(n)), (t[nr] || (t[nr] = /* @__PURE__ */ new Set())).add(e);
}
function In(t, e) {
  e.split(/\s+/).forEach((i) => i && t.classList.remove(i));
  const n = t[nr];
  n && (n.delete(e), n.size || (t[nr] = void 0));
}
function Vl(t) {
  requestAnimationFrame(() => {
    requestAnimationFrame(t);
  });
}
let Yh = 0;
function Ul(t, e, n, i) {
  const r = t._endId = ++Yh, s = () => {
    r === t._endId && i();
  };
  if (n != null)
    return setTimeout(s, n);
  const { type: o, timeout: l, propCount: a } = Xh(t, e);
  if (!o)
    return i();
  const c = o + "end";
  let u = 0;
  const f = () => {
    t.removeEventListener(c, d), s();
  }, d = (h) => {
    h.target === t && ++u >= a && f();
  };
  setTimeout(() => {
    u < a && f();
  }, l + 1), t.addEventListener(c, d);
}
function Xh(t, e) {
  const n = window.getComputedStyle(t), i = (_) => (n[_] || "").split(", "), r = i(`${pn}Delay`), s = i(`${pn}Duration`), o = jl(r, s), l = i(`${Ci}Delay`), a = i(`${Ci}Duration`), c = jl(l, a);
  let u = null, f = 0, d = 0;
  e === pn ? o > 0 && (u = pn, f = o, d = s.length) : e === Ci ? c > 0 && (u = Ci, f = c, d = a.length) : (f = Math.max(o, c), u = f > 0 ? o > c ? pn : Ci : null, d = u ? u === pn ? s.length : a.length : 0);
  const h = u === pn && /\b(?:transform|all)(?:,|$)/.test(
    i(`${pn}Property`).toString()
  );
  return {
    type: u,
    timeout: f,
    propCount: d,
    hasTransform: h
  };
}
function jl(t, e) {
  for (; t.length < e.length; )
    t = t.concat(t);
  return Math.max(...e.map((n, i) => Hl(n) + Hl(t[i])));
}
function Hl(t) {
  return t === "auto" ? 0 : Number(t.slice(0, -1).replace(",", ".")) * 1e3;
}
function Wl(t) {
  return (t ? t.ownerDocument : document).body.offsetHeight;
}
function Kh(t, e, n) {
  const i = t[nr];
  i && (e = (e ? [e, ...i] : [...i]).join(" ")), e == null ? t.removeAttribute("class") : n ? t.setAttribute("class", e) : t.className = e;
}
const Hr = Symbol("_vod"), Gu = Symbol("_vsh"), Wr = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(t, { value: e }, { transition: n }) {
    t[Hr] = t.style.display === "none" ? "" : t.style.display, n && e ? n.beforeEnter(t) : Pi(t, e);
  },
  mounted(t, { value: e }, { transition: n }) {
    n && e && n.enter(t);
  },
  updated(t, { value: e, oldValue: n }, { transition: i }) {
    !e != !n && (i ? e ? (i.beforeEnter(t), Pi(t, !0), i.enter(t)) : i.leave(t, () => {
      Pi(t, !1);
    }) : Pi(t, e));
  },
  beforeUnmount(t, { value: e }) {
    Pi(t, e);
  }
};
function Pi(t, e) {
  t.style.display = e ? t[Hr] : "none", t[Gu] = !e;
}
const qh = Symbol(""), Gh = /(?:^|;)\s*display\s*:/;
function Zh(t, e, n) {
  const i = t.style, r = _i(n);
  let s = !1;
  if (n && !r) {
    if (e)
      if (_i(e))
        for (const o of e.split(";")) {
          const l = o.slice(0, o.indexOf(":")).trim();
          n[l] == null && Ar(i, l, "");
        }
      else
        for (const o in e)
          n[o] == null && Ar(i, o, "");
    for (const o in n)
      o === "display" && (s = !0), Ar(i, o, n[o]);
  } else if (r) {
    if (e !== n) {
      const o = i[qh];
      o && (n += ";" + o), i.cssText = n, s = Gh.test(n);
    }
  } else e && t.removeAttribute("style");
  Hr in t && (t[Hr] = s ? i.display : "", t[Gu] && (i.display = "none"));
}
const Yl = /\s*!important$/;
function Ar(t, e, n) {
  if (hs(n))
    n.forEach((i) => Ar(t, e, i));
  else if (n == null && (n = ""), e.startsWith("--"))
    t.setProperty(e, n);
  else {
    const i = Jh(t, e);
    Yl.test(n) ? t.setProperty(
      Wu(i),
      n.replace(Yl, ""),
      "important"
    ) : t[i] = n;
  }
}
const Xl = ["Webkit", "Moz", "ms"], ks = {};
function Jh(t, e) {
  const n = ks[e];
  if (n)
    return n;
  let i = an(e);
  if (i !== "filter" && i in t)
    return ks[e] = i;
  i = Fh(i);
  for (let r = 0; r < Xl.length; r++) {
    const s = Xl[r] + i;
    if (s in t)
      return ks[e] = s;
  }
  return e;
}
const Kl = "http://www.w3.org/1999/xlink";
function ql(t, e, n, i, r, s = Bh(e)) {
  i && e.startsWith("xlink:") ? n == null ? t.removeAttributeNS(Kl, e.slice(6, e.length)) : t.setAttributeNS(Kl, e, n) : n == null || s && !Yu(n) ? t.removeAttribute(e) : t.setAttribute(
    e,
    s ? "" : Mh(n) ? String(n) : n
  );
}
function Gl(t, e, n, i, r) {
  if (e === "innerHTML" || e === "textContent") {
    n != null && (t[e] = e === "innerHTML" ? Xu(n) : n);
    return;
  }
  const s = t.tagName;
  if (e === "value" && s !== "PROGRESS" && // custom elements may use _value internally
  !s.includes("-")) {
    const l = s === "OPTION" ? t.getAttribute("value") || "" : t.value, a = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      t.type === "checkbox" ? "on" : ""
    ) : String(n);
    (l !== a || !("_value" in t)) && (t.value = a), n == null && t.removeAttribute(e), t._value = n;
    return;
  }
  let o = !1;
  if (n === "" || n == null) {
    const l = typeof t[e];
    l === "boolean" ? n = Yu(n) : n == null && l === "string" ? (n = "", o = !0) : l === "number" && (n = 0, o = !0);
  }
  try {
    t[e] = n;
  } catch {
  }
  o && t.removeAttribute(r || e);
}
function Qh(t, e, n, i) {
  t.addEventListener(e, n, i);
}
function ep(t, e, n, i) {
  t.removeEventListener(e, n, i);
}
const Zl = Symbol("_vei");
function tp(t, e, n, i, r = null) {
  const s = t[Zl] || (t[Zl] = {}), o = s[e];
  if (i && o)
    o.value = i;
  else {
    const [l, a] = np(e);
    if (i) {
      const c = s[e] = sp(
        i,
        r
      );
      Qh(t, l, c, a);
    } else o && (ep(t, l, o, a), s[e] = void 0);
  }
}
const Jl = /(?:Once|Passive|Capture)$/;
function np(t) {
  let e;
  if (Jl.test(t)) {
    e = {};
    let i;
    for (; i = t.match(Jl); )
      t = t.slice(0, t.length - i[0].length), e[i[0].toLowerCase()] = !0;
  }
  return [t[2] === ":" ? t.slice(3) : Wu(t.slice(2)), e];
}
let Rs = 0;
const ip = /* @__PURE__ */ Promise.resolve(), rp = () => Rs || (ip.then(() => Rs = 0), Rs = Date.now());
function sp(t, e) {
  const n = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= n.attached)
      return;
    Mt(
      op(i, n.value),
      e,
      5,
      [i]
    );
  };
  return n.value = t, n.attached = rp(), n;
}
function op(t, e) {
  if (hs(e)) {
    const n = t.stopImmediatePropagation;
    return t.stopImmediatePropagation = () => {
      n.call(t), t._stopped = !0;
    }, e.map(
      (i) => (r) => !r._stopped && i && i(r)
    );
  } else
    return e;
}
const Ql = (t) => t.charCodeAt(0) === 111 && t.charCodeAt(1) === 110 && // lowercase letter
t.charCodeAt(2) > 96 && t.charCodeAt(2) < 123, lp = (t, e, n, i, r, s) => {
  const o = r === "svg";
  e === "class" ? Kh(t, i, o) : e === "style" ? Zh(t, n, i) : Eh(e) ? Ah(e) || tp(t, e, n, i, s) : (e[0] === "." ? (e = e.slice(1), !0) : e[0] === "^" ? (e = e.slice(1), !1) : ap(t, e, i, o)) ? (Gl(t, e, i), !t.tagName.includes("-") && (e === "value" || e === "checked" || e === "selected") && ql(t, e, i, o, s, e !== "value")) : /* #11081 force set props for possible async custom element */ t._isVueCE && (/[A-Z]/.test(e) || !_i(i)) ? Gl(t, Ih(e), i, s, e) : (e === "true-value" ? t._trueValue = i : e === "false-value" && (t._falseValue = i), ql(t, e, i, o));
};
function ap(t, e, n, i) {
  if (i)
    return !!(e === "innerHTML" || e === "textContent" || e in t && Ql(e) && Hu(n));
  if (e === "spellcheck" || e === "draggable" || e === "translate" || e === "autocorrect" || e === "form" || e === "list" && t.tagName === "INPUT" || e === "type" && t.tagName === "TEXTAREA")
    return !1;
  if (e === "width" || e === "height") {
    const r = t.tagName;
    if (r === "IMG" || r === "VIDEO" || r === "CANVAS" || r === "SOURCE")
      return !1;
  }
  return Ql(e) && _i(n) ? !1 : e in t;
}
const up = ["ctrl", "shift", "alt", "meta"], cp = {
  stop: (t) => t.stopPropagation(),
  prevent: (t) => t.preventDefault(),
  self: (t) => t.target !== t.currentTarget,
  ctrl: (t) => !t.ctrlKey,
  shift: (t) => !t.shiftKey,
  alt: (t) => !t.altKey,
  meta: (t) => !t.metaKey,
  left: (t) => "button" in t && t.button !== 0,
  middle: (t) => "button" in t && t.button !== 1,
  right: (t) => "button" in t && t.button !== 2,
  exact: (t, e) => up.some((n) => t[`${n}Key`] && !e.includes(n))
}, ea = (t, e) => {
  const n = t._withMods || (t._withMods = {}), i = e.join(".");
  return n[i] || (n[i] = ((r, ...s) => {
    for (let o = 0; o < e.length; o++) {
      const l = cp[e[o]];
      if (l && l(r, e)) return;
    }
    return t(r, ...s);
  }));
}, fp = /* @__PURE__ */ Vo({ patchProp: lp }, Vh);
let ta;
function dp() {
  return ta || (ta = Qd(fp));
}
const jo = ((...t) => {
  const e = dp().createApp(...t), { mount: n } = e;
  return e.mount = (i) => {
    const r = pp(i);
    if (!r) return;
    const s = e._component;
    !Hu(s) && !s.render && !s.template && (s.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
    const o = n(r, !1, hp(r));
    return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), o;
  }, e;
});
function hp(t) {
  if (t instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && t instanceof MathMLElement)
    return "mathml";
}
function pp(t) {
  return _i(t) ? document.querySelector(t) : t;
}
function _p() {
}
const Xt = Object.assign, Ho = typeof window < "u", Wo = (t) => t !== null && typeof t == "object", un = (t) => t != null, Yr = (t) => typeof t == "function", Zu = (t) => Wo(t) && Yr(t.then) && Yr(t.catch), Ju = (t) => typeof t == "number" || /^\d+(\.\d+)?$/.test(t), gp = () => Ho ? /ios|iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase()) : !1;
function na(t, e) {
  const n = e.split(".");
  let i = t;
  return n.forEach((r) => {
    var s;
    i = Wo(i) && (s = i[r]) != null ? s : "";
  }), i;
}
function Mi(t, e, n) {
  return e.reduce(
    (i, r) => ((!n || t[r] !== void 0) && (i[r] = t[r]), i),
    {}
  );
}
const Qu = (t) => Array.isArray(t) ? t : [t], Un = null, Oe = [Number, String], ye = {
  type: Boolean,
  default: !0
}, ki = (t) => ({
  type: t,
  required: !0
}), ec = () => ({
  type: Array,
  default: () => []
}), rn = (t) => ({
  type: Oe,
  default: t
}), Ge = (t) => ({
  type: String,
  default: t
});
var _r = typeof window < "u";
function so(t) {
  return _r ? requestAnimationFrame(t) : -1;
}
function wr(t) {
  so(() => so(t));
}
var mp = (t) => t === window, ia = (t, e) => ({
  top: 0,
  left: 0,
  right: t,
  bottom: e,
  width: t,
  height: e
}), tc = (t) => {
  const e = Wt(t);
  if (mp(e)) {
    const n = e.innerWidth, i = e.innerHeight;
    return ia(n, i);
  }
  return e != null && e.getBoundingClientRect ? e.getBoundingClientRect() : ia(0, 0);
};
function vp(t) {
  const e = wn(t, null);
  if (e) {
    const n = qn(), { link: i, unlink: r, internalChildren: s } = e;
    i(n), us(() => r(n));
    const o = Se(() => s.indexOf(n));
    return {
      parent: e,
      index: o
    };
  }
  return {
    parent: null,
    index: q(-1)
  };
}
function yp(t) {
  const e = [], n = (i) => {
    Array.isArray(i) && i.forEach((r) => {
      var s;
      er(r) && (e.push(r), (s = r.component) != null && s.subTree && (e.push(r.component.subTree), n(r.component.subTree.children)), r.children && n(r.children));
    });
  };
  return n(t), e;
}
var ra = (t, e) => {
  const n = t.indexOf(e);
  return n === -1 ? t.findIndex(
    (i) => e.key !== void 0 && e.key !== null && i.type === e.type && i.key === e.key
  ) : n;
};
function bp(t, e, n) {
  const i = yp(t.subTree.children);
  n.sort(
    (s, o) => ra(i, s.vnode) - ra(i, o.vnode)
  );
  const r = n.map((s) => s.proxy);
  e.sort((s, o) => {
    const l = r.indexOf(s), a = r.indexOf(o);
    return l - a;
  });
}
function xp(t) {
  const e = Ct([]), n = Ct([]), i = qn();
  return {
    children: e,
    linkChildren: (s) => {
      $o(
        t,
        Object.assign(
          {
            link: (a) => {
              a.proxy && (n.push(a), e.push(a.proxy), bp(i, e, n));
            },
            unlink: (a) => {
              const c = n.indexOf(a);
              e.splice(c, 1), n.splice(c, 1);
            },
            children: e,
            internalChildren: n
          },
          s
        )
      );
    }
  };
}
function nc(t) {
  let e;
  kt(() => {
    t(), Pt(() => {
      e = !0;
    });
  }), ls(() => {
    e && t();
  });
}
function ps(t, e, n = {}) {
  if (!_r)
    return;
  const { target: i = window, passive: r = !1, capture: s = !1 } = n;
  let o = !1, l;
  const a = (f) => {
    if (o)
      return;
    const d = Wt(f);
    d && !l && (d.addEventListener(t, e, {
      capture: s,
      passive: r
    }), l = !0);
  }, c = (f) => {
    if (o)
      return;
    const d = Wt(f);
    d && l && (d.removeEventListener(t, e, s), l = !1);
  };
  us(() => c(i)), hr(() => c(i)), nc(() => a(i));
  let u;
  return $e(i) && (u = ge(i, (f, d) => {
    c(d), a(f);
  })), () => {
    u == null || u(), c(i), o = !0;
  };
}
var Tr, Is;
function wp() {
  if (!Tr && (Tr = q(0), Is = q(0), _r)) {
    const t = () => {
      Tr.value = window.innerWidth, Is.value = window.innerHeight;
    };
    t(), window.addEventListener("resize", t, { passive: !0 }), window.addEventListener("orientationchange", t, { passive: !0 });
  }
  return { width: Tr, height: Is };
}
var Tp = /scroll|auto|overlay/i, Sp = _r ? window : void 0;
function Cp(t) {
  return t.tagName !== "HTML" && t.tagName !== "BODY" && t.nodeType === 1;
}
function Pp(t, e = Sp) {
  let n = t;
  for (; n && n !== e && Cp(n); ) {
    const { overflowY: i } = window.getComputedStyle(n);
    if (Tp.test(i))
      return n;
    n = n.parentNode;
  }
  return e;
}
var Sr;
function Op() {
  if (!Sr && (Sr = q("visible"), _r)) {
    const t = () => {
      Sr.value = document.hidden ? "hidden" : "visible";
    };
    t(), window.addEventListener("visibilitychange", t);
  }
  return Sr;
}
var Ep = Symbol("van-field");
function ic(t) {
  const e = wn(Ep, null);
  e && !e.customValue.value && (e.customValue.value = t, ge(t, () => {
    e.resetValidation(), e.validateWithTrigger("onChange");
  }));
}
gp();
const Ap = (t) => t.stopPropagation();
function ui(t, e) {
  (typeof t.cancelable != "boolean" || t.cancelable) && t.preventDefault(), e && Ap(t);
}
function sa(t) {
  const e = Wt(t);
  if (!e)
    return !1;
  const n = window.getComputedStyle(e), i = n.display === "none", r = e.offsetParent === null && n.position !== "fixed";
  return i || r;
}
const { width: rc, height: sc } = wp();
function Xe(t) {
  if (un(t))
    return Ju(t) ? `${t}px` : String(t);
}
function Yo(t) {
  if (un(t)) {
    if (Array.isArray(t))
      return {
        width: Xe(t[0]),
        height: Xe(t[1])
      };
    const e = Xe(t);
    return {
      width: e,
      height: e
    };
  }
}
function Mp(t) {
  const e = {};
  return t !== void 0 && (e.zIndex = +t), e;
}
const kp = /-(\w)/g, oc = (t) => t.replace(kp, (e, n) => n.toUpperCase()), zt = (t, e, n) => Math.min(Math.max(t, e), n), { hasOwnProperty: Rp } = Object.prototype;
function Ip(t, e, n) {
  const i = e[n];
  un(i) && (!Rp.call(t, n) || !Wo(i) ? t[n] = i : t[n] = lc(Object(t[n]), i));
}
function lc(t, e) {
  return Object.keys(e).forEach((n) => {
    Ip(t, e, n);
  }), t;
}
var Dp = {
  name: "姓名",
  tel: "电话",
  save: "保存",
  clear: "清空",
  cancel: "取消",
  confirm: "确认",
  delete: "删除",
  loading: "加载中...",
  noCoupon: "暂无优惠券",
  nameEmpty: "请填写姓名",
  addContact: "添加联系人",
  telInvalid: "请填写正确的电话",
  vanCalendar: {
    end: "结束",
    start: "开始",
    title: "日期选择",
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    monthTitle: (t, e) => `${t}年${e}月`,
    rangePrompt: (t) => `最多选择 ${t} 天`
  },
  vanCascader: {
    select: "请选择"
  },
  vanPagination: {
    prev: "上一页",
    next: "下一页"
  },
  vanPullRefresh: {
    pulling: "下拉即可刷新...",
    loosing: "释放即可刷新..."
  },
  vanSubmitBar: {
    label: "合计:"
  },
  vanCoupon: {
    unlimited: "无门槛",
    discount: (t) => `${t}折`,
    condition: (t) => `满${t}元可用`
  },
  vanCouponCell: {
    title: "优惠券",
    count: (t) => `${t}张可用`
  },
  vanCouponList: {
    exchange: "兑换",
    close: "不使用",
    enable: "可用",
    disabled: "不可用",
    placeholder: "输入优惠码"
  },
  vanAddressEdit: {
    area: "地区",
    areaEmpty: "请选择地区",
    addressEmpty: "请填写详细地址",
    addressDetail: "详细地址",
    defaultAddress: "设为默认收货地址"
  },
  vanAddressList: {
    add: "新增地址"
  }
};
const oa = q("zh-CN"), la = Ct({
  "zh-CN": Dp
}), Fp = {
  messages() {
    return la[oa.value];
  },
  use(t, e) {
    oa.value = t, this.add({ [t]: e });
  },
  add(t = {}) {
    lc(la, t);
  }
};
var $p = Fp;
function Lp(t) {
  const e = oc(t) + ".";
  return (n, ...i) => {
    const r = $p.messages(), s = na(r, e + n) || na(r, n);
    return Yr(s) ? s(...i) : s;
  };
}
function oo(t, e) {
  return e ? typeof e == "string" ? ` ${t}--${e}` : Array.isArray(e) ? e.reduce(
    (n, i) => n + oo(t, i),
    ""
  ) : Object.keys(e).reduce(
    (n, i) => n + (e[i] ? oo(t, i) : ""),
    ""
  ) : "";
}
function Bp(t) {
  return (e, n) => (e && typeof e != "string" && (n = e, e = ""), e = e ? `${t}__${e}` : t, `${e}${oo(e, n)}`);
}
function vt(t) {
  const e = `van-${t}`;
  return [
    e,
    Bp(e),
    Lp(e)
  ];
}
const ac = "van-haptics-feedback", zp = 500, aa = 5;
function Xo(t, {
  args: e = [],
  done: n,
  canceled: i,
  error: r
}) {
  if (t) {
    const s = t.apply(null, e);
    Zu(s) ? s.then((o) => {
      o ? n() : i && i();
    }).catch(r || _p) : s ? n() : i && i();
  } else
    n();
}
function It(t) {
  return t.install = (e) => {
    const { name: n } = t;
    n && (e.component(n, t), e.component(oc(`-${n}`), t));
  }, t;
}
const uc = Symbol();
function Np(t) {
  const e = wn(uc, null);
  e && ge(e, (n) => {
    n && t();
  });
}
function Gn(t) {
  const e = qn();
  e && Xt(e.proxy, t);
}
const [Vp, ua] = vt("badge"), Up = {
  dot: Boolean,
  max: Oe,
  tag: Ge("div"),
  color: String,
  offset: Array,
  content: Oe,
  showZero: ye,
  position: Ge("top-right")
};
var jp = /* @__PURE__ */ mt({
  name: Vp,
  props: Up,
  setup(t, {
    slots: e
  }) {
    const n = () => {
      if (e.content)
        return !0;
      const {
        content: l,
        showZero: a
      } = t;
      return un(l) && l !== "" && (a || l !== 0 && l !== "0");
    }, i = () => {
      const {
        dot: l,
        max: a,
        content: c
      } = t;
      if (!l && n())
        return e.content ? e.content() : un(a) && Ju(c) && +c > +a ? `${a}+` : c;
    }, r = (l) => l.startsWith("-") ? l.replace("-", "") : `-${l}`, s = Se(() => {
      const l = {
        background: t.color
      };
      if (t.offset) {
        const [a, c] = t.offset, {
          position: u
        } = t, [f, d] = u.split("-");
        e.default ? (typeof c == "number" ? l[f] = Xe(f === "top" ? c : -c) : l[f] = f === "top" ? Xe(c) : r(c), typeof a == "number" ? l[d] = Xe(d === "left" ? a : -a) : l[d] = d === "left" ? Xe(a) : r(a)) : (l.marginTop = Xe(c), l.marginLeft = Xe(a));
      }
      return l;
    }), o = () => {
      if (n() || t.dot)
        return z("div", {
          class: ua([t.position, {
            dot: t.dot,
            fixed: !!e.default
          }]),
          style: s.value
        }, [i()]);
    };
    return () => {
      if (e.default) {
        const {
          tag: l
        } = t;
        return z(l, {
          class: ua("wrapper")
        }, {
          default: () => [e.default(), o()]
        });
      }
      return o();
    };
  }
});
const Hp = It(jp);
let Wp = 2e3;
const Yp = () => ++Wp, [Xp] = vt("config-provider"), Kp = Symbol(Xp), [qp, ca] = vt("icon"), Gp = (t) => t == null ? void 0 : t.includes("/"), Zp = {
  dot: Boolean,
  tag: Ge("i"),
  name: String,
  size: Oe,
  badge: Oe,
  color: String,
  badgeProps: Object,
  classPrefix: String
};
var Jp = /* @__PURE__ */ mt({
  name: qp,
  props: Zp,
  setup(t, {
    slots: e
  }) {
    const n = wn(Kp, null), i = Se(() => t.classPrefix || (n == null ? void 0 : n.iconPrefix) || ca());
    return () => {
      const {
        tag: r,
        dot: s,
        name: o,
        size: l,
        badge: a,
        color: c
      } = t, u = Gp(o);
      return z(Hp, Ot({
        dot: s,
        tag: r,
        class: [i.value, u ? "" : `${i.value}-${o}`],
        style: {
          color: c,
          fontSize: Xe(l)
        },
        content: a
      }, t.badgeProps), {
        default: () => {
          var f;
          return [(f = e.default) == null ? void 0 : f.call(e), u && z("img", {
            class: ca("image"),
            src: o
          }, null)];
        }
      });
    };
  }
});
const jn = It(Jp), [Qp, Hi] = vt("loading"), e_ = Array(12).fill(null).map((t, e) => z("i", {
  class: Hi("line", String(e + 1))
}, null)), t_ = z("svg", {
  class: Hi("circular"),
  viewBox: "25 25 50 50"
}, [z("circle", {
  cx: "50",
  cy: "50",
  r: "20",
  fill: "none"
}, null)]), n_ = {
  size: Oe,
  type: Ge("circular"),
  color: String,
  vertical: Boolean,
  textSize: Oe,
  textColor: String
};
var i_ = /* @__PURE__ */ mt({
  name: Qp,
  props: n_,
  setup(t, {
    slots: e
  }) {
    const n = Se(() => Xt({
      color: t.color
    }, Yo(t.size))), i = () => {
      const s = t.type === "spinner" ? e_ : t_;
      return z("span", {
        class: Hi("spinner", t.type),
        style: n.value
      }, [e.icon ? e.icon() : s]);
    }, r = () => {
      var s;
      if (e.default)
        return z("span", {
          class: Hi("text"),
          style: {
            fontSize: Xe(t.textSize),
            color: (s = t.textColor) != null ? s : t.color
          }
        }, [e.default()]);
    };
    return () => {
      const {
        type: s,
        vertical: o
      } = t;
      return z("div", {
        class: Hi([s, {
          vertical: o
        }]),
        "aria-live": "polite",
        "aria-busy": !0
      }, [i(), r()]);
    };
  }
});
const Ko = It(i_), r_ = {
  // whether to show popup
  show: Boolean,
  // z-index
  zIndex: Oe,
  // whether to show overlay
  overlay: ye,
  // transition duration
  duration: Oe,
  // teleport
  teleport: [String, Object],
  // prevent body scroll
  lockScroll: ye,
  // whether to lazy render
  lazyRender: ye,
  // callback function before close
  beforeClose: Function,
  // overlay props
  overlayProps: Object,
  // overlay custom style
  overlayStyle: Object,
  // overlay custom class name
  overlayClass: Un,
  // Initial rendering animation
  transitionAppear: Boolean,
  // whether to close popup when overlay is clicked
  closeOnClickOverlay: ye
};
function s_(t, e) {
  return t > e ? "horizontal" : e > t ? "vertical" : "";
}
function qo() {
  const t = q(0), e = q(0), n = q(0), i = q(0), r = q(0), s = q(0), o = q(""), l = q(!0), a = () => o.value === "vertical", c = () => o.value === "horizontal", u = () => {
    n.value = 0, i.value = 0, r.value = 0, s.value = 0, o.value = "", l.value = !0;
  };
  return {
    move: (h) => {
      const _ = h.touches[0];
      n.value = (_.clientX < 0 ? 0 : _.clientX) - t.value, i.value = _.clientY - e.value, r.value = Math.abs(n.value), s.value = Math.abs(i.value);
      const p = 10;
      (!o.value || r.value < p && s.value < p) && (o.value = s_(r.value, s.value)), l.value && (r.value > aa || s.value > aa) && (l.value = !1);
    },
    start: (h) => {
      u(), t.value = h.touches[0].clientX, e.value = h.touches[0].clientY;
    },
    reset: u,
    startX: t,
    startY: e,
    deltaX: n,
    deltaY: i,
    offsetX: r,
    offsetY: s,
    direction: o,
    isVertical: a,
    isHorizontal: c,
    isTap: l
  };
}
let Oi = 0;
const fa = "van-overflow-hidden";
function o_(t, e) {
  const n = qo(), i = "01", r = "10", s = (u) => {
    n.move(u);
    const f = n.deltaY.value > 0 ? r : i, d = Pp(
      u.target,
      t.value
    ), { scrollHeight: h, offsetHeight: _, scrollTop: p } = d;
    let m = "11";
    p === 0 ? m = _ >= h ? "00" : "01" : p + _ >= h && (m = "10"), m !== "11" && n.isVertical() && !(parseInt(m, 2) & parseInt(f, 2)) && ui(u, !0);
  }, o = () => {
    document.addEventListener("touchstart", n.start), document.addEventListener("touchmove", s, { passive: !1 }), Oi || document.body.classList.add(fa), Oi++;
  }, l = () => {
    Oi && (document.removeEventListener("touchstart", n.start), document.removeEventListener("touchmove", s), Oi--, Oi || document.body.classList.remove(fa));
  }, a = () => e() && o(), c = () => e() && l();
  nc(a), hr(c), Rt(c), ge(e, (u) => {
    u ? o() : l();
  });
}
function cc(t) {
  const e = q(!1);
  return ge(
    t,
    (n) => {
      n && (e.value = n);
    },
    { immediate: !0 }
  ), (n) => () => e.value ? n() : null;
}
const da = () => {
  var t;
  const { scopeId: e } = ((t = qn()) == null ? void 0 : t.vnode) || {};
  return e ? { [e]: "" } : null;
}, [l_, a_] = vt("overlay"), u_ = {
  show: Boolean,
  zIndex: Oe,
  duration: Oe,
  className: Un,
  lockScroll: ye,
  lazyRender: ye,
  customStyle: Object,
  teleport: [String, Object]
};
var c_ = /* @__PURE__ */ mt({
  name: l_,
  inheritAttrs: !1,
  props: u_,
  setup(t, {
    attrs: e,
    slots: n
  }) {
    const i = q(), r = cc(() => t.show || !t.lazyRender), s = (l) => {
      t.lockScroll && ui(l, !0);
    }, o = r(() => {
      var l;
      const a = Xt(Mp(t.zIndex), t.customStyle);
      return un(t.duration) && (a.animationDuration = `${t.duration}s`), Zi(z("div", Ot({
        ref: i,
        style: a,
        class: [a_(), t.className]
      }, e), [(l = n.default) == null ? void 0 : l.call(n)]), [[Wr, t.show]]);
    });
    return ps("touchmove", s, {
      target: i
    }), () => {
      const l = z(qu, {
        name: "van-fade",
        appear: !0
      }, {
        default: o
      });
      return t.teleport ? z(Fo, {
        to: t.teleport
      }, {
        default: () => [l]
      }) : l;
    };
  }
});
const f_ = It(c_), d_ = Xt({}, r_, {
  round: Boolean,
  position: Ge("center"),
  closeIcon: Ge("cross"),
  closeable: Boolean,
  transition: String,
  iconPrefix: String,
  closeOnPopstate: Boolean,
  closeIconPosition: Ge("top-right"),
  destroyOnClose: Boolean,
  safeAreaInsetTop: Boolean,
  safeAreaInsetBottom: Boolean
}), [h_, ha] = vt("popup");
var p_ = /* @__PURE__ */ mt({
  name: h_,
  inheritAttrs: !1,
  props: d_,
  emits: ["open", "close", "opened", "closed", "keydown", "update:show", "clickOverlay", "clickCloseIcon"],
  setup(t, {
    emit: e,
    attrs: n,
    slots: i
  }) {
    let r, s;
    const o = q(), l = q(), a = cc(() => t.show || !t.lazyRender), c = Se(() => {
      const O = {
        zIndex: o.value
      };
      if (un(t.duration)) {
        const M = t.position === "center" ? "animationDuration" : "transitionDuration";
        O[M] = `${t.duration}s`;
      }
      return O;
    }), u = () => {
      r || (r = !0, o.value = t.zIndex !== void 0 ? +t.zIndex : Yp(), e("open"));
    }, f = () => {
      r && Xo(t.beforeClose, {
        done() {
          r = !1, e("close"), e("update:show", !1);
        }
      });
    }, d = (O) => {
      e("clickOverlay", O), t.closeOnClickOverlay && f();
    }, h = () => {
      if (t.overlay) {
        const O = Xt({
          show: t.show,
          class: t.overlayClass,
          zIndex: o.value,
          duration: t.duration,
          customStyle: t.overlayStyle,
          role: t.closeOnClickOverlay ? "button" : void 0,
          tabindex: t.closeOnClickOverlay ? 0 : void 0
        }, t.overlayProps);
        return z(f_, Ot(O, da(), {
          onClick: d
        }), {
          default: i["overlay-content"]
        });
      }
    }, _ = (O) => {
      e("clickCloseIcon", O), f();
    }, p = () => {
      if (t.closeable)
        return z(jn, {
          role: "button",
          tabindex: 0,
          name: t.closeIcon,
          class: [ha("close-icon", t.closeIconPosition), ac],
          classPrefix: t.iconPrefix,
          onClick: _
        }, null);
    };
    let m;
    const b = () => {
      m && clearTimeout(m), m = setTimeout(() => {
        e("opened");
      });
    }, C = () => e("closed"), S = (O) => e("keydown", O), x = a(() => {
      var O;
      const {
        destroyOnClose: M,
        round: T,
        position: y,
        safeAreaInsetTop: D,
        safeAreaInsetBottom: A,
        show: P
      } = t;
      if (!(!P && M))
        return Zi(z("div", Ot({
          ref: l,
          style: c.value,
          role: "dialog",
          tabindex: 0,
          class: [ha({
            round: T,
            [y]: y
          }), {
            "van-safe-area-top": D,
            "van-safe-area-bottom": A
          }],
          onKeydown: S
        }, n, da()), [(O = i.default) == null ? void 0 : O.call(i), p()]), [[Wr, P]]);
    }), w = () => {
      const {
        position: O,
        transition: M,
        transitionAppear: T
      } = t, y = O === "center" ? "van-fade" : `van-popup-slide-${O}`;
      return z(qu, {
        name: M || y,
        appear: T,
        onAfterEnter: b,
        onAfterLeave: C
      }, {
        default: x
      });
    };
    return ge(() => t.show, (O) => {
      O && !r && (u(), n.tabindex === 0 && Pt(() => {
        var M;
        (M = l.value) == null || M.focus();
      })), !O && r && (r = !1, e("close"));
    }), Gn({
      popupRef: l
    }), o_(l, () => t.show && t.lockScroll), ps("popstate", () => {
      t.closeOnPopstate && (f(), s = !1);
    }), kt(() => {
      t.show && u();
    }), ls(() => {
      s && (e("update:show", !0), s = !1);
    }), hr(() => {
      t.show && t.teleport && (f(), s = !0);
    }), $o(uc, () => t.show), () => t.teleport ? z(Fo, {
      to: t.teleport
    }, {
      default: () => [h(), w()]
    }) : z(ke, null, [h(), w()]);
  }
});
const fc = It(p_), [dc, Cr] = vt("swipe"), __ = {
  loop: ye,
  width: Oe,
  height: Oe,
  vertical: Boolean,
  autoplay: rn(0),
  duration: rn(500),
  touchable: ye,
  lazyRender: Boolean,
  initialSwipe: rn(0),
  indicatorColor: String,
  showIndicators: ye,
  stopPropagation: ye
}, hc = Symbol(dc);
var g_ = /* @__PURE__ */ mt({
  name: dc,
  props: __,
  emits: ["change", "dragStart", "dragEnd"],
  setup(t, {
    emit: e,
    slots: n
  }) {
    const i = q(), r = q(), s = Ct({
      rect: null,
      width: 0,
      height: 0,
      offset: 0,
      active: 0,
      swiping: !1
    });
    let o = !1;
    const l = qo(), {
      children: a,
      linkChildren: c
    } = xp(hc), u = Se(() => a.length), f = Se(() => s[t.vertical ? "height" : "width"]), d = Se(() => t.vertical ? l.deltaY.value : l.deltaX.value), h = Se(() => s.rect ? (t.vertical ? s.rect.height : s.rect.width) - f.value * u.value : 0), _ = Se(() => f.value ? Math.ceil(Math.abs(h.value) / f.value) : u.value), p = Se(() => u.value * f.value), m = Se(() => (s.active + u.value) % u.value), b = Se(() => {
      const H = t.vertical ? "vertical" : "horizontal";
      return l.direction.value === H;
    }), C = Se(() => {
      const H = {
        transitionDuration: `${s.swiping ? 0 : t.duration}ms`,
        transform: `translate${t.vertical ? "Y" : "X"}(${+s.offset.toFixed(2)}px)`
      };
      if (f.value) {
        const G = t.vertical ? "height" : "width", ae = t.vertical ? "width" : "height";
        H[G] = `${p.value}px`, H[ae] = t[ae] ? `${t[ae]}px` : "";
      }
      return H;
    }), S = (H) => {
      const {
        active: G
      } = s;
      return H ? t.loop ? zt(G + H, -1, u.value) : zt(G + H, 0, _.value) : G;
    }, x = (H, G = 0) => {
      let ae = H * f.value;
      t.loop || (ae = Math.min(ae, -h.value));
      let me = G - ae;
      return t.loop || (me = zt(me, h.value, 0)), me;
    }, w = ({
      pace: H = 0,
      offset: G = 0,
      emitChange: ae
    }) => {
      if (u.value <= 1)
        return;
      const {
        active: me
      } = s, xe = S(H), Et = x(xe, G);
      if (t.loop) {
        if (a[0] && Et !== h.value) {
          const hn = Et < h.value;
          a[0].setOffset(hn ? p.value : 0);
        }
        if (a[u.value - 1] && Et !== 0) {
          const hn = Et > 0;
          a[u.value - 1].setOffset(hn ? -p.value : 0);
        }
      }
      s.active = xe, s.offset = Et, ae && xe !== me && e("change", m.value);
    }, O = () => {
      s.swiping = !0, s.active <= -1 ? w({
        pace: u.value
      }) : s.active >= u.value && w({
        pace: -u.value
      });
    }, M = () => {
      O(), l.reset(), wr(() => {
        s.swiping = !1, w({
          pace: -1,
          emitChange: !0
        });
      });
    }, T = () => {
      O(), l.reset(), wr(() => {
        s.swiping = !1, w({
          pace: 1,
          emitChange: !0
        });
      });
    };
    let y;
    const D = () => clearTimeout(y), A = () => {
      D(), +t.autoplay > 0 && u.value > 1 && (y = setTimeout(() => {
        T(), A();
      }, +t.autoplay));
    }, P = (H = +t.initialSwipe) => {
      if (!i.value)
        return;
      const G = () => {
        var ae, me;
        if (!sa(i)) {
          const xe = {
            width: i.value.offsetWidth,
            height: i.value.offsetHeight
          };
          s.rect = xe, s.width = +((ae = t.width) != null ? ae : xe.width), s.height = +((me = t.height) != null ? me : xe.height);
        }
        u.value && (H = Math.min(u.value - 1, H), H === -1 && (H = u.value - 1)), s.active = H, s.swiping = !0, s.offset = x(H), a.forEach((xe) => {
          xe.setOffset(0);
        }), A();
      };
      sa(i) ? Pt().then(G) : G();
    }, L = () => P(s.active);
    let X;
    const Q = (H) => {
      !t.touchable || // avoid resetting position on multi-finger touch
      H.touches.length > 1 || (l.start(H), o = !1, X = Date.now(), D(), O());
    }, k = (H) => {
      t.touchable && s.swiping && (l.move(H), b.value && (!t.loop && (s.active === 0 && d.value > 0 || s.active === u.value - 1 && d.value < 0) || (ui(H, t.stopPropagation), w({
        offset: d.value
      }), o || (e("dragStart", {
        index: m.value
      }), o = !0))));
    }, B = () => {
      if (!t.touchable || !s.swiping)
        return;
      const H = Date.now() - X, G = d.value / H;
      if ((Math.abs(G) > 0.25 || Math.abs(d.value) > f.value / 2) && b.value) {
        const me = t.vertical ? l.offsetY.value : l.offsetX.value;
        let xe = 0;
        t.loop ? xe = me > 0 ? d.value > 0 ? -1 : 1 : 0 : xe = -Math[d.value > 0 ? "ceil" : "floor"](d.value / f.value), w({
          pace: xe,
          emitChange: !0
        });
      } else d.value && w({
        pace: 0
      });
      o = !1, s.swiping = !1, e("dragEnd", {
        index: m.value
      }), A();
    }, U = (H, G = {}) => {
      O(), l.reset(), wr(() => {
        let ae;
        t.loop && H === u.value ? ae = s.active === 0 ? 0 : H : ae = H % u.value, G.immediate ? wr(() => {
          s.swiping = !1;
        }) : s.swiping = !1, w({
          pace: ae - s.active,
          emitChange: !0
        });
      });
    }, te = (H, G) => {
      const ae = G === m.value, me = ae ? {
        backgroundColor: t.indicatorColor
      } : void 0;
      return z("i", {
        style: me,
        class: Cr("indicator", {
          active: ae
        })
      }, null);
    }, oe = () => {
      if (n.indicator)
        return n.indicator({
          active: m.value,
          total: u.value
        });
      if (t.showIndicators && u.value > 1)
        return z("div", {
          class: Cr("indicators", {
            vertical: t.vertical
          })
        }, [Array(u.value).fill("").map(te)]);
    };
    return Gn({
      prev: M,
      next: T,
      state: s,
      resize: L,
      swipeTo: U
    }), c({
      size: f,
      props: t,
      count: u,
      activeIndicator: m
    }), ge(() => t.initialSwipe, (H) => P(+H)), ge(u, () => P(s.active)), ge(() => t.autoplay, A), ge([rc, sc, () => t.width, () => t.height], L), ge(Op(), (H) => {
      H === "visible" ? A() : D();
    }), kt(P), ls(() => P(s.active)), Np(() => P(s.active)), hr(D), Rt(D), ps("touchmove", k, {
      target: r
    }), () => {
      var H;
      return z("div", {
        ref: i,
        class: Cr()
      }, [z("div", {
        ref: r,
        style: C.value,
        class: Cr("track", {
          vertical: t.vertical
        }),
        onTouchstartPassive: Q,
        onTouchend: B,
        onTouchcancel: B
      }, [(H = n.default) == null ? void 0 : H.call(n)]), oe()]);
    };
  }
});
const m_ = It(g_), [v_, y_] = vt("swipe-item");
var b_ = /* @__PURE__ */ mt({
  name: v_,
  setup(t, {
    slots: e
  }) {
    let n;
    const i = Ct({
      offset: 0,
      inited: !1,
      mounted: !1
    }), {
      parent: r,
      index: s
    } = vp(hc);
    if (!r)
      return;
    const o = Se(() => {
      const c = {}, {
        vertical: u
      } = r.props;
      return r.size.value && (c[u ? "height" : "width"] = `${r.size.value}px`), i.offset && (c.transform = `translate${u ? "Y" : "X"}(${i.offset}px)`), c;
    }), l = Se(() => {
      const {
        loop: c,
        lazyRender: u
      } = r.props;
      if (!u || n)
        return !0;
      if (!i.mounted)
        return !1;
      const f = r.activeIndicator.value, d = r.count.value - 1, h = f === 0 && c ? d : f - 1, _ = f === d && c ? 0 : f + 1;
      return n = s.value === f || s.value === h || s.value === _, n;
    }), a = (c) => {
      i.offset = c;
    };
    return kt(() => {
      Pt(() => {
        i.mounted = !0;
      });
    }), Gn({
      setOffset: a
    }), () => {
      var c;
      return z("div", {
        class: y_(),
        style: o.value
      }, [l.value ? (c = e.default) == null ? void 0 : c.call(e) : null]);
    };
  }
});
const x_ = It(b_);
function w_() {
  const t = Ct({
    show: !1
  }), e = (r) => {
    t.show = r;
  }, n = (r) => {
    Xt(t, r, { transitionAppear: !0 }), e(!0);
  }, i = () => e(!1);
  return Gn({ open: n, close: i, toggle: e }), {
    open: n,
    close: i,
    state: t,
    toggle: e
  };
}
function T_(t) {
  const e = jo(t), n = document.createElement("div");
  return document.body.appendChild(n), {
    instance: e.mount(n),
    unmount() {
      e.unmount(), document.body.removeChild(n);
    }
  };
}
const [S_, Ds] = vt("switch"), C_ = {
  size: Oe,
  loading: Boolean,
  disabled: Boolean,
  modelValue: Un,
  activeColor: String,
  inactiveColor: String,
  activeValue: {
    type: Un,
    default: !0
  },
  inactiveValue: {
    type: Un,
    default: !1
  }
};
var P_ = /* @__PURE__ */ mt({
  name: S_,
  props: C_,
  emits: ["change", "update:modelValue"],
  setup(t, {
    emit: e,
    slots: n
  }) {
    const i = () => t.modelValue === t.activeValue, r = () => {
      if (!t.disabled && !t.loading) {
        const o = i() ? t.inactiveValue : t.activeValue;
        e("update:modelValue", o), e("change", o);
      }
    }, s = () => {
      if (t.loading) {
        const o = i() ? t.activeColor : t.inactiveColor;
        return z(Ko, {
          class: Ds("loading"),
          color: o
        }, null);
      }
      if (n.node)
        return n.node();
    };
    return ic(() => t.modelValue), () => {
      var o;
      const {
        size: l,
        loading: a,
        disabled: c,
        activeColor: u,
        inactiveColor: f
      } = t, d = i(), h = {
        fontSize: Xe(l),
        backgroundColor: d ? u : f
      };
      return z("div", {
        role: "switch",
        class: Ds({
          on: d,
          loading: a,
          disabled: c
        }),
        style: h,
        tabindex: c ? void 0 : 0,
        "aria-checked": d,
        onClick: r
      }, [z("div", {
        class: Ds("node")
      }, [s()]), (o = n.background) == null ? void 0 : o.call(n)]);
    };
  }
});
const O_ = It(P_), [E_, Qn] = vt("image"), A_ = {
  src: String,
  alt: String,
  fit: String,
  position: String,
  round: Boolean,
  block: Boolean,
  width: Oe,
  height: Oe,
  radius: Oe,
  lazyLoad: Boolean,
  iconSize: Oe,
  showError: ye,
  errorIcon: Ge("photo-fail"),
  iconPrefix: String,
  showLoading: ye,
  loadingIcon: Ge("photo"),
  crossorigin: String,
  referrerpolicy: String,
  decoding: String
};
var M_ = /* @__PURE__ */ mt({
  name: E_,
  props: A_,
  emits: ["load", "error"],
  setup(t, {
    emit: e,
    slots: n
  }) {
    const i = q(!1), r = q(!0), s = q(), {
      $Lazyload: o
    } = qn().proxy, l = Se(() => {
      const m = {
        width: Xe(t.width),
        height: Xe(t.height)
      };
      return un(t.radius) && (m.overflow = "hidden", m.borderRadius = Xe(t.radius)), m;
    });
    ge(() => t.src, () => {
      i.value = !1, r.value = !0;
    });
    const a = (m) => {
      r.value && (r.value = !1, e("load", m));
    }, c = () => {
      const m = new Event("load");
      Object.defineProperty(m, "target", {
        value: s.value,
        enumerable: !0
      }), a(m);
    }, u = (m) => {
      i.value = !0, r.value = !1, e("error", m);
    }, f = (m, b, C) => C ? C() : z(jn, {
      name: m,
      size: t.iconSize,
      class: b,
      classPrefix: t.iconPrefix
    }, null), d = () => {
      if (r.value && t.showLoading)
        return z("div", {
          class: Qn("loading")
        }, [f(t.loadingIcon, Qn("loading-icon"), n.loading)]);
      if (i.value && t.showError)
        return z("div", {
          class: Qn("error")
        }, [f(t.errorIcon, Qn("error-icon"), n.error)]);
    }, h = () => {
      if (i.value || !t.src)
        return;
      const m = {
        alt: t.alt,
        class: Qn("img"),
        decoding: t.decoding,
        style: {
          objectFit: t.fit,
          objectPosition: t.position
        },
        crossorigin: t.crossorigin,
        referrerpolicy: t.referrerpolicy
      };
      return t.lazyLoad ? Zi(z("img", Ot({
        ref: s
      }, m), null), [[Ld("lazy"), t.src]]) : z("img", Ot({
        ref: s,
        src: t.src,
        onLoad: a,
        onError: u
      }, m), null);
    }, _ = ({
      el: m
    }) => {
      const b = () => {
        m === s.value && r.value && c();
      };
      s.value ? b() : Pt(b);
    }, p = ({
      el: m
    }) => {
      m === s.value && !i.value && u();
    };
    return o && Ho && (o.$on("loaded", _), o.$on("error", p), Rt(() => {
      o.$off("loaded", _), o.$off("error", p);
    })), kt(() => {
      Pt(() => {
        var m;
        (m = s.value) != null && m.complete && !t.lazyLoad && c();
      });
    }), () => {
      var m;
      return z("div", {
        class: Qn({
          round: t.round,
          block: t.block
        }),
        style: l.value
      }, [h(), d(), (m = n.default) == null ? void 0 : m.call(n)]);
    };
  }
});
const pc = It(M_), pa = (t) => Math.sqrt((t[0].clientX - t[1].clientX) ** 2 + (t[0].clientY - t[1].clientY) ** 2), k_ = (t) => ({
  x: (t[0].clientX + t[1].clientX) / 2,
  y: (t[0].clientY + t[1].clientY) / 2
}), Fs = vt("image-preview")[1], _a = 2.6, R_ = {
  src: String,
  show: Boolean,
  active: Number,
  minZoom: ki(Oe),
  maxZoom: ki(Oe),
  rootWidth: ki(Number),
  rootHeight: ki(Number),
  disableZoom: Boolean,
  doubleScale: Boolean,
  closeOnClickImage: Boolean,
  closeOnClickOverlay: Boolean,
  vertical: Boolean
};
var I_ = /* @__PURE__ */ mt({
  props: R_,
  emits: ["scale", "close", "longPress"],
  setup(t, {
    emit: e,
    slots: n
  }) {
    const i = Ct({
      scale: 1,
      moveX: 0,
      moveY: 0,
      moving: !1,
      zooming: !1,
      initializing: !1,
      imageRatio: 0
    }), r = qo(), s = q(), o = q(), l = q(!1), a = q(!1);
    let c = 0;
    const u = Se(() => {
      const {
        scale: k,
        moveX: B,
        moveY: U,
        moving: te,
        zooming: oe,
        initializing: H
      } = i, G = {
        transitionDuration: oe || te || H ? "0s" : ".3s"
      };
      return (k !== 1 || a.value) && (G.transform = `matrix(${k}, 0, 0, ${k}, ${B}, ${U})`), G;
    }), f = Se(() => {
      if (i.imageRatio) {
        const {
          rootWidth: k,
          rootHeight: B
        } = t, U = l.value ? B / i.imageRatio : k;
        return Math.max(0, (i.scale * U - k) / 2);
      }
      return 0;
    }), d = Se(() => {
      if (i.imageRatio) {
        const {
          rootWidth: k,
          rootHeight: B
        } = t, U = l.value ? B : k * i.imageRatio;
        return Math.max(0, (i.scale * U - B) / 2);
      }
      return 0;
    }), h = (k, B) => {
      var U;
      if (k = zt(k, +t.minZoom, +t.maxZoom + 1), k !== i.scale) {
        const te = k / i.scale;
        if (i.scale = k, B) {
          const oe = tc((U = s.value) == null ? void 0 : U.$el), H = {
            x: oe.width * 0.5,
            y: oe.height * 0.5
          }, G = i.moveX - (B.x - oe.left - H.x) * (te - 1), ae = i.moveY - (B.y - oe.top - H.y) * (te - 1);
          i.moveX = zt(G, -f.value, f.value), i.moveY = zt(ae, -d.value, d.value);
        } else
          i.moveX = 0, i.moveY = a.value ? c : 0;
        e("scale", {
          scale: k,
          index: t.active
        });
      }
    }, _ = () => {
      h(1);
    }, p = () => {
      const k = i.scale > 1 ? 1 : 2;
      h(k, k === 2 || a.value ? {
        x: r.startX.value,
        y: r.startY.value
      } : void 0);
    };
    let m, b, C, S, x, w, O, M, T = !1;
    const y = (k) => {
      const {
        touches: B
      } = k;
      if (m = B.length, m === 2 && t.disableZoom)
        return;
      const {
        offsetX: U
      } = r;
      r.start(k), b = i.moveX, C = i.moveY, M = Date.now(), T = !1, i.moving = m === 1 && (i.scale !== 1 || a.value), i.zooming = m === 2 && !U.value, i.zooming && (S = i.scale, x = pa(B));
    }, D = (k) => {
      const {
        touches: B
      } = k;
      if (r.move(k), i.moving) {
        const {
          deltaX: U,
          deltaY: te
        } = r, oe = U.value + b, H = te.value + C;
        if ((t.vertical ? r.isVertical() && Math.abs(H) > d.value : r.isHorizontal() && Math.abs(oe) > f.value) && !T) {
          i.moving = !1;
          return;
        }
        T = !0, ui(k, !0), i.moveX = zt(oe, -f.value, f.value), i.moveY = zt(H, -d.value, d.value);
      }
      if (i.zooming && (ui(k, !0), B.length === 2)) {
        const U = pa(B), te = S * U / x;
        w = k_(B), h(te, w);
      }
    }, A = (k) => {
      var B;
      const U = (B = o.value) == null ? void 0 : B.$el;
      if (!U) return;
      const te = U.firstElementChild, oe = k.target === U, H = te == null ? void 0 : te.contains(k.target);
      !t.closeOnClickImage && H || !t.closeOnClickOverlay && oe || e("close");
    }, P = (k) => {
      if (m > 1)
        return;
      const B = Date.now() - M, U = 250;
      r.isTap.value && (B < U ? t.doubleScale ? O ? (clearTimeout(O), O = null, p()) : O = setTimeout(() => {
        A(k), O = null;
      }, U) : A(k) : B > zp && e("longPress"));
    }, L = (k) => {
      let B = !1;
      if ((i.moving || i.zooming) && (B = !0, i.moving && b === i.moveX && C === i.moveY && (B = !1), !k.touches.length)) {
        i.zooming && (i.moveX = zt(i.moveX, -f.value, f.value), i.moveY = zt(i.moveY, -d.value, d.value), i.zooming = !1), i.moving = !1, b = 0, C = 0, S = 1, i.scale < 1 && _();
        const U = +t.maxZoom;
        i.scale > U && h(U, w);
      }
      ui(k, B), P(k), r.reset();
    }, X = () => {
      const {
        rootWidth: k,
        rootHeight: B
      } = t, U = B / k, {
        imageRatio: te
      } = i;
      l.value = i.imageRatio > U && te < _a, a.value = i.imageRatio > U && te >= _a, a.value && (c = (te * k - B) / 2, i.moveY = c, i.initializing = !0, so(() => {
        i.initializing = !1;
      })), _();
    }, Q = (k) => {
      const {
        naturalWidth: B,
        naturalHeight: U
      } = k.target;
      i.imageRatio = U / B, X();
    };
    return ge(() => t.active, _), ge(() => t.show, (k) => {
      k || _();
    }), ge(() => [t.rootWidth, t.rootHeight], X), ps("touchmove", D, {
      target: Se(() => {
        var k;
        return (k = o.value) == null ? void 0 : k.$el;
      })
    }), Gn({
      resetScale: _
    }), () => {
      const k = {
        loading: () => z(Ko, {
          type: "spinner"
        }, null)
      };
      return z(x_, {
        ref: o,
        class: Fs("swipe-item"),
        onTouchstartPassive: y,
        onTouchend: L,
        onTouchcancel: L
      }, {
        default: () => [n.image ? z("div", {
          class: Fs("image-wrap")
        }, [n.image({
          src: t.src,
          onLoad: Q,
          style: u.value
        })]) : z(pc, {
          ref: s,
          src: t.src,
          fit: "contain",
          class: Fs("image", {
            vertical: l.value
          }),
          style: u.value,
          onLoad: Q
        }, k)]
      });
    };
  }
});
const [D_, ei] = vt("image-preview"), F_ = ["show", "teleport", "transition", "overlayStyle", "closeOnPopstate"], $_ = {
  show: Boolean,
  loop: ye,
  images: ec(),
  minZoom: rn(1 / 3),
  maxZoom: rn(3),
  overlay: ye,
  vertical: Boolean,
  closeable: Boolean,
  showIndex: ye,
  className: Un,
  closeIcon: Ge("clear"),
  transition: String,
  beforeClose: Function,
  doubleScale: ye,
  overlayClass: Un,
  overlayStyle: Object,
  swipeDuration: rn(300),
  startPosition: rn(0),
  showIndicators: Boolean,
  closeOnPopstate: ye,
  closeOnClickImage: ye,
  closeOnClickOverlay: ye,
  closeIconPosition: Ge("top-right"),
  teleport: [String, Object]
};
var _c = /* @__PURE__ */ mt({
  name: D_,
  props: $_,
  emits: ["scale", "close", "closed", "change", "longPress", "update:show"],
  setup(t, {
    emit: e,
    slots: n
  }) {
    const i = q(), r = q(), s = Ct({
      active: 0,
      rootWidth: 0,
      rootHeight: 0,
      disableZoom: !1
    }), o = () => {
      if (i.value) {
        const S = tc(i.value.$el);
        s.rootWidth = S.width, s.rootHeight = S.height, i.value.resize();
      }
    }, l = (S) => e("scale", S), a = (S) => e("update:show", S), c = () => {
      Xo(t.beforeClose, {
        args: [s.active],
        done: () => a(!1)
      });
    }, u = (S) => {
      S !== s.active && (s.active = S, e("change", S));
    }, f = () => {
      if (t.showIndex)
        return z("div", {
          class: ei("index")
        }, [n.index ? n.index({
          index: s.active
        }) : `${s.active + 1} / ${t.images.length}`]);
    }, d = () => {
      if (n.cover)
        return z("div", {
          class: ei("cover")
        }, [n.cover()]);
    }, h = () => {
      s.disableZoom = !0;
    }, _ = () => {
      s.disableZoom = !1;
    }, p = () => z(m_, {
      ref: i,
      lazyRender: !0,
      loop: t.loop,
      class: ei("swipe"),
      vertical: t.vertical,
      duration: t.swipeDuration,
      initialSwipe: t.startPosition,
      showIndicators: t.showIndicators,
      indicatorColor: "white",
      onChange: u,
      onDragEnd: _,
      onDragStart: h
    }, {
      default: () => [t.images.map((S, x) => z(I_, {
        ref: (w) => {
          x === s.active && (r.value = w);
        },
        src: S,
        show: t.show,
        active: s.active,
        maxZoom: t.maxZoom,
        minZoom: t.minZoom,
        rootWidth: s.rootWidth,
        rootHeight: s.rootHeight,
        disableZoom: s.disableZoom,
        doubleScale: t.doubleScale,
        closeOnClickImage: t.closeOnClickImage,
        closeOnClickOverlay: t.closeOnClickOverlay,
        vertical: t.vertical,
        onScale: l,
        onClose: c,
        onLongPress: () => e("longPress", {
          index: x
        })
      }, {
        image: n.image
      }))]
    }), m = () => {
      if (t.closeable)
        return z(jn, {
          role: "button",
          name: t.closeIcon,
          class: [ei("close-icon", t.closeIconPosition), ac],
          onClick: c
        }, null);
    }, b = () => e("closed"), C = (S, x) => {
      var w;
      return (w = i.value) == null ? void 0 : w.swipeTo(S, x);
    };
    return Gn({
      resetScale: () => {
        var S;
        (S = r.value) == null || S.resetScale();
      },
      swipeTo: C
    }), kt(o), ge([rc, sc], o), ge(() => t.startPosition, (S) => u(+S)), ge(() => t.show, (S) => {
      const {
        images: x,
        startPosition: w
      } = t;
      S ? (u(+w), Pt(() => {
        o(), C(+w, {
          immediate: !0
        });
      })) : e("close", {
        index: s.active,
        url: x[s.active]
      });
    }), () => z(fc, Ot({
      class: [ei(), t.className],
      overlayClass: [ei("overlay"), t.overlayClass],
      onClosed: b,
      "onUpdate:show": a
    }, Mi(t, F_)), {
      default: () => [m(), p(), f(), d()]
    });
  }
});
let Mr;
const L_ = {
  loop: !0,
  images: [],
  maxZoom: 3,
  minZoom: 1 / 3,
  onScale: void 0,
  onClose: void 0,
  onChange: void 0,
  vertical: !1,
  teleport: "body",
  className: "",
  showIndex: !0,
  closeable: !1,
  closeIcon: "clear",
  transition: void 0,
  beforeClose: void 0,
  doubleScale: !0,
  overlayStyle: void 0,
  overlayClass: void 0,
  startPosition: 0,
  swipeDuration: 300,
  showIndicators: !1,
  closeOnPopstate: !0,
  closeOnClickOverlay: !0,
  closeIconPosition: "top-right"
};
function B_() {
  ({
    instance: Mr
  } = T_({
    setup() {
      const {
        state: t,
        toggle: e
      } = w_(), n = () => {
        t.images = [];
      };
      return () => z(_c, Ot(t, {
        onClosed: n,
        "onUpdate:show": e
      }), null);
    }
  }));
}
const z_ = (t, e = 0) => {
  if (Ho)
    return Mr || B_(), t = Array.isArray(t) ? {
      images: t,
      startPosition: e
    } : t, Mr.open(Xt({}, L_, t)), Mr;
};
It(_c);
const [N_, Me, V_] = vt("uploader");
function ga(t, e) {
  return new Promise((n) => {
    if (e === "file") {
      n();
      return;
    }
    const i = new FileReader();
    i.onload = (r) => {
      n(r.target.result);
    }, e === "dataUrl" ? i.readAsDataURL(t) : e === "text" && i.readAsText(t);
  });
}
function gc(t, e) {
  return Qu(t).some((n) => n.file ? Yr(e) ? e(n.file) : n.file.size > +e : !1);
}
function U_(t, e) {
  const n = [], i = [];
  return t.forEach((r) => {
    gc(r, e) ? i.push(r) : n.push(r);
  }), { valid: n, invalid: i };
}
const j_ = /\.(jpeg|jpg|gif|png|svg|webp|jfif|bmp|dpg|avif)/i, H_ = (t) => j_.test(t);
function mc(t) {
  return t.isImage ? !0 : t.file && t.file.type ? t.file.type.indexOf("image") === 0 : t.url ? H_(t.url) : typeof t.content == "string" ? t.content.indexOf("data:image") === 0 : !1;
}
var W_ = /* @__PURE__ */ mt({
  props: {
    name: Oe,
    item: ki(Object),
    index: Number,
    imageFit: String,
    lazyLoad: Boolean,
    deletable: Boolean,
    reupload: Boolean,
    previewSize: [Number, String, Array],
    beforeDelete: Function
  },
  emits: ["delete", "preview", "reupload"],
  setup(t, {
    emit: e,
    slots: n
  }) {
    const i = () => {
      const {
        status: u,
        message: f
      } = t.item;
      if (u === "uploading" || u === "failed") {
        const d = u === "failed" ? z(jn, {
          name: "close",
          class: Me("mask-icon")
        }, null) : z(Ko, {
          class: Me("loading")
        }, null), h = un(f) && f !== "";
        return z("div", {
          class: Me("mask")
        }, [d, h && z("div", {
          class: Me("mask-message")
        }, [f])]);
      }
    }, r = (u) => {
      const {
        name: f,
        item: d,
        index: h,
        beforeDelete: _
      } = t;
      u.stopPropagation(), Xo(_, {
        args: [d, {
          name: f,
          index: h
        }],
        done: () => e("delete")
      });
    }, s = () => e("preview"), o = () => e("reupload"), l = () => {
      if (t.deletable && t.item.status !== "uploading") {
        const u = n["preview-delete"];
        return z("div", {
          role: "button",
          class: Me("preview-delete", {
            shadow: !u
          }),
          tabindex: 0,
          "aria-label": V_("delete"),
          onClick: r
        }, [u ? u() : z(jn, {
          name: "cross",
          class: Me("preview-delete-icon")
        }, null)]);
      }
    }, a = () => {
      if (n["preview-cover"]) {
        const {
          index: u,
          item: f
        } = t;
        return z("div", {
          class: Me("preview-cover")
        }, [n["preview-cover"](Xt({
          index: u
        }, f))]);
      }
    }, c = () => {
      const {
        item: u,
        lazyLoad: f,
        imageFit: d,
        previewSize: h,
        reupload: _
      } = t;
      return mc(u) ? z(pc, {
        fit: d,
        src: u.objectUrl || u.content || u.url,
        class: Me("preview-image"),
        width: Array.isArray(h) ? h[0] : h,
        height: Array.isArray(h) ? h[1] : h,
        lazyLoad: f,
        onClick: _ ? o : s
      }, {
        default: a
      }) : z("div", {
        class: Me("file"),
        style: Yo(t.previewSize)
      }, [z(jn, {
        class: Me("file-icon"),
        name: "description"
      }, null), z("div", {
        class: [Me("file-name"), "van-ellipsis"]
      }, [u.file ? u.file.name : u.url]), a()]);
    };
    return () => z("div", {
      class: Me("preview")
    }, [c(), i(), l()]);
  }
});
const Y_ = {
  name: rn(""),
  accept: Ge("image/*"),
  capture: String,
  multiple: Boolean,
  disabled: Boolean,
  readonly: Boolean,
  lazyLoad: Boolean,
  maxCount: rn(1 / 0),
  imageFit: Ge("cover"),
  resultType: Ge("dataUrl"),
  uploadIcon: Ge("photograph"),
  uploadText: String,
  deletable: ye,
  reupload: Boolean,
  afterRead: Function,
  showUpload: ye,
  modelValue: ec(),
  beforeRead: Function,
  beforeDelete: Function,
  previewSize: [Number, String, Array],
  previewImage: ye,
  previewOptions: Object,
  previewFullImage: ye,
  maxSize: {
    type: [Number, String, Function],
    default: 1 / 0
  }
};
var X_ = /* @__PURE__ */ mt({
  name: N_,
  props: Y_,
  emits: ["delete", "oversize", "clickUpload", "closePreview", "clickPreview", "clickReupload", "update:modelValue"],
  setup(t, {
    emit: e,
    slots: n
  }) {
    const i = q(), r = [], s = q(-1), o = q(!1), l = (T = t.modelValue.length) => ({
      name: t.name,
      index: T
    }), a = () => {
      i.value && (i.value.value = "");
    }, c = (T) => {
      if (a(), gc(T, t.maxSize))
        if (Array.isArray(T)) {
          const y = U_(T, t.maxSize);
          if (T = y.valid, e("oversize", y.invalid, l()), !T.length)
            return;
        } else {
          e("oversize", T, l());
          return;
        }
      if (T = Ct(T), s.value > -1) {
        const y = [...t.modelValue];
        y.splice(s.value, 1, T), e("update:modelValue", y), s.value = -1;
      } else
        e("update:modelValue", [...t.modelValue, ...Qu(T)]);
      t.afterRead && t.afterRead(T, l());
    }, u = (T) => {
      const {
        maxCount: y,
        modelValue: D,
        resultType: A
      } = t;
      if (Array.isArray(T)) {
        const P = +y - D.length;
        T.length > P && (T = T.slice(0, P)), Promise.all(T.map((L) => ga(L, A))).then((L) => {
          const X = T.map((Q, k) => {
            const B = {
              file: Q,
              status: "",
              message: "",
              objectUrl: URL.createObjectURL(Q)
            };
            return L[k] && (B.content = L[k]), B;
          });
          c(X);
        });
      } else
        ga(T, A).then((P) => {
          const L = {
            file: T,
            status: "",
            message: "",
            objectUrl: URL.createObjectURL(T)
          };
          P && (L.content = P), c(L);
        });
    }, f = (T) => {
      const {
        files: y
      } = T.target;
      if (t.disabled || !y || !y.length)
        return;
      const D = y.length === 1 ? y[0] : [].slice.call(y);
      if (t.beforeRead) {
        const A = t.beforeRead(D, l());
        if (!A) {
          a();
          return;
        }
        if (Zu(A)) {
          A.then((P) => {
            u(P || D);
          }).catch(a);
          return;
        }
      }
      u(D);
    };
    let d;
    const h = () => e("closePreview"), _ = (T) => {
      if (t.previewFullImage) {
        const y = t.modelValue.filter(mc), D = y.map((A) => (A.objectUrl && !A.url && A.status !== "failed" && (A.url = A.objectUrl, r.push(A.url)), A.url)).filter(Boolean);
        d = z_(Xt({
          images: D,
          startPosition: y.indexOf(T),
          onClose: h
        }, t.previewOptions));
      }
    }, p = () => {
      d && d.close();
    }, m = (T, y) => {
      const D = t.modelValue.slice(0);
      D.splice(y, 1), e("update:modelValue", D), e("delete", T, l(y));
    }, b = (T) => {
      o.value = !0, s.value = T, Pt(() => M());
    }, C = () => {
      o.value || (s.value = -1), o.value = !1;
    }, S = (T, y) => {
      const D = ["imageFit", "deletable", "reupload", "previewSize", "beforeDelete"], A = Xt(Mi(t, D), Mi(T, D, !0));
      return z(W_, Ot({
        item: T,
        index: y,
        onClick: () => e(t.reupload ? "clickReupload" : "clickPreview", T, l(y)),
        onDelete: () => m(T, y),
        onPreview: () => _(T),
        onReupload: () => b(y)
      }, Mi(t, ["name", "lazyLoad"]), A), Mi(n, ["preview-cover", "preview-delete"]));
    }, x = () => {
      if (t.previewImage)
        return t.modelValue.map(S);
    }, w = (T) => e("clickUpload", T), O = () => {
      const T = t.modelValue.length < +t.maxCount, y = t.readonly ? null : z("input", {
        ref: i,
        type: "file",
        class: Me("input"),
        accept: t.accept,
        capture: t.capture,
        multiple: t.multiple && s.value === -1,
        disabled: t.disabled,
        onChange: f,
        onClick: C
      }, null);
      return n.default ? Zi(z("div", {
        class: Me("input-wrapper"),
        onClick: w
      }, [n.default(), y]), [[Wr, T]]) : Zi(z("div", {
        class: Me("upload", {
          readonly: t.readonly
        }),
        style: Yo(t.previewSize),
        onClick: w
      }, [z(jn, {
        name: t.uploadIcon,
        class: Me("upload-icon")
      }, null), t.uploadText && z("span", {
        class: Me("upload-text")
      }, [t.uploadText]), y]), [[Wr, t.showUpload && T]]);
    }, M = () => {
      i.value && !t.disabled && i.value.click();
    };
    return Rt(() => {
      r.forEach((T) => URL.revokeObjectURL(T));
    }), Gn({
      chooseFile: M,
      reuploadFile: b,
      closeImagePreview: p
    }), ic(() => t.modelValue), () => z("div", {
      class: Me()
    }, [z("div", {
      class: Me("wrapper", {
        disabled: t.disabled
      })
    }, [x(), O()])]);
  }
});
const K_ = It(X_), vc = 10 * 1024 * 1024, q_ = ["image/jpeg", "image/png", "image/webp"];
function G_(t) {
  return new Promise((e, n) => {
    const i = new Image();
    i.onload = () => e(i), i.onerror = () => n(new Error("图片无法读取，请换一张再试。")), i.src = t;
  });
}
async function Z_(t) {
  if (!t || t.size > vc) throw new Error("请选择 10 MB 以内的照片。");
  if (!q_.includes(t.type)) throw new Error("请选择 JPG、PNG 或 WebP 格式的照片。");
  const e = URL.createObjectURL(t);
  try {
    const n = await G_(e), i = document.createElement("canvas");
    i.width = i.height = 640;
    const r = Math.min(n.naturalWidth, n.naturalHeight);
    if (!r) throw new Error("图片尺寸无效。");
    const s = i.getContext("2d");
    if (!s) throw new Error("浏览器无法处理照片，请换一张或使用插画。");
    return s.fillStyle = "#fff", s.fillRect(0, 0, 640, 640), s.drawImage(
      n,
      (n.naturalWidth - r) / 2,
      (n.naturalHeight - r) / 2,
      r,
      r,
      0,
      0,
      640,
      640
    ), i.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(e);
  }
}
const J_ = { class: "screen photo" }, Q_ = { class: "quiz-scroll" }, eg = { class: "photo-card" }, tg = { class: "avatar" }, ng = ["src"], ig = {
  key: 1,
  src: "./assets/reveal/avatar.png",
  alt: "默认插画头像",
  class: "illustration-avatar"
}, rg = { class: "photo-controls" }, sg = { class: "upload-label" }, og = {
  key: 1,
  class: "photo-note"
}, lg = {
  key: 2,
  class: "error",
  role: "alert"
}, ag = { class: "route-footer" }, ug = ["disabled"], cg = {
  __name: "PhotoPage",
  props: { initialPhoto: String, initialEnabled: Boolean },
  emits: ["photo", "back", "next"],
  setup(t, { emit: e }) {
    const n = t, i = e, r = q(n.initialEnabled), s = q(n.initialPhoto);
    function o(h, _) {
      r.value = h, s.value = _, i("photo", h, _);
    }
    const l = q(!1), a = q("");
    let c = 0;
    function u() {
      c++, l.value = !1;
    }
    Rt(u);
    function f(h) {
      u(), a.value = "", o(h, "");
    }
    async function d(h) {
      const _ = ++c;
      l.value = !0, a.value = "";
      try {
        const p = await Z_(h.file);
        _ === c && r.value && o(!0, p);
      } catch (p) {
        _ === c && (a.value = p.message);
      } finally {
        _ === c && (l.value = !1);
      }
    }
    return (h, _) => (ce(), ve("section", J_, [
      Z("div", Q_, [
        _[6] || (_[6] = Z("img", {
          class: "status-brand",
          src: "./assets/status/brand.png",
          alt: "盛乐青年"
        }, null, -1)),
        _[7] || (_[7] = Z("div", { class: "question" }, [
          Z("h1", null, [
            Z("img", {
              class: "step-title",
              src: "./assets/reveal/photo.png",
              alt: "此时此刻的你……"
            })
          ])
        ], -1)),
        Z("div", eg, [
          _[5] || (_[5] = Z("div", {
            class: "photo-diamonds",
            "aria-hidden": "true"
          }, [
            Z("i", { "data-photo-diamond": "" }),
            Z("i", { "data-photo-diamond": "" }),
            Z("i", { "data-photo-diamond": "" })
          ], -1)),
          Z("div", tg, [
            r.value && s.value ? (ce(), ve("img", {
              key: 0,
              src: s.value,
              alt: "海报头像预览"
            }, null, 8, ng)) : (ce(), ve("img", ig))
          ]),
          Z("div", rg, [
            _[3] || (_[3] = Z("label", { id: "photo-label" }, "使用我的照片", -1)),
            z(Wt(O_), {
              "model-value": r.value,
              size: "27px",
              "active-color": "#306e46",
              "aria-labelledby": "photo-label",
              "onUpdate:modelValue": f
            }, null, 8, ["model-value"])
          ]),
          r.value ? (ce(), ve(ke, { key: 0 }, [
            z(Wt(K_), {
              accept: "image/jpeg,image/png,image/webp",
              "result-type": "file",
              "after-read": d,
              "max-size": Wt(vc),
              "preview-image": !1,
              onOversize: _[0] || (_[0] = (p) => a.value = "请选择 10 MB 以内的照片。")
            }, {
              default: Do(() => [
                Z("span", sg, Vn(l.value ? "正在读取照片…" : s.value ? "重新选照片" : "从相册选照片"), 1)
              ]),
              _: 1
            }, 8, ["max-size"]),
            _[4] || (_[4] = Z("p", { class: "photo-note" }, [
              no("JPG、PNG、WebP · 最大 10 MB"),
              Z("br"),
              no("照片只在本机处理，居中裁成方形。")
            ], -1))
          ], 64)) : (ce(), ve("p", og, "当前使用插画")),
          a.value ? (ce(), ve("p", lg, Vn(a.value), 1)) : ji("", !0)
        ])
      ]),
      Z("footer", ag, [
        Z("button", {
          class: "back",
          onClick: _[1] || (_[1] = (p) => i("back"))
        }, "上一步"),
        Z("button", {
          class: "action van-button",
          disabled: l.value || r.value && !s.value,
          onClick: _[2] || (_[2] = (p) => i("next"))
        }, "拼出我的海报", 8, ug)
      ])
    ]));
  }
};
function Jt(t) {
  if (t === void 0)
    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
  return t;
}
function yc(t, e) {
  t.prototype = Object.create(e.prototype), t.prototype.constructor = t, t.__proto__ = e;
}
/*!
 * GSAP 3.13.0
 * https://gsap.com
 *
 * @license Copyright 2008-2025, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/
var pt = {
  autoSleep: 120,
  force3D: "auto",
  nullTargetWarn: 1,
  units: {
    lineHeight: ""
  }
}, gi = {
  duration: 0.5,
  overwrite: !1,
  delay: 0
}, Go, Le, be, xt = 1e8, fe = 1 / xt, lo = Math.PI * 2, fg = lo / 4, dg = 0, bc = Math.sqrt, hg = Math.cos, pg = Math.sin, Ie = function(e) {
  return typeof e == "string";
}, Ce = function(e) {
  return typeof e == "function";
}, cn = function(e) {
  return typeof e == "number";
}, Zo = function(e) {
  return typeof e > "u";
}, Kt = function(e) {
  return typeof e == "object";
}, tt = function(e) {
  return e !== !1;
}, Jo = function() {
  return typeof window < "u";
}, Pr = function(e) {
  return Ce(e) || Ie(e);
}, xc = typeof ArrayBuffer == "function" && ArrayBuffer.isView || function() {
}, Ve = Array.isArray, ao = /(?:-?\.?\d|\.)+/gi, wc = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g, ii = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g, $s = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi, Tc = /[+-]=-?[.\d]+/, Sc = /[^,'"\[\]\s]+/gi, _g = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i, we, Nt, uo, Qo, _t = {}, Xr = {}, Cc, Pc = function(e) {
  return (Xr = mi(e, _t)) && ot;
}, el = function(e, n) {
  return console.warn("Invalid property", e, "set to", n, "Missing plugin? gsap.registerPlugin()");
}, ir = function(e, n) {
  return !n && console.warn(e);
}, Oc = function(e, n) {
  return e && (_t[e] = n) && Xr && (Xr[e] = n) || _t;
}, rr = function() {
  return 0;
}, gg = {
  suppressEvents: !0,
  isStart: !0,
  kill: !1
}, kr = {
  suppressEvents: !0,
  kill: !1
}, mg = {
  suppressEvents: !0
}, tl = {}, Tn = [], co = {}, Ec, ut = {}, Ls = {}, ma = 30, Rr = [], nl = "", il = function(e) {
  var n = e[0], i, r;
  if (Kt(n) || Ce(n) || (e = [e]), !(i = (n._gsap || {}).harness)) {
    for (r = Rr.length; r-- && !Rr[r].targetTest(n); )
      ;
    i = Rr[r];
  }
  for (r = e.length; r--; )
    e[r] && (e[r]._gsap || (e[r]._gsap = new Jc(e[r], i))) || e.splice(r, 1);
  return e;
}, Hn = function(e) {
  return e._gsap || il(wt(e))[0]._gsap;
}, Ac = function(e, n, i) {
  return (i = e[n]) && Ce(i) ? e[n]() : Zo(i) && e.getAttribute && e.getAttribute(n) || i;
}, nt = function(e, n) {
  return (e = e.split(",")).forEach(n) || e;
}, Pe = function(e) {
  return Math.round(e * 1e5) / 1e5 || 0;
}, Ae = function(e) {
  return Math.round(e * 1e7) / 1e7 || 0;
}, ci = function(e, n) {
  var i = n.charAt(0), r = parseFloat(n.substr(2));
  return e = parseFloat(e), i === "+" ? e + r : i === "-" ? e - r : i === "*" ? e * r : e / r;
}, vg = function(e, n) {
  for (var i = n.length, r = 0; e.indexOf(n[r]) < 0 && ++r < i; )
    ;
  return r < i;
}, Kr = function() {
  var e = Tn.length, n = Tn.slice(0), i, r;
  for (co = {}, Tn.length = 0, i = 0; i < e; i++)
    r = n[i], r && r._lazy && (r.render(r._lazy[0], r._lazy[1], !0)._lazy = 0);
}, rl = function(e) {
  return !!(e._initted || e._startAt || e.add);
}, Mc = function(e, n, i, r) {
  Tn.length && !Le && Kr(), e.render(n, i, !!(Le && n < 0 && rl(e))), Tn.length && !Le && Kr();
}, kc = function(e) {
  var n = parseFloat(e);
  return (n || n === 0) && (e + "").match(Sc).length < 2 ? n : Ie(e) ? e.trim() : e;
}, Rc = function(e) {
  return e;
}, gt = function(e, n) {
  for (var i in n)
    i in e || (e[i] = n[i]);
  return e;
}, yg = function(e) {
  return function(n, i) {
    for (var r in i)
      r in n || r === "duration" && e || r === "ease" || (n[r] = i[r]);
  };
}, mi = function(e, n) {
  for (var i in n)
    e[i] = n[i];
  return e;
}, va = function t(e, n) {
  for (var i in n)
    i !== "__proto__" && i !== "constructor" && i !== "prototype" && (e[i] = Kt(n[i]) ? t(e[i] || (e[i] = {}), n[i]) : n[i]);
  return e;
}, qr = function(e, n) {
  var i = {}, r;
  for (r in e)
    r in n || (i[r] = e[r]);
  return i;
}, Wi = function(e) {
  var n = e.parent || we, i = e.keyframes ? yg(Ve(e.keyframes)) : gt;
  if (tt(e.inherit))
    for (; n; )
      i(e, n.vars.defaults), n = n.parent || n._dp;
  return e;
}, bg = function(e, n) {
  for (var i = e.length, r = i === n.length; r && i-- && e[i] === n[i]; )
    ;
  return i < 0;
}, Ic = function(e, n, i, r, s) {
  var o = e[r], l;
  if (s)
    for (l = n[s]; o && o[s] > l; )
      o = o._prev;
  return o ? (n._next = o._next, o._next = n) : (n._next = e[i], e[i] = n), n._next ? n._next._prev = n : e[r] = n, n._prev = o, n.parent = n._dp = e, n;
}, _s = function(e, n, i, r) {
  i === void 0 && (i = "_first"), r === void 0 && (r = "_last");
  var s = n._prev, o = n._next;
  s ? s._next = o : e[i] === n && (e[i] = o), o ? o._prev = s : e[r] === n && (e[r] = s), n._next = n._prev = n.parent = null;
}, On = function(e, n) {
  e.parent && (!n || e.parent.autoRemoveChildren) && e.parent.remove && e.parent.remove(e), e._act = 0;
}, Wn = function(e, n) {
  if (e && (!n || n._end > e._dur || n._start < 0))
    for (var i = e; i; )
      i._dirty = 1, i = i.parent;
  return e;
}, xg = function(e) {
  for (var n = e.parent; n && n.parent; )
    n._dirty = 1, n.totalDuration(), n = n.parent;
  return e;
}, fo = function(e, n, i, r) {
  return e._startAt && (Le ? e._startAt.revert(kr) : e.vars.immediateRender && !e.vars.autoRevert || e._startAt.render(n, !0, r));
}, wg = function t(e) {
  return !e || e._ts && t(e.parent);
}, ya = function(e) {
  return e._repeat ? vi(e._tTime, e = e.duration() + e._rDelay) * e : 0;
}, vi = function(e, n) {
  var i = Math.floor(e = Ae(e / n));
  return e && i === e ? i - 1 : i;
}, Gr = function(e, n) {
  return (e - n._start) * n._ts + (n._ts >= 0 ? 0 : n._dirty ? n.totalDuration() : n._tDur);
}, gs = function(e) {
  return e._end = Ae(e._start + (e._tDur / Math.abs(e._ts || e._rts || fe) || 0));
}, ms = function(e, n) {
  var i = e._dp;
  return i && i.smoothChildTiming && e._ts && (e._start = Ae(i._time - (e._ts > 0 ? n / e._ts : ((e._dirty ? e.totalDuration() : e._tDur) - n) / -e._ts)), gs(e), i._dirty || Wn(i, e)), e;
}, Dc = function(e, n) {
  var i;
  if ((n._time || !n._dur && n._initted || n._start < e._time && (n._dur || !n.add)) && (i = Gr(e.rawTime(), n), (!n._dur || gr(0, n.totalDuration(), i) - n._tTime > fe) && n.render(i, !0)), Wn(e, n)._dp && e._initted && e._time >= e._dur && e._ts) {
    if (e._dur < e.duration())
      for (i = e; i._dp; )
        i.rawTime() >= 0 && i.totalTime(i._tTime), i = i._dp;
    e._zTime = -fe;
  }
}, jt = function(e, n, i, r) {
  return n.parent && On(n), n._start = Ae((cn(i) ? i : i || e !== we ? bt(e, i, n) : e._time) + n._delay), n._end = Ae(n._start + (n.totalDuration() / Math.abs(n.timeScale()) || 0)), Ic(e, n, "_first", "_last", e._sort ? "_start" : 0), ho(n) || (e._recent = n), r || Dc(e, n), e._ts < 0 && ms(e, e._tTime), e;
}, Fc = function(e, n) {
  return (_t.ScrollTrigger || el("scrollTrigger", n)) && _t.ScrollTrigger.create(n, e);
}, $c = function(e, n, i, r, s) {
  if (ol(e, n, s), !e._initted)
    return 1;
  if (!i && e._pt && !Le && (e._dur && e.vars.lazy !== !1 || !e._dur && e.vars.lazy) && Ec !== ct.frame)
    return Tn.push(e), e._lazy = [s, r], 1;
}, Tg = function t(e) {
  var n = e.parent;
  return n && n._ts && n._initted && !n._lock && (n.rawTime() < 0 || t(n));
}, ho = function(e) {
  var n = e.data;
  return n === "isFromStart" || n === "isStart";
}, Sg = function(e, n, i, r) {
  var s = e.ratio, o = n < 0 || !n && (!e._start && Tg(e) && !(!e._initted && ho(e)) || (e._ts < 0 || e._dp._ts < 0) && !ho(e)) ? 0 : 1, l = e._rDelay, a = 0, c, u, f;
  if (l && e._repeat && (a = gr(0, e._tDur, n), u = vi(a, l), e._yoyo && u & 1 && (o = 1 - o), u !== vi(e._tTime, l) && (s = 1 - o, e.vars.repeatRefresh && e._initted && e.invalidate())), o !== s || Le || r || e._zTime === fe || !n && e._zTime) {
    if (!e._initted && $c(e, n, r, i, a))
      return;
    for (f = e._zTime, e._zTime = n || (i ? fe : 0), i || (i = n && !f), e.ratio = o, e._from && (o = 1 - o), e._time = 0, e._tTime = a, c = e._pt; c; )
      c.r(o, c.d), c = c._next;
    n < 0 && fo(e, n, i, !0), e._onUpdate && !i && ht(e, "onUpdate"), a && e._repeat && !i && e.parent && ht(e, "onRepeat"), (n >= e._tDur || n < 0) && e.ratio === o && (o && On(e, 1), !i && !Le && (ht(e, o ? "onComplete" : "onReverseComplete", !0), e._prom && e._prom()));
  } else e._zTime || (e._zTime = n);
}, Cg = function(e, n, i) {
  var r;
  if (i > n)
    for (r = e._first; r && r._start <= i; ) {
      if (r.data === "isPause" && r._start > n)
        return r;
      r = r._next;
    }
  else
    for (r = e._last; r && r._start >= i; ) {
      if (r.data === "isPause" && r._start < n)
        return r;
      r = r._prev;
    }
}, yi = function(e, n, i, r) {
  var s = e._repeat, o = Ae(n) || 0, l = e._tTime / e._tDur;
  return l && !r && (e._time *= o / e._dur), e._dur = o, e._tDur = s ? s < 0 ? 1e10 : Ae(o * (s + 1) + e._rDelay * s) : o, l > 0 && !r && ms(e, e._tTime = e._tDur * l), e.parent && gs(e), i || Wn(e.parent, e), e;
}, ba = function(e) {
  return e instanceof qe ? Wn(e) : yi(e, e._dur);
}, Pg = {
  _start: 0,
  endTime: rr,
  totalDuration: rr
}, bt = function t(e, n, i) {
  var r = e.labels, s = e._recent || Pg, o = e.duration() >= xt ? s.endTime(!1) : e._dur, l, a, c;
  return Ie(n) && (isNaN(n) || n in r) ? (a = n.charAt(0), c = n.substr(-1) === "%", l = n.indexOf("="), a === "<" || a === ">" ? (l >= 0 && (n = n.replace(/=/, "")), (a === "<" ? s._start : s.endTime(s._repeat >= 0)) + (parseFloat(n.substr(1)) || 0) * (c ? (l < 0 ? s : i).totalDuration() / 100 : 1)) : l < 0 ? (n in r || (r[n] = o), r[n]) : (a = parseFloat(n.charAt(l - 1) + n.substr(l + 1)), c && i && (a = a / 100 * (Ve(i) ? i[0] : i).totalDuration()), l > 1 ? t(e, n.substr(0, l - 1), i) + a : o + a)) : n == null ? o : +n;
}, Yi = function(e, n, i) {
  var r = cn(n[1]), s = (r ? 2 : 1) + (e < 2 ? 0 : 1), o = n[s], l, a;
  if (r && (o.duration = n[1]), o.parent = i, e) {
    for (l = o, a = i; a && !("immediateRender" in l); )
      l = a.vars.defaults || {}, a = tt(a.vars.inherit) && a.parent;
    o.immediateRender = tt(l.immediateRender), e < 2 ? o.runBackwards = 1 : o.startAt = n[s - 1];
  }
  return new Ee(n[0], o, n[s + 1]);
}, An = function(e, n) {
  return e || e === 0 ? n(e) : n;
}, gr = function(e, n, i) {
  return i < e ? e : i > n ? n : i;
}, Ne = function(e, n) {
  return !Ie(e) || !(n = _g.exec(e)) ? "" : n[1];
}, Og = function(e, n, i) {
  return An(i, function(r) {
    return gr(e, n, r);
  });
}, po = [].slice, Lc = function(e, n) {
  return e && Kt(e) && "length" in e && (!n && !e.length || e.length - 1 in e && Kt(e[0])) && !e.nodeType && e !== Nt;
}, Eg = function(e, n, i) {
  return i === void 0 && (i = []), e.forEach(function(r) {
    var s;
    return Ie(r) && !n || Lc(r, 1) ? (s = i).push.apply(s, wt(r)) : i.push(r);
  }) || i;
}, wt = function(e, n, i) {
  return be && !n && be.selector ? be.selector(e) : Ie(e) && !i && (uo || !bi()) ? po.call((n || Qo).querySelectorAll(e), 0) : Ve(e) ? Eg(e, i) : Lc(e) ? po.call(e, 0) : e ? [e] : [];
}, _o = function(e) {
  return e = wt(e)[0] || ir("Invalid scope") || {}, function(n) {
    var i = e.current || e.nativeElement || e;
    return wt(n, i.querySelectorAll ? i : i === e ? ir("Invalid scope") || Qo.createElement("div") : e);
  };
}, Bc = function(e) {
  return e.sort(function() {
    return 0.5 - Math.random();
  });
}, zc = function(e) {
  if (Ce(e))
    return e;
  var n = Kt(e) ? e : {
    each: e
  }, i = Yn(n.ease), r = n.from || 0, s = parseFloat(n.base) || 0, o = {}, l = r > 0 && r < 1, a = isNaN(r) || l, c = n.axis, u = r, f = r;
  return Ie(r) ? u = f = {
    center: 0.5,
    edges: 0.5,
    end: 1
  }[r] || 0 : !l && a && (u = r[0], f = r[1]), function(d, h, _) {
    var p = (_ || n).length, m = o[p], b, C, S, x, w, O, M, T, y;
    if (!m) {
      if (y = n.grid === "auto" ? 0 : (n.grid || [1, xt])[1], !y) {
        for (M = -xt; M < (M = _[y++].getBoundingClientRect().left) && y < p; )
          ;
        y < p && y--;
      }
      for (m = o[p] = [], b = a ? Math.min(y, p) * u - 0.5 : r % y, C = y === xt ? 0 : a ? p * f / y - 0.5 : r / y | 0, M = 0, T = xt, O = 0; O < p; O++)
        S = O % y - b, x = C - (O / y | 0), m[O] = w = c ? Math.abs(c === "y" ? x : S) : bc(S * S + x * x), w > M && (M = w), w < T && (T = w);
      r === "random" && Bc(m), m.max = M - T, m.min = T, m.v = p = (parseFloat(n.amount) || parseFloat(n.each) * (y > p ? p - 1 : c ? c === "y" ? p / y : y : Math.max(y, p / y)) || 0) * (r === "edges" ? -1 : 1), m.b = p < 0 ? s - p : s, m.u = Ne(n.amount || n.each) || 0, i = i && p < 0 ? qc(i) : i;
    }
    return p = (m[d] - m.min) / m.max || 0, Ae(m.b + (i ? i(p) : p) * m.v) + m.u;
  };
}, go = function(e) {
  var n = Math.pow(10, ((e + "").split(".")[1] || "").length);
  return function(i) {
    var r = Ae(Math.round(parseFloat(i) / e) * e * n);
    return (r - r % 1) / n + (cn(i) ? 0 : Ne(i));
  };
}, Nc = function(e, n) {
  var i = Ve(e), r, s;
  return !i && Kt(e) && (r = i = e.radius || xt, e.values ? (e = wt(e.values), (s = !cn(e[0])) && (r *= r)) : e = go(e.increment)), An(n, i ? Ce(e) ? function(o) {
    return s = e(o), Math.abs(s - o) <= r ? s : o;
  } : function(o) {
    for (var l = parseFloat(s ? o.x : o), a = parseFloat(s ? o.y : 0), c = xt, u = 0, f = e.length, d, h; f--; )
      s ? (d = e[f].x - l, h = e[f].y - a, d = d * d + h * h) : d = Math.abs(e[f] - l), d < c && (c = d, u = f);
    return u = !r || c <= r ? e[u] : o, s || u === o || cn(o) ? u : u + Ne(o);
  } : go(e));
}, Vc = function(e, n, i, r) {
  return An(Ve(e) ? !n : i === !0 ? !!(i = 0) : !r, function() {
    return Ve(e) ? e[~~(Math.random() * e.length)] : (i = i || 1e-5) && (r = i < 1 ? Math.pow(10, (i + "").length - 2) : 1) && Math.floor(Math.round((e - i / 2 + Math.random() * (n - e + i * 0.99)) / i) * i * r) / r;
  });
}, Ag = function() {
  for (var e = arguments.length, n = new Array(e), i = 0; i < e; i++)
    n[i] = arguments[i];
  return function(r) {
    return n.reduce(function(s, o) {
      return o(s);
    }, r);
  };
}, Mg = function(e, n) {
  return function(i) {
    return e(parseFloat(i)) + (n || Ne(i));
  };
}, kg = function(e, n, i) {
  return jc(e, n, 0, 1, i);
}, Uc = function(e, n, i) {
  return An(i, function(r) {
    return e[~~n(r)];
  });
}, Rg = function t(e, n, i) {
  var r = n - e;
  return Ve(e) ? Uc(e, t(0, e.length), n) : An(i, function(s) {
    return (r + (s - e) % r) % r + e;
  });
}, Ig = function t(e, n, i) {
  var r = n - e, s = r * 2;
  return Ve(e) ? Uc(e, t(0, e.length - 1), n) : An(i, function(o) {
    return o = (s + (o - e) % s) % s || 0, e + (o > r ? s - o : o);
  });
}, sr = function(e) {
  for (var n = 0, i = "", r, s, o, l; ~(r = e.indexOf("random(", n)); )
    o = e.indexOf(")", r), l = e.charAt(r + 7) === "[", s = e.substr(r + 7, o - r - 7).match(l ? Sc : ao), i += e.substr(n, r - n) + Vc(l ? s : +s[0], l ? 0 : +s[1], +s[2] || 1e-5), n = o + 1;
  return i + e.substr(n, e.length - n);
}, jc = function(e, n, i, r, s) {
  var o = n - e, l = r - i;
  return An(s, function(a) {
    return i + ((a - e) / o * l || 0);
  });
}, Dg = function t(e, n, i, r) {
  var s = isNaN(e + n) ? 0 : function(h) {
    return (1 - h) * e + h * n;
  };
  if (!s) {
    var o = Ie(e), l = {}, a, c, u, f, d;
    if (i === !0 && (r = 1) && (i = null), o)
      e = {
        p: e
      }, n = {
        p: n
      };
    else if (Ve(e) && !Ve(n)) {
      for (u = [], f = e.length, d = f - 2, c = 1; c < f; c++)
        u.push(t(e[c - 1], e[c]));
      f--, s = function(_) {
        _ *= f;
        var p = Math.min(d, ~~_);
        return u[p](_ - p);
      }, i = n;
    } else r || (e = mi(Ve(e) ? [] : {}, e));
    if (!u) {
      for (a in n)
        sl.call(l, e, a, "get", n[a]);
      s = function(_) {
        return ul(_, l) || (o ? e.p : e);
      };
    }
  }
  return An(i, s);
}, xa = function(e, n, i) {
  var r = e.labels, s = xt, o, l, a;
  for (o in r)
    l = r[o] - n, l < 0 == !!i && l && s > (l = Math.abs(l)) && (a = o, s = l);
  return a;
}, ht = function(e, n, i) {
  var r = e.vars, s = r[n], o = be, l = e._ctx, a, c, u;
  if (s)
    return a = r[n + "Params"], c = r.callbackScope || e, i && Tn.length && Kr(), l && (be = l), u = a ? s.apply(c, a) : s.call(c), be = o, u;
}, Ri = function(e) {
  return On(e), e.scrollTrigger && e.scrollTrigger.kill(!!Le), e.progress() < 1 && ht(e, "onInterrupt"), e;
}, ri, Hc = [], Wc = function(e) {
  if (e)
    if (e = !e.name && e.default || e, Jo() || e.headless) {
      var n = e.name, i = Ce(e), r = n && !i && e.init ? function() {
        this._props = [];
      } : e, s = {
        init: rr,
        render: ul,
        add: sl,
        kill: Gg,
        modifier: qg,
        rawVars: 0
      }, o = {
        targetTest: 0,
        get: 0,
        getSetter: al,
        aliases: {},
        register: 0
      };
      if (bi(), e !== r) {
        if (ut[n])
          return;
        gt(r, gt(qr(e, s), o)), mi(r.prototype, mi(s, qr(e, o))), ut[r.prop = n] = r, e.targetTest && (Rr.push(r), tl[n] = 1), n = (n === "css" ? "CSS" : n.charAt(0).toUpperCase() + n.substr(1)) + "Plugin";
      }
      Oc(n, r), e.register && e.register(ot, r, it);
    } else
      Hc.push(e);
}, ue = 255, Ii = {
  aqua: [0, ue, ue],
  lime: [0, ue, 0],
  silver: [192, 192, 192],
  black: [0, 0, 0],
  maroon: [128, 0, 0],
  teal: [0, 128, 128],
  blue: [0, 0, ue],
  navy: [0, 0, 128],
  white: [ue, ue, ue],
  olive: [128, 128, 0],
  yellow: [ue, ue, 0],
  orange: [ue, 165, 0],
  gray: [128, 128, 128],
  purple: [128, 0, 128],
  green: [0, 128, 0],
  red: [ue, 0, 0],
  pink: [ue, 192, 203],
  cyan: [0, ue, ue],
  transparent: [ue, ue, ue, 0]
}, Bs = function(e, n, i) {
  return e += e < 0 ? 1 : e > 1 ? -1 : 0, (e * 6 < 1 ? n + (i - n) * e * 6 : e < 0.5 ? i : e * 3 < 2 ? n + (i - n) * (2 / 3 - e) * 6 : n) * ue + 0.5 | 0;
}, Yc = function(e, n, i) {
  var r = e ? cn(e) ? [e >> 16, e >> 8 & ue, e & ue] : 0 : Ii.black, s, o, l, a, c, u, f, d, h, _;
  if (!r) {
    if (e.substr(-1) === "," && (e = e.substr(0, e.length - 1)), Ii[e])
      r = Ii[e];
    else if (e.charAt(0) === "#") {
      if (e.length < 6 && (s = e.charAt(1), o = e.charAt(2), l = e.charAt(3), e = "#" + s + s + o + o + l + l + (e.length === 5 ? e.charAt(4) + e.charAt(4) : "")), e.length === 9)
        return r = parseInt(e.substr(1, 6), 16), [r >> 16, r >> 8 & ue, r & ue, parseInt(e.substr(7), 16) / 255];
      e = parseInt(e.substr(1), 16), r = [e >> 16, e >> 8 & ue, e & ue];
    } else if (e.substr(0, 3) === "hsl") {
      if (r = _ = e.match(ao), !n)
        a = +r[0] % 360 / 360, c = +r[1] / 100, u = +r[2] / 100, o = u <= 0.5 ? u * (c + 1) : u + c - u * c, s = u * 2 - o, r.length > 3 && (r[3] *= 1), r[0] = Bs(a + 1 / 3, s, o), r[1] = Bs(a, s, o), r[2] = Bs(a - 1 / 3, s, o);
      else if (~e.indexOf("="))
        return r = e.match(wc), i && r.length < 4 && (r[3] = 1), r;
    } else
      r = e.match(ao) || Ii.transparent;
    r = r.map(Number);
  }
  return n && !_ && (s = r[0] / ue, o = r[1] / ue, l = r[2] / ue, f = Math.max(s, o, l), d = Math.min(s, o, l), u = (f + d) / 2, f === d ? a = c = 0 : (h = f - d, c = u > 0.5 ? h / (2 - f - d) : h / (f + d), a = f === s ? (o - l) / h + (o < l ? 6 : 0) : f === o ? (l - s) / h + 2 : (s - o) / h + 4, a *= 60), r[0] = ~~(a + 0.5), r[1] = ~~(c * 100 + 0.5), r[2] = ~~(u * 100 + 0.5)), i && r.length < 4 && (r[3] = 1), r;
}, Xc = function(e) {
  var n = [], i = [], r = -1;
  return e.split(Sn).forEach(function(s) {
    var o = s.match(ii) || [];
    n.push.apply(n, o), i.push(r += o.length + 1);
  }), n.c = i, n;
}, wa = function(e, n, i) {
  var r = "", s = (e + r).match(Sn), o = n ? "hsla(" : "rgba(", l = 0, a, c, u, f;
  if (!s)
    return e;
  if (s = s.map(function(d) {
    return (d = Yc(d, n, 1)) && o + (n ? d[0] + "," + d[1] + "%," + d[2] + "%," + d[3] : d.join(",")) + ")";
  }), i && (u = Xc(e), a = i.c, a.join(r) !== u.c.join(r)))
    for (c = e.replace(Sn, "1").split(ii), f = c.length - 1; l < f; l++)
      r += c[l] + (~a.indexOf(l) ? s.shift() || o + "0,0,0,0)" : (u.length ? u : s.length ? s : i).shift());
  if (!c)
    for (c = e.split(Sn), f = c.length - 1; l < f; l++)
      r += c[l] + s[l];
  return r + c[f];
}, Sn = (function() {
  var t = "(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b", e;
  for (e in Ii)
    t += "|" + e + "\\b";
  return new RegExp(t + ")", "gi");
})(), Fg = /hsl[a]?\(/, Kc = function(e) {
  var n = e.join(" "), i;
  if (Sn.lastIndex = 0, Sn.test(n))
    return i = Fg.test(n), e[1] = wa(e[1], i), e[0] = wa(e[0], i, Xc(e[1])), !0;
}, or, ct = (function() {
  var t = Date.now, e = 500, n = 33, i = t(), r = i, s = 1e3 / 240, o = s, l = [], a, c, u, f, d, h, _ = function p(m) {
    var b = t() - r, C = m === !0, S, x, w, O;
    if ((b > e || b < 0) && (i += b - n), r += b, w = r - i, S = w - o, (S > 0 || C) && (O = ++f.frame, d = w - f.time * 1e3, f.time = w = w / 1e3, o += S + (S >= s ? 4 : s - S), x = 1), C || (a = c(p)), x)
      for (h = 0; h < l.length; h++)
        l[h](w, d, O, m);
  };
  return f = {
    time: 0,
    frame: 0,
    tick: function() {
      _(!0);
    },
    deltaRatio: function(m) {
      return d / (1e3 / (m || 60));
    },
    wake: function() {
      Cc && (!uo && Jo() && (Nt = uo = window, Qo = Nt.document || {}, _t.gsap = ot, (Nt.gsapVersions || (Nt.gsapVersions = [])).push(ot.version), Pc(Xr || Nt.GreenSockGlobals || !Nt.gsap && Nt || {}), Hc.forEach(Wc)), u = typeof requestAnimationFrame < "u" && requestAnimationFrame, a && f.sleep(), c = u || function(m) {
        return setTimeout(m, o - f.time * 1e3 + 1 | 0);
      }, or = 1, _(2));
    },
    sleep: function() {
      (u ? cancelAnimationFrame : clearTimeout)(a), or = 0, c = rr;
    },
    lagSmoothing: function(m, b) {
      e = m || 1 / 0, n = Math.min(b || 33, e);
    },
    fps: function(m) {
      s = 1e3 / (m || 240), o = f.time * 1e3 + s;
    },
    add: function(m, b, C) {
      var S = b ? function(x, w, O, M) {
        m(x, w, O, M), f.remove(S);
      } : m;
      return f.remove(m), l[C ? "unshift" : "push"](S), bi(), S;
    },
    remove: function(m, b) {
      ~(b = l.indexOf(m)) && l.splice(b, 1) && h >= b && h--;
    },
    _listeners: l
  }, f;
})(), bi = function() {
  return !or && ct.wake();
}, ie = {}, $g = /^[\d.\-M][\d.\-,\s]/, Lg = /["']/g, Bg = function(e) {
  for (var n = {}, i = e.substr(1, e.length - 3).split(":"), r = i[0], s = 1, o = i.length, l, a, c; s < o; s++)
    a = i[s], l = s !== o - 1 ? a.lastIndexOf(",") : a.length, c = a.substr(0, l), n[r] = isNaN(c) ? c.replace(Lg, "").trim() : +c, r = a.substr(l + 1).trim();
  return n;
}, zg = function(e) {
  var n = e.indexOf("(") + 1, i = e.indexOf(")"), r = e.indexOf("(", n);
  return e.substring(n, ~r && r < i ? e.indexOf(")", i + 1) : i);
}, Ng = function(e) {
  var n = (e + "").split("("), i = ie[n[0]];
  return i && n.length > 1 && i.config ? i.config.apply(null, ~e.indexOf("{") ? [Bg(n[1])] : zg(e).split(",").map(kc)) : ie._CE && $g.test(e) ? ie._CE("", e) : i;
}, qc = function(e) {
  return function(n) {
    return 1 - e(1 - n);
  };
}, Gc = function t(e, n) {
  for (var i = e._first, r; i; )
    i instanceof qe ? t(i, n) : i.vars.yoyoEase && (!i._yoyo || !i._repeat) && i._yoyo !== n && (i.timeline ? t(i.timeline, n) : (r = i._ease, i._ease = i._yEase, i._yEase = r, i._yoyo = n)), i = i._next;
}, Yn = function(e, n) {
  return e && (Ce(e) ? e : ie[e] || Ng(e)) || n;
}, Zn = function(e, n, i, r) {
  i === void 0 && (i = function(a) {
    return 1 - n(1 - a);
  }), r === void 0 && (r = function(a) {
    return a < 0.5 ? n(a * 2) / 2 : 1 - n((1 - a) * 2) / 2;
  });
  var s = {
    easeIn: n,
    easeOut: i,
    easeInOut: r
  }, o;
  return nt(e, function(l) {
    ie[l] = _t[l] = s, ie[o = l.toLowerCase()] = i;
    for (var a in s)
      ie[o + (a === "easeIn" ? ".in" : a === "easeOut" ? ".out" : ".inOut")] = ie[l + "." + a] = s[a];
  }), s;
}, Zc = function(e) {
  return function(n) {
    return n < 0.5 ? (1 - e(1 - n * 2)) / 2 : 0.5 + e((n - 0.5) * 2) / 2;
  };
}, zs = function t(e, n, i) {
  var r = n >= 1 ? n : 1, s = (i || (e ? 0.3 : 0.45)) / (n < 1 ? n : 1), o = s / lo * (Math.asin(1 / r) || 0), l = function(u) {
    return u === 1 ? 1 : r * Math.pow(2, -10 * u) * pg((u - o) * s) + 1;
  }, a = e === "out" ? l : e === "in" ? function(c) {
    return 1 - l(1 - c);
  } : Zc(l);
  return s = lo / s, a.config = function(c, u) {
    return t(e, c, u);
  }, a;
}, Ns = function t(e, n) {
  n === void 0 && (n = 1.70158);
  var i = function(o) {
    return o ? --o * o * ((n + 1) * o + n) + 1 : 0;
  }, r = e === "out" ? i : e === "in" ? function(s) {
    return 1 - i(1 - s);
  } : Zc(i);
  return r.config = function(s) {
    return t(e, s);
  }, r;
};
nt("Linear,Quad,Cubic,Quart,Quint,Strong", function(t, e) {
  var n = e < 5 ? e + 1 : e;
  Zn(t + ",Power" + (n - 1), e ? function(i) {
    return Math.pow(i, n);
  } : function(i) {
    return i;
  }, function(i) {
    return 1 - Math.pow(1 - i, n);
  }, function(i) {
    return i < 0.5 ? Math.pow(i * 2, n) / 2 : 1 - Math.pow((1 - i) * 2, n) / 2;
  });
});
ie.Linear.easeNone = ie.none = ie.Linear.easeIn;
Zn("Elastic", zs("in"), zs("out"), zs());
(function(t, e) {
  var n = 1 / e, i = 2 * n, r = 2.5 * n, s = function(l) {
    return l < n ? t * l * l : l < i ? t * Math.pow(l - 1.5 / e, 2) + 0.75 : l < r ? t * (l -= 2.25 / e) * l + 0.9375 : t * Math.pow(l - 2.625 / e, 2) + 0.984375;
  };
  Zn("Bounce", function(o) {
    return 1 - s(1 - o);
  }, s);
})(7.5625, 2.75);
Zn("Expo", function(t) {
  return Math.pow(2, 10 * (t - 1)) * t + t * t * t * t * t * t * (1 - t);
});
Zn("Circ", function(t) {
  return -(bc(1 - t * t) - 1);
});
Zn("Sine", function(t) {
  return t === 1 ? 1 : -hg(t * fg) + 1;
});
Zn("Back", Ns("in"), Ns("out"), Ns());
ie.SteppedEase = ie.steps = _t.SteppedEase = {
  config: function(e, n) {
    e === void 0 && (e = 1);
    var i = 1 / e, r = e + (n ? 0 : 1), s = n ? 1 : 0, o = 1 - fe;
    return function(l) {
      return ((r * gr(0, o, l) | 0) + s) * i;
    };
  }
};
gi.ease = ie["quad.out"];
nt("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt", function(t) {
  return nl += t + "," + t + "Params,";
});
var Jc = function(e, n) {
  this.id = dg++, e._gsap = this, this.target = e, this.harness = n, this.get = n ? n.get : Ac, this.set = n ? n.getSetter : al;
}, lr = /* @__PURE__ */ (function() {
  function t(n) {
    this.vars = n, this._delay = +n.delay || 0, (this._repeat = n.repeat === 1 / 0 ? -2 : n.repeat || 0) && (this._rDelay = n.repeatDelay || 0, this._yoyo = !!n.yoyo || !!n.yoyoEase), this._ts = 1, yi(this, +n.duration, 1, 1), this.data = n.data, be && (this._ctx = be, be.data.push(this)), or || ct.wake();
  }
  var e = t.prototype;
  return e.delay = function(i) {
    return i || i === 0 ? (this.parent && this.parent.smoothChildTiming && this.startTime(this._start + i - this._delay), this._delay = i, this) : this._delay;
  }, e.duration = function(i) {
    return arguments.length ? this.totalDuration(this._repeat > 0 ? i + (i + this._rDelay) * this._repeat : i) : this.totalDuration() && this._dur;
  }, e.totalDuration = function(i) {
    return arguments.length ? (this._dirty = 0, yi(this, this._repeat < 0 ? i : (i - this._repeat * this._rDelay) / (this._repeat + 1))) : this._tDur;
  }, e.totalTime = function(i, r) {
    if (bi(), !arguments.length)
      return this._tTime;
    var s = this._dp;
    if (s && s.smoothChildTiming && this._ts) {
      for (ms(this, i), !s._dp || s.parent || Dc(s, this); s && s.parent; )
        s.parent._time !== s._start + (s._ts >= 0 ? s._tTime / s._ts : (s.totalDuration() - s._tTime) / -s._ts) && s.totalTime(s._tTime, !0), s = s.parent;
      !this.parent && this._dp.autoRemoveChildren && (this._ts > 0 && i < this._tDur || this._ts < 0 && i > 0 || !this._tDur && !i) && jt(this._dp, this, this._start - this._delay);
    }
    return (this._tTime !== i || !this._dur && !r || this._initted && Math.abs(this._zTime) === fe || !i && !this._initted && (this.add || this._ptLookup)) && (this._ts || (this._pTime = i), Mc(this, i, r)), this;
  }, e.time = function(i, r) {
    return arguments.length ? this.totalTime(Math.min(this.totalDuration(), i + ya(this)) % (this._dur + this._rDelay) || (i ? this._dur : 0), r) : this._time;
  }, e.totalProgress = function(i, r) {
    return arguments.length ? this.totalTime(this.totalDuration() * i, r) : this.totalDuration() ? Math.min(1, this._tTime / this._tDur) : this.rawTime() >= 0 && this._initted ? 1 : 0;
  }, e.progress = function(i, r) {
    return arguments.length ? this.totalTime(this.duration() * (this._yoyo && !(this.iteration() & 1) ? 1 - i : i) + ya(this), r) : this.duration() ? Math.min(1, this._time / this._dur) : this.rawTime() > 0 ? 1 : 0;
  }, e.iteration = function(i, r) {
    var s = this.duration() + this._rDelay;
    return arguments.length ? this.totalTime(this._time + (i - 1) * s, r) : this._repeat ? vi(this._tTime, s) + 1 : 1;
  }, e.timeScale = function(i, r) {
    if (!arguments.length)
      return this._rts === -fe ? 0 : this._rts;
    if (this._rts === i)
      return this;
    var s = this.parent && this._ts ? Gr(this.parent._time, this) : this._tTime;
    return this._rts = +i || 0, this._ts = this._ps || i === -fe ? 0 : this._rts, this.totalTime(gr(-Math.abs(this._delay), this.totalDuration(), s), r !== !1), gs(this), xg(this);
  }, e.paused = function(i) {
    return arguments.length ? (this._ps !== i && (this._ps = i, i ? (this._pTime = this._tTime || Math.max(-this._delay, this.rawTime()), this._ts = this._act = 0) : (bi(), this._ts = this._rts, this.totalTime(this.parent && !this.parent.smoothChildTiming ? this.rawTime() : this._tTime || this._pTime, this.progress() === 1 && Math.abs(this._zTime) !== fe && (this._tTime -= fe)))), this) : this._ps;
  }, e.startTime = function(i) {
    if (arguments.length) {
      this._start = i;
      var r = this.parent || this._dp;
      return r && (r._sort || !this.parent) && jt(r, this, i - this._delay), this;
    }
    return this._start;
  }, e.endTime = function(i) {
    return this._start + (tt(i) ? this.totalDuration() : this.duration()) / Math.abs(this._ts || 1);
  }, e.rawTime = function(i) {
    var r = this.parent || this._dp;
    return r ? i && (!this._ts || this._repeat && this._time && this.totalProgress() < 1) ? this._tTime % (this._dur + this._rDelay) : this._ts ? Gr(r.rawTime(i), this) : this._tTime : this._tTime;
  }, e.revert = function(i) {
    i === void 0 && (i = mg);
    var r = Le;
    return Le = i, rl(this) && (this.timeline && this.timeline.revert(i), this.totalTime(-0.01, i.suppressEvents)), this.data !== "nested" && i.kill !== !1 && this.kill(), Le = r, this;
  }, e.globalTime = function(i) {
    for (var r = this, s = arguments.length ? i : r.rawTime(); r; )
      s = r._start + s / (Math.abs(r._ts) || 1), r = r._dp;
    return !this.parent && this._sat ? this._sat.globalTime(i) : s;
  }, e.repeat = function(i) {
    return arguments.length ? (this._repeat = i === 1 / 0 ? -2 : i, ba(this)) : this._repeat === -2 ? 1 / 0 : this._repeat;
  }, e.repeatDelay = function(i) {
    if (arguments.length) {
      var r = this._time;
      return this._rDelay = i, ba(this), r ? this.time(r) : this;
    }
    return this._rDelay;
  }, e.yoyo = function(i) {
    return arguments.length ? (this._yoyo = i, this) : this._yoyo;
  }, e.seek = function(i, r) {
    return this.totalTime(bt(this, i), tt(r));
  }, e.restart = function(i, r) {
    return this.play().totalTime(i ? -this._delay : 0, tt(r)), this._dur || (this._zTime = -fe), this;
  }, e.play = function(i, r) {
    return i != null && this.seek(i, r), this.reversed(!1).paused(!1);
  }, e.reverse = function(i, r) {
    return i != null && this.seek(i || this.totalDuration(), r), this.reversed(!0).paused(!1);
  }, e.pause = function(i, r) {
    return i != null && this.seek(i, r), this.paused(!0);
  }, e.resume = function() {
    return this.paused(!1);
  }, e.reversed = function(i) {
    return arguments.length ? (!!i !== this.reversed() && this.timeScale(-this._rts || (i ? -fe : 0)), this) : this._rts < 0;
  }, e.invalidate = function() {
    return this._initted = this._act = 0, this._zTime = -fe, this;
  }, e.isActive = function() {
    var i = this.parent || this._dp, r = this._start, s;
    return !!(!i || this._ts && this._initted && i.isActive() && (s = i.rawTime(!0)) >= r && s < this.endTime(!0) - fe);
  }, e.eventCallback = function(i, r, s) {
    var o = this.vars;
    return arguments.length > 1 ? (r ? (o[i] = r, s && (o[i + "Params"] = s), i === "onUpdate" && (this._onUpdate = r)) : delete o[i], this) : o[i];
  }, e.then = function(i) {
    var r = this;
    return new Promise(function(s) {
      var o = Ce(i) ? i : Rc, l = function() {
        var c = r.then;
        r.then = null, Ce(o) && (o = o(r)) && (o.then || o === r) && (r.then = c), s(o), r.then = c;
      };
      r._initted && r.totalProgress() === 1 && r._ts >= 0 || !r._tTime && r._ts < 0 ? l() : r._prom = l;
    });
  }, e.kill = function() {
    Ri(this);
  }, t;
})();
gt(lr.prototype, {
  _time: 0,
  _start: 0,
  _end: 0,
  _tTime: 0,
  _tDur: 0,
  _dirty: 0,
  _repeat: 0,
  _yoyo: !1,
  parent: null,
  _initted: !1,
  _rDelay: 0,
  _ts: 1,
  _dp: 0,
  ratio: 0,
  _zTime: -fe,
  _prom: 0,
  _ps: !1,
  _rts: 1
});
var qe = /* @__PURE__ */ (function(t) {
  yc(e, t);
  function e(i, r) {
    var s;
    return i === void 0 && (i = {}), s = t.call(this, i) || this, s.labels = {}, s.smoothChildTiming = !!i.smoothChildTiming, s.autoRemoveChildren = !!i.autoRemoveChildren, s._sort = tt(i.sortChildren), we && jt(i.parent || we, Jt(s), r), i.reversed && s.reverse(), i.paused && s.paused(!0), i.scrollTrigger && Fc(Jt(s), i.scrollTrigger), s;
  }
  var n = e.prototype;
  return n.to = function(r, s, o) {
    return Yi(0, arguments, this), this;
  }, n.from = function(r, s, o) {
    return Yi(1, arguments, this), this;
  }, n.fromTo = function(r, s, o, l) {
    return Yi(2, arguments, this), this;
  }, n.set = function(r, s, o) {
    return s.duration = 0, s.parent = this, Wi(s).repeatDelay || (s.repeat = 0), s.immediateRender = !!s.immediateRender, new Ee(r, s, bt(this, o), 1), this;
  }, n.call = function(r, s, o) {
    return jt(this, Ee.delayedCall(0, r, s), o);
  }, n.staggerTo = function(r, s, o, l, a, c, u) {
    return o.duration = s, o.stagger = o.stagger || l, o.onComplete = c, o.onCompleteParams = u, o.parent = this, new Ee(r, o, bt(this, a)), this;
  }, n.staggerFrom = function(r, s, o, l, a, c, u) {
    return o.runBackwards = 1, Wi(o).immediateRender = tt(o.immediateRender), this.staggerTo(r, s, o, l, a, c, u);
  }, n.staggerFromTo = function(r, s, o, l, a, c, u, f) {
    return l.startAt = o, Wi(l).immediateRender = tt(l.immediateRender), this.staggerTo(r, s, l, a, c, u, f);
  }, n.render = function(r, s, o) {
    var l = this._time, a = this._dirty ? this.totalDuration() : this._tDur, c = this._dur, u = r <= 0 ? 0 : Ae(r), f = this._zTime < 0 != r < 0 && (this._initted || !c), d, h, _, p, m, b, C, S, x, w, O, M;
    if (this !== we && u > a && r >= 0 && (u = a), u !== this._tTime || o || f) {
      if (l !== this._time && c && (u += this._time - l, r += this._time - l), d = u, x = this._start, S = this._ts, b = !S, f && (c || (l = this._zTime), (r || !s) && (this._zTime = r)), this._repeat) {
        if (O = this._yoyo, m = c + this._rDelay, this._repeat < -1 && r < 0)
          return this.totalTime(m * 100 + r, s, o);
        if (d = Ae(u % m), u === a ? (p = this._repeat, d = c) : (w = Ae(u / m), p = ~~w, p && p === w && (d = c, p--), d > c && (d = c)), w = vi(this._tTime, m), !l && this._tTime && w !== p && this._tTime - w * m - this._dur <= 0 && (w = p), O && p & 1 && (d = c - d, M = 1), p !== w && !this._lock) {
          var T = O && w & 1, y = T === (O && p & 1);
          if (p < w && (T = !T), l = T ? 0 : u % c ? c : u, this._lock = 1, this.render(l || (M ? 0 : Ae(p * m)), s, !c)._lock = 0, this._tTime = u, !s && this.parent && ht(this, "onRepeat"), this.vars.repeatRefresh && !M && (this.invalidate()._lock = 1), l && l !== this._time || b !== !this._ts || this.vars.onRepeat && !this.parent && !this._act)
            return this;
          if (c = this._dur, a = this._tDur, y && (this._lock = 2, l = T ? c : -1e-4, this.render(l, !0), this.vars.repeatRefresh && !M && this.invalidate()), this._lock = 0, !this._ts && !b)
            return this;
          Gc(this, M);
        }
      }
      if (this._hasPause && !this._forcing && this._lock < 2 && (C = Cg(this, Ae(l), Ae(d)), C && (u -= d - (d = C._start))), this._tTime = u, this._time = d, this._act = !S, this._initted || (this._onUpdate = this.vars.onUpdate, this._initted = 1, this._zTime = r, l = 0), !l && u && !s && !w && (ht(this, "onStart"), this._tTime !== u))
        return this;
      if (d >= l && r >= 0)
        for (h = this._first; h; ) {
          if (_ = h._next, (h._act || d >= h._start) && h._ts && C !== h) {
            if (h.parent !== this)
              return this.render(r, s, o);
            if (h.render(h._ts > 0 ? (d - h._start) * h._ts : (h._dirty ? h.totalDuration() : h._tDur) + (d - h._start) * h._ts, s, o), d !== this._time || !this._ts && !b) {
              C = 0, _ && (u += this._zTime = -fe);
              break;
            }
          }
          h = _;
        }
      else {
        h = this._last;
        for (var D = r < 0 ? r : d; h; ) {
          if (_ = h._prev, (h._act || D <= h._end) && h._ts && C !== h) {
            if (h.parent !== this)
              return this.render(r, s, o);
            if (h.render(h._ts > 0 ? (D - h._start) * h._ts : (h._dirty ? h.totalDuration() : h._tDur) + (D - h._start) * h._ts, s, o || Le && rl(h)), d !== this._time || !this._ts && !b) {
              C = 0, _ && (u += this._zTime = D ? -fe : fe);
              break;
            }
          }
          h = _;
        }
      }
      if (C && !s && (this.pause(), C.render(d >= l ? 0 : -fe)._zTime = d >= l ? 1 : -1, this._ts))
        return this._start = x, gs(this), this.render(r, s, o);
      this._onUpdate && !s && ht(this, "onUpdate", !0), (u === a && this._tTime >= this.totalDuration() || !u && l) && (x === this._start || Math.abs(S) !== Math.abs(this._ts)) && (this._lock || ((r || !c) && (u === a && this._ts > 0 || !u && this._ts < 0) && On(this, 1), !s && !(r < 0 && !l) && (u || l || !a) && (ht(this, u === a && r >= 0 ? "onComplete" : "onReverseComplete", !0), this._prom && !(u < a && this.timeScale() > 0) && this._prom())));
    }
    return this;
  }, n.add = function(r, s) {
    var o = this;
    if (cn(s) || (s = bt(this, s, r)), !(r instanceof lr)) {
      if (Ve(r))
        return r.forEach(function(l) {
          return o.add(l, s);
        }), this;
      if (Ie(r))
        return this.addLabel(r, s);
      if (Ce(r))
        r = Ee.delayedCall(0, r);
      else
        return this;
    }
    return this !== r ? jt(this, r, s) : this;
  }, n.getChildren = function(r, s, o, l) {
    r === void 0 && (r = !0), s === void 0 && (s = !0), o === void 0 && (o = !0), l === void 0 && (l = -xt);
    for (var a = [], c = this._first; c; )
      c._start >= l && (c instanceof Ee ? s && a.push(c) : (o && a.push(c), r && a.push.apply(a, c.getChildren(!0, s, o)))), c = c._next;
    return a;
  }, n.getById = function(r) {
    for (var s = this.getChildren(1, 1, 1), o = s.length; o--; )
      if (s[o].vars.id === r)
        return s[o];
  }, n.remove = function(r) {
    return Ie(r) ? this.removeLabel(r) : Ce(r) ? this.killTweensOf(r) : (r.parent === this && _s(this, r), r === this._recent && (this._recent = this._last), Wn(this));
  }, n.totalTime = function(r, s) {
    return arguments.length ? (this._forcing = 1, !this._dp && this._ts && (this._start = Ae(ct.time - (this._ts > 0 ? r / this._ts : (this.totalDuration() - r) / -this._ts))), t.prototype.totalTime.call(this, r, s), this._forcing = 0, this) : this._tTime;
  }, n.addLabel = function(r, s) {
    return this.labels[r] = bt(this, s), this;
  }, n.removeLabel = function(r) {
    return delete this.labels[r], this;
  }, n.addPause = function(r, s, o) {
    var l = Ee.delayedCall(0, s || rr, o);
    return l.data = "isPause", this._hasPause = 1, jt(this, l, bt(this, r));
  }, n.removePause = function(r) {
    var s = this._first;
    for (r = bt(this, r); s; )
      s._start === r && s.data === "isPause" && On(s), s = s._next;
  }, n.killTweensOf = function(r, s, o) {
    for (var l = this.getTweensOf(r, o), a = l.length; a--; )
      mn !== l[a] && l[a].kill(r, s);
    return this;
  }, n.getTweensOf = function(r, s) {
    for (var o = [], l = wt(r), a = this._first, c = cn(s), u; a; )
      a instanceof Ee ? vg(a._targets, l) && (c ? (!mn || a._initted && a._ts) && a.globalTime(0) <= s && a.globalTime(a.totalDuration()) > s : !s || a.isActive()) && o.push(a) : (u = a.getTweensOf(l, s)).length && o.push.apply(o, u), a = a._next;
    return o;
  }, n.tweenTo = function(r, s) {
    s = s || {};
    var o = this, l = bt(o, r), a = s, c = a.startAt, u = a.onStart, f = a.onStartParams, d = a.immediateRender, h, _ = Ee.to(o, gt({
      ease: s.ease || "none",
      lazy: !1,
      immediateRender: !1,
      time: l,
      overwrite: "auto",
      duration: s.duration || Math.abs((l - (c && "time" in c ? c.time : o._time)) / o.timeScale()) || fe,
      onStart: function() {
        if (o.pause(), !h) {
          var m = s.duration || Math.abs((l - (c && "time" in c ? c.time : o._time)) / o.timeScale());
          _._dur !== m && yi(_, m, 0, 1).render(_._time, !0, !0), h = 1;
        }
        u && u.apply(_, f || []);
      }
    }, s));
    return d ? _.render(0) : _;
  }, n.tweenFromTo = function(r, s, o) {
    return this.tweenTo(s, gt({
      startAt: {
        time: bt(this, r)
      }
    }, o));
  }, n.recent = function() {
    return this._recent;
  }, n.nextLabel = function(r) {
    return r === void 0 && (r = this._time), xa(this, bt(this, r));
  }, n.previousLabel = function(r) {
    return r === void 0 && (r = this._time), xa(this, bt(this, r), 1);
  }, n.currentLabel = function(r) {
    return arguments.length ? this.seek(r, !0) : this.previousLabel(this._time + fe);
  }, n.shiftChildren = function(r, s, o) {
    o === void 0 && (o = 0);
    for (var l = this._first, a = this.labels, c; l; )
      l._start >= o && (l._start += r, l._end += r), l = l._next;
    if (s)
      for (c in a)
        a[c] >= o && (a[c] += r);
    return Wn(this);
  }, n.invalidate = function(r) {
    var s = this._first;
    for (this._lock = 0; s; )
      s.invalidate(r), s = s._next;
    return t.prototype.invalidate.call(this, r);
  }, n.clear = function(r) {
    r === void 0 && (r = !0);
    for (var s = this._first, o; s; )
      o = s._next, this.remove(s), s = o;
    return this._dp && (this._time = this._tTime = this._pTime = 0), r && (this.labels = {}), Wn(this);
  }, n.totalDuration = function(r) {
    var s = 0, o = this, l = o._last, a = xt, c, u, f;
    if (arguments.length)
      return o.timeScale((o._repeat < 0 ? o.duration() : o.totalDuration()) / (o.reversed() ? -r : r));
    if (o._dirty) {
      for (f = o.parent; l; )
        c = l._prev, l._dirty && l.totalDuration(), u = l._start, u > a && o._sort && l._ts && !o._lock ? (o._lock = 1, jt(o, l, u - l._delay, 1)._lock = 0) : a = u, u < 0 && l._ts && (s -= u, (!f && !o._dp || f && f.smoothChildTiming) && (o._start += u / o._ts, o._time -= u, o._tTime -= u), o.shiftChildren(-u, !1, -1 / 0), a = 0), l._end > s && l._ts && (s = l._end), l = c;
      yi(o, o === we && o._time > s ? o._time : s, 1, 1), o._dirty = 0;
    }
    return o._tDur;
  }, e.updateRoot = function(r) {
    if (we._ts && (Mc(we, Gr(r, we)), Ec = ct.frame), ct.frame >= ma) {
      ma += pt.autoSleep || 120;
      var s = we._first;
      if ((!s || !s._ts) && pt.autoSleep && ct._listeners.length < 2) {
        for (; s && !s._ts; )
          s = s._next;
        s || ct.sleep();
      }
    }
  }, e;
})(lr);
gt(qe.prototype, {
  _lock: 0,
  _hasPause: 0,
  _forcing: 0
});
var Vg = function(e, n, i, r, s, o, l) {
  var a = new it(this._pt, e, n, 0, 1, sf, null, s), c = 0, u = 0, f, d, h, _, p, m, b, C;
  for (a.b = i, a.e = r, i += "", r += "", (b = ~r.indexOf("random(")) && (r = sr(r)), o && (C = [i, r], o(C, e, n), i = C[0], r = C[1]), d = i.match($s) || []; f = $s.exec(r); )
    _ = f[0], p = r.substring(c, f.index), h ? h = (h + 1) % 5 : p.substr(-5) === "rgba(" && (h = 1), _ !== d[u++] && (m = parseFloat(d[u - 1]) || 0, a._pt = {
      _next: a._pt,
      p: p || u === 1 ? p : ",",
      //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
      s: m,
      c: _.charAt(1) === "=" ? ci(m, _) - m : parseFloat(_) - m,
      m: h && h < 4 ? Math.round : 0
    }, c = $s.lastIndex);
  return a.c = c < r.length ? r.substring(c, r.length) : "", a.fp = l, (Tc.test(r) || b) && (a.e = 0), this._pt = a, a;
}, sl = function(e, n, i, r, s, o, l, a, c, u) {
  Ce(r) && (r = r(s || 0, e, o));
  var f = e[n], d = i !== "get" ? i : Ce(f) ? c ? e[n.indexOf("set") || !Ce(e["get" + n.substr(3)]) ? n : "get" + n.substr(3)](c) : e[n]() : f, h = Ce(f) ? c ? Yg : nf : ll, _;
  if (Ie(r) && (~r.indexOf("random(") && (r = sr(r)), r.charAt(1) === "=" && (_ = ci(d, r) + (Ne(d) || 0), (_ || _ === 0) && (r = _))), !u || d !== r || mo)
    return !isNaN(d * r) && r !== "" ? (_ = new it(this._pt, e, n, +d || 0, r - (d || 0), typeof f == "boolean" ? Kg : rf, 0, h), c && (_.fp = c), l && _.modifier(l, this, e), this._pt = _) : (!f && !(n in e) && el(n, r), Vg.call(this, e, n, d, r, h, a || pt.stringFilter, c));
}, Ug = function(e, n, i, r, s) {
  if (Ce(e) && (e = Xi(e, s, n, i, r)), !Kt(e) || e.style && e.nodeType || Ve(e) || xc(e))
    return Ie(e) ? Xi(e, s, n, i, r) : e;
  var o = {}, l;
  for (l in e)
    o[l] = Xi(e[l], s, n, i, r);
  return o;
}, Qc = function(e, n, i, r, s, o) {
  var l, a, c, u;
  if (ut[e] && (l = new ut[e]()).init(s, l.rawVars ? n[e] : Ug(n[e], r, s, o, i), i, r, o) !== !1 && (i._pt = a = new it(i._pt, s, e, 0, 1, l.render, l, 0, l.priority), i !== ri))
    for (c = i._ptLookup[i._targets.indexOf(s)], u = l._props.length; u--; )
      c[l._props[u]] = a;
  return l;
}, mn, mo, ol = function t(e, n, i) {
  var r = e.vars, s = r.ease, o = r.startAt, l = r.immediateRender, a = r.lazy, c = r.onUpdate, u = r.runBackwards, f = r.yoyoEase, d = r.keyframes, h = r.autoRevert, _ = e._dur, p = e._startAt, m = e._targets, b = e.parent, C = b && b.data === "nested" ? b.vars.targets : m, S = e._overwrite === "auto" && !Go, x = e.timeline, w, O, M, T, y, D, A, P, L, X, Q, k, B;
  if (x && (!d || !s) && (s = "none"), e._ease = Yn(s, gi.ease), e._yEase = f ? qc(Yn(f === !0 ? s : f, gi.ease)) : 0, f && e._yoyo && !e._repeat && (f = e._yEase, e._yEase = e._ease, e._ease = f), e._from = !x && !!r.runBackwards, !x || d && !r.stagger) {
    if (P = m[0] ? Hn(m[0]).harness : 0, k = P && r[P.prop], w = qr(r, tl), p && (p._zTime < 0 && p.progress(1), n < 0 && u && l && !h ? p.render(-1, !0) : p.revert(u && _ ? kr : gg), p._lazy = 0), o) {
      if (On(e._startAt = Ee.set(m, gt({
        data: "isStart",
        overwrite: !1,
        parent: b,
        immediateRender: !0,
        lazy: !p && tt(a),
        startAt: null,
        delay: 0,
        onUpdate: c && function() {
          return ht(e, "onUpdate");
        },
        stagger: 0
      }, o))), e._startAt._dp = 0, e._startAt._sat = e, n < 0 && (Le || !l && !h) && e._startAt.revert(kr), l && _ && n <= 0 && i <= 0) {
        n && (e._zTime = n);
        return;
      }
    } else if (u && _ && !p) {
      if (n && (l = !1), M = gt({
        overwrite: !1,
        data: "isFromStart",
        //we tag the tween with as "isFromStart" so that if [inside a plugin] we need to only do something at the very END of a tween, we have a way of identifying this tween as merely the one that's setting the beginning values for a "from()" tween. For example, clearProps in CSSPlugin should only get applied at the very END of a tween and without this tag, from(...{height:100, clearProps:"height", delay:1}) would wipe the height at the beginning of the tween and after 1 second, it'd kick back in.
        lazy: l && !p && tt(a),
        immediateRender: l,
        //zero-duration tweens render immediately by default, but if we're not specifically instructed to render this tween immediately, we should skip this and merely _init() to record the starting values (rendering them immediately would push them to completion which is wasteful in that case - we'd have to render(-1) immediately after)
        stagger: 0,
        parent: b
        //ensures that nested tweens that had a stagger are handled properly, like gsap.from(".class", {y: gsap.utils.wrap([-100,100]), stagger: 0.5})
      }, w), k && (M[P.prop] = k), On(e._startAt = Ee.set(m, M)), e._startAt._dp = 0, e._startAt._sat = e, n < 0 && (Le ? e._startAt.revert(kr) : e._startAt.render(-1, !0)), e._zTime = n, !l)
        t(e._startAt, fe, fe);
      else if (!n)
        return;
    }
    for (e._pt = e._ptCache = 0, a = _ && tt(a) || a && !_, O = 0; O < m.length; O++) {
      if (y = m[O], A = y._gsap || il(m)[O]._gsap, e._ptLookup[O] = X = {}, co[A.id] && Tn.length && Kr(), Q = C === m ? O : C.indexOf(y), P && (L = new P()).init(y, k || w, e, Q, C) !== !1 && (e._pt = T = new it(e._pt, y, L.name, 0, 1, L.render, L, 0, L.priority), L._props.forEach(function(U) {
        X[U] = T;
      }), L.priority && (D = 1)), !P || k)
        for (M in w)
          ut[M] && (L = Qc(M, w, e, Q, y, C)) ? L.priority && (D = 1) : X[M] = T = sl.call(e, y, M, "get", w[M], Q, C, 0, r.stringFilter);
      e._op && e._op[O] && e.kill(y, e._op[O]), S && e._pt && (mn = e, we.killTweensOf(y, X, e.globalTime(n)), B = !e.parent, mn = 0), e._pt && a && (co[A.id] = 1);
    }
    D && of(e), e._onInit && e._onInit(e);
  }
  e._onUpdate = c, e._initted = (!e._op || e._pt) && !B, d && n <= 0 && x.render(xt, !0, !0);
}, jg = function(e, n, i, r, s, o, l, a) {
  var c = (e._pt && e._ptCache || (e._ptCache = {}))[n], u, f, d, h;
  if (!c)
    for (c = e._ptCache[n] = [], d = e._ptLookup, h = e._targets.length; h--; ) {
      if (u = d[h][n], u && u.d && u.d._pt)
        for (u = u.d._pt; u && u.p !== n && u.fp !== n; )
          u = u._next;
      if (!u)
        return mo = 1, e.vars[n] = "+=0", ol(e, l), mo = 0, a ? ir(n + " not eligible for reset") : 1;
      c.push(u);
    }
  for (h = c.length; h--; )
    f = c[h], u = f._pt || f, u.s = (r || r === 0) && !s ? r : u.s + (r || 0) + o * u.c, u.c = i - u.s, f.e && (f.e = Pe(i) + Ne(f.e)), f.b && (f.b = u.s + Ne(f.b));
}, Hg = function(e, n) {
  var i = e[0] ? Hn(e[0]).harness : 0, r = i && i.aliases, s, o, l, a;
  if (!r)
    return n;
  s = mi({}, n);
  for (o in r)
    if (o in s)
      for (a = r[o].split(","), l = a.length; l--; )
        s[a[l]] = s[o];
  return s;
}, Wg = function(e, n, i, r) {
  var s = n.ease || r || "power1.inOut", o, l;
  if (Ve(n))
    l = i[e] || (i[e] = []), n.forEach(function(a, c) {
      return l.push({
        t: c / (n.length - 1) * 100,
        v: a,
        e: s
      });
    });
  else
    for (o in n)
      l = i[o] || (i[o] = []), o === "ease" || l.push({
        t: parseFloat(e),
        v: n[o],
        e: s
      });
}, Xi = function(e, n, i, r, s) {
  return Ce(e) ? e.call(n, i, r, s) : Ie(e) && ~e.indexOf("random(") ? sr(e) : e;
}, ef = nl + "repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,autoRevert", tf = {};
nt(ef + ",id,stagger,delay,duration,paused,scrollTrigger", function(t) {
  return tf[t] = 1;
});
var Ee = /* @__PURE__ */ (function(t) {
  yc(e, t);
  function e(i, r, s, o) {
    var l;
    typeof r == "number" && (s.duration = r, r = s, s = null), l = t.call(this, o ? r : Wi(r)) || this;
    var a = l.vars, c = a.duration, u = a.delay, f = a.immediateRender, d = a.stagger, h = a.overwrite, _ = a.keyframes, p = a.defaults, m = a.scrollTrigger, b = a.yoyoEase, C = r.parent || we, S = (Ve(i) || xc(i) ? cn(i[0]) : "length" in r) ? [i] : wt(i), x, w, O, M, T, y, D, A;
    if (l._targets = S.length ? il(S) : ir("GSAP target " + i + " not found. https://gsap.com", !pt.nullTargetWarn) || [], l._ptLookup = [], l._overwrite = h, _ || d || Pr(c) || Pr(u)) {
      if (r = l.vars, x = l.timeline = new qe({
        data: "nested",
        defaults: p || {},
        targets: C && C.data === "nested" ? C.vars.targets : S
      }), x.kill(), x.parent = x._dp = Jt(l), x._start = 0, d || Pr(c) || Pr(u)) {
        if (M = S.length, D = d && zc(d), Kt(d))
          for (T in d)
            ~ef.indexOf(T) && (A || (A = {}), A[T] = d[T]);
        for (w = 0; w < M; w++)
          O = qr(r, tf), O.stagger = 0, b && (O.yoyoEase = b), A && mi(O, A), y = S[w], O.duration = +Xi(c, Jt(l), w, y, S), O.delay = (+Xi(u, Jt(l), w, y, S) || 0) - l._delay, !d && M === 1 && O.delay && (l._delay = u = O.delay, l._start += u, O.delay = 0), x.to(y, O, D ? D(w, y, S) : 0), x._ease = ie.none;
        x.duration() ? c = u = 0 : l.timeline = 0;
      } else if (_) {
        Wi(gt(x.vars.defaults, {
          ease: "none"
        })), x._ease = Yn(_.ease || r.ease || "none");
        var P = 0, L, X, Q;
        if (Ve(_))
          _.forEach(function(k) {
            return x.to(S, k, ">");
          }), x.duration();
        else {
          O = {};
          for (T in _)
            T === "ease" || T === "easeEach" || Wg(T, _[T], O, _.easeEach);
          for (T in O)
            for (L = O[T].sort(function(k, B) {
              return k.t - B.t;
            }), P = 0, w = 0; w < L.length; w++)
              X = L[w], Q = {
                ease: X.e,
                duration: (X.t - (w ? L[w - 1].t : 0)) / 100 * c
              }, Q[T] = X.v, x.to(S, Q, P), P += Q.duration;
          x.duration() < c && x.to({}, {
            duration: c - x.duration()
          });
        }
      }
      c || l.duration(c = x.duration());
    } else
      l.timeline = 0;
    return h === !0 && !Go && (mn = Jt(l), we.killTweensOf(S), mn = 0), jt(C, Jt(l), s), r.reversed && l.reverse(), r.paused && l.paused(!0), (f || !c && !_ && l._start === Ae(C._time) && tt(f) && wg(Jt(l)) && C.data !== "nested") && (l._tTime = -fe, l.render(Math.max(0, -u) || 0)), m && Fc(Jt(l), m), l;
  }
  var n = e.prototype;
  return n.render = function(r, s, o) {
    var l = this._time, a = this._tDur, c = this._dur, u = r < 0, f = r > a - fe && !u ? a : r < fe ? 0 : r, d, h, _, p, m, b, C, S, x;
    if (!c)
      Sg(this, r, s, o);
    else if (f !== this._tTime || !r || o || !this._initted && this._tTime || this._startAt && this._zTime < 0 !== u || this._lazy) {
      if (d = f, S = this.timeline, this._repeat) {
        if (p = c + this._rDelay, this._repeat < -1 && u)
          return this.totalTime(p * 100 + r, s, o);
        if (d = Ae(f % p), f === a ? (_ = this._repeat, d = c) : (m = Ae(f / p), _ = ~~m, _ && _ === m ? (d = c, _--) : d > c && (d = c)), b = this._yoyo && _ & 1, b && (x = this._yEase, d = c - d), m = vi(this._tTime, p), d === l && !o && this._initted && _ === m)
          return this._tTime = f, this;
        _ !== m && (S && this._yEase && Gc(S, b), this.vars.repeatRefresh && !b && !this._lock && d !== p && this._initted && (this._lock = o = 1, this.render(Ae(p * _), !0).invalidate()._lock = 0));
      }
      if (!this._initted) {
        if ($c(this, u ? r : d, o, s, f))
          return this._tTime = 0, this;
        if (l !== this._time && !(o && this.vars.repeatRefresh && _ !== m))
          return this;
        if (c !== this._dur)
          return this.render(r, s, o);
      }
      if (this._tTime = f, this._time = d, !this._act && this._ts && (this._act = 1, this._lazy = 0), this.ratio = C = (x || this._ease)(d / c), this._from && (this.ratio = C = 1 - C), !l && f && !s && !m && (ht(this, "onStart"), this._tTime !== f))
        return this;
      for (h = this._pt; h; )
        h.r(C, h.d), h = h._next;
      S && S.render(r < 0 ? r : S._dur * S._ease(d / this._dur), s, o) || this._startAt && (this._zTime = r), this._onUpdate && !s && (u && fo(this, r, s, o), ht(this, "onUpdate")), this._repeat && _ !== m && this.vars.onRepeat && !s && this.parent && ht(this, "onRepeat"), (f === this._tDur || !f) && this._tTime === f && (u && !this._onUpdate && fo(this, r, !0, !0), (r || !c) && (f === this._tDur && this._ts > 0 || !f && this._ts < 0) && On(this, 1), !s && !(u && !l) && (f || l || b) && (ht(this, f === a ? "onComplete" : "onReverseComplete", !0), this._prom && !(f < a && this.timeScale() > 0) && this._prom()));
    }
    return this;
  }, n.targets = function() {
    return this._targets;
  }, n.invalidate = function(r) {
    return (!r || !this.vars.runBackwards) && (this._startAt = 0), this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0, this._ptLookup = [], this.timeline && this.timeline.invalidate(r), t.prototype.invalidate.call(this, r);
  }, n.resetTo = function(r, s, o, l, a) {
    or || ct.wake(), this._ts || this.play();
    var c = Math.min(this._dur, (this._dp._time - this._start) * this._ts), u;
    return this._initted || ol(this, c), u = this._ease(c / this._dur), jg(this, r, s, o, l, u, c, a) ? this.resetTo(r, s, o, l, 1) : (ms(this, 0), this.parent || Ic(this._dp, this, "_first", "_last", this._dp._sort ? "_start" : 0), this.render(0));
  }, n.kill = function(r, s) {
    if (s === void 0 && (s = "all"), !r && (!s || s === "all"))
      return this._lazy = this._pt = 0, this.parent ? Ri(this) : this.scrollTrigger && this.scrollTrigger.kill(!!Le), this;
    if (this.timeline) {
      var o = this.timeline.totalDuration();
      return this.timeline.killTweensOf(r, s, mn && mn.vars.overwrite !== !0)._first || Ri(this), this.parent && o !== this.timeline.totalDuration() && yi(this, this._dur * this.timeline._tDur / o, 0, 1), this;
    }
    var l = this._targets, a = r ? wt(r) : l, c = this._ptLookup, u = this._pt, f, d, h, _, p, m, b;
    if ((!s || s === "all") && bg(l, a))
      return s === "all" && (this._pt = 0), Ri(this);
    for (f = this._op = this._op || [], s !== "all" && (Ie(s) && (p = {}, nt(s, function(C) {
      return p[C] = 1;
    }), s = p), s = Hg(l, s)), b = l.length; b--; )
      if (~a.indexOf(l[b])) {
        d = c[b], s === "all" ? (f[b] = s, _ = d, h = {}) : (h = f[b] = f[b] || {}, _ = s);
        for (p in _)
          m = d && d[p], m && ((!("kill" in m.d) || m.d.kill(p) === !0) && _s(this, m, "_pt"), delete d[p]), h !== "all" && (h[p] = 1);
      }
    return this._initted && !this._pt && u && Ri(this), this;
  }, e.to = function(r, s) {
    return new e(r, s, arguments[2]);
  }, e.from = function(r, s) {
    return Yi(1, arguments);
  }, e.delayedCall = function(r, s, o, l) {
    return new e(s, 0, {
      immediateRender: !1,
      lazy: !1,
      overwrite: !1,
      delay: r,
      onComplete: s,
      onReverseComplete: s,
      onCompleteParams: o,
      onReverseCompleteParams: o,
      callbackScope: l
    });
  }, e.fromTo = function(r, s, o) {
    return Yi(2, arguments);
  }, e.set = function(r, s) {
    return s.duration = 0, s.repeatDelay || (s.repeat = 0), new e(r, s);
  }, e.killTweensOf = function(r, s, o) {
    return we.killTweensOf(r, s, o);
  }, e;
})(lr);
gt(Ee.prototype, {
  _targets: [],
  _lazy: 0,
  _startAt: 0,
  _op: 0,
  _onInit: 0
});
nt("staggerTo,staggerFrom,staggerFromTo", function(t) {
  Ee[t] = function() {
    var e = new qe(), n = po.call(arguments, 0);
    return n.splice(t === "staggerFromTo" ? 5 : 4, 0, 0), e[t].apply(e, n);
  };
});
var ll = function(e, n, i) {
  return e[n] = i;
}, nf = function(e, n, i) {
  return e[n](i);
}, Yg = function(e, n, i, r) {
  return e[n](r.fp, i);
}, Xg = function(e, n, i) {
  return e.setAttribute(n, i);
}, al = function(e, n) {
  return Ce(e[n]) ? nf : Zo(e[n]) && e.setAttribute ? Xg : ll;
}, rf = function(e, n) {
  return n.set(n.t, n.p, Math.round((n.s + n.c * e) * 1e6) / 1e6, n);
}, Kg = function(e, n) {
  return n.set(n.t, n.p, !!(n.s + n.c * e), n);
}, sf = function(e, n) {
  var i = n._pt, r = "";
  if (!e && n.b)
    r = n.b;
  else if (e === 1 && n.e)
    r = n.e;
  else {
    for (; i; )
      r = i.p + (i.m ? i.m(i.s + i.c * e) : Math.round((i.s + i.c * e) * 1e4) / 1e4) + r, i = i._next;
    r += n.c;
  }
  n.set(n.t, n.p, r, n);
}, ul = function(e, n) {
  for (var i = n._pt; i; )
    i.r(e, i.d), i = i._next;
}, qg = function(e, n, i, r) {
  for (var s = this._pt, o; s; )
    o = s._next, s.p === r && s.modifier(e, n, i), s = o;
}, Gg = function(e) {
  for (var n = this._pt, i, r; n; )
    r = n._next, n.p === e && !n.op || n.op === e ? _s(this, n, "_pt") : n.dep || (i = 1), n = r;
  return !i;
}, Zg = function(e, n, i, r) {
  r.mSet(e, n, r.m.call(r.tween, i, r.mt), r);
}, of = function(e) {
  for (var n = e._pt, i, r, s, o; n; ) {
    for (i = n._next, r = s; r && r.pr > n.pr; )
      r = r._next;
    (n._prev = r ? r._prev : o) ? n._prev._next = n : s = n, (n._next = r) ? r._prev = n : o = n, n = i;
  }
  e._pt = s;
}, it = /* @__PURE__ */ (function() {
  function t(n, i, r, s, o, l, a, c, u) {
    this.t = i, this.s = s, this.c = o, this.p = r, this.r = l || rf, this.d = a || this, this.set = c || ll, this.pr = u || 0, this._next = n, n && (n._prev = this);
  }
  var e = t.prototype;
  return e.modifier = function(i, r, s) {
    this.mSet = this.mSet || this.set, this.set = Zg, this.m = i, this.mt = s, this.tween = r;
  }, t;
})();
nt(nl + "parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger", function(t) {
  return tl[t] = 1;
});
_t.TweenMax = _t.TweenLite = Ee;
_t.TimelineLite = _t.TimelineMax = qe;
we = new qe({
  sortChildren: !1,
  defaults: gi,
  autoRemoveChildren: !0,
  id: "root",
  smoothChildTiming: !0
});
pt.stringFilter = Kc;
var Xn = [], Ir = {}, Jg = [], Ta = 0, Qg = 0, Vs = function(e) {
  return (Ir[e] || Jg).map(function(n) {
    return n();
  });
}, vo = function() {
  var e = Date.now(), n = [];
  e - Ta > 2 && (Vs("matchMediaInit"), Xn.forEach(function(i) {
    var r = i.queries, s = i.conditions, o, l, a, c;
    for (l in r)
      o = Nt.matchMedia(r[l]).matches, o && (a = 1), o !== s[l] && (s[l] = o, c = 1);
    c && (i.revert(), a && n.push(i));
  }), Vs("matchMediaRevert"), n.forEach(function(i) {
    return i.onMatch(i, function(r) {
      return i.add(null, r);
    });
  }), Ta = e, Vs("matchMedia"));
}, lf = /* @__PURE__ */ (function() {
  function t(n, i) {
    this.selector = i && _o(i), this.data = [], this._r = [], this.isReverted = !1, this.id = Qg++, n && this.add(n);
  }
  var e = t.prototype;
  return e.add = function(i, r, s) {
    Ce(i) && (s = r, r = i, i = Ce);
    var o = this, l = function() {
      var c = be, u = o.selector, f;
      return c && c !== o && c.data.push(o), s && (o.selector = _o(s)), be = o, f = r.apply(o, arguments), Ce(f) && o._r.push(f), be = c, o.selector = u, o.isReverted = !1, f;
    };
    return o.last = l, i === Ce ? l(o, function(a) {
      return o.add(null, a);
    }) : i ? o[i] = l : l;
  }, e.ignore = function(i) {
    var r = be;
    be = null, i(this), be = r;
  }, e.getTweens = function() {
    var i = [];
    return this.data.forEach(function(r) {
      return r instanceof t ? i.push.apply(i, r.getTweens()) : r instanceof Ee && !(r.parent && r.parent.data === "nested") && i.push(r);
    }), i;
  }, e.clear = function() {
    this._r.length = this.data.length = 0;
  }, e.kill = function(i, r) {
    var s = this;
    if (i ? (function() {
      for (var l = s.getTweens(), a = s.data.length, c; a--; )
        c = s.data[a], c.data === "isFlip" && (c.revert(), c.getChildren(!0, !0, !1).forEach(function(u) {
          return l.splice(l.indexOf(u), 1);
        }));
      for (l.map(function(u) {
        return {
          g: u._dur || u._delay || u._sat && !u._sat.vars.immediateRender ? u.globalTime(0) : -1 / 0,
          t: u
        };
      }).sort(function(u, f) {
        return f.g - u.g || -1 / 0;
      }).forEach(function(u) {
        return u.t.revert(i);
      }), a = s.data.length; a--; )
        c = s.data[a], c instanceof qe ? c.data !== "nested" && (c.scrollTrigger && c.scrollTrigger.revert(), c.kill()) : !(c instanceof Ee) && c.revert && c.revert(i);
      s._r.forEach(function(u) {
        return u(i, s);
      }), s.isReverted = !0;
    })() : this.data.forEach(function(l) {
      return l.kill && l.kill();
    }), this.clear(), r)
      for (var o = Xn.length; o--; )
        Xn[o].id === this.id && Xn.splice(o, 1);
  }, e.revert = function(i) {
    this.kill(i || {});
  }, t;
})(), em = /* @__PURE__ */ (function() {
  function t(n) {
    this.contexts = [], this.scope = n, be && be.data.push(this);
  }
  var e = t.prototype;
  return e.add = function(i, r, s) {
    Kt(i) || (i = {
      matches: i
    });
    var o = new lf(0, s || this.scope), l = o.conditions = {}, a, c, u;
    be && !o.selector && (o.selector = be.selector), this.contexts.push(o), r = o.add("onMatch", r), o.queries = i;
    for (c in i)
      c === "all" ? u = 1 : (a = Nt.matchMedia(i[c]), a && (Xn.indexOf(o) < 0 && Xn.push(o), (l[c] = a.matches) && (u = 1), a.addListener ? a.addListener(vo) : a.addEventListener("change", vo)));
    return u && r(o, function(f) {
      return o.add(null, f);
    }), this;
  }, e.revert = function(i) {
    this.kill(i || {});
  }, e.kill = function(i) {
    this.contexts.forEach(function(r) {
      return r.kill(i, !0);
    });
  }, t;
})(), Zr = {
  registerPlugin: function() {
    for (var e = arguments.length, n = new Array(e), i = 0; i < e; i++)
      n[i] = arguments[i];
    n.forEach(function(r) {
      return Wc(r);
    });
  },
  timeline: function(e) {
    return new qe(e);
  },
  getTweensOf: function(e, n) {
    return we.getTweensOf(e, n);
  },
  getProperty: function(e, n, i, r) {
    Ie(e) && (e = wt(e)[0]);
    var s = Hn(e || {}).get, o = i ? Rc : kc;
    return i === "native" && (i = ""), e && (n ? o((ut[n] && ut[n].get || s)(e, n, i, r)) : function(l, a, c) {
      return o((ut[l] && ut[l].get || s)(e, l, a, c));
    });
  },
  quickSetter: function(e, n, i) {
    if (e = wt(e), e.length > 1) {
      var r = e.map(function(u) {
        return ot.quickSetter(u, n, i);
      }), s = r.length;
      return function(u) {
        for (var f = s; f--; )
          r[f](u);
      };
    }
    e = e[0] || {};
    var o = ut[n], l = Hn(e), a = l.harness && (l.harness.aliases || {})[n] || n, c = o ? function(u) {
      var f = new o();
      ri._pt = 0, f.init(e, i ? u + i : u, ri, 0, [e]), f.render(1, f), ri._pt && ul(1, ri);
    } : l.set(e, a);
    return o ? c : function(u) {
      return c(e, a, i ? u + i : u, l, 1);
    };
  },
  quickTo: function(e, n, i) {
    var r, s = ot.to(e, gt((r = {}, r[n] = "+=0.1", r.paused = !0, r.stagger = 0, r), i || {})), o = function(a, c, u) {
      return s.resetTo(n, a, c, u);
    };
    return o.tween = s, o;
  },
  isTweening: function(e) {
    return we.getTweensOf(e, !0).length > 0;
  },
  defaults: function(e) {
    return e && e.ease && (e.ease = Yn(e.ease, gi.ease)), va(gi, e || {});
  },
  config: function(e) {
    return va(pt, e || {});
  },
  registerEffect: function(e) {
    var n = e.name, i = e.effect, r = e.plugins, s = e.defaults, o = e.extendTimeline;
    (r || "").split(",").forEach(function(l) {
      return l && !ut[l] && !_t[l] && ir(n + " effect requires " + l + " plugin.");
    }), Ls[n] = function(l, a, c) {
      return i(wt(l), gt(a || {}, s), c);
    }, o && (qe.prototype[n] = function(l, a, c) {
      return this.add(Ls[n](l, Kt(a) ? a : (c = a) && {}, this), c);
    });
  },
  registerEase: function(e, n) {
    ie[e] = Yn(n);
  },
  parseEase: function(e, n) {
    return arguments.length ? Yn(e, n) : ie;
  },
  getById: function(e) {
    return we.getById(e);
  },
  exportRoot: function(e, n) {
    e === void 0 && (e = {});
    var i = new qe(e), r, s;
    for (i.smoothChildTiming = tt(e.smoothChildTiming), we.remove(i), i._dp = 0, i._time = i._tTime = we._time, r = we._first; r; )
      s = r._next, (n || !(!r._dur && r instanceof Ee && r.vars.onComplete === r._targets[0])) && jt(i, r, r._start - r._delay), r = s;
    return jt(we, i, 0), i;
  },
  context: function(e, n) {
    return e ? new lf(e, n) : be;
  },
  matchMedia: function(e) {
    return new em(e);
  },
  matchMediaRefresh: function() {
    return Xn.forEach(function(e) {
      var n = e.conditions, i, r;
      for (r in n)
        n[r] && (n[r] = !1, i = 1);
      i && e.revert();
    }) || vo();
  },
  addEventListener: function(e, n) {
    var i = Ir[e] || (Ir[e] = []);
    ~i.indexOf(n) || i.push(n);
  },
  removeEventListener: function(e, n) {
    var i = Ir[e], r = i && i.indexOf(n);
    r >= 0 && i.splice(r, 1);
  },
  utils: {
    wrap: Rg,
    wrapYoyo: Ig,
    distribute: zc,
    random: Vc,
    snap: Nc,
    normalize: kg,
    getUnit: Ne,
    clamp: Og,
    splitColor: Yc,
    toArray: wt,
    selector: _o,
    mapRange: jc,
    pipe: Ag,
    unitize: Mg,
    interpolate: Dg,
    shuffle: Bc
  },
  install: Pc,
  effects: Ls,
  ticker: ct,
  updateRoot: qe.updateRoot,
  plugins: ut,
  globalTimeline: we,
  core: {
    PropTween: it,
    globals: Oc,
    Tween: Ee,
    Timeline: qe,
    Animation: lr,
    getCache: Hn,
    _removeLinkedListItem: _s,
    reverting: function() {
      return Le;
    },
    context: function(e) {
      return e && be && (be.data.push(e), e._ctx = be), be;
    },
    suppressOverwrites: function(e) {
      return Go = e;
    }
  }
};
nt("to,from,fromTo,delayedCall,set,killTweensOf", function(t) {
  return Zr[t] = Ee[t];
});
ct.add(qe.updateRoot);
ri = Zr.to({}, {
  duration: 0
});
var tm = function(e, n) {
  for (var i = e._pt; i && i.p !== n && i.op !== n && i.fp !== n; )
    i = i._next;
  return i;
}, nm = function(e, n) {
  var i = e._targets, r, s, o;
  for (r in n)
    for (s = i.length; s--; )
      o = e._ptLookup[s][r], o && (o = o.d) && (o._pt && (o = tm(o, r)), o && o.modifier && o.modifier(n[r], e, i[s], r));
}, Us = function(e, n) {
  return {
    name: e,
    headless: 1,
    rawVars: 1,
    //don't pre-process function-based values or "random()" strings.
    init: function(r, s, o) {
      o._onInit = function(l) {
        var a, c;
        if (Ie(s) && (a = {}, nt(s, function(u) {
          return a[u] = 1;
        }), s = a), n) {
          a = {};
          for (c in s)
            a[c] = n(s[c]);
          s = a;
        }
        nm(l, s);
      };
    }
  };
}, ot = Zr.registerPlugin({
  name: "attr",
  init: function(e, n, i, r, s) {
    var o, l, a;
    this.tween = i;
    for (o in n)
      a = e.getAttribute(o) || "", l = this.add(e, "setAttribute", (a || 0) + "", n[o], r, s, 0, 0, o), l.op = o, l.b = a, this._props.push(o);
  },
  render: function(e, n) {
    for (var i = n._pt; i; )
      Le ? i.set(i.t, i.p, i.b, i) : i.r(e, i.d), i = i._next;
  }
}, {
  name: "endArray",
  headless: 1,
  init: function(e, n) {
    for (var i = n.length; i--; )
      this.add(e, i, e[i] || 0, n[i], 0, 0, 0, 0, 0, 1);
  }
}, Us("roundProps", go), Us("modifiers"), Us("snap", Nc)) || Zr;
Ee.version = qe.version = ot.version = "3.13.0";
Cc = 1;
Jo() && bi();
ie.Power0;
ie.Power1;
ie.Power2;
ie.Power3;
ie.Power4;
ie.Linear;
ie.Quad;
ie.Cubic;
ie.Quart;
ie.Quint;
ie.Strong;
ie.Elastic;
ie.Back;
ie.SteppedEase;
ie.Bounce;
ie.Sine;
ie.Expo;
ie.Circ;
/*!
 * CSSPlugin 3.13.0
 * https://gsap.com
 *
 * Copyright 2008-2025, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/
var Sa, vn, fi, cl, zn, Ca, fl, im = function() {
  return typeof window < "u";
}, fn = {}, Ln = 180 / Math.PI, di = Math.PI / 180, ti = Math.atan2, Pa = 1e8, dl = /([A-Z])/g, rm = /(left|right|width|margin|padding|x)/i, sm = /[\s,\(]\S/, Ht = {
  autoAlpha: "opacity,visibility",
  scale: "scaleX,scaleY",
  alpha: "opacity"
}, yo = function(e, n) {
  return n.set(n.t, n.p, Math.round((n.s + n.c * e) * 1e4) / 1e4 + n.u, n);
}, om = function(e, n) {
  return n.set(n.t, n.p, e === 1 ? n.e : Math.round((n.s + n.c * e) * 1e4) / 1e4 + n.u, n);
}, lm = function(e, n) {
  return n.set(n.t, n.p, e ? Math.round((n.s + n.c * e) * 1e4) / 1e4 + n.u : n.b, n);
}, am = function(e, n) {
  var i = n.s + n.c * e;
  n.set(n.t, n.p, ~~(i + (i < 0 ? -0.5 : 0.5)) + n.u, n);
}, af = function(e, n) {
  return n.set(n.t, n.p, e ? n.e : n.b, n);
}, uf = function(e, n) {
  return n.set(n.t, n.p, e !== 1 ? n.b : n.e, n);
}, um = function(e, n, i) {
  return e.style[n] = i;
}, cm = function(e, n, i) {
  return e.style.setProperty(n, i);
}, fm = function(e, n, i) {
  return e._gsap[n] = i;
}, dm = function(e, n, i) {
  return e._gsap.scaleX = e._gsap.scaleY = i;
}, hm = function(e, n, i, r, s) {
  var o = e._gsap;
  o.scaleX = o.scaleY = i, o.renderTransform(s, o);
}, pm = function(e, n, i, r, s) {
  var o = e._gsap;
  o[n] = i, o.renderTransform(s, o);
}, Te = "transform", rt = Te + "Origin", _m = function t(e, n) {
  var i = this, r = this.target, s = r.style, o = r._gsap;
  if (e in fn && s) {
    if (this.tfm = this.tfm || {}, e !== "transform")
      e = Ht[e] || e, ~e.indexOf(",") ? e.split(",").forEach(function(l) {
        return i.tfm[l] = en(r, l);
      }) : this.tfm[e] = o.x ? o[e] : en(r, e), e === rt && (this.tfm.zOrigin = o.zOrigin);
    else
      return Ht.transform.split(",").forEach(function(l) {
        return t.call(i, l, n);
      });
    if (this.props.indexOf(Te) >= 0)
      return;
    o.svg && (this.svgo = r.getAttribute("data-svg-origin"), this.props.push(rt, n, "")), e = Te;
  }
  (s || n) && this.props.push(e, n, s[e]);
}, cf = function(e) {
  e.translate && (e.removeProperty("translate"), e.removeProperty("scale"), e.removeProperty("rotate"));
}, gm = function() {
  var e = this.props, n = this.target, i = n.style, r = n._gsap, s, o;
  for (s = 0; s < e.length; s += 3)
    e[s + 1] ? e[s + 1] === 2 ? n[e[s]](e[s + 2]) : n[e[s]] = e[s + 2] : e[s + 2] ? i[e[s]] = e[s + 2] : i.removeProperty(e[s].substr(0, 2) === "--" ? e[s] : e[s].replace(dl, "-$1").toLowerCase());
  if (this.tfm) {
    for (o in this.tfm)
      r[o] = this.tfm[o];
    r.svg && (r.renderTransform(), n.setAttribute("data-svg-origin", this.svgo || "")), s = fl(), (!s || !s.isStart) && !i[Te] && (cf(i), r.zOrigin && i[rt] && (i[rt] += " " + r.zOrigin + "px", r.zOrigin = 0, r.renderTransform()), r.uncache = 1);
  }
}, ff = function(e, n) {
  var i = {
    target: e,
    props: [],
    revert: gm,
    save: _m
  };
  return e._gsap || ot.core.getCache(e), n && e.style && e.nodeType && n.split(",").forEach(function(r) {
    return i.save(r);
  }), i;
}, df, bo = function(e, n) {
  var i = vn.createElementNS ? vn.createElementNS((n || "http://www.w3.org/1999/xhtml").replace(/^https/, "http"), e) : vn.createElement(e);
  return i && i.style ? i : vn.createElement(e);
}, Tt = function t(e, n, i) {
  var r = getComputedStyle(e);
  return r[n] || r.getPropertyValue(n.replace(dl, "-$1").toLowerCase()) || r.getPropertyValue(n) || !i && t(e, xi(n) || n, 1) || "";
}, Oa = "O,Moz,ms,Ms,Webkit".split(","), xi = function(e, n, i) {
  var r = n || zn, s = r.style, o = 5;
  if (e in s && !i)
    return e;
  for (e = e.charAt(0).toUpperCase() + e.substr(1); o-- && !(Oa[o] + e in s); )
    ;
  return o < 0 ? null : (o === 3 ? "ms" : o >= 0 ? Oa[o] : "") + e;
}, xo = function() {
  im() && window.document && (Sa = window, vn = Sa.document, fi = vn.documentElement, zn = bo("div") || {
    style: {}
  }, bo("div"), Te = xi(Te), rt = Te + "Origin", zn.style.cssText = "border-width:0;line-height:0;position:absolute;padding:0", df = !!xi("perspective"), fl = ot.core.reverting, cl = 1);
}, Ea = function(e) {
  var n = e.ownerSVGElement, i = bo("svg", n && n.getAttribute("xmlns") || "http://www.w3.org/2000/svg"), r = e.cloneNode(!0), s;
  r.style.display = "block", i.appendChild(r), fi.appendChild(i);
  try {
    s = r.getBBox();
  } catch {
  }
  return i.removeChild(r), fi.removeChild(i), s;
}, Aa = function(e, n) {
  for (var i = n.length; i--; )
    if (e.hasAttribute(n[i]))
      return e.getAttribute(n[i]);
}, hf = function(e) {
  var n, i;
  try {
    n = e.getBBox();
  } catch {
    n = Ea(e), i = 1;
  }
  return n && (n.width || n.height) || i || (n = Ea(e)), n && !n.width && !n.x && !n.y ? {
    x: +Aa(e, ["x", "cx", "x1"]) || 0,
    y: +Aa(e, ["y", "cy", "y1"]) || 0,
    width: 0,
    height: 0
  } : n;
}, pf = function(e) {
  return !!(e.getCTM && (!e.parentNode || e.ownerSVGElement) && hf(e));
}, Kn = function(e, n) {
  if (n) {
    var i = e.style, r;
    n in fn && n !== rt && (n = Te), i.removeProperty ? (r = n.substr(0, 2), (r === "ms" || n.substr(0, 6) === "webkit") && (n = "-" + n), i.removeProperty(r === "--" ? n : n.replace(dl, "-$1").toLowerCase())) : i.removeAttribute(n);
  }
}, yn = function(e, n, i, r, s, o) {
  var l = new it(e._pt, n, i, 0, 1, o ? uf : af);
  return e._pt = l, l.b = r, l.e = s, e._props.push(i), l;
}, Ma = {
  deg: 1,
  rad: 1,
  turn: 1
}, mm = {
  grid: 1,
  flex: 1
}, En = function t(e, n, i, r) {
  var s = parseFloat(i) || 0, o = (i + "").trim().substr((s + "").length) || "px", l = zn.style, a = rm.test(n), c = e.tagName.toLowerCase() === "svg", u = (c ? "client" : "offset") + (a ? "Width" : "Height"), f = 100, d = r === "px", h = r === "%", _, p, m, b;
  if (r === o || !s || Ma[r] || Ma[o])
    return s;
  if (o !== "px" && !d && (s = t(e, n, i, "px")), b = e.getCTM && pf(e), (h || o === "%") && (fn[n] || ~n.indexOf("adius")))
    return _ = b ? e.getBBox()[a ? "width" : "height"] : e[u], Pe(h ? s / _ * f : s / 100 * _);
  if (l[a ? "width" : "height"] = f + (d ? o : r), p = r !== "rem" && ~n.indexOf("adius") || r === "em" && e.appendChild && !c ? e : e.parentNode, b && (p = (e.ownerSVGElement || {}).parentNode), (!p || p === vn || !p.appendChild) && (p = vn.body), m = p._gsap, m && h && m.width && a && m.time === ct.time && !m.uncache)
    return Pe(s / m.width * f);
  if (h && (n === "height" || n === "width")) {
    var C = e.style[n];
    e.style[n] = f + r, _ = e[u], C ? e.style[n] = C : Kn(e, n);
  } else
    (h || o === "%") && !mm[Tt(p, "display")] && (l.position = Tt(e, "position")), p === e && (l.position = "static"), p.appendChild(zn), _ = zn[u], p.removeChild(zn), l.position = "absolute";
  return a && h && (m = Hn(p), m.time = ct.time, m.width = p[u]), Pe(d ? _ * s / f : _ && s ? f / _ * s : 0);
}, en = function(e, n, i, r) {
  var s;
  return cl || xo(), n in Ht && n !== "transform" && (n = Ht[n], ~n.indexOf(",") && (n = n.split(",")[0])), fn[n] && n !== "transform" ? (s = ur(e, r), s = n !== "transformOrigin" ? s[n] : s.svg ? s.origin : Qr(Tt(e, rt)) + " " + s.zOrigin + "px") : (s = e.style[n], (!s || s === "auto" || r || ~(s + "").indexOf("calc(")) && (s = Jr[n] && Jr[n](e, n, i) || Tt(e, n) || Ac(e, n) || (n === "opacity" ? 1 : 0))), i && !~(s + "").trim().indexOf(" ") ? En(e, n, s, i) + i : s;
}, vm = function(e, n, i, r) {
  if (!i || i === "none") {
    var s = xi(n, e, 1), o = s && Tt(e, s, 1);
    o && o !== i ? (n = s, i = o) : n === "borderColor" && (i = Tt(e, "borderTopColor"));
  }
  var l = new it(this._pt, e.style, n, 0, 1, sf), a = 0, c = 0, u, f, d, h, _, p, m, b, C, S, x, w;
  if (l.b = i, l.e = r, i += "", r += "", r.substring(0, 6) === "var(--" && (r = Tt(e, r.substring(4, r.indexOf(")")))), r === "auto" && (p = e.style[n], e.style[n] = r, r = Tt(e, n) || r, p ? e.style[n] = p : Kn(e, n)), u = [i, r], Kc(u), i = u[0], r = u[1], d = i.match(ii) || [], w = r.match(ii) || [], w.length) {
    for (; f = ii.exec(r); )
      m = f[0], C = r.substring(a, f.index), _ ? _ = (_ + 1) % 5 : (C.substr(-5) === "rgba(" || C.substr(-5) === "hsla(") && (_ = 1), m !== (p = d[c++] || "") && (h = parseFloat(p) || 0, x = p.substr((h + "").length), m.charAt(1) === "=" && (m = ci(h, m) + x), b = parseFloat(m), S = m.substr((b + "").length), a = ii.lastIndex - S.length, S || (S = S || pt.units[n] || x, a === r.length && (r += S, l.e += S)), x !== S && (h = En(e, n, p, S) || 0), l._pt = {
        _next: l._pt,
        p: C || c === 1 ? C : ",",
        //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
        s: h,
        c: b - h,
        m: _ && _ < 4 || n === "zIndex" ? Math.round : 0
      });
    l.c = a < r.length ? r.substring(a, r.length) : "";
  } else
    l.r = n === "display" && r === "none" ? uf : af;
  return Tc.test(r) && (l.e = 0), this._pt = l, l;
}, ka = {
  top: "0%",
  bottom: "100%",
  left: "0%",
  right: "100%",
  center: "50%"
}, ym = function(e) {
  var n = e.split(" "), i = n[0], r = n[1] || "50%";
  return (i === "top" || i === "bottom" || r === "left" || r === "right") && (e = i, i = r, r = e), n[0] = ka[i] || i, n[1] = ka[r] || r, n.join(" ");
}, bm = function(e, n) {
  if (n.tween && n.tween._time === n.tween._dur) {
    var i = n.t, r = i.style, s = n.u, o = i._gsap, l, a, c;
    if (s === "all" || s === !0)
      r.cssText = "", a = 1;
    else
      for (s = s.split(","), c = s.length; --c > -1; )
        l = s[c], fn[l] && (a = 1, l = l === "transformOrigin" ? rt : Te), Kn(i, l);
    a && (Kn(i, Te), o && (o.svg && i.removeAttribute("transform"), r.scale = r.rotate = r.translate = "none", ur(i, 1), o.uncache = 1, cf(r)));
  }
}, Jr = {
  clearProps: function(e, n, i, r, s) {
    if (s.data !== "isFromStart") {
      var o = e._pt = new it(e._pt, n, i, 0, 0, bm);
      return o.u = r, o.pr = -10, o.tween = s, e._props.push(i), 1;
    }
  }
  /* className feature (about 0.4kb gzipped).
  , className(plugin, target, property, endValue, tween) {
  	let _renderClassName = (ratio, data) => {
  			data.css.render(ratio, data.css);
  			if (!ratio || ratio === 1) {
  				let inline = data.rmv,
  					target = data.t,
  					p;
  				target.setAttribute("class", ratio ? data.e : data.b);
  				for (p in inline) {
  					_removeProperty(target, p);
  				}
  			}
  		},
  		_getAllStyles = (target) => {
  			let styles = {},
  				computed = getComputedStyle(target),
  				p;
  			for (p in computed) {
  				if (isNaN(p) && p !== "cssText" && p !== "length") {
  					styles[p] = computed[p];
  				}
  			}
  			_setDefaults(styles, _parseTransform(target, 1));
  			return styles;
  		},
  		startClassList = target.getAttribute("class"),
  		style = target.style,
  		cssText = style.cssText,
  		cache = target._gsap,
  		classPT = cache.classPT,
  		inlineToRemoveAtEnd = {},
  		data = {t:target, plugin:plugin, rmv:inlineToRemoveAtEnd, b:startClassList, e:(endValue.charAt(1) !== "=") ? endValue : startClassList.replace(new RegExp("(?:\\s|^)" + endValue.substr(2) + "(?![\\w-])"), "") + ((endValue.charAt(0) === "+") ? " " + endValue.substr(2) : "")},
  		changingVars = {},
  		startVars = _getAllStyles(target),
  		transformRelated = /(transform|perspective)/i,
  		endVars, p;
  	if (classPT) {
  		classPT.r(1, classPT.d);
  		_removeLinkedListItem(classPT.d.plugin, classPT, "_pt");
  	}
  	target.setAttribute("class", data.e);
  	endVars = _getAllStyles(target, true);
  	target.setAttribute("class", startClassList);
  	for (p in endVars) {
  		if (endVars[p] !== startVars[p] && !transformRelated.test(p)) {
  			changingVars[p] = endVars[p];
  			if (!style[p] && style[p] !== "0") {
  				inlineToRemoveAtEnd[p] = 1;
  			}
  		}
  	}
  	cache.classPT = plugin._pt = new PropTween(plugin._pt, target, "className", 0, 0, _renderClassName, data, 0, -11);
  	if (style.cssText !== cssText) { //only apply if things change. Otherwise, in cases like a background-image that's pulled dynamically, it could cause a refresh. See https://gsap.com/forums/topic/20368-possible-gsap-bug-switching-classnames-in-chrome/.
  		style.cssText = cssText; //we recorded cssText before we swapped classes and ran _getAllStyles() because in cases when a className tween is overwritten, we remove all the related tweening properties from that class change (otherwise class-specific stuff can't override properties we've directly set on the target's style object due to specificity).
  	}
  	_parseTransform(target, true); //to clear the caching of transforms
  	data.css = new gsap.plugins.css();
  	data.css.init(target, changingVars, tween);
  	plugin._props.push(...data.css._props);
  	return 1;
  }
  */
}, ar = [1, 0, 0, 1, 0, 0], _f = {}, gf = function(e) {
  return e === "matrix(1, 0, 0, 1, 0, 0)" || e === "none" || !e;
}, Ra = function(e) {
  var n = Tt(e, Te);
  return gf(n) ? ar : n.substr(7).match(wc).map(Pe);
}, hl = function(e, n) {
  var i = e._gsap || Hn(e), r = e.style, s = Ra(e), o, l, a, c;
  return i.svg && e.getAttribute("transform") ? (a = e.transform.baseVal.consolidate().matrix, s = [a.a, a.b, a.c, a.d, a.e, a.f], s.join(",") === "1,0,0,1,0,0" ? ar : s) : (s === ar && !e.offsetParent && e !== fi && !i.svg && (a = r.display, r.display = "block", o = e.parentNode, (!o || !e.offsetParent && !e.getBoundingClientRect().width) && (c = 1, l = e.nextElementSibling, fi.appendChild(e)), s = Ra(e), a ? r.display = a : Kn(e, "display"), c && (l ? o.insertBefore(e, l) : o ? o.appendChild(e) : fi.removeChild(e))), n && s.length > 6 ? [s[0], s[1], s[4], s[5], s[12], s[13]] : s);
}, wo = function(e, n, i, r, s, o) {
  var l = e._gsap, a = s || hl(e, !0), c = l.xOrigin || 0, u = l.yOrigin || 0, f = l.xOffset || 0, d = l.yOffset || 0, h = a[0], _ = a[1], p = a[2], m = a[3], b = a[4], C = a[5], S = n.split(" "), x = parseFloat(S[0]) || 0, w = parseFloat(S[1]) || 0, O, M, T, y;
  i ? a !== ar && (M = h * m - _ * p) && (T = x * (m / M) + w * (-p / M) + (p * C - m * b) / M, y = x * (-_ / M) + w * (h / M) - (h * C - _ * b) / M, x = T, w = y) : (O = hf(e), x = O.x + (~S[0].indexOf("%") ? x / 100 * O.width : x), w = O.y + (~(S[1] || S[0]).indexOf("%") ? w / 100 * O.height : w)), r || r !== !1 && l.smooth ? (b = x - c, C = w - u, l.xOffset = f + (b * h + C * p) - b, l.yOffset = d + (b * _ + C * m) - C) : l.xOffset = l.yOffset = 0, l.xOrigin = x, l.yOrigin = w, l.smooth = !!r, l.origin = n, l.originIsAbsolute = !!i, e.style[rt] = "0px 0px", o && (yn(o, l, "xOrigin", c, x), yn(o, l, "yOrigin", u, w), yn(o, l, "xOffset", f, l.xOffset), yn(o, l, "yOffset", d, l.yOffset)), e.setAttribute("data-svg-origin", x + " " + w);
}, ur = function(e, n) {
  var i = e._gsap || new Jc(e);
  if ("x" in i && !n && !i.uncache)
    return i;
  var r = e.style, s = i.scaleX < 0, o = "px", l = "deg", a = getComputedStyle(e), c = Tt(e, rt) || "0", u, f, d, h, _, p, m, b, C, S, x, w, O, M, T, y, D, A, P, L, X, Q, k, B, U, te, oe, H, G, ae, me, xe;
  return u = f = d = p = m = b = C = S = x = 0, h = _ = 1, i.svg = !!(e.getCTM && pf(e)), a.translate && ((a.translate !== "none" || a.scale !== "none" || a.rotate !== "none") && (r[Te] = (a.translate !== "none" ? "translate3d(" + (a.translate + " 0 0").split(" ").slice(0, 3).join(", ") + ") " : "") + (a.rotate !== "none" ? "rotate(" + a.rotate + ") " : "") + (a.scale !== "none" ? "scale(" + a.scale.split(" ").join(",") + ") " : "") + (a[Te] !== "none" ? a[Te] : "")), r.scale = r.rotate = r.translate = "none"), M = hl(e, i.svg), i.svg && (i.uncache ? (U = e.getBBox(), c = i.xOrigin - U.x + "px " + (i.yOrigin - U.y) + "px", B = "") : B = !n && e.getAttribute("data-svg-origin"), wo(e, B || c, !!B || i.originIsAbsolute, i.smooth !== !1, M)), w = i.xOrigin || 0, O = i.yOrigin || 0, M !== ar && (A = M[0], P = M[1], L = M[2], X = M[3], u = Q = M[4], f = k = M[5], M.length === 6 ? (h = Math.sqrt(A * A + P * P), _ = Math.sqrt(X * X + L * L), p = A || P ? ti(P, A) * Ln : 0, C = L || X ? ti(L, X) * Ln + p : 0, C && (_ *= Math.abs(Math.cos(C * di))), i.svg && (u -= w - (w * A + O * L), f -= O - (w * P + O * X))) : (xe = M[6], ae = M[7], oe = M[8], H = M[9], G = M[10], me = M[11], u = M[12], f = M[13], d = M[14], T = ti(xe, G), m = T * Ln, T && (y = Math.cos(-T), D = Math.sin(-T), B = Q * y + oe * D, U = k * y + H * D, te = xe * y + G * D, oe = Q * -D + oe * y, H = k * -D + H * y, G = xe * -D + G * y, me = ae * -D + me * y, Q = B, k = U, xe = te), T = ti(-L, G), b = T * Ln, T && (y = Math.cos(-T), D = Math.sin(-T), B = A * y - oe * D, U = P * y - H * D, te = L * y - G * D, me = X * D + me * y, A = B, P = U, L = te), T = ti(P, A), p = T * Ln, T && (y = Math.cos(T), D = Math.sin(T), B = A * y + P * D, U = Q * y + k * D, P = P * y - A * D, k = k * y - Q * D, A = B, Q = U), m && Math.abs(m) + Math.abs(p) > 359.9 && (m = p = 0, b = 180 - b), h = Pe(Math.sqrt(A * A + P * P + L * L)), _ = Pe(Math.sqrt(k * k + xe * xe)), T = ti(Q, k), C = Math.abs(T) > 2e-4 ? T * Ln : 0, x = me ? 1 / (me < 0 ? -me : me) : 0), i.svg && (B = e.getAttribute("transform"), i.forceCSS = e.setAttribute("transform", "") || !gf(Tt(e, Te)), B && e.setAttribute("transform", B))), Math.abs(C) > 90 && Math.abs(C) < 270 && (s ? (h *= -1, C += p <= 0 ? 180 : -180, p += p <= 0 ? 180 : -180) : (_ *= -1, C += C <= 0 ? 180 : -180)), n = n || i.uncache, i.x = u - ((i.xPercent = u && (!n && i.xPercent || (Math.round(e.offsetWidth / 2) === Math.round(-u) ? -50 : 0))) ? e.offsetWidth * i.xPercent / 100 : 0) + o, i.y = f - ((i.yPercent = f && (!n && i.yPercent || (Math.round(e.offsetHeight / 2) === Math.round(-f) ? -50 : 0))) ? e.offsetHeight * i.yPercent / 100 : 0) + o, i.z = d + o, i.scaleX = Pe(h), i.scaleY = Pe(_), i.rotation = Pe(p) + l, i.rotationX = Pe(m) + l, i.rotationY = Pe(b) + l, i.skewX = C + l, i.skewY = S + l, i.transformPerspective = x + o, (i.zOrigin = parseFloat(c.split(" ")[2]) || !n && i.zOrigin || 0) && (r[rt] = Qr(c)), i.xOffset = i.yOffset = 0, i.force3D = pt.force3D, i.renderTransform = i.svg ? wm : df ? mf : xm, i.uncache = 0, i;
}, Qr = function(e) {
  return (e = e.split(" "))[0] + " " + e[1];
}, js = function(e, n, i) {
  var r = Ne(n);
  return Pe(parseFloat(n) + parseFloat(En(e, "x", i + "px", r))) + r;
}, xm = function(e, n) {
  n.z = "0px", n.rotationY = n.rotationX = "0deg", n.force3D = 0, mf(e, n);
}, Dn = "0deg", Ei = "0px", Fn = ") ", mf = function(e, n) {
  var i = n || this, r = i.xPercent, s = i.yPercent, o = i.x, l = i.y, a = i.z, c = i.rotation, u = i.rotationY, f = i.rotationX, d = i.skewX, h = i.skewY, _ = i.scaleX, p = i.scaleY, m = i.transformPerspective, b = i.force3D, C = i.target, S = i.zOrigin, x = "", w = b === "auto" && e && e !== 1 || b === !0;
  if (S && (f !== Dn || u !== Dn)) {
    var O = parseFloat(u) * di, M = Math.sin(O), T = Math.cos(O), y;
    O = parseFloat(f) * di, y = Math.cos(O), o = js(C, o, M * y * -S), l = js(C, l, -Math.sin(O) * -S), a = js(C, a, T * y * -S + S);
  }
  m !== Ei && (x += "perspective(" + m + Fn), (r || s) && (x += "translate(" + r + "%, " + s + "%) "), (w || o !== Ei || l !== Ei || a !== Ei) && (x += a !== Ei || w ? "translate3d(" + o + ", " + l + ", " + a + ") " : "translate(" + o + ", " + l + Fn), c !== Dn && (x += "rotate(" + c + Fn), u !== Dn && (x += "rotateY(" + u + Fn), f !== Dn && (x += "rotateX(" + f + Fn), (d !== Dn || h !== Dn) && (x += "skew(" + d + ", " + h + Fn), (_ !== 1 || p !== 1) && (x += "scale(" + _ + ", " + p + Fn), C.style[Te] = x || "translate(0, 0)";
}, wm = function(e, n) {
  var i = n || this, r = i.xPercent, s = i.yPercent, o = i.x, l = i.y, a = i.rotation, c = i.skewX, u = i.skewY, f = i.scaleX, d = i.scaleY, h = i.target, _ = i.xOrigin, p = i.yOrigin, m = i.xOffset, b = i.yOffset, C = i.forceCSS, S = parseFloat(o), x = parseFloat(l), w, O, M, T, y;
  a = parseFloat(a), c = parseFloat(c), u = parseFloat(u), u && (u = parseFloat(u), c += u, a += u), a || c ? (a *= di, c *= di, w = Math.cos(a) * f, O = Math.sin(a) * f, M = Math.sin(a - c) * -d, T = Math.cos(a - c) * d, c && (u *= di, y = Math.tan(c - u), y = Math.sqrt(1 + y * y), M *= y, T *= y, u && (y = Math.tan(u), y = Math.sqrt(1 + y * y), w *= y, O *= y)), w = Pe(w), O = Pe(O), M = Pe(M), T = Pe(T)) : (w = f, T = d, O = M = 0), (S && !~(o + "").indexOf("px") || x && !~(l + "").indexOf("px")) && (S = En(h, "x", o, "px"), x = En(h, "y", l, "px")), (_ || p || m || b) && (S = Pe(S + _ - (_ * w + p * M) + m), x = Pe(x + p - (_ * O + p * T) + b)), (r || s) && (y = h.getBBox(), S = Pe(S + r / 100 * y.width), x = Pe(x + s / 100 * y.height)), y = "matrix(" + w + "," + O + "," + M + "," + T + "," + S + "," + x + ")", h.setAttribute("transform", y), C && (h.style[Te] = y);
}, Tm = function(e, n, i, r, s) {
  var o = 360, l = Ie(s), a = parseFloat(s) * (l && ~s.indexOf("rad") ? Ln : 1), c = a - r, u = r + c + "deg", f, d;
  return l && (f = s.split("_")[1], f === "short" && (c %= o, c !== c % (o / 2) && (c += c < 0 ? o : -o)), f === "cw" && c < 0 ? c = (c + o * Pa) % o - ~~(c / o) * o : f === "ccw" && c > 0 && (c = (c - o * Pa) % o - ~~(c / o) * o)), e._pt = d = new it(e._pt, n, i, r, c, om), d.e = u, d.u = "deg", e._props.push(i), d;
}, Ia = function(e, n) {
  for (var i in n)
    e[i] = n[i];
  return e;
}, Sm = function(e, n, i) {
  var r = Ia({}, i._gsap), s = "perspective,force3D,transformOrigin,svgOrigin", o = i.style, l, a, c, u, f, d, h, _;
  r.svg ? (c = i.getAttribute("transform"), i.setAttribute("transform", ""), o[Te] = n, l = ur(i, 1), Kn(i, Te), i.setAttribute("transform", c)) : (c = getComputedStyle(i)[Te], o[Te] = n, l = ur(i, 1), o[Te] = c);
  for (a in fn)
    c = r[a], u = l[a], c !== u && s.indexOf(a) < 0 && (h = Ne(c), _ = Ne(u), f = h !== _ ? En(i, a, c, _) : parseFloat(c), d = parseFloat(u), e._pt = new it(e._pt, l, a, f, d - f, yo), e._pt.u = _ || 0, e._props.push(a));
  Ia(l, r);
};
nt("padding,margin,Width,Radius", function(t, e) {
  var n = "Top", i = "Right", r = "Bottom", s = "Left", o = (e < 3 ? [n, i, r, s] : [n + s, n + i, r + i, r + s]).map(function(l) {
    return e < 2 ? t + l : "border" + l + t;
  });
  Jr[e > 1 ? "border" + t : t] = function(l, a, c, u, f) {
    var d, h;
    if (arguments.length < 4)
      return d = o.map(function(_) {
        return en(l, _, c);
      }), h = d.join(" "), h.split(d[0]).length === 5 ? d[0] : h;
    d = (u + "").split(" "), h = {}, o.forEach(function(_, p) {
      return h[_] = d[p] = d[p] || d[(p - 1) / 2 | 0];
    }), l.init(a, h, f);
  };
});
var vf = {
  name: "css",
  register: xo,
  targetTest: function(e) {
    return e.style && e.nodeType;
  },
  init: function(e, n, i, r, s) {
    var o = this._props, l = e.style, a = i.vars.startAt, c, u, f, d, h, _, p, m, b, C, S, x, w, O, M, T;
    cl || xo(), this.styles = this.styles || ff(e), T = this.styles.props, this.tween = i;
    for (p in n)
      if (p !== "autoRound" && (u = n[p], !(ut[p] && Qc(p, n, i, r, e, s)))) {
        if (h = typeof u, _ = Jr[p], h === "function" && (u = u.call(i, r, e, s), h = typeof u), h === "string" && ~u.indexOf("random(") && (u = sr(u)), _)
          _(this, e, p, u, i) && (M = 1);
        else if (p.substr(0, 2) === "--")
          c = (getComputedStyle(e).getPropertyValue(p) + "").trim(), u += "", Sn.lastIndex = 0, Sn.test(c) || (m = Ne(c), b = Ne(u)), b ? m !== b && (c = En(e, p, c, b) + b) : m && (u += m), this.add(l, "setProperty", c, u, r, s, 0, 0, p), o.push(p), T.push(p, 0, l[p]);
        else if (h !== "undefined") {
          if (a && p in a ? (c = typeof a[p] == "function" ? a[p].call(i, r, e, s) : a[p], Ie(c) && ~c.indexOf("random(") && (c = sr(c)), Ne(c + "") || c === "auto" || (c += pt.units[p] || Ne(en(e, p)) || ""), (c + "").charAt(1) === "=" && (c = en(e, p))) : c = en(e, p), d = parseFloat(c), C = h === "string" && u.charAt(1) === "=" && u.substr(0, 2), C && (u = u.substr(2)), f = parseFloat(u), p in Ht && (p === "autoAlpha" && (d === 1 && en(e, "visibility") === "hidden" && f && (d = 0), T.push("visibility", 0, l.visibility), yn(this, l, "visibility", d ? "inherit" : "hidden", f ? "inherit" : "hidden", !f)), p !== "scale" && p !== "transform" && (p = Ht[p], ~p.indexOf(",") && (p = p.split(",")[0]))), S = p in fn, S) {
            if (this.styles.save(p), h === "string" && u.substring(0, 6) === "var(--" && (u = Tt(e, u.substring(4, u.indexOf(")"))), f = parseFloat(u)), x || (w = e._gsap, w.renderTransform && !n.parseTransform || ur(e, n.parseTransform), O = n.smoothOrigin !== !1 && w.smooth, x = this._pt = new it(this._pt, l, Te, 0, 1, w.renderTransform, w, 0, -1), x.dep = 1), p === "scale")
              this._pt = new it(this._pt, w, "scaleY", w.scaleY, (C ? ci(w.scaleY, C + f) : f) - w.scaleY || 0, yo), this._pt.u = 0, o.push("scaleY", p), p += "X";
            else if (p === "transformOrigin") {
              T.push(rt, 0, l[rt]), u = ym(u), w.svg ? wo(e, u, 0, O, 0, this) : (b = parseFloat(u.split(" ")[2]) || 0, b !== w.zOrigin && yn(this, w, "zOrigin", w.zOrigin, b), yn(this, l, p, Qr(c), Qr(u)));
              continue;
            } else if (p === "svgOrigin") {
              wo(e, u, 1, O, 0, this);
              continue;
            } else if (p in _f) {
              Tm(this, w, p, d, C ? ci(d, C + u) : u);
              continue;
            } else if (p === "smoothOrigin") {
              yn(this, w, "smooth", w.smooth, u);
              continue;
            } else if (p === "force3D") {
              w[p] = u;
              continue;
            } else if (p === "transform") {
              Sm(this, u, e);
              continue;
            }
          } else p in l || (p = xi(p) || p);
          if (S || (f || f === 0) && (d || d === 0) && !sm.test(u) && p in l)
            m = (c + "").substr((d + "").length), f || (f = 0), b = Ne(u) || (p in pt.units ? pt.units[p] : m), m !== b && (d = En(e, p, c, b)), this._pt = new it(this._pt, S ? w : l, p, d, (C ? ci(d, C + f) : f) - d, !S && (b === "px" || p === "zIndex") && n.autoRound !== !1 ? am : yo), this._pt.u = b || 0, m !== b && b !== "%" && (this._pt.b = c, this._pt.r = lm);
          else if (p in l)
            vm.call(this, e, p, c, C ? C + u : u);
          else if (p in e)
            this.add(e, p, c || e[p], C ? C + u : u, r, s);
          else if (p !== "parseTransform") {
            el(p, u);
            continue;
          }
          S || (p in l ? T.push(p, 0, l[p]) : typeof e[p] == "function" ? T.push(p, 2, e[p]()) : T.push(p, 1, c || e[p])), o.push(p);
        }
      }
    M && of(this);
  },
  render: function(e, n) {
    if (n.tween._time || !fl())
      for (var i = n._pt; i; )
        i.r(e, i.d), i = i._next;
    else
      n.styles.revert();
  },
  get: en,
  aliases: Ht,
  getSetter: function(e, n, i) {
    var r = Ht[n];
    return r && r.indexOf(",") < 0 && (n = r), n in fn && n !== rt && (e._gsap.x || en(e, "x")) ? i && Ca === i ? n === "scale" ? dm : fm : (Ca = i || {}) && (n === "scale" ? hm : pm) : e.style && !Zo(e.style[n]) ? um : ~n.indexOf("-") ? cm : al(e, n);
  },
  core: {
    _removeProperty: Kn,
    _getMatrix: hl
  }
};
ot.utils.checkPrefix = xi;
ot.core.getStyleSaver = ff;
(function(t, e, n, i) {
  var r = nt(t + "," + e + "," + n, function(s) {
    fn[s] = 1;
  });
  nt(e, function(s) {
    pt.units[s] = "deg", _f[s] = 1;
  }), Ht[r[13]] = t + "," + e, nt(i, function(s) {
    var o = s.split(":");
    Ht[o[1]] = r[o[0]];
  });
})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent", "rotation,rotationX,rotationY,skewX,skewY", "transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective", "0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");
nt("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective", function(t) {
  pt.units[t] = "px";
});
ot.registerPlugin(vf);
var We = ot.registerPlugin(vf) || ot;
We.core.Tween;
const Vt = typeof matchMedia == "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null, yf = ed(!!(Vt != null && Vt.matches));
function Da(t) {
  yf.value = t.matches;
}
Vt != null && Vt.addEventListener ? Vt.addEventListener("change", Da) : Vt == null || Vt.addListener(Da);
const Yt = Fr(yf), He = Object.freeze({
  page: { duration: 0.68, ease: "sine.inOut" },
  entry: { duration: 0.4, stagger: 0.035, ease: "power2.out" },
  idle: { duration: 2.2, ease: "sine.inOut" },
  popUp: { duration: 0.16, ease: "power2.out" },
  popDown: { duration: 0.24, ease: "power2.inOut" },
  dim: { duration: 0.16, ease: "power1.out" },
  hold: 0.4,
  gather: { duration: 0.28, ease: "power3.in" },
  progress: { duration: 0.48, ease: "back.out(1.7)" },
  join: { duration: 0.32, ease: "power3.in" },
  expand: { duration: 0.28, ease: "power3.out" },
  loading: { duration: 0.64, ease: "sine.inOut" },
  fragment: { duration: 0.62, ease: "power2.inOut" },
  poster: { duration: 0.52, ease: "power2.out" },
  stroke: { duration: 0.2, ease: "none" },
  // Four consecutive straight segments = 800 ms.
  letter: 0.05
}), Cm = { class: "scratch-mask" }, De = 320, at = 568, Fa = 25, Pm = {
  __name: "ScratchMask",
  emits: ["progress", "reveal"],
  setup(t, { expose: e, emit: n }) {
    const i = n, r = q(null), s = q(null);
    let o, l = !1, a, c = null, u = !1, f = !1, d = -1 / 0, h, _ = 0;
    function p() {
      if (o = r.value.getContext("2d", { willReadFrequently: !0 }), !o) {
        D();
        return;
      }
      o.globalCompositeOperation = "source-over", o.fillStyle = "#eefa86", o.fillRect(0, 0, De, at), o.fillStyle = "#cbda70";
      for (let P = 2; P < at; P += 8)
        for (let L = P % 16 ? 2 : 6; L < De; L += 8) o.fillRect(L, P, 1, 1);
      o.strokeStyle = "#536831", o.lineWidth = 1, o.setLineDash([5, 5]), o.strokeRect(14.5, 14.5, De - 29, at - 29), o.setLineDash([]), o.fillStyle = "#344d30", o.textAlign = "left", o.font = 'bold 11px "Shengle UI", sans-serif', o.fillText("SHENGLE YOUTH", 30, 44), o.textAlign = "right", o.fillText("刮刮乐", De - 30, 44), o.save(), o.translate(De / 2, 210), o.rotate(Math.PI / 4), o.strokeStyle = "#344d30", o.lineWidth = 2.5, o.strokeRect(-29, -29, 58, 58), o.strokeRect(-19, -19, 38, 38), o.restore(), o.textAlign = "center", o.font = '900 39px "Shengle UI", sans-serif', o.fillText("刮开你的画像", De / 2, 316), o.font = '15px "Shengle UI", sans-serif', o.fillText("用指尖涂一涂，看看今天的你。", De / 2, 354), o.font = 'bold 11px "Shengle UI", sans-serif', o.fillText("SCRATCH  /  REVEAL", De / 2, at - 35);
      const A = new Image();
      A.onload = () => {
        !f || u || (o.save(), o.globalCompositeOperation = "source-atop", o.drawImage(A, 169, 328, 952, 1689, 0, 0, De, at), o.restore());
      }, A.src = "./assets/reveal/ticket.jpg", o.globalCompositeOperation = "destination-out", o.lineCap = "round", o.lineJoin = "round", o.lineWidth = Fa * 2, o.strokeStyle = "#000", o.fillStyle = "#000";
    }
    function m(A, P) {
      const L = r.value.getBoundingClientRect();
      return { x: (A - L.left) * De / L.width, y: (P - L.top) * at / L.height };
    }
    function b(A = !1) {
      if (u || !o) return;
      const P = performance.now();
      if (!A && P - d < 85) return;
      d = P;
      const { data: L } = o.getImageData(0, 0, De, at);
      let X = 0;
      for (let B = 3; B < L.length; B += 4) X += 255 - L[B];
      const Q = X / (255 * De * at), k = Math.floor(Q * 100);
      k !== _ && (_ = k, i("progress", k)), Q > 0.6 && D();
    }
    function C(A, P, L) {
      u || l || !o || (c = A, l = !0, a = m(P, L), o.beginPath(), o.arc(a.x, a.y, Fa, 0, 2 * Math.PI), o.fill(), b());
    }
    function S(A, P, L) {
      if (!l || u || A !== c) return;
      const X = m(P, L);
      o.beginPath(), o.moveTo(a.x, a.y), o.lineTo(X.x, X.y), o.stroke(), a = X, b();
    }
    function x(A) {
      A !== c || !l || (l = !1, c = null, b(!0));
    }
    function w(A) {
      const P = A.changedTouches[0];
      P && !l && C("t" + P.identifier, P.clientX, P.clientY);
    }
    function O(A) {
      for (const P of A.changedTouches) S("t" + P.identifier, P.clientX, P.clientY);
    }
    function M(A) {
      for (const P of A.changedTouches) x("t" + P.identifier);
    }
    function T(A) {
      A.pointerType === "touch" || A.button !== 0 || l || (r.value.setPointerCapture(A.pointerId), C(A.pointerId, A.clientX, A.clientY));
    }
    function y(A) {
      A.pointerType !== "touch" && S(A.pointerId, A.clientX, A.clientY);
    }
    function D() {
      if (u) return;
      if (u = !0, l = !1, Yt.value || !o) {
        i("reveal");
        return;
      }
      const A = [], P = 4, L = 5, X = r.value.clientHeight;
      for (let Q = 0; Q < L; Q++)
        for (let k = 0; k < P; k++) {
          const B = Math.round(k * De / P), U = Math.round(Q * at / L), te = Math.round((k + 1) * De / P) - B, oe = Math.round((Q + 1) * at / L) - U, H = document.createElement("canvas");
          H.width = te, H.height = oe;
          const G = H.getContext("2d");
          G && (G.drawImage(r.value, B, U, te, oe, 0, 0, te, oe), Object.assign(H.style, {
            left: 100 * B / De + "%",
            top: 100 * U / at + "%",
            width: 100 * te / De + "%",
            height: 100 * oe / at + "%"
          }), s.value.appendChild(H), A.push(H));
        }
      if (r.value.style.visibility = "hidden", !A.length) {
        i("reveal");
        return;
      }
      h = We.to(A, {
        y: () => (0.35 + Math.random() * 0.6) * X,
        x: () => (Math.random() - 0.5) * 70,
        rotation: () => (Math.random() - 0.5) * 120,
        opacity: 0,
        ...He.fragment,
        stagger: { amount: 0.1, from: "center" },
        force3D: !0,
        onComplete: () => i("reveal")
      });
    }
    return kt(async () => {
      var A;
      if (f = !0, Yt.value) {
        D();
        return;
      }
      try {
        await ((A = document.fonts) == null ? void 0 : A.ready);
      } catch {
      }
      f && !u && p();
    }), ge(Yt, (A) => {
      A && (h ? h.progress(1) : D());
    }), Rt(() => {
      f = !1, h == null || h.kill();
    }), e({ reveal: D }), (A, P) => (ce(), ve("div", Cm, [
      Z("canvas", {
        ref_key: "canvas",
        ref: r,
        width: De,
        height: at,
        "aria-label": "用手指或鼠标刮开海报，也可以点按下方的直接揭晓",
        onTouchstart: ea(w, ["prevent"]),
        onTouchmove: ea(O, ["prevent"]),
        onTouchend: M,
        onTouchcancel: M,
        onPointerdown: T,
        onPointermove: y,
        onPointerup: P[0] || (P[0] = (L) => x(L.pointerId)),
        onPointercancel: P[1] || (P[1] = (L) => x(L.pointerId)),
        onLostpointercapture: P[2] || (P[2] = (L) => x(L.pointerId))
      }, null, 544),
      Z("div", {
        ref_key: "shards",
        ref: s,
        class: "mask-shards",
        "aria-hidden": "true"
      }, null, 512)
    ]));
  }
}, Om = ["aria-label"], Em = ["src"], Am = {
  key: 0,
  class: "poster-door",
  viewBox: "0 0 640 1136",
  fill: "none",
  "aria-hidden": "true"
}, Mm = ["d", "stroke"], km = { class: "poster-info" }, Rm = ["src"], Im = ["src"], Dm = { class: "slogan" }, Fm = ["aria-label"], $a = {
  __name: "PosterCard",
  props: { look: Object, base: String, illustration: String, tags: Array, photo: String, phase: String, print: Boolean, still: String },
  emits: ["still", "drawn"],
  setup(t, { emit: e }) {
    const n = t, i = e, r = q(null), s = [
      { d: "M138 221H505", origin: "138px 221px", axis: "scaleX" },
      { d: "M505 221V763", origin: "505px 221px", axis: "scaleY" },
      { d: "M505 763H138", origin: "505px 763px", axis: "scaleX" },
      { d: "M138 763V221", origin: "138px 763px", axis: "scaleY" }
    ];
    let o;
    function l() {
      o == null || o.kill(), r.value && (We.set(r.value, { scale: 1 }), We.set(r.value.querySelectorAll(".poster-glyph"), { opacity: 1 }));
    }
    function a() {
      if (!r.value || n.print || n.phase !== "revealing") return;
      if (Yt.value) {
        l(), i("drawn");
        return;
      }
      o == null || o.kill();
      const c = Array.from(r.value.querySelectorAll(".door-segment")), u = Array.from(r.value.querySelectorAll(".poster-glyph"));
      o = We.timeline({ onComplete: () => i("drawn") }), o.fromTo(r.value, { scale: 0.9 }, { scale: 1, force3D: !0, ...He.poster }, 0), We.set(u, { opacity: 0 }), c.forEach((f, d) => {
        const { axis: h } = s[d], _ = { fraction: 0 };
        function p() {
          f.style.transform = "translateZ(0) " + h + "(" + _.fraction + ")";
        }
        p(), o.to(_, { fraction: 1, ...He.stroke, onUpdate: p }, d * He.stroke.duration);
      }), u.forEach((f, d) => o.set(f, { opacity: 1 }, 0.8 + d * He.letter));
    }
    return kt(a), ge(() => n.phase, async (c) => {
      c === "revealing" && (await Pt(), a());
    }), ge(Yt, (c) => {
      c && !n.print && n.phase === "revealing" && (l(), i("drawn"));
    }), Rt(() => o == null ? void 0 : o.kill()), (c, u) => (ce(), ve("article", {
      ref_key: "card",
      ref: r,
      class: rs(["poster-card", { covered: t.phase === "covered" && !t.print }]),
      style: pi({ backgroundColor: t.look.color, color: t.look.ink }),
      "aria-label": "盛乐青年 · " + t.look.label
    }, [
      Z("img", {
        class: "poster-base",
        src: t.base,
        alt: ""
      }, null, 8, Em),
      t.phase === "revealing" && !t.print && !Wt(Yt) ? (ce(), ve("svg", Am, [
        (ce(), ve(ke, null, Ps(s, (f) => Z("path", {
          key: f.d,
          class: "door-segment",
          d: f.d,
          style: pi({ transformBox: "view-box", transformOrigin: f.origin }),
          pathLength: "100",
          "stroke-dasharray": "100 100",
          stroke: t.look.line,
          "stroke-width": "3"
        }, null, 12, Mm)), 64))
      ])) : ji("", !0),
      Z("div", km, [
        t.photo ? (ce(), ve("img", {
          key: 0,
          class: "poster-avatar",
          src: t.photo,
          alt: "你的照片"
        }, null, 8, Rm)) : (ce(), ve("img", {
          key: 1,
          class: "poster-avatar",
          src: t.illustration,
          alt: "插画头像"
        }, null, 8, Im)),
        Z("h2", null, Vn(t.look.label) + "青年", 1),
        Z("p", Dm, Vn(t.look.slogan), 1)
      ]),
      Z("div", {
        class: "poster-tags",
        "aria-label": t.tags.join("、")
      }, [
        (ce(!0), ve(ke, null, Ps(t.tags, (f) => (ce(), ve("span", {
          key: f,
          class: "whole-tag",
          "aria-hidden": "true"
        }, [
          (ce(!0), ve(ke, null, Ps(Array.from("#" + f), (d, h) => (ce(), ve("span", {
            key: h,
            class: "poster-glyph"
          }, Vn(d), 1))), 128))
        ]))), 128))
      ], 8, Fm)
    ], 14, Om));
  }
};
async function $m(t) {
  if (t.complete || await new Promise((e, n) => {
    function i(r) {
      t.removeEventListener("load", i), t.removeEventListener("error", i), r.type === "load" ? e() : n(new Error("海报图片加载失败。"));
    }
    t.addEventListener("load", i), t.addEventListener("error", i);
  }), !t.naturalWidth) throw new Error("海报图片加载失败。");
  t.decode && await t.decode();
}
async function Lm(t) {
  var i;
  await Pt();
  const [e] = await Promise.all([
    import("./html2canvas.esm-dgT_1dIT.js"),
    Promise.all(Array.from(t.querySelectorAll("img"), $m)),
    (i = document.fonts) == null ? void 0 : i.ready
  ]), n = await e.default(t, {
    // Fixed 320 × 568 layout gives a consistent 960 × 1704 PNG across phones.
    width: 320,
    height: 568,
    scale: 3,
    useCORS: !0,
    allowTaint: !1,
    backgroundColor: null,
    logging: !1,
    imageTimeout: 1e4,
    // The export target lives outside the animation/clip/scratch tree.
    onclone(r) {
      const s = r.querySelector(".export-host");
      s && Object.assign(s.style, { left: "0px", top: "0px" });
    }
  });
  return new Promise((r, s) => n.toBlob((o) => o ? r(o) : s(new Error("PNG 编码失败。")), "image/png"));
}
const Bm = { class: "screen result" }, zm = { class: "result-body" }, Nm = ["aria-hidden"], Vm = { class: "poster-area" }, Um = { class: "route-footer" }, jm = ["disabled"], Hm = { class: "save-content" }, Wm = ["src"], Ym = ["href", "download"], Xm = {
  key: 1,
  role: "status"
}, Km = { role: "alert" }, qm = {
  __name: "ResultPage",
  props: { look: Object, base: String, illustration: String, photo: String, tags: Array },
  emits: ["back", "restart"],
  setup(t, { emit: e }) {
    const n = t, i = e, r = q("covered"), s = q(null), o = q(null), l = q(!1), a = q(""), c = q(!1), u = q("");
    let f = !0;
    async function d() {
      if (!c.value && (l.value = !0, !a.value)) {
        c.value = !0, u.value = "";
        try {
          await Pt();
          const h = await Lm(o.value.firstElementChild);
          f && (a.value = URL.createObjectURL(h));
        } catch {
          f && (u.value = "图片生成失败，请重试。");
        } finally {
          f && (c.value = !1);
        }
      }
    }
    return Rt(() => {
      f = !1, a.value && URL.revokeObjectURL(a.value);
    }), (h, _) => (ce(), ve("section", Bm, [
      Z("div", zm, [
        Z("header", {
          class: "result-heading",
          style: pi([{ display: "block" }, { visibility: r.value === "covered" ? "visible" : "hidden" }]),
          "aria-hidden": r.value !== "covered"
        }, [..._[5] || (_[5] = [
          Z("h1", null, "揭晓你的青年画像", -1)
        ])], 12, Nm),
        Z("div", Vm, [
          z($a, Ot(n, {
            phase: r.value,
            onDrawn: _[0] || (_[0] = (p) => r.value = "final")
          }), null, 16, ["phase"]),
          r.value === "covered" ? (ce(), to(Pm, {
            key: 0,
            ref_key: "scratch",
            ref: s,
            onReveal: _[1] || (_[1] = (p) => r.value = "revealing")
          }, null, 512)) : ji("", !0)
        ])
      ]),
      Z("footer", Um, [
        r.value === "final" ? (ce(), ve(ke, { key: 0 }, [
          Z("button", {
            class: "back restart-action",
            onClick: _[2] || (_[2] = (p) => i("restart"))
          }, "再测一次"),
          Z("button", {
            class: "action van-button",
            onClick: d
          }, "保存海报")
        ], 64)) : (ce(), ve(ke, { key: 1 }, [
          _[6] || (_[6] = Z("b", null, "盛乐青年刮刮乐", -1)),
          Z("button", {
            class: "direct-reveal",
            disabled: r.value !== "covered",
            onClick: _[3] || (_[3] = (p) => {
              var m;
              return (m = s.value) == null ? void 0 : m.reveal();
            })
          }, "直接揭晓", 8, jm)
        ], 64))
      ]),
      (ce(), to(Fo, { to: "body" }, [
        l.value ? (ce(), ve("div", {
          key: 0,
          class: "export-host",
          ref_key: "printHost",
          ref: o,
          "aria-hidden": "true",
          inert: ""
        }, [
          z($a, Ot(n, {
            print: "",
            phase: "final"
          }), null, 16)
        ], 512)) : ji("", !0)
      ])),
      z(Wt(fc), {
        show: l.value,
        "onUpdate:show": _[4] || (_[4] = (p) => l.value = p),
        teleport: "body",
        round: "",
        closeable: "",
        class: "save-popup",
        "aria-label": "海报保存预览"
      }, {
        default: Do(() => [
          Z("div", Hm, [
            _[8] || (_[8] = Z("h2", null, "保存你的画像", -1)),
            a.value ? (ce(), ve(ke, { key: 0 }, [
              Z("img", {
                src: a.value,
                alt: "可长按保存的完整海报"
              }, null, 8, Wm),
              _[7] || (_[7] = Z("p", null, "长按图片保存，或下载 PNG。", -1)),
              Z("a", {
                href: a.value,
                download: "盛乐青年-" + t.look.label + ".png"
              }, "下载 PNG", 8, Ym)
            ], 64)) : c.value ? (ce(), ve("p", Xm, "正在生成海报…")) : u.value ? (ce(), ve(ke, { key: 2 }, [
              Z("p", Km, Vn(u.value), 1),
              Z("button", { onClick: d }, "重新生成")
            ], 64)) : ji("", !0)
          ])
        ]),
        _: 1
      }, 8, ["show"])
    ]));
  }
}, Gm = {
  __name: "PageTransition",
  props: { populate: Function, animate: Boolean },
  emits: ["entered"],
  setup(t, { emit: e }) {
    const n = t, i = e, r = q(null), s = q(null);
    let o, l;
    function a() {
      r.value.style.clipPath = "", i("entered");
    }
    return kt(() => {
      if (l = n.populate(s.value), !n.animate || Yt.value) {
        a();
        return;
      }
      const c = r.value, u = Math.ceil(Math.hypot(c.clientWidth, c.clientHeight) / 2) + 2;
      o = We.fromTo(c, {
        clipPath: "circle(0px at 50% 50%)"
      }, {
        clipPath: "circle(" + u + "px at 50% 50%)",
        ...He.page,
        onComplete: a
      });
    }), ge(Yt, (c) => {
      c && (o == null || o.progress(1));
    }), Rt(() => {
      o == null || o.kill(), l == null || l();
    }), (c, u) => (ce(), ve("div", {
      ref_key: "iris",
      ref: r,
      class: "iris"
    }, [
      Z("div", {
        ref_key: "content",
        ref: s,
        class: "iris-content"
      }, null, 512)
    ], 512));
  }
};
function Jm(t, e, n) {
  const i = jo(e === 4 ? cg : qm, n);
  return i.mount(t), () => i.unmount();
}
function Qm(t) {
  let e, n;
  function i(r) {
    r && (r.app.unmount(), r.host.remove());
  }
  return (r) => {
    i(n), n = e, n && (n.host.inert = !0, n.host.setAttribute("aria-hidden", "true"));
    const s = document.createElement("div");
    s.className = "route-panel", t.append(s);
    const o = jo(Gm, { populate: r, animate: !!n, onEntered() {
      (e == null ? void 0 : e.host) === s && (i(n), n = null);
    } });
    e = { host: s, app: o }, o.mount(s);
  };
}
function e0(t) {
  const n = [...t.querySelector(".choice-group").querySelectorAll(".choice-shell")], i = n.map((a) => a.querySelector("button")), r = t.querySelector(".custom-attitude"), s = r ? [...i, r] : i, o = We.matchMedia();
  o.add("(prefers-reduced-motion: no-preference)", () => {
    We.from(n, { y: 16, opacity: 0, ...He.entry }), n.forEach((a) => {
      const c = a.querySelector(".choice-float"), u = Math.random() < 0.5 ? -3 : 3;
      We.timeline({ delay: He.entry.duration + Math.random() * 0.65 }).to(c, { y: u, duration: He.idle.duration / 2, ease: He.idle.ease }).to(c, { y: -u, ...He.idle, repeat: -1, yoyo: !0 });
    });
  });
  function l(a, c) {
    s.forEach((u) => {
      We.to(u, { opacity: a && u !== a ? 0.35 : 1, ...He.dim, duration: Yt.value ? 0 : He.dim.duration, overwrite: "auto" });
    }), c && a && !Yt.value && (We.killTweensOf(a, "scale"), We.fromTo(a, { scale: 1 }, { scale: 1.08, ...He.popUp, onComplete: () => We.to(a, { scale: 1, ...He.popDown }) }));
  }
  return { select: l, dispose() {
    o.revert(), We.killTweensOf(s);
  } };
}
export {
  e0 as choiceMotion,
  Jm as mountPortrait,
  Qm as pageNavigator
};

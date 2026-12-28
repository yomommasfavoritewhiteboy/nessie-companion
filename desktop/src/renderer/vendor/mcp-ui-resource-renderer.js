/* @mcp-ui/client 5.17.3 <ui-resource-renderer> web component, bundled for Electron (esbuild, NODE_ENV=production) */
var Zd=Object.defineProperty,Ic=l=>{throw TypeError(l)},ep=(l,u,s)=>u in l?Zd(l,u,{enumerable:!0,configurable:!0,writable:!0,value:s}):l[u]=s,Bn=(l,u,s)=>ep(l,typeof u!="symbol"?u+"":u,s),pl=(l,u,s)=>u.has(l)||Ic("Cannot "+s),ve=(l,u,s)=>(pl(l,u,"read from private field"),s?s.call(l):u.get(l)),bt=(l,u,s)=>u.has(l)?Ic("Cannot add the same private member more than once"):u instanceof WeakSet?u.add(l):u.set(l,s),el=(l,u,s,m)=>(pl(l,u,"write to private field"),m?m.call(l,s):u.set(l,s),s),Pe=(l,u,s)=>(pl(l,u,"access private method"),s);function tp(l){return l&&l.__esModule&&Object.prototype.hasOwnProperty.call(l,"default")?l.default:l}var zc={exports:{}},Pr={},Pc={exports:{}},K={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var dc;function np(){if(dc)return K;dc=1;var l=Symbol.for("react.element"),u=Symbol.for("react.portal"),s=Symbol.for("react.fragment"),m=Symbol.for("react.strict_mode"),S=Symbol.for("react.profiler"),g=Symbol.for("react.provider"),N=Symbol.for("react.context"),k=Symbol.for("react.forward_ref"),O=Symbol.for("react.suspense"),j=Symbol.for("react.memo"),b=Symbol.for("react.lazy"),x=Symbol.iterator;function w(p){return p===null||typeof p!="object"?null:(p=x&&p[x]||p["@@iterator"],typeof p=="function"?p:null)}var T={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},z=Object.assign,L={};function U(p,_,$){this.props=p,this.context=_,this.refs=L,this.updater=$||T}U.prototype.isReactComponent={},U.prototype.setState=function(p,_){if(typeof p!="object"&&typeof p!="function"&&p!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,p,_,"setState")},U.prototype.forceUpdate=function(p){this.updater.enqueueForceUpdate(this,p,"forceUpdate")};function q(){}q.prototype=U.prototype;function X(p,_,$){this.props=p,this.context=_,this.refs=L,this.updater=$||T}var ue=X.prototype=new q;ue.constructor=X,z(ue,U.prototype),ue.isPureReactComponent=!0;var oe=Array.isArray,xe=Object.prototype.hasOwnProperty,ce={current:null},ge={key:!0,ref:!0,__self:!0,__source:!0};function pe(p,_,$){var G,ee={},te=null,le=null;if(_!=null)for(G in _.ref!==void 0&&(le=_.ref),_.key!==void 0&&(te=""+_.key),_)xe.call(_,G)&&!ge.hasOwnProperty(G)&&(ee[G]=_[G]);var re=arguments.length-2;if(re===1)ee.children=$;else if(1<re){for(var he=Array(re),Ge=0;Ge<re;Ge++)he[Ge]=arguments[Ge+2];ee.children=he}if(p&&p.defaultProps)for(G in re=p.defaultProps,re)ee[G]===void 0&&(ee[G]=re[G]);return{$$typeof:l,type:p,key:te,ref:le,props:ee,_owner:ce.current}}function tt(p,_){return{$$typeof:l,type:p.type,key:_,ref:p.ref,props:p.props,_owner:p._owner}}function De(p){return typeof p=="object"&&p!==null&&p.$$typeof===l}function Fe(p){var _={"=":"=0",":":"=2"};return"$"+p.replace(/[=:]/g,function($){return _[$]})}var nt=/\/+/g;function je(p,_){return typeof p=="object"&&p!==null&&p.key!=null?Fe(""+p.key):_.toString(36)}function ct(p,_,$,G,ee){var te=typeof p;(te==="undefined"||te==="boolean")&&(p=null);var le=!1;if(p===null)le=!0;else switch(te){case"string":case"number":le=!0;break;case"object":switch(p.$$typeof){case l:case u:le=!0}}if(le)return le=p,ee=ee(le),p=G===""?"."+je(le,0):G,oe(ee)?($="",p!=null&&($=p.replace(nt,"$&/")+"/"),ct(ee,_,$,"",function(Ge){return Ge})):ee!=null&&(De(ee)&&(ee=tt(ee,$+(!ee.key||le&&le.key===ee.key?"":(""+ee.key).replace(nt,"$&/")+"/")+p)),_.push(ee)),1;if(le=0,G=G===""?".":G+":",oe(p))for(var re=0;re<p.length;re++){te=p[re];var he=G+je(te,re);le+=ct(te,_,$,he,ee)}else if(he=w(p),typeof he=="function")for(p=he.call(p),re=0;!(te=p.next()).done;)te=te.value,he=G+je(te,re++),le+=ct(te,_,$,he,ee);else if(te==="object")throw _=String(p),Error("Objects are not valid as a React child (found: "+(_==="[object Object]"?"object with keys {"+Object.keys(p).join(", ")+"}":_)+"). If you meant to render a collection of children, use an array instead.");return le}function St(p,_,$){if(p==null)return p;var G=[],ee=0;return ct(p,G,"","",function(te){return _.call($,te,ee++)}),G}function Ye(p){if(p._status===-1){var _=p._result;_=_(),_.then(function($){(p._status===0||p._status===-1)&&(p._status=1,p._result=$)},function($){(p._status===0||p._status===-1)&&(p._status=2,p._result=$)}),p._status===-1&&(p._status=0,p._result=_)}if(p._status===1)return p._result.default;throw p._result}var Se={current:null},P={transition:null},V={ReactCurrentDispatcher:Se,ReactCurrentBatchConfig:P,ReactCurrentOwner:ce};function A(){throw Error("act(...) is not supported in production builds of React.")}return K.Children={map:St,forEach:function(p,_,$){St(p,function(){_.apply(this,arguments)},$)},count:function(p){var _=0;return St(p,function(){_++}),_},toArray:function(p){return St(p,function(_){return _})||[]},only:function(p){if(!De(p))throw Error("React.Children.only expected to receive a single React element child.");return p}},K.Component=U,K.Fragment=s,K.Profiler=S,K.PureComponent=X,K.StrictMode=m,K.Suspense=O,K.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=V,K.act=A,K.cloneElement=function(p,_,$){if(p==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+p+".");var G=z({},p.props),ee=p.key,te=p.ref,le=p._owner;if(_!=null){if(_.ref!==void 0&&(te=_.ref,le=ce.current),_.key!==void 0&&(ee=""+_.key),p.type&&p.type.defaultProps)var re=p.type.defaultProps;for(he in _)xe.call(_,he)&&!ge.hasOwnProperty(he)&&(G[he]=_[he]===void 0&&re!==void 0?re[he]:_[he])}var he=arguments.length-2;if(he===1)G.children=$;else if(1<he){re=Array(he);for(var Ge=0;Ge<he;Ge++)re[Ge]=arguments[Ge+2];G.children=re}return{$$typeof:l,type:p.type,key:ee,ref:te,props:G,_owner:le}},K.createContext=function(p){return p={$$typeof:N,_currentValue:p,_currentValue2:p,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},p.Provider={$$typeof:g,_context:p},p.Consumer=p},K.createElement=pe,K.createFactory=function(p){var _=pe.bind(null,p);return _.type=p,_},K.createRef=function(){return{current:null}},K.forwardRef=function(p){return{$$typeof:k,render:p}},K.isValidElement=De,K.lazy=function(p){return{$$typeof:b,_payload:{_status:-1,_result:p},_init:Ye}},K.memo=function(p,_){return{$$typeof:j,type:p,compare:_===void 0?null:_}},K.startTransition=function(p){var _=P.transition;P.transition={};try{p()}finally{P.transition=_}},K.unstable_act=A,K.useCallback=function(p,_){return Se.current.useCallback(p,_)},K.useContext=function(p){return Se.current.useContext(p)},K.useDebugValue=function(){},K.useDeferredValue=function(p){return Se.current.useDeferredValue(p)},K.useEffect=function(p,_){return Se.current.useEffect(p,_)},K.useId=function(){return Se.current.useId()},K.useImperativeHandle=function(p,_,$){return Se.current.useImperativeHandle(p,_,$)},K.useInsertionEffect=function(p,_){return Se.current.useInsertionEffect(p,_)},K.useLayoutEffect=function(p,_){return Se.current.useLayoutEffect(p,_)},K.useMemo=function(p,_){return Se.current.useMemo(p,_)},K.useReducer=function(p,_,$){return Se.current.useReducer(p,_,$)},K.useRef=function(p){return Se.current.useRef(p)},K.useState=function(p){return Se.current.useState(p)},K.useSyncExternalStore=function(p,_,$){return Se.current.useSyncExternalStore(p,_,$)},K.useTransition=function(){return Se.current.useTransition()},K.version="18.3.1",K}var rp={exports:{}};/**
 * @license React
 * react.development.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */rp.exports;Pc.exports=np();var ie=Pc.exports,Qn=tp(ie);/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var pc;function ap(){if(pc)return Pr;pc=1;var l=ie,u=Symbol.for("react.element"),s=Symbol.for("react.fragment"),m=Object.prototype.hasOwnProperty,S=l.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,g={key:!0,ref:!0,__self:!0,__source:!0};function N(k,O,j){var b,x={},w=null,T=null;j!==void 0&&(w=""+j),O.key!==void 0&&(w=""+O.key),O.ref!==void 0&&(T=O.ref);for(b in O)m.call(O,b)&&!g.hasOwnProperty(b)&&(x[b]=O[b]);if(k&&k.defaultProps)for(b in O=k.defaultProps,O)x[b]===void 0&&(x[b]=O[b]);return{$$typeof:u,type:k,key:w,ref:T,props:x,_owner:S.current}}return Pr.Fragment=s,Pr.jsx=N,Pr.jsxs=N,Pr}/**
 * @license React
 * react-jsx-runtime.development.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */zc.exports=ap();var Z=zc.exports,Dc={exports:{}},Ke={},hc={exports:{}},mc={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var vc;function ip(){return vc||(vc=1,function(l){function u(P,V){var A=P.length;P.push(V);e:for(;0<A;){var p=A-1>>>1,_=P[p];if(0<S(_,V))P[p]=V,P[A]=_,A=p;else break e}}function s(P){return P.length===0?null:P[0]}function m(P){if(P.length===0)return null;var V=P[0],A=P.pop();if(A!==V){P[0]=A;e:for(var p=0,_=P.length,$=_>>>1;p<$;){var G=2*(p+1)-1,ee=P[G],te=G+1,le=P[te];if(0>S(ee,A))te<_&&0>S(le,ee)?(P[p]=le,P[te]=A,p=te):(P[p]=ee,P[G]=A,p=G);else if(te<_&&0>S(le,A))P[p]=le,P[te]=A,p=te;else break e}}return V}function S(P,V){var A=P.sortIndex-V.sortIndex;return A!==0?A:P.id-V.id}if(typeof performance=="object"&&typeof performance.now=="function"){var g=performance;l.unstable_now=function(){return g.now()}}else{var N=Date,k=N.now();l.unstable_now=function(){return N.now()-k}}var O=[],j=[],b=1,x=null,w=3,T=!1,z=!1,L=!1,U=typeof setTimeout=="function"?setTimeout:null,q=typeof clearTimeout=="function"?clearTimeout:null,X=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function ue(P){for(var V=s(j);V!==null;){if(V.callback===null)m(j);else if(V.startTime<=P)m(j),V.sortIndex=V.expirationTime,u(O,V);else break;V=s(j)}}function oe(P){if(L=!1,ue(P),!z)if(s(O)!==null)z=!0,Ye(xe);else{var V=s(j);V!==null&&Se(oe,V.startTime-P)}}function xe(P,V){z=!1,L&&(L=!1,q(pe),pe=-1),T=!0;var A=w;try{for(ue(V),x=s(O);x!==null&&(!(x.expirationTime>V)||P&&!Fe());){var p=x.callback;if(typeof p=="function"){x.callback=null,w=x.priorityLevel;var _=p(x.expirationTime<=V);V=l.unstable_now(),typeof _=="function"?x.callback=_:x===s(O)&&m(O),ue(V)}else m(O);x=s(O)}if(x!==null)var $=!0;else{var G=s(j);G!==null&&Se(oe,G.startTime-V),$=!1}return $}finally{x=null,w=A,T=!1}}var ce=!1,ge=null,pe=-1,tt=5,De=-1;function Fe(){return!(l.unstable_now()-De<tt)}function nt(){if(ge!==null){var P=l.unstable_now();De=P;var V=!0;try{V=ge(!0,P)}finally{V?je():(ce=!1,ge=null)}}else ce=!1}var je;if(typeof X=="function")je=function(){X(nt)};else if(typeof MessageChannel<"u"){var ct=new MessageChannel,St=ct.port2;ct.port1.onmessage=nt,je=function(){St.postMessage(null)}}else je=function(){U(nt,0)};function Ye(P){ge=P,ce||(ce=!0,je())}function Se(P,V){pe=U(function(){P(l.unstable_now())},V)}l.unstable_IdlePriority=5,l.unstable_ImmediatePriority=1,l.unstable_LowPriority=4,l.unstable_NormalPriority=3,l.unstable_Profiling=null,l.unstable_UserBlockingPriority=2,l.unstable_cancelCallback=function(P){P.callback=null},l.unstable_continueExecution=function(){z||T||(z=!0,Ye(xe))},l.unstable_forceFrameRate=function(P){0>P||125<P?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):tt=0<P?Math.floor(1e3/P):5},l.unstable_getCurrentPriorityLevel=function(){return w},l.unstable_getFirstCallbackNode=function(){return s(O)},l.unstable_next=function(P){switch(w){case 1:case 2:case 3:var V=3;break;default:V=w}var A=w;w=V;try{return P()}finally{w=A}},l.unstable_pauseExecution=function(){},l.unstable_requestPaint=function(){},l.unstable_runWithPriority=function(P,V){switch(P){case 1:case 2:case 3:case 4:case 5:break;default:P=3}var A=w;w=P;try{return V()}finally{w=A}},l.unstable_scheduleCallback=function(P,V,A){var p=l.unstable_now();switch(typeof A=="object"&&A!==null?(A=A.delay,A=typeof A=="number"&&0<A?p+A:p):A=p,P){case 1:var _=-1;break;case 2:_=250;break;case 5:_=1073741823;break;case 4:_=1e4;break;default:_=5e3}return _=A+_,P={id:b++,callback:V,priorityLevel:P,startTime:A,expirationTime:_,sortIndex:-1},A>p?(P.sortIndex=A,u(j,P),s(O)===null&&P===s(j)&&(L?(q(pe),pe=-1):L=!0,Se(oe,A-p))):(P.sortIndex=_,u(O,P),z||T||(z=!0,Ye(xe))),P},l.unstable_shouldYield=Fe,l.unstable_wrapCallback=function(P){var V=w;return function(){var A=w;w=V;try{return P.apply(this,arguments)}finally{w=A}}}}(mc)),mc}/**
 * @license React
 * scheduler.development.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var gc;function op(){return gc||(gc=1,hc.exports=ip()),hc.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var yc;function lp(){if(yc)return Ke;yc=1;var l=ie,u=op();function s(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,n=1;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var m=new Set,S={};function g(e,t){N(e,t),N(e+"Capture",t)}function N(e,t){for(S[e]=t,e=0;e<t.length;e++)m.add(t[e])}var k=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),O=Object.prototype.hasOwnProperty,j=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,b={},x={};function w(e){return O.call(x,e)?!0:O.call(b,e)?!1:j.test(e)?x[e]=!0:(b[e]=!0,!1)}function T(e,t,n,r){if(n!==null&&n.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return r?!1:n!==null?!n.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function z(e,t,n,r){if(t===null||typeof t>"u"||T(e,t,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function L(e,t,n,r,a,i,o){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=a,this.mustUseProperty=n,this.propertyName=e,this.type=t,this.sanitizeURL=i,this.removeEmptyString=o}var U={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){U[e]=new L(e,0,!1,e,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];U[t]=new L(t,1,!1,e[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(e){U[e]=new L(e,2,!1,e.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){U[e]=new L(e,2,!1,e,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){U[e]=new L(e,3,!1,e.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(e){U[e]=new L(e,3,!0,e,null,!1,!1)}),["capture","download"].forEach(function(e){U[e]=new L(e,4,!1,e,null,!1,!1)}),["cols","rows","size","span"].forEach(function(e){U[e]=new L(e,6,!1,e,null,!1,!1)}),["rowSpan","start"].forEach(function(e){U[e]=new L(e,5,!1,e.toLowerCase(),null,!1,!1)});var q=/[\-:]([a-z])/g;function X(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(q,X);U[t]=new L(t,1,!1,e,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(q,X);U[t]=new L(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(q,X);U[t]=new L(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(e){U[e]=new L(e,1,!1,e.toLowerCase(),null,!1,!1)}),U.xlinkHref=new L("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(e){U[e]=new L(e,1,!1,e.toLowerCase(),null,!0,!0)});function ue(e,t,n,r){var a=U.hasOwnProperty(t)?U[t]:null;(a!==null?a.type!==0:r||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(z(t,n,a,r)&&(n=null),r||a===null?w(t)&&(n===null?e.removeAttribute(t):e.setAttribute(t,""+n)):a.mustUseProperty?e[a.propertyName]=n===null?a.type===3?!1:"":n:(t=a.attributeName,r=a.attributeNamespace,n===null?e.removeAttribute(t):(a=a.type,n=a===3||a===4&&n===!0?"":""+n,r?e.setAttributeNS(r,t,n):e.setAttribute(t,n))))}var oe=l.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,xe=Symbol.for("react.element"),ce=Symbol.for("react.portal"),ge=Symbol.for("react.fragment"),pe=Symbol.for("react.strict_mode"),tt=Symbol.for("react.profiler"),De=Symbol.for("react.provider"),Fe=Symbol.for("react.context"),nt=Symbol.for("react.forward_ref"),je=Symbol.for("react.suspense"),ct=Symbol.for("react.suspense_list"),St=Symbol.for("react.memo"),Ye=Symbol.for("react.lazy"),Se=Symbol.for("react.offscreen"),P=Symbol.iterator;function V(e){return e===null||typeof e!="object"?null:(e=P&&e[P]||e["@@iterator"],typeof e=="function"?e:null)}var A=Object.assign,p;function _(e){if(p===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);p=t&&t[1]||""}return`
`+p+e}var $=!1;function G(e,t){if(!e||$)return"";$=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(y){var r=y}Reflect.construct(e,[],t)}else{try{t.call()}catch(y){r=y}e.call(t.prototype)}else{try{throw Error()}catch(y){r=y}e()}}catch(y){if(y&&r&&typeof y.stack=="string"){for(var a=y.stack.split(`
`),i=r.stack.split(`
`),o=a.length-1,c=i.length-1;1<=o&&0<=c&&a[o]!==i[c];)c--;for(;1<=o&&0<=c;o--,c--)if(a[o]!==i[c]){if(o!==1||c!==1)do if(o--,c--,0>c||a[o]!==i[c]){var f=`
`+a[o].replace(" at new "," at ");return e.displayName&&f.includes("<anonymous>")&&(f=f.replace("<anonymous>",e.displayName)),f}while(1<=o&&0<=c);break}}}finally{$=!1,Error.prepareStackTrace=n}return(e=e?e.displayName||e.name:"")?_(e):""}function ee(e){switch(e.tag){case 5:return _(e.type);case 16:return _("Lazy");case 13:return _("Suspense");case 19:return _("SuspenseList");case 0:case 2:case 15:return e=G(e.type,!1),e;case 11:return e=G(e.type.render,!1),e;case 1:return e=G(e.type,!0),e;default:return""}}function te(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case ge:return"Fragment";case ce:return"Portal";case tt:return"Profiler";case pe:return"StrictMode";case je:return"Suspense";case ct:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case Fe:return(e.displayName||"Context")+".Consumer";case De:return(e._context.displayName||"Context")+".Provider";case nt:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case St:return t=e.displayName||null,t!==null?t:te(e.type)||"Memo";case Ye:t=e._payload,e=e._init;try{return te(e(t))}catch{}}return null}function le(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return te(t);case 8:return t===pe?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function re(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function he(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function Ge(e){var t=he(e)?"checked":"value",n=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=""+e[t];if(!e.hasOwnProperty(t)&&typeof n<"u"&&typeof n.get=="function"&&typeof n.set=="function"){var a=n.get,i=n.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return a.call(this)},set:function(o){r=""+o,i.call(this,o)}}),Object.defineProperty(e,t,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(o){r=""+o},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function jr(e){e._valueTracker||(e._valueTracker=Ge(e))}function gl(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r="";return e&&(r=he(e)?e.checked?"true":"false":e.value),e=r,e!==n?(t.setValue(e),!0):!1}function Hr(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function ii(e,t){var n=t.checked;return A({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??e._wrapperState.initialChecked})}function yl(e,t){var n=t.defaultValue==null?"":t.defaultValue,r=t.checked!=null?t.checked:t.defaultChecked;n=re(t.value!=null?t.value:n),e._wrapperState={initialChecked:r,initialValue:n,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function bl(e,t){t=t.checked,t!=null&&ue(e,"checked",t,!1)}function oi(e,t){bl(e,t);var n=re(t.value),r=t.type;if(n!=null)r==="number"?(n===0&&e.value===""||e.value!=n)&&(e.value=""+n):e.value!==""+n&&(e.value=""+n);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?li(e,t.type,n):t.hasOwnProperty("defaultValue")&&li(e,t.type,re(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function Sl(e,t,n){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var r=t.type;if(!(r!=="submit"&&r!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,n||t===e.value||(e.value=t),e.defaultValue=t}n=e.name,n!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,n!==""&&(e.name=n)}function li(e,t,n){(t!=="number"||Hr(e.ownerDocument)!==e)&&(n==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+n&&(e.defaultValue=""+n))}var $n=Array.isArray;function bn(e,t,n,r){if(e=e.options,t){t={};for(var a=0;a<n.length;a++)t["$"+n[a]]=!0;for(n=0;n<e.length;n++)a=t.hasOwnProperty("$"+e[n].value),e[n].selected!==a&&(e[n].selected=a),a&&r&&(e[n].defaultSelected=!0)}else{for(n=""+re(n),t=null,a=0;a<e.length;a++){if(e[a].value===n){e[a].selected=!0,r&&(e[a].defaultSelected=!0);return}t!==null||e[a].disabled||(t=e[a])}t!==null&&(t.selected=!0)}}function si(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(s(91));return A({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function wl(e,t){var n=t.value;if(n==null){if(n=t.children,t=t.defaultValue,n!=null){if(t!=null)throw Error(s(92));if($n(n)){if(1<n.length)throw Error(s(93));n=n[0]}t=n}t==null&&(t=""),n=t}e._wrapperState={initialValue:re(n)}}function kl(e,t){var n=re(t.value),r=re(t.defaultValue);n!=null&&(n=""+n,n!==e.value&&(e.value=n),t.defaultValue==null&&e.defaultValue!==n&&(e.defaultValue=n)),r!=null&&(e.defaultValue=""+r)}function El(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function _l(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function ui(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?_l(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var Wr,Rl=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,n,r,a){MSApp.execUnsafeLocalFunction(function(){return e(t,n,r,a)})}:e}(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(Wr=Wr||document.createElement("div"),Wr.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=Wr.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function Kn(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var Gn={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},nf=["Webkit","ms","Moz","O"];Object.keys(Gn).forEach(function(e){nf.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),Gn[t]=Gn[e]})});function Cl(e,t,n){return t==null||typeof t=="boolean"||t===""?"":n||typeof t!="number"||t===0||Gn.hasOwnProperty(e)&&Gn[e]?(""+t).trim():t+"px"}function xl(e,t){e=e.style;for(var n in t)if(t.hasOwnProperty(n)){var r=n.indexOf("--")===0,a=Cl(n,t[n],r);n==="float"&&(n="cssFloat"),r?e.setProperty(n,a):e[n]=a}}var rf=A({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function ci(e,t){if(t){if(rf[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(s(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(s(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(s(61))}if(t.style!=null&&typeof t.style!="object")throw Error(s(62))}}function fi(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var di=null;function pi(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var hi=null,Sn=null,wn=null;function Tl(e){if(e=yr(e)){if(typeof hi!="function")throw Error(s(280));var t=e.stateNode;t&&(t=fa(t),hi(e.stateNode,e.type,t))}}function Ol(e){Sn?wn?wn.push(e):wn=[e]:Sn=e}function Nl(){if(Sn){var e=Sn,t=wn;if(wn=Sn=null,Tl(e),t)for(e=0;e<t.length;e++)Tl(t[e])}}function Il(e,t){return e(t)}function zl(){}var mi=!1;function Pl(e,t,n){if(mi)return e(t,n);mi=!0;try{return Il(e,t,n)}finally{mi=!1,(Sn!==null||wn!==null)&&(zl(),Nl())}}function Xn(e,t){var n=e.stateNode;if(n===null)return null;var r=fa(n);if(r===null)return null;n=r[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(n&&typeof n!="function")throw Error(s(231,t,typeof n));return n}var vi=!1;if(k)try{var Jn={};Object.defineProperty(Jn,"passive",{get:function(){vi=!0}}),window.addEventListener("test",Jn,Jn),window.removeEventListener("test",Jn,Jn)}catch{vi=!1}function af(e,t,n,r,a,i,o,c,f){var y=Array.prototype.slice.call(arguments,3);try{t.apply(n,y)}catch(R){this.onError(R)}}var Zn=!1,Yr=null,Br=!1,gi=null,of={onError:function(e){Zn=!0,Yr=e}};function lf(e,t,n,r,a,i,o,c,f){Zn=!1,Yr=null,af.apply(of,arguments)}function sf(e,t,n,r,a,i,o,c,f){if(lf.apply(this,arguments),Zn){if(Zn){var y=Yr;Zn=!1,Yr=null}else throw Error(s(198));Br||(Br=!0,gi=y)}}function nn(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,t.flags&4098&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function Dl(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function Ul(e){if(nn(e)!==e)throw Error(s(188))}function uf(e){var t=e.alternate;if(!t){if(t=nn(e),t===null)throw Error(s(188));return t!==e?null:e}for(var n=e,r=t;;){var a=n.return;if(a===null)break;var i=a.alternate;if(i===null){if(r=a.return,r!==null){n=r;continue}break}if(a.child===i.child){for(i=a.child;i;){if(i===n)return Ul(a),e;if(i===r)return Ul(a),t;i=i.sibling}throw Error(s(188))}if(n.return!==r.return)n=a,r=i;else{for(var o=!1,c=a.child;c;){if(c===n){o=!0,n=a,r=i;break}if(c===r){o=!0,r=a,n=i;break}c=c.sibling}if(!o){for(c=i.child;c;){if(c===n){o=!0,n=i,r=a;break}if(c===r){o=!0,r=i,n=a;break}c=c.sibling}if(!o)throw Error(s(189))}}if(n.alternate!==r)throw Error(s(190))}if(n.tag!==3)throw Error(s(188));return n.stateNode.current===n?e:t}function Ll(e){return e=uf(e),e!==null?Ml(e):null}function Ml(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=Ml(e);if(t!==null)return t;e=e.sibling}return null}var Al=u.unstable_scheduleCallback,Fl=u.unstable_cancelCallback,cf=u.unstable_shouldYield,ff=u.unstable_requestPaint,ke=u.unstable_now,df=u.unstable_getCurrentPriorityLevel,yi=u.unstable_ImmediatePriority,jl=u.unstable_UserBlockingPriority,Vr=u.unstable_NormalPriority,pf=u.unstable_LowPriority,Hl=u.unstable_IdlePriority,qr=null,wt=null;function hf(e){if(wt&&typeof wt.onCommitFiberRoot=="function")try{wt.onCommitFiberRoot(qr,e,void 0,(e.current.flags&128)===128)}catch{}}var ft=Math.clz32?Math.clz32:gf,mf=Math.log,vf=Math.LN2;function gf(e){return e>>>=0,e===0?32:31-(mf(e)/vf|0)|0}var Qr=64,$r=4194304;function er(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Kr(e,t){var n=e.pendingLanes;if(n===0)return 0;var r=0,a=e.suspendedLanes,i=e.pingedLanes,o=n&268435455;if(o!==0){var c=o&~a;c!==0?r=er(c):(i&=o,i!==0&&(r=er(i)))}else o=n&~a,o!==0?r=er(o):i!==0&&(r=er(i));if(r===0)return 0;if(t!==0&&t!==r&&!(t&a)&&(a=r&-r,i=t&-t,a>=i||a===16&&(i&4194240)!==0))return t;if(r&4&&(r|=n&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)n=31-ft(t),a=1<<n,r|=e[n],t&=~a;return r}function yf(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function bf(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,a=e.expirationTimes,i=e.pendingLanes;0<i;){var o=31-ft(i),c=1<<o,f=a[o];f===-1?(!(c&n)||c&r)&&(a[o]=yf(c,t)):f<=t&&(e.expiredLanes|=c),i&=~c}}function bi(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Wl(){var e=Qr;return Qr<<=1,!(Qr&4194240)&&(Qr=64),e}function Si(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function tr(e,t,n){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-ft(t),e[t]=n}function Sf(e,t){var n=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<n;){var a=31-ft(n),i=1<<a;t[a]=0,r[a]=-1,e[a]=-1,n&=~i}}function wi(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-ft(n),a=1<<r;a&t|e[r]&t&&(e[r]|=t),n&=~a}}var ae=0;function Yl(e){return e&=-e,1<e?4<e?e&268435455?16:536870912:4:1}var Bl,ki,Vl,ql,Ql,Ei=!1,Gr=[],Ut=null,Lt=null,Mt=null,nr=new Map,rr=new Map,At=[],wf="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function $l(e,t){switch(e){case"focusin":case"focusout":Ut=null;break;case"dragenter":case"dragleave":Lt=null;break;case"mouseover":case"mouseout":Mt=null;break;case"pointerover":case"pointerout":nr.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":rr.delete(t.pointerId)}}function ar(e,t,n,r,a,i){return e===null||e.nativeEvent!==i?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:i,targetContainers:[a]},t!==null&&(t=yr(t),t!==null&&ki(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,a!==null&&t.indexOf(a)===-1&&t.push(a),e)}function kf(e,t,n,r,a){switch(t){case"focusin":return Ut=ar(Ut,e,t,n,r,a),!0;case"dragenter":return Lt=ar(Lt,e,t,n,r,a),!0;case"mouseover":return Mt=ar(Mt,e,t,n,r,a),!0;case"pointerover":var i=a.pointerId;return nr.set(i,ar(nr.get(i)||null,e,t,n,r,a)),!0;case"gotpointercapture":return i=a.pointerId,rr.set(i,ar(rr.get(i)||null,e,t,n,r,a)),!0}return!1}function Kl(e){var t=rn(e.target);if(t!==null){var n=nn(t);if(n!==null){if(t=n.tag,t===13){if(t=Dl(n),t!==null){e.blockedOn=t,Ql(e.priority,function(){Vl(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Xr(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=Ri(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);di=r,n.target.dispatchEvent(r),di=null}else return t=yr(n),t!==null&&ki(t),e.blockedOn=n,!1;t.shift()}return!0}function Gl(e,t,n){Xr(e)&&n.delete(t)}function Ef(){Ei=!1,Ut!==null&&Xr(Ut)&&(Ut=null),Lt!==null&&Xr(Lt)&&(Lt=null),Mt!==null&&Xr(Mt)&&(Mt=null),nr.forEach(Gl),rr.forEach(Gl)}function ir(e,t){e.blockedOn===t&&(e.blockedOn=null,Ei||(Ei=!0,u.unstable_scheduleCallback(u.unstable_NormalPriority,Ef)))}function or(e){function t(a){return ir(a,e)}if(0<Gr.length){ir(Gr[0],e);for(var n=1;n<Gr.length;n++){var r=Gr[n];r.blockedOn===e&&(r.blockedOn=null)}}for(Ut!==null&&ir(Ut,e),Lt!==null&&ir(Lt,e),Mt!==null&&ir(Mt,e),nr.forEach(t),rr.forEach(t),n=0;n<At.length;n++)r=At[n],r.blockedOn===e&&(r.blockedOn=null);for(;0<At.length&&(n=At[0],n.blockedOn===null);)Kl(n),n.blockedOn===null&&At.shift()}var kn=oe.ReactCurrentBatchConfig,Jr=!0;function _f(e,t,n,r){var a=ae,i=kn.transition;kn.transition=null;try{ae=1,_i(e,t,n,r)}finally{ae=a,kn.transition=i}}function Rf(e,t,n,r){var a=ae,i=kn.transition;kn.transition=null;try{ae=4,_i(e,t,n,r)}finally{ae=a,kn.transition=i}}function _i(e,t,n,r){if(Jr){var a=Ri(e,t,n,r);if(a===null)Wi(e,t,r,Zr,n),$l(e,r);else if(kf(a,e,t,n,r))r.stopPropagation();else if($l(e,r),t&4&&-1<wf.indexOf(e)){for(;a!==null;){var i=yr(a);if(i!==null&&Bl(i),i=Ri(e,t,n,r),i===null&&Wi(e,t,r,Zr,n),i===a)break;a=i}a!==null&&r.stopPropagation()}else Wi(e,t,r,null,n)}}var Zr=null;function Ri(e,t,n,r){if(Zr=null,e=pi(r),e=rn(e),e!==null)if(t=nn(e),t===null)e=null;else if(n=t.tag,n===13){if(e=Dl(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return Zr=e,null}function Xl(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(df()){case yi:return 1;case jl:return 4;case Vr:case pf:return 16;case Hl:return 536870912;default:return 16}default:return 16}}var Ft=null,Ci=null,ea=null;function Jl(){if(ea)return ea;var e,t=Ci,n=t.length,r,a="value"in Ft?Ft.value:Ft.textContent,i=a.length;for(e=0;e<n&&t[e]===a[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===a[i-r];r++);return ea=a.slice(e,1<r?1-r:void 0)}function ta(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function na(){return!0}function Zl(){return!1}function Xe(e){function t(n,r,a,i,o){this._reactName=n,this._targetInst=a,this.type=r,this.nativeEvent=i,this.target=o,this.currentTarget=null;for(var c in e)e.hasOwnProperty(c)&&(n=e[c],this[c]=n?n(i):i[c]);return this.isDefaultPrevented=(i.defaultPrevented!=null?i.defaultPrevented:i.returnValue===!1)?na:Zl,this.isPropagationStopped=Zl,this}return A(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=na)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=na)},persist:function(){},isPersistent:na}),t}var En={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},xi=Xe(En),lr=A({},En,{view:0,detail:0}),Cf=Xe(lr),Ti,Oi,sr,ra=A({},lr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Ii,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==sr&&(sr&&e.type==="mousemove"?(Ti=e.screenX-sr.screenX,Oi=e.screenY-sr.screenY):Oi=Ti=0,sr=e),Ti)},movementY:function(e){return"movementY"in e?e.movementY:Oi}}),es=Xe(ra),xf=A({},ra,{dataTransfer:0}),Tf=Xe(xf),Of=A({},lr,{relatedTarget:0}),Ni=Xe(Of),Nf=A({},En,{animationName:0,elapsedTime:0,pseudoElement:0}),If=Xe(Nf),zf=A({},En,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Pf=Xe(zf),Df=A({},En,{data:0}),ts=Xe(Df),Uf={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Lf={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Mf={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Af(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Mf[e])?!!t[e]:!1}function Ii(){return Af}var Ff=A({},lr,{key:function(e){if(e.key){var t=Uf[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=ta(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Lf[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Ii,charCode:function(e){return e.type==="keypress"?ta(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?ta(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),jf=Xe(Ff),Hf=A({},ra,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),ns=Xe(Hf),Wf=A({},lr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Ii}),Yf=Xe(Wf),Bf=A({},En,{propertyName:0,elapsedTime:0,pseudoElement:0}),Vf=Xe(Bf),qf=A({},ra,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),Qf=Xe(qf),$f=[9,13,27,32],zi=k&&"CompositionEvent"in window,ur=null;k&&"documentMode"in document&&(ur=document.documentMode);var Kf=k&&"TextEvent"in window&&!ur,rs=k&&(!zi||ur&&8<ur&&11>=ur),as=" ",is=!1;function os(e,t){switch(e){case"keyup":return $f.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function ls(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var _n=!1;function Gf(e,t){switch(e){case"compositionend":return ls(t);case"keypress":return t.which!==32?null:(is=!0,as);case"textInput":return e=t.data,e===as&&is?null:e;default:return null}}function Xf(e,t){if(_n)return e==="compositionend"||!zi&&os(e,t)?(e=Jl(),ea=Ci=Ft=null,_n=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return rs&&t.locale!=="ko"?null:t.data;default:return null}}var Jf={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function ss(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!Jf[e.type]:t==="textarea"}function us(e,t,n,r){Ol(r),t=sa(t,"onChange"),0<t.length&&(n=new xi("onChange","change",null,n,r),e.push({event:n,listeners:t}))}var cr=null,fr=null;function Zf(e){xs(e,0)}function aa(e){var t=On(e);if(gl(t))return e}function ed(e,t){if(e==="change")return t}var cs=!1;if(k){var Pi;if(k){var Di="oninput"in document;if(!Di){var fs=document.createElement("div");fs.setAttribute("oninput","return;"),Di=typeof fs.oninput=="function"}Pi=Di}else Pi=!1;cs=Pi&&(!document.documentMode||9<document.documentMode)}function ds(){cr&&(cr.detachEvent("onpropertychange",ps),fr=cr=null)}function ps(e){if(e.propertyName==="value"&&aa(fr)){var t=[];us(t,fr,e,pi(e)),Pl(Zf,t)}}function td(e,t,n){e==="focusin"?(ds(),cr=t,fr=n,cr.attachEvent("onpropertychange",ps)):e==="focusout"&&ds()}function nd(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return aa(fr)}function rd(e,t){if(e==="click")return aa(t)}function ad(e,t){if(e==="input"||e==="change")return aa(t)}function id(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var dt=typeof Object.is=="function"?Object.is:id;function dr(e,t){if(dt(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var a=n[r];if(!O.call(t,a)||!dt(e[a],t[a]))return!1}return!0}function hs(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function ms(e,t){var n=hs(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=hs(n)}}function vs(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?vs(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function gs(){for(var e=window,t=Hr();t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href=="string"}catch{n=!1}if(n)e=t.contentWindow;else break;t=Hr(e.document)}return t}function Ui(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function od(e){var t=gs(),n=e.focusedElem,r=e.selectionRange;if(t!==n&&n&&n.ownerDocument&&vs(n.ownerDocument.documentElement,n)){if(r!==null&&Ui(n)){if(t=r.start,e=r.end,e===void 0&&(e=t),"selectionStart"in n)n.selectionStart=t,n.selectionEnd=Math.min(e,n.value.length);else if(e=(t=n.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var a=n.textContent.length,i=Math.min(r.start,a);r=r.end===void 0?i:Math.min(r.end,a),!e.extend&&i>r&&(a=r,r=i,i=a),a=ms(n,i);var o=ms(n,r);a&&o&&(e.rangeCount!==1||e.anchorNode!==a.node||e.anchorOffset!==a.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(t=t.createRange(),t.setStart(a.node,a.offset),e.removeAllRanges(),i>r?(e.addRange(t),e.extend(o.node,o.offset)):(t.setEnd(o.node,o.offset),e.addRange(t)))}}for(t=[],e=n;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<t.length;n++)e=t[n],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var ld=k&&"documentMode"in document&&11>=document.documentMode,Rn=null,Li=null,pr=null,Mi=!1;function ys(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Mi||Rn==null||Rn!==Hr(r)||(r=Rn,"selectionStart"in r&&Ui(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),pr&&dr(pr,r)||(pr=r,r=sa(Li,"onSelect"),0<r.length&&(t=new xi("onSelect","select",null,t,n),e.push({event:t,listeners:r}),t.target=Rn)))}function ia(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var Cn={animationend:ia("Animation","AnimationEnd"),animationiteration:ia("Animation","AnimationIteration"),animationstart:ia("Animation","AnimationStart"),transitionend:ia("Transition","TransitionEnd")},Ai={},bs={};k&&(bs=document.createElement("div").style,"AnimationEvent"in window||(delete Cn.animationend.animation,delete Cn.animationiteration.animation,delete Cn.animationstart.animation),"TransitionEvent"in window||delete Cn.transitionend.transition);function oa(e){if(Ai[e])return Ai[e];if(!Cn[e])return e;var t=Cn[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in bs)return Ai[e]=t[n];return e}var Ss=oa("animationend"),ws=oa("animationiteration"),ks=oa("animationstart"),Es=oa("transitionend"),_s=new Map,Rs="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function jt(e,t){_s.set(e,t),g(t,[e])}for(var Fi=0;Fi<Rs.length;Fi++){var ji=Rs[Fi],sd=ji.toLowerCase(),ud=ji[0].toUpperCase()+ji.slice(1);jt(sd,"on"+ud)}jt(Ss,"onAnimationEnd"),jt(ws,"onAnimationIteration"),jt(ks,"onAnimationStart"),jt("dblclick","onDoubleClick"),jt("focusin","onFocus"),jt("focusout","onBlur"),jt(Es,"onTransitionEnd"),N("onMouseEnter",["mouseout","mouseover"]),N("onMouseLeave",["mouseout","mouseover"]),N("onPointerEnter",["pointerout","pointerover"]),N("onPointerLeave",["pointerout","pointerover"]),g("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),g("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),g("onBeforeInput",["compositionend","keypress","textInput","paste"]),g("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),g("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),g("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var hr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),cd=new Set("cancel close invalid load scroll toggle".split(" ").concat(hr));function Cs(e,t,n){var r=e.type||"unknown-event";e.currentTarget=n,sf(r,t,void 0,e),e.currentTarget=null}function xs(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var r=e[n],a=r.event;r=r.listeners;e:{var i=void 0;if(t)for(var o=r.length-1;0<=o;o--){var c=r[o],f=c.instance,y=c.currentTarget;if(c=c.listener,f!==i&&a.isPropagationStopped())break e;Cs(a,c,y),i=f}else for(o=0;o<r.length;o++){if(c=r[o],f=c.instance,y=c.currentTarget,c=c.listener,f!==i&&a.isPropagationStopped())break e;Cs(a,c,y),i=f}}}if(Br)throw e=gi,Br=!1,gi=null,e}function fe(e,t){var n=t[$i];n===void 0&&(n=t[$i]=new Set);var r=e+"__bubble";n.has(r)||(Ts(t,e,2,!1),n.add(r))}function Hi(e,t,n){var r=0;t&&(r|=4),Ts(n,e,r,t)}var la="_reactListening"+Math.random().toString(36).slice(2);function mr(e){if(!e[la]){e[la]=!0,m.forEach(function(n){n!=="selectionchange"&&(cd.has(n)||Hi(n,!1,e),Hi(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[la]||(t[la]=!0,Hi("selectionchange",!1,t))}}function Ts(e,t,n,r){switch(Xl(t)){case 1:var a=_f;break;case 4:a=Rf;break;default:a=_i}n=a.bind(null,t,n,e),a=void 0,!vi||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(a=!0),r?a!==void 0?e.addEventListener(t,n,{capture:!0,passive:a}):e.addEventListener(t,n,!0):a!==void 0?e.addEventListener(t,n,{passive:a}):e.addEventListener(t,n,!1)}function Wi(e,t,n,r,a){var i=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var c=r.stateNode.containerInfo;if(c===a||c.nodeType===8&&c.parentNode===a)break;if(o===4)for(o=r.return;o!==null;){var f=o.tag;if((f===3||f===4)&&(f=o.stateNode.containerInfo,f===a||f.nodeType===8&&f.parentNode===a))return;o=o.return}for(;c!==null;){if(o=rn(c),o===null)return;if(f=o.tag,f===5||f===6){r=i=o;continue e}c=c.parentNode}}r=r.return}Pl(function(){var y=i,R=pi(n),C=[];e:{var E=_s.get(e);if(E!==void 0){var D=xi,F=e;switch(e){case"keypress":if(ta(n)===0)break e;case"keydown":case"keyup":D=jf;break;case"focusin":F="focus",D=Ni;break;case"focusout":F="blur",D=Ni;break;case"beforeblur":case"afterblur":D=Ni;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":D=es;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":D=Tf;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":D=Yf;break;case Ss:case ws:case ks:D=If;break;case Es:D=Vf;break;case"scroll":D=Cf;break;case"wheel":D=Qf;break;case"copy":case"cut":case"paste":D=Pf;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":D=ns}var H=(t&4)!==0,Ee=!H&&e==="scroll",h=H?E!==null?E+"Capture":null:E;H=[];for(var d=y,v;d!==null;){v=d;var I=v.stateNode;if(v.tag===5&&I!==null&&(v=I,h!==null&&(I=Xn(d,h),I!=null&&H.push(vr(d,I,v)))),Ee)break;d=d.return}0<H.length&&(E=new D(E,F,null,n,R),C.push({event:E,listeners:H}))}}if(!(t&7)){e:{if(E=e==="mouseover"||e==="pointerover",D=e==="mouseout"||e==="pointerout",E&&n!==di&&(F=n.relatedTarget||n.fromElement)&&(rn(F)||F[Ct]))break e;if((D||E)&&(E=R.window===R?R:(E=R.ownerDocument)?E.defaultView||E.parentWindow:window,D?(F=n.relatedTarget||n.toElement,D=y,F=F?rn(F):null,F!==null&&(Ee=nn(F),F!==Ee||F.tag!==5&&F.tag!==6)&&(F=null)):(D=null,F=y),D!==F)){if(H=es,I="onMouseLeave",h="onMouseEnter",d="mouse",(e==="pointerout"||e==="pointerover")&&(H=ns,I="onPointerLeave",h="onPointerEnter",d="pointer"),Ee=D==null?E:On(D),v=F==null?E:On(F),E=new H(I,d+"leave",D,n,R),E.target=Ee,E.relatedTarget=v,I=null,rn(R)===y&&(H=new H(h,d+"enter",F,n,R),H.target=v,H.relatedTarget=Ee,I=H),Ee=I,D&&F)t:{for(H=D,h=F,d=0,v=H;v;v=xn(v))d++;for(v=0,I=h;I;I=xn(I))v++;for(;0<d-v;)H=xn(H),d--;for(;0<v-d;)h=xn(h),v--;for(;d--;){if(H===h||h!==null&&H===h.alternate)break t;H=xn(H),h=xn(h)}H=null}else H=null;D!==null&&Os(C,E,D,H,!1),F!==null&&Ee!==null&&Os(C,Ee,F,H,!0)}}e:{if(E=y?On(y):window,D=E.nodeName&&E.nodeName.toLowerCase(),D==="select"||D==="input"&&E.type==="file")var W=ed;else if(ss(E))if(cs)W=ad;else{W=nd;var Y=td}else(D=E.nodeName)&&D.toLowerCase()==="input"&&(E.type==="checkbox"||E.type==="radio")&&(W=rd);if(W&&(W=W(e,y))){us(C,W,n,R);break e}Y&&Y(e,E,y),e==="focusout"&&(Y=E._wrapperState)&&Y.controlled&&E.type==="number"&&li(E,"number",E.value)}switch(Y=y?On(y):window,e){case"focusin":(ss(Y)||Y.contentEditable==="true")&&(Rn=Y,Li=y,pr=null);break;case"focusout":pr=Li=Rn=null;break;case"mousedown":Mi=!0;break;case"contextmenu":case"mouseup":case"dragend":Mi=!1,ys(C,n,R);break;case"selectionchange":if(ld)break;case"keydown":case"keyup":ys(C,n,R)}var B;if(zi)e:{switch(e){case"compositionstart":var Q="onCompositionStart";break e;case"compositionend":Q="onCompositionEnd";break e;case"compositionupdate":Q="onCompositionUpdate";break e}Q=void 0}else _n?os(e,n)&&(Q="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(Q="onCompositionStart");Q&&(rs&&n.locale!=="ko"&&(_n||Q!=="onCompositionStart"?Q==="onCompositionEnd"&&_n&&(B=Jl()):(Ft=R,Ci="value"in Ft?Ft.value:Ft.textContent,_n=!0)),Y=sa(y,Q),0<Y.length&&(Q=new ts(Q,e,null,n,R),C.push({event:Q,listeners:Y}),B?Q.data=B:(B=ls(n),B!==null&&(Q.data=B)))),(B=Kf?Gf(e,n):Xf(e,n))&&(y=sa(y,"onBeforeInput"),0<y.length&&(R=new ts("onBeforeInput","beforeinput",null,n,R),C.push({event:R,listeners:y}),R.data=B))}xs(C,t)})}function vr(e,t,n){return{instance:e,listener:t,currentTarget:n}}function sa(e,t){for(var n=t+"Capture",r=[];e!==null;){var a=e,i=a.stateNode;a.tag===5&&i!==null&&(a=i,i=Xn(e,n),i!=null&&r.unshift(vr(e,i,a)),i=Xn(e,t),i!=null&&r.push(vr(e,i,a))),e=e.return}return r}function xn(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function Os(e,t,n,r,a){for(var i=t._reactName,o=[];n!==null&&n!==r;){var c=n,f=c.alternate,y=c.stateNode;if(f!==null&&f===r)break;c.tag===5&&y!==null&&(c=y,a?(f=Xn(n,i),f!=null&&o.unshift(vr(n,f,c))):a||(f=Xn(n,i),f!=null&&o.push(vr(n,f,c)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var fd=/\r\n?/g,dd=/\u0000|\uFFFD/g;function Ns(e){return(typeof e=="string"?e:""+e).replace(fd,`
`).replace(dd,"")}function ua(e,t,n){if(t=Ns(t),Ns(e)!==t&&n)throw Error(s(425))}function ca(){}var Yi=null,Bi=null;function Vi(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var qi=typeof setTimeout=="function"?setTimeout:void 0,pd=typeof clearTimeout=="function"?clearTimeout:void 0,Is=typeof Promise=="function"?Promise:void 0,hd=typeof queueMicrotask=="function"?queueMicrotask:typeof Is<"u"?function(e){return Is.resolve(null).then(e).catch(md)}:qi;function md(e){setTimeout(function(){throw e})}function Qi(e,t){var n=t,r=0;do{var a=n.nextSibling;if(e.removeChild(n),a&&a.nodeType===8)if(n=a.data,n==="/$"){if(r===0){e.removeChild(a),or(t);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=a}while(n);or(t)}function Ht(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function zs(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"){if(t===0)return e;t--}else n==="/$"&&t++}e=e.previousSibling}return null}var Tn=Math.random().toString(36).slice(2),kt="__reactFiber$"+Tn,gr="__reactProps$"+Tn,Ct="__reactContainer$"+Tn,$i="__reactEvents$"+Tn,vd="__reactListeners$"+Tn,gd="__reactHandles$"+Tn;function rn(e){var t=e[kt];if(t)return t;for(var n=e.parentNode;n;){if(t=n[Ct]||n[kt]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=zs(e);e!==null;){if(n=e[kt])return n;e=zs(e)}return t}e=n,n=e.parentNode}return null}function yr(e){return e=e[kt]||e[Ct],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function On(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(s(33))}function fa(e){return e[gr]||null}var Ki=[],Nn=-1;function Wt(e){return{current:e}}function de(e){0>Nn||(e.current=Ki[Nn],Ki[Nn]=null,Nn--)}function se(e,t){Nn++,Ki[Nn]=e.current,e.current=t}var Yt={},Ue=Wt(Yt),Be=Wt(!1),an=Yt;function In(e,t){var n=e.type.contextTypes;if(!n)return Yt;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var a={},i;for(i in n)a[i]=t[i];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=a),a}function Ve(e){return e=e.childContextTypes,e!=null}function da(){de(Be),de(Ue)}function Ps(e,t,n){if(Ue.current!==Yt)throw Error(s(168));se(Ue,t),se(Be,n)}function Ds(e,t,n){var r=e.stateNode;if(t=t.childContextTypes,typeof r.getChildContext!="function")return n;r=r.getChildContext();for(var a in r)if(!(a in t))throw Error(s(108,le(e)||"Unknown",a));return A({},n,r)}function pa(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Yt,an=Ue.current,se(Ue,e),se(Be,Be.current),!0}function Us(e,t,n){var r=e.stateNode;if(!r)throw Error(s(169));n?(e=Ds(e,t,an),r.__reactInternalMemoizedMergedChildContext=e,de(Be),de(Ue),se(Ue,e)):de(Be),se(Be,n)}var xt=null,ha=!1,Gi=!1;function Ls(e){xt===null?xt=[e]:xt.push(e)}function yd(e){ha=!0,Ls(e)}function Bt(){if(!Gi&&xt!==null){Gi=!0;var e=0,t=ae;try{var n=xt;for(ae=1;e<n.length;e++){var r=n[e];do r=r(!0);while(r!==null)}xt=null,ha=!1}catch(a){throw xt!==null&&(xt=xt.slice(e+1)),Al(yi,Bt),a}finally{ae=t,Gi=!1}}return null}var zn=[],Pn=0,ma=null,va=0,rt=[],at=0,on=null,Tt=1,Ot="";function ln(e,t){zn[Pn++]=va,zn[Pn++]=ma,ma=e,va=t}function Ms(e,t,n){rt[at++]=Tt,rt[at++]=Ot,rt[at++]=on,on=e;var r=Tt;e=Ot;var a=32-ft(r)-1;r&=~(1<<a),n+=1;var i=32-ft(t)+a;if(30<i){var o=a-a%5;i=(r&(1<<o)-1).toString(32),r>>=o,a-=o,Tt=1<<32-ft(t)+a|n<<a|r,Ot=i+e}else Tt=1<<i|n<<a|r,Ot=e}function Xi(e){e.return!==null&&(ln(e,1),Ms(e,1,0))}function Ji(e){for(;e===ma;)ma=zn[--Pn],zn[Pn]=null,va=zn[--Pn],zn[Pn]=null;for(;e===on;)on=rt[--at],rt[at]=null,Ot=rt[--at],rt[at]=null,Tt=rt[--at],rt[at]=null}var Je=null,Ze=null,me=!1,pt=null;function As(e,t){var n=st(5,null,null,0);n.elementType="DELETED",n.stateNode=t,n.return=e,t=e.deletions,t===null?(e.deletions=[n],e.flags|=16):t.push(n)}function Fs(e,t){switch(e.tag){case 5:var n=e.type;return t=t.nodeType!==1||n.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,Je=e,Ze=Ht(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,Je=e,Ze=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(n=on!==null?{id:Tt,overflow:Ot}:null,e.memoizedState={dehydrated:t,treeContext:n,retryLane:1073741824},n=st(18,null,null,0),n.stateNode=t,n.return=e,e.child=n,Je=e,Ze=null,!0):!1;default:return!1}}function Zi(e){return(e.mode&1)!==0&&(e.flags&128)===0}function eo(e){if(me){var t=Ze;if(t){var n=t;if(!Fs(e,t)){if(Zi(e))throw Error(s(418));t=Ht(n.nextSibling);var r=Je;t&&Fs(e,t)?As(r,n):(e.flags=e.flags&-4097|2,me=!1,Je=e)}}else{if(Zi(e))throw Error(s(418));e.flags=e.flags&-4097|2,me=!1,Je=e}}}function js(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Je=e}function ga(e){if(e!==Je)return!1;if(!me)return js(e),me=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!Vi(e.type,e.memoizedProps)),t&&(t=Ze)){if(Zi(e))throw Hs(),Error(s(418));for(;t;)As(e,t),t=Ht(t.nextSibling)}if(js(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(s(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"){if(t===0){Ze=Ht(e.nextSibling);break e}t--}else n!=="$"&&n!=="$!"&&n!=="$?"||t++}e=e.nextSibling}Ze=null}}else Ze=Je?Ht(e.stateNode.nextSibling):null;return!0}function Hs(){for(var e=Ze;e;)e=Ht(e.nextSibling)}function Dn(){Ze=Je=null,me=!1}function to(e){pt===null?pt=[e]:pt.push(e)}var bd=oe.ReactCurrentBatchConfig;function br(e,t,n){if(e=n.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(s(309));var r=n.stateNode}if(!r)throw Error(s(147,e));var a=r,i=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===i?t.ref:(t=function(o){var c=a.refs;o===null?delete c[i]:c[i]=o},t._stringRef=i,t)}if(typeof e!="string")throw Error(s(284));if(!n._owner)throw Error(s(290,e))}return e}function ya(e,t){throw e=Object.prototype.toString.call(t),Error(s(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function Ws(e){var t=e._init;return t(e._payload)}function Ys(e){function t(h,d){if(e){var v=h.deletions;v===null?(h.deletions=[d],h.flags|=16):v.push(d)}}function n(h,d){if(!e)return null;for(;d!==null;)t(h,d),d=d.sibling;return null}function r(h,d){for(h=new Map;d!==null;)d.key!==null?h.set(d.key,d):h.set(d.index,d),d=d.sibling;return h}function a(h,d){return h=Jt(h,d),h.index=0,h.sibling=null,h}function i(h,d,v){return h.index=v,e?(v=h.alternate,v!==null?(v=v.index,v<d?(h.flags|=2,d):v):(h.flags|=2,d)):(h.flags|=1048576,d)}function o(h){return e&&h.alternate===null&&(h.flags|=2),h}function c(h,d,v,I){return d===null||d.tag!==6?(d=qo(v,h.mode,I),d.return=h,d):(d=a(d,v),d.return=h,d)}function f(h,d,v,I){var W=v.type;return W===ge?R(h,d,v.props.children,I,v.key):d!==null&&(d.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===Ye&&Ws(W)===d.type)?(I=a(d,v.props),I.ref=br(h,d,v),I.return=h,I):(I=Wa(v.type,v.key,v.props,null,h.mode,I),I.ref=br(h,d,v),I.return=h,I)}function y(h,d,v,I){return d===null||d.tag!==4||d.stateNode.containerInfo!==v.containerInfo||d.stateNode.implementation!==v.implementation?(d=Qo(v,h.mode,I),d.return=h,d):(d=a(d,v.children||[]),d.return=h,d)}function R(h,d,v,I,W){return d===null||d.tag!==7?(d=mn(v,h.mode,I,W),d.return=h,d):(d=a(d,v),d.return=h,d)}function C(h,d,v){if(typeof d=="string"&&d!==""||typeof d=="number")return d=qo(""+d,h.mode,v),d.return=h,d;if(typeof d=="object"&&d!==null){switch(d.$$typeof){case xe:return v=Wa(d.type,d.key,d.props,null,h.mode,v),v.ref=br(h,null,d),v.return=h,v;case ce:return d=Qo(d,h.mode,v),d.return=h,d;case Ye:var I=d._init;return C(h,I(d._payload),v)}if($n(d)||V(d))return d=mn(d,h.mode,v,null),d.return=h,d;ya(h,d)}return null}function E(h,d,v,I){var W=d!==null?d.key:null;if(typeof v=="string"&&v!==""||typeof v=="number")return W!==null?null:c(h,d,""+v,I);if(typeof v=="object"&&v!==null){switch(v.$$typeof){case xe:return v.key===W?f(h,d,v,I):null;case ce:return v.key===W?y(h,d,v,I):null;case Ye:return W=v._init,E(h,d,W(v._payload),I)}if($n(v)||V(v))return W!==null?null:R(h,d,v,I,null);ya(h,v)}return null}function D(h,d,v,I,W){if(typeof I=="string"&&I!==""||typeof I=="number")return h=h.get(v)||null,c(d,h,""+I,W);if(typeof I=="object"&&I!==null){switch(I.$$typeof){case xe:return h=h.get(I.key===null?v:I.key)||null,f(d,h,I,W);case ce:return h=h.get(I.key===null?v:I.key)||null,y(d,h,I,W);case Ye:var Y=I._init;return D(h,d,v,Y(I._payload),W)}if($n(I)||V(I))return h=h.get(v)||null,R(d,h,I,W,null);ya(d,I)}return null}function F(h,d,v,I){for(var W=null,Y=null,B=d,Q=d=0,Ne=null;B!==null&&Q<v.length;Q++){B.index>Q?(Ne=B,B=null):Ne=B.sibling;var ne=E(h,B,v[Q],I);if(ne===null){B===null&&(B=Ne);break}e&&B&&ne.alternate===null&&t(h,B),d=i(ne,d,Q),Y===null?W=ne:Y.sibling=ne,Y=ne,B=Ne}if(Q===v.length)return n(h,B),me&&ln(h,Q),W;if(B===null){for(;Q<v.length;Q++)B=C(h,v[Q],I),B!==null&&(d=i(B,d,Q),Y===null?W=B:Y.sibling=B,Y=B);return me&&ln(h,Q),W}for(B=r(h,B);Q<v.length;Q++)Ne=D(B,h,Q,v[Q],I),Ne!==null&&(e&&Ne.alternate!==null&&B.delete(Ne.key===null?Q:Ne.key),d=i(Ne,d,Q),Y===null?W=Ne:Y.sibling=Ne,Y=Ne);return e&&B.forEach(function(Zt){return t(h,Zt)}),me&&ln(h,Q),W}function H(h,d,v,I){var W=V(v);if(typeof W!="function")throw Error(s(150));if(v=W.call(v),v==null)throw Error(s(151));for(var Y=W=null,B=d,Q=d=0,Ne=null,ne=v.next();B!==null&&!ne.done;Q++,ne=v.next()){B.index>Q?(Ne=B,B=null):Ne=B.sibling;var Zt=E(h,B,ne.value,I);if(Zt===null){B===null&&(B=Ne);break}e&&B&&Zt.alternate===null&&t(h,B),d=i(Zt,d,Q),Y===null?W=Zt:Y.sibling=Zt,Y=Zt,B=Ne}if(ne.done)return n(h,B),me&&ln(h,Q),W;if(B===null){for(;!ne.done;Q++,ne=v.next())ne=C(h,ne.value,I),ne!==null&&(d=i(ne,d,Q),Y===null?W=ne:Y.sibling=ne,Y=ne);return me&&ln(h,Q),W}for(B=r(h,B);!ne.done;Q++,ne=v.next())ne=D(B,h,Q,ne.value,I),ne!==null&&(e&&ne.alternate!==null&&B.delete(ne.key===null?Q:ne.key),d=i(ne,d,Q),Y===null?W=ne:Y.sibling=ne,Y=ne);return e&&B.forEach(function(Jd){return t(h,Jd)}),me&&ln(h,Q),W}function Ee(h,d,v,I){if(typeof v=="object"&&v!==null&&v.type===ge&&v.key===null&&(v=v.props.children),typeof v=="object"&&v!==null){switch(v.$$typeof){case xe:e:{for(var W=v.key,Y=d;Y!==null;){if(Y.key===W){if(W=v.type,W===ge){if(Y.tag===7){n(h,Y.sibling),d=a(Y,v.props.children),d.return=h,h=d;break e}}else if(Y.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===Ye&&Ws(W)===Y.type){n(h,Y.sibling),d=a(Y,v.props),d.ref=br(h,Y,v),d.return=h,h=d;break e}n(h,Y);break}else t(h,Y);Y=Y.sibling}v.type===ge?(d=mn(v.props.children,h.mode,I,v.key),d.return=h,h=d):(I=Wa(v.type,v.key,v.props,null,h.mode,I),I.ref=br(h,d,v),I.return=h,h=I)}return o(h);case ce:e:{for(Y=v.key;d!==null;){if(d.key===Y)if(d.tag===4&&d.stateNode.containerInfo===v.containerInfo&&d.stateNode.implementation===v.implementation){n(h,d.sibling),d=a(d,v.children||[]),d.return=h,h=d;break e}else{n(h,d);break}else t(h,d);d=d.sibling}d=Qo(v,h.mode,I),d.return=h,h=d}return o(h);case Ye:return Y=v._init,Ee(h,d,Y(v._payload),I)}if($n(v))return F(h,d,v,I);if(V(v))return H(h,d,v,I);ya(h,v)}return typeof v=="string"&&v!==""||typeof v=="number"?(v=""+v,d!==null&&d.tag===6?(n(h,d.sibling),d=a(d,v),d.return=h,h=d):(n(h,d),d=qo(v,h.mode,I),d.return=h,h=d),o(h)):n(h,d)}return Ee}var Un=Ys(!0),Bs=Ys(!1),ba=Wt(null),Sa=null,Ln=null,no=null;function ro(){no=Ln=Sa=null}function ao(e){var t=ba.current;de(ba),e._currentValue=t}function io(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,r!==null&&(r.childLanes|=t)):r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t),e===n)break;e=e.return}}function Mn(e,t){Sa=e,no=Ln=null,e=e.dependencies,e!==null&&e.firstContext!==null&&(e.lanes&t&&(qe=!0),e.firstContext=null)}function it(e){var t=e._currentValue;if(no!==e)if(e={context:e,memoizedValue:t,next:null},Ln===null){if(Sa===null)throw Error(s(308));Ln=e,Sa.dependencies={lanes:0,firstContext:e}}else Ln=Ln.next=e;return t}var sn=null;function oo(e){sn===null?sn=[e]:sn.push(e)}function Vs(e,t,n,r){var a=t.interleaved;return a===null?(n.next=n,oo(t)):(n.next=a.next,a.next=n),t.interleaved=n,Nt(e,r)}function Nt(e,t){e.lanes|=t;var n=e.alternate;for(n!==null&&(n.lanes|=t),n=e,e=e.return;e!==null;)e.childLanes|=t,n=e.alternate,n!==null&&(n.childLanes|=t),n=e,e=e.return;return n.tag===3?n.stateNode:null}var Vt=!1;function lo(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function qs(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function It(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function qt(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,J&2){var a=r.pending;return a===null?t.next=t:(t.next=a.next,a.next=t),r.pending=t,Nt(e,n)}return a=r.interleaved,a===null?(t.next=t,oo(r)):(t.next=a.next,a.next=t),r.interleaved=t,Nt(e,n)}function wa(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194240)!==0)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,wi(e,n)}}function Qs(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var a=null,i=null;if(n=n.firstBaseUpdate,n!==null){do{var o={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};i===null?a=i=o:i=i.next=o,n=n.next}while(n!==null);i===null?a=i=t:i=i.next=t}else a=i=t;n={baseState:r.baseState,firstBaseUpdate:a,lastBaseUpdate:i,shared:r.shared,effects:r.effects},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}function ka(e,t,n,r){var a=e.updateQueue;Vt=!1;var i=a.firstBaseUpdate,o=a.lastBaseUpdate,c=a.shared.pending;if(c!==null){a.shared.pending=null;var f=c,y=f.next;f.next=null,o===null?i=y:o.next=y,o=f;var R=e.alternate;R!==null&&(R=R.updateQueue,c=R.lastBaseUpdate,c!==o&&(c===null?R.firstBaseUpdate=y:c.next=y,R.lastBaseUpdate=f))}if(i!==null){var C=a.baseState;o=0,R=y=f=null,c=i;do{var E=c.lane,D=c.eventTime;if((r&E)===E){R!==null&&(R=R.next={eventTime:D,lane:0,tag:c.tag,payload:c.payload,callback:c.callback,next:null});e:{var F=e,H=c;switch(E=t,D=n,H.tag){case 1:if(F=H.payload,typeof F=="function"){C=F.call(D,C,E);break e}C=F;break e;case 3:F.flags=F.flags&-65537|128;case 0:if(F=H.payload,E=typeof F=="function"?F.call(D,C,E):F,E==null)break e;C=A({},C,E);break e;case 2:Vt=!0}}c.callback!==null&&c.lane!==0&&(e.flags|=64,E=a.effects,E===null?a.effects=[c]:E.push(c))}else D={eventTime:D,lane:E,tag:c.tag,payload:c.payload,callback:c.callback,next:null},R===null?(y=R=D,f=C):R=R.next=D,o|=E;if(c=c.next,c===null){if(c=a.shared.pending,c===null)break;E=c,c=E.next,E.next=null,a.lastBaseUpdate=E,a.shared.pending=null}}while(!0);if(R===null&&(f=C),a.baseState=f,a.firstBaseUpdate=y,a.lastBaseUpdate=R,t=a.shared.interleaved,t!==null){a=t;do o|=a.lane,a=a.next;while(a!==t)}else i===null&&(a.shared.lanes=0);fn|=o,e.lanes=o,e.memoizedState=C}}function $s(e,t,n){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var r=e[t],a=r.callback;if(a!==null){if(r.callback=null,r=n,typeof a!="function")throw Error(s(191,a));a.call(r)}}}var Sr={},Et=Wt(Sr),wr=Wt(Sr),kr=Wt(Sr);function un(e){if(e===Sr)throw Error(s(174));return e}function so(e,t){switch(se(kr,t),se(wr,e),se(Et,Sr),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:ui(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=ui(t,e)}de(Et),se(Et,t)}function An(){de(Et),de(wr),de(kr)}function Ks(e){un(kr.current);var t=un(Et.current),n=ui(t,e.type);t!==n&&(se(wr,e),se(Et,n))}function uo(e){wr.current===e&&(de(Et),de(wr))}var ye=Wt(0);function Ea(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var co=[];function fo(){for(var e=0;e<co.length;e++)co[e]._workInProgressVersionPrimary=null;co.length=0}var _a=oe.ReactCurrentDispatcher,po=oe.ReactCurrentBatchConfig,cn=0,be=null,Re=null,Te=null,Ra=!1,Er=!1,_r=0,Sd=0;function Le(){throw Error(s(321))}function ho(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!dt(e[n],t[n]))return!1;return!0}function mo(e,t,n,r,a,i){if(cn=i,be=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,_a.current=e===null||e.memoizedState===null?_d:Rd,e=n(r,a),Er){i=0;do{if(Er=!1,_r=0,25<=i)throw Error(s(301));i+=1,Te=Re=null,t.updateQueue=null,_a.current=Cd,e=n(r,a)}while(Er)}if(_a.current=Ta,t=Re!==null&&Re.next!==null,cn=0,Te=Re=be=null,Ra=!1,t)throw Error(s(300));return e}function vo(){var e=_r!==0;return _r=0,e}function _t(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Te===null?be.memoizedState=Te=e:Te=Te.next=e,Te}function ot(){if(Re===null){var e=be.alternate;e=e!==null?e.memoizedState:null}else e=Re.next;var t=Te===null?be.memoizedState:Te.next;if(t!==null)Te=t,Re=e;else{if(e===null)throw Error(s(310));Re=e,e={memoizedState:Re.memoizedState,baseState:Re.baseState,baseQueue:Re.baseQueue,queue:Re.queue,next:null},Te===null?be.memoizedState=Te=e:Te=Te.next=e}return Te}function Rr(e,t){return typeof t=="function"?t(e):t}function go(e){var t=ot(),n=t.queue;if(n===null)throw Error(s(311));n.lastRenderedReducer=e;var r=Re,a=r.baseQueue,i=n.pending;if(i!==null){if(a!==null){var o=a.next;a.next=i.next,i.next=o}r.baseQueue=a=i,n.pending=null}if(a!==null){i=a.next,r=r.baseState;var c=o=null,f=null,y=i;do{var R=y.lane;if((cn&R)===R)f!==null&&(f=f.next={lane:0,action:y.action,hasEagerState:y.hasEagerState,eagerState:y.eagerState,next:null}),r=y.hasEagerState?y.eagerState:e(r,y.action);else{var C={lane:R,action:y.action,hasEagerState:y.hasEagerState,eagerState:y.eagerState,next:null};f===null?(c=f=C,o=r):f=f.next=C,be.lanes|=R,fn|=R}y=y.next}while(y!==null&&y!==i);f===null?o=r:f.next=c,dt(r,t.memoizedState)||(qe=!0),t.memoizedState=r,t.baseState=o,t.baseQueue=f,n.lastRenderedState=r}if(e=n.interleaved,e!==null){a=e;do i=a.lane,be.lanes|=i,fn|=i,a=a.next;while(a!==e)}else a===null&&(n.lanes=0);return[t.memoizedState,n.dispatch]}function yo(e){var t=ot(),n=t.queue;if(n===null)throw Error(s(311));n.lastRenderedReducer=e;var r=n.dispatch,a=n.pending,i=t.memoizedState;if(a!==null){n.pending=null;var o=a=a.next;do i=e(i,o.action),o=o.next;while(o!==a);dt(i,t.memoizedState)||(qe=!0),t.memoizedState=i,t.baseQueue===null&&(t.baseState=i),n.lastRenderedState=i}return[i,r]}function Gs(){}function Xs(e,t){var n=be,r=ot(),a=t(),i=!dt(r.memoizedState,a);if(i&&(r.memoizedState=a,qe=!0),r=r.queue,bo(eu.bind(null,n,r,e),[e]),r.getSnapshot!==t||i||Te!==null&&Te.memoizedState.tag&1){if(n.flags|=2048,Cr(9,Zs.bind(null,n,r,a,t),void 0,null),Oe===null)throw Error(s(349));cn&30||Js(n,t,a)}return a}function Js(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=be.updateQueue,t===null?(t={lastEffect:null,stores:null},be.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function Zs(e,t,n,r){t.value=n,t.getSnapshot=r,tu(t)&&nu(e)}function eu(e,t,n){return n(function(){tu(t)&&nu(e)})}function tu(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!dt(e,n)}catch{return!0}}function nu(e){var t=Nt(e,1);t!==null&&gt(t,e,1,-1)}function ru(e){var t=_t();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Rr,lastRenderedState:e},t.queue=e,e=e.dispatch=Ed.bind(null,be,e),[t.memoizedState,e]}function Cr(e,t,n,r){return e={tag:e,create:t,destroy:n,deps:r,next:null},t=be.updateQueue,t===null?(t={lastEffect:null,stores:null},be.updateQueue=t,t.lastEffect=e.next=e):(n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e)),e}function au(){return ot().memoizedState}function Ca(e,t,n,r){var a=_t();be.flags|=e,a.memoizedState=Cr(1|t,n,void 0,r===void 0?null:r)}function xa(e,t,n,r){var a=ot();r=r===void 0?null:r;var i=void 0;if(Re!==null){var o=Re.memoizedState;if(i=o.destroy,r!==null&&ho(r,o.deps)){a.memoizedState=Cr(t,n,i,r);return}}be.flags|=e,a.memoizedState=Cr(1|t,n,i,r)}function iu(e,t){return Ca(8390656,8,e,t)}function bo(e,t){return xa(2048,8,e,t)}function ou(e,t){return xa(4,2,e,t)}function lu(e,t){return xa(4,4,e,t)}function su(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function uu(e,t,n){return n=n!=null?n.concat([e]):null,xa(4,4,su.bind(null,t,e),n)}function So(){}function cu(e,t){var n=ot();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&ho(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function fu(e,t){var n=ot();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&ho(t,r[1])?r[0]:(e=e(),n.memoizedState=[e,t],e)}function du(e,t,n){return cn&21?(dt(n,t)||(n=Wl(),be.lanes|=n,fn|=n,e.baseState=!0),t):(e.baseState&&(e.baseState=!1,qe=!0),e.memoizedState=n)}function wd(e,t){var n=ae;ae=n!==0&&4>n?n:4,e(!0);var r=po.transition;po.transition={};try{e(!1),t()}finally{ae=n,po.transition=r}}function pu(){return ot().memoizedState}function kd(e,t,n){var r=Gt(e);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},hu(e))mu(t,n);else if(n=Vs(e,t,n,r),n!==null){var a=We();gt(n,e,r,a),vu(n,t,r)}}function Ed(e,t,n){var r=Gt(e),a={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(hu(e))mu(t,a);else{var i=e.alternate;if(e.lanes===0&&(i===null||i.lanes===0)&&(i=t.lastRenderedReducer,i!==null))try{var o=t.lastRenderedState,c=i(o,n);if(a.hasEagerState=!0,a.eagerState=c,dt(c,o)){var f=t.interleaved;f===null?(a.next=a,oo(t)):(a.next=f.next,f.next=a),t.interleaved=a;return}}catch{}finally{}n=Vs(e,t,a,r),n!==null&&(a=We(),gt(n,e,r,a),vu(n,t,r))}}function hu(e){var t=e.alternate;return e===be||t!==null&&t===be}function mu(e,t){Er=Ra=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function vu(e,t,n){if(n&4194240){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,wi(e,n)}}var Ta={readContext:it,useCallback:Le,useContext:Le,useEffect:Le,useImperativeHandle:Le,useInsertionEffect:Le,useLayoutEffect:Le,useMemo:Le,useReducer:Le,useRef:Le,useState:Le,useDebugValue:Le,useDeferredValue:Le,useTransition:Le,useMutableSource:Le,useSyncExternalStore:Le,useId:Le,unstable_isNewReconciler:!1},_d={readContext:it,useCallback:function(e,t){return _t().memoizedState=[e,t===void 0?null:t],e},useContext:it,useEffect:iu,useImperativeHandle:function(e,t,n){return n=n!=null?n.concat([e]):null,Ca(4194308,4,su.bind(null,t,e),n)},useLayoutEffect:function(e,t){return Ca(4194308,4,e,t)},useInsertionEffect:function(e,t){return Ca(4,2,e,t)},useMemo:function(e,t){var n=_t();return t=t===void 0?null:t,e=e(),n.memoizedState=[e,t],e},useReducer:function(e,t,n){var r=_t();return t=n!==void 0?n(t):t,r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=kd.bind(null,be,e),[r.memoizedState,e]},useRef:function(e){var t=_t();return e={current:e},t.memoizedState=e},useState:ru,useDebugValue:So,useDeferredValue:function(e){return _t().memoizedState=e},useTransition:function(){var e=ru(!1),t=e[0];return e=wd.bind(null,e[1]),_t().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,n){var r=be,a=_t();if(me){if(n===void 0)throw Error(s(407));n=n()}else{if(n=t(),Oe===null)throw Error(s(349));cn&30||Js(r,t,n)}a.memoizedState=n;var i={value:n,getSnapshot:t};return a.queue=i,iu(eu.bind(null,r,i,e),[e]),r.flags|=2048,Cr(9,Zs.bind(null,r,i,n,t),void 0,null),n},useId:function(){var e=_t(),t=Oe.identifierPrefix;if(me){var n=Ot,r=Tt;n=(r&~(1<<32-ft(r)-1)).toString(32)+n,t=":"+t+"R"+n,n=_r++,0<n&&(t+="H"+n.toString(32)),t+=":"}else n=Sd++,t=":"+t+"r"+n.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},Rd={readContext:it,useCallback:cu,useContext:it,useEffect:bo,useImperativeHandle:uu,useInsertionEffect:ou,useLayoutEffect:lu,useMemo:fu,useReducer:go,useRef:au,useState:function(){return go(Rr)},useDebugValue:So,useDeferredValue:function(e){var t=ot();return du(t,Re.memoizedState,e)},useTransition:function(){var e=go(Rr)[0],t=ot().memoizedState;return[e,t]},useMutableSource:Gs,useSyncExternalStore:Xs,useId:pu,unstable_isNewReconciler:!1},Cd={readContext:it,useCallback:cu,useContext:it,useEffect:bo,useImperativeHandle:uu,useInsertionEffect:ou,useLayoutEffect:lu,useMemo:fu,useReducer:yo,useRef:au,useState:function(){return yo(Rr)},useDebugValue:So,useDeferredValue:function(e){var t=ot();return Re===null?t.memoizedState=e:du(t,Re.memoizedState,e)},useTransition:function(){var e=yo(Rr)[0],t=ot().memoizedState;return[e,t]},useMutableSource:Gs,useSyncExternalStore:Xs,useId:pu,unstable_isNewReconciler:!1};function ht(e,t){if(e&&e.defaultProps){t=A({},t),e=e.defaultProps;for(var n in e)t[n]===void 0&&(t[n]=e[n]);return t}return t}function wo(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:A({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var Oa={isMounted:function(e){return(e=e._reactInternals)?nn(e)===e:!1},enqueueSetState:function(e,t,n){e=e._reactInternals;var r=We(),a=Gt(e),i=It(r,a);i.payload=t,n!=null&&(i.callback=n),t=qt(e,i,a),t!==null&&(gt(t,e,a,r),wa(t,e,a))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=We(),a=Gt(e),i=It(r,a);i.tag=1,i.payload=t,n!=null&&(i.callback=n),t=qt(e,i,a),t!==null&&(gt(t,e,a,r),wa(t,e,a))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=We(),r=Gt(e),a=It(n,r);a.tag=2,t!=null&&(a.callback=t),t=qt(e,a,r),t!==null&&(gt(t,e,r,n),wa(t,e,r))}};function gu(e,t,n,r,a,i,o){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,i,o):t.prototype&&t.prototype.isPureReactComponent?!dr(n,r)||!dr(a,i):!0}function yu(e,t,n){var r=!1,a=Yt,i=t.contextType;return typeof i=="object"&&i!==null?i=it(i):(a=Ve(t)?an:Ue.current,r=t.contextTypes,i=(r=r!=null)?In(e,a):Yt),t=new t(n,i),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=Oa,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=a,e.__reactInternalMemoizedMaskedChildContext=i),t}function bu(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&Oa.enqueueReplaceState(t,t.state,null)}function ko(e,t,n,r){var a=e.stateNode;a.props=n,a.state=e.memoizedState,a.refs={},lo(e);var i=t.contextType;typeof i=="object"&&i!==null?a.context=it(i):(i=Ve(t)?an:Ue.current,a.context=In(e,i)),a.state=e.memoizedState,i=t.getDerivedStateFromProps,typeof i=="function"&&(wo(e,t,i,n),a.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof a.getSnapshotBeforeUpdate=="function"||typeof a.UNSAFE_componentWillMount!="function"&&typeof a.componentWillMount!="function"||(t=a.state,typeof a.componentWillMount=="function"&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount=="function"&&a.UNSAFE_componentWillMount(),t!==a.state&&Oa.enqueueReplaceState(a,a.state,null),ka(e,n,a,r),a.state=e.memoizedState),typeof a.componentDidMount=="function"&&(e.flags|=4194308)}function Fn(e,t){try{var n="",r=t;do n+=ee(r),r=r.return;while(r);var a=n}catch(i){a=`
Error generating stack: `+i.message+`
`+i.stack}return{value:e,source:t,stack:a,digest:null}}function Eo(e,t,n){return{value:e,source:null,stack:n??null,digest:t??null}}function _o(e,t){try{console.error(t.value)}catch(n){setTimeout(function(){throw n})}}var xd=typeof WeakMap=="function"?WeakMap:Map;function Su(e,t,n){n=It(-1,n),n.tag=3,n.payload={element:null};var r=t.value;return n.callback=function(){La||(La=!0,Ao=r),_o(e,t)},n}function wu(e,t,n){n=It(-1,n),n.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r=="function"){var a=t.value;n.payload=function(){return r(a)},n.callback=function(){_o(e,t)}}var i=e.stateNode;return i!==null&&typeof i.componentDidCatch=="function"&&(n.callback=function(){_o(e,t),typeof r!="function"&&($t===null?$t=new Set([this]):$t.add(this));var o=t.stack;this.componentDidCatch(t.value,{componentStack:o!==null?o:""})}),n}function ku(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new xd;var a=new Set;r.set(t,a)}else a=r.get(t),a===void 0&&(a=new Set,r.set(t,a));a.has(n)||(a.add(n),e=Hd.bind(null,e,t,n),t.then(e,e))}function Eu(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function _u(e,t,n,r,a){return e.mode&1?(e.flags|=65536,e.lanes=a,e):(e===t?e.flags|=65536:(e.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(t=It(-1,1),t.tag=2,qt(n,t,1))),n.lanes|=1),e)}var Td=oe.ReactCurrentOwner,qe=!1;function He(e,t,n,r){t.child=e===null?Bs(t,null,n,r):Un(t,e.child,n,r)}function Ru(e,t,n,r,a){n=n.render;var i=t.ref;return Mn(t,a),r=mo(e,t,n,r,i,a),n=vo(),e!==null&&!qe?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,zt(e,t,a)):(me&&n&&Xi(t),t.flags|=1,He(e,t,r,a),t.child)}function Cu(e,t,n,r,a){if(e===null){var i=n.type;return typeof i=="function"&&!Vo(i)&&i.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(t.tag=15,t.type=i,xu(e,t,i,r,a)):(e=Wa(n.type,null,r,t,t.mode,a),e.ref=t.ref,e.return=t,t.child=e)}if(i=e.child,!(e.lanes&a)){var o=i.memoizedProps;if(n=n.compare,n=n!==null?n:dr,n(o,r)&&e.ref===t.ref)return zt(e,t,a)}return t.flags|=1,e=Jt(i,r),e.ref=t.ref,e.return=t,t.child=e}function xu(e,t,n,r,a){if(e!==null){var i=e.memoizedProps;if(dr(i,r)&&e.ref===t.ref)if(qe=!1,t.pendingProps=r=i,(e.lanes&a)!==0)e.flags&131072&&(qe=!0);else return t.lanes=e.lanes,zt(e,t,a)}return Ro(e,t,n,r,a)}function Tu(e,t,n){var r=t.pendingProps,a=r.children,i=e!==null?e.memoizedState:null;if(r.mode==="hidden")if(!(t.mode&1))t.memoizedState={baseLanes:0,cachePool:null,transitions:null},se(Hn,et),et|=n;else{if(!(n&1073741824))return e=i!==null?i.baseLanes|n:n,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,se(Hn,et),et|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=i!==null?i.baseLanes:n,se(Hn,et),et|=r}else i!==null?(r=i.baseLanes|n,t.memoizedState=null):r=n,se(Hn,et),et|=r;return He(e,t,a,n),t.child}function Ou(e,t){var n=t.ref;(e===null&&n!==null||e!==null&&e.ref!==n)&&(t.flags|=512,t.flags|=2097152)}function Ro(e,t,n,r,a){var i=Ve(n)?an:Ue.current;return i=In(t,i),Mn(t,a),n=mo(e,t,n,r,i,a),r=vo(),e!==null&&!qe?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,zt(e,t,a)):(me&&r&&Xi(t),t.flags|=1,He(e,t,n,a),t.child)}function Nu(e,t,n,r,a){if(Ve(n)){var i=!0;pa(t)}else i=!1;if(Mn(t,a),t.stateNode===null)Ia(e,t),yu(t,n,r),ko(t,n,r,a),r=!0;else if(e===null){var o=t.stateNode,c=t.memoizedProps;o.props=c;var f=o.context,y=n.contextType;typeof y=="object"&&y!==null?y=it(y):(y=Ve(n)?an:Ue.current,y=In(t,y));var R=n.getDerivedStateFromProps,C=typeof R=="function"||typeof o.getSnapshotBeforeUpdate=="function";C||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(c!==r||f!==y)&&bu(t,o,r,y),Vt=!1;var E=t.memoizedState;o.state=E,ka(t,r,o,a),f=t.memoizedState,c!==r||E!==f||Be.current||Vt?(typeof R=="function"&&(wo(t,n,R,r),f=t.memoizedState),(c=Vt||gu(t,n,c,r,E,f,y))?(C||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount=="function"&&(t.flags|=4194308)):(typeof o.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=f),o.props=r,o.state=f,o.context=y,r=c):(typeof o.componentDidMount=="function"&&(t.flags|=4194308),r=!1)}else{o=t.stateNode,qs(e,t),c=t.memoizedProps,y=t.type===t.elementType?c:ht(t.type,c),o.props=y,C=t.pendingProps,E=o.context,f=n.contextType,typeof f=="object"&&f!==null?f=it(f):(f=Ve(n)?an:Ue.current,f=In(t,f));var D=n.getDerivedStateFromProps;(R=typeof D=="function"||typeof o.getSnapshotBeforeUpdate=="function")||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(c!==C||E!==f)&&bu(t,o,r,f),Vt=!1,E=t.memoizedState,o.state=E,ka(t,r,o,a);var F=t.memoizedState;c!==C||E!==F||Be.current||Vt?(typeof D=="function"&&(wo(t,n,D,r),F=t.memoizedState),(y=Vt||gu(t,n,y,r,E,F,f)||!1)?(R||typeof o.UNSAFE_componentWillUpdate!="function"&&typeof o.componentWillUpdate!="function"||(typeof o.componentWillUpdate=="function"&&o.componentWillUpdate(r,F,f),typeof o.UNSAFE_componentWillUpdate=="function"&&o.UNSAFE_componentWillUpdate(r,F,f)),typeof o.componentDidUpdate=="function"&&(t.flags|=4),typeof o.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof o.componentDidUpdate!="function"||c===e.memoizedProps&&E===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||c===e.memoizedProps&&E===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=F),o.props=r,o.state=F,o.context=f,r=y):(typeof o.componentDidUpdate!="function"||c===e.memoizedProps&&E===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||c===e.memoizedProps&&E===e.memoizedState||(t.flags|=1024),r=!1)}return Co(e,t,n,r,i,a)}function Co(e,t,n,r,a,i){Ou(e,t);var o=(t.flags&128)!==0;if(!r&&!o)return a&&Us(t,n,!1),zt(e,t,i);r=t.stateNode,Td.current=t;var c=o&&typeof n.getDerivedStateFromError!="function"?null:r.render();return t.flags|=1,e!==null&&o?(t.child=Un(t,e.child,null,i),t.child=Un(t,null,c,i)):He(e,t,c,i),t.memoizedState=r.state,a&&Us(t,n,!0),t.child}function Iu(e){var t=e.stateNode;t.pendingContext?Ps(e,t.pendingContext,t.pendingContext!==t.context):t.context&&Ps(e,t.context,!1),so(e,t.containerInfo)}function zu(e,t,n,r,a){return Dn(),to(a),t.flags|=256,He(e,t,n,r),t.child}var xo={dehydrated:null,treeContext:null,retryLane:0};function To(e){return{baseLanes:e,cachePool:null,transitions:null}}function Pu(e,t,n){var r=t.pendingProps,a=ye.current,i=!1,o=(t.flags&128)!==0,c;if((c=o)||(c=e!==null&&e.memoizedState===null?!1:(a&2)!==0),c?(i=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(a|=1),se(ye,a&1),e===null)return eo(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?(t.mode&1?e.data==="$!"?t.lanes=8:t.lanes=1073741824:t.lanes=1,null):(o=r.children,e=r.fallback,i?(r=t.mode,i=t.child,o={mode:"hidden",children:o},!(r&1)&&i!==null?(i.childLanes=0,i.pendingProps=o):i=Ya(o,r,0,null),e=mn(e,r,n,null),i.return=t,e.return=t,i.sibling=e,t.child=i,t.child.memoizedState=To(n),t.memoizedState=xo,e):Oo(t,o));if(a=e.memoizedState,a!==null&&(c=a.dehydrated,c!==null))return Od(e,t,o,r,c,a,n);if(i){i=r.fallback,o=t.mode,a=e.child,c=a.sibling;var f={mode:"hidden",children:r.children};return!(o&1)&&t.child!==a?(r=t.child,r.childLanes=0,r.pendingProps=f,t.deletions=null):(r=Jt(a,f),r.subtreeFlags=a.subtreeFlags&14680064),c!==null?i=Jt(c,i):(i=mn(i,o,n,null),i.flags|=2),i.return=t,r.return=t,r.sibling=i,t.child=r,r=i,i=t.child,o=e.child.memoizedState,o=o===null?To(n):{baseLanes:o.baseLanes|n,cachePool:null,transitions:o.transitions},i.memoizedState=o,i.childLanes=e.childLanes&~n,t.memoizedState=xo,r}return i=e.child,e=i.sibling,r=Jt(i,{mode:"visible",children:r.children}),!(t.mode&1)&&(r.lanes=n),r.return=t,r.sibling=null,e!==null&&(n=t.deletions,n===null?(t.deletions=[e],t.flags|=16):n.push(e)),t.child=r,t.memoizedState=null,r}function Oo(e,t){return t=Ya({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function Na(e,t,n,r){return r!==null&&to(r),Un(t,e.child,null,n),e=Oo(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Od(e,t,n,r,a,i,o){if(n)return t.flags&256?(t.flags&=-257,r=Eo(Error(s(422))),Na(e,t,o,r)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(i=r.fallback,a=t.mode,r=Ya({mode:"visible",children:r.children},a,0,null),i=mn(i,a,o,null),i.flags|=2,r.return=t,i.return=t,r.sibling=i,t.child=r,t.mode&1&&Un(t,e.child,null,o),t.child.memoizedState=To(o),t.memoizedState=xo,i);if(!(t.mode&1))return Na(e,t,o,null);if(a.data==="$!"){if(r=a.nextSibling&&a.nextSibling.dataset,r)var c=r.dgst;return r=c,i=Error(s(419)),r=Eo(i,r,void 0),Na(e,t,o,r)}if(c=(o&e.childLanes)!==0,qe||c){if(r=Oe,r!==null){switch(o&-o){case 4:a=2;break;case 16:a=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:a=32;break;case 536870912:a=268435456;break;default:a=0}a=a&(r.suspendedLanes|o)?0:a,a!==0&&a!==i.retryLane&&(i.retryLane=a,Nt(e,a),gt(r,e,a,-1))}return Bo(),r=Eo(Error(s(421))),Na(e,t,o,r)}return a.data==="$?"?(t.flags|=128,t.child=e.child,t=Wd.bind(null,e),a._reactRetry=t,null):(e=i.treeContext,Ze=Ht(a.nextSibling),Je=t,me=!0,pt=null,e!==null&&(rt[at++]=Tt,rt[at++]=Ot,rt[at++]=on,Tt=e.id,Ot=e.overflow,on=t),t=Oo(t,r.children),t.flags|=4096,t)}function Du(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),io(e.return,t,n)}function No(e,t,n,r,a){var i=e.memoizedState;i===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:a}:(i.isBackwards=t,i.rendering=null,i.renderingStartTime=0,i.last=r,i.tail=n,i.tailMode=a)}function Uu(e,t,n){var r=t.pendingProps,a=r.revealOrder,i=r.tail;if(He(e,t,r.children,n),r=ye.current,r&2)r=r&1|2,t.flags|=128;else{if(e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Du(e,n,t);else if(e.tag===19)Du(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(se(ye,r),!(t.mode&1))t.memoizedState=null;else switch(a){case"forwards":for(n=t.child,a=null;n!==null;)e=n.alternate,e!==null&&Ea(e)===null&&(a=n),n=n.sibling;n=a,n===null?(a=t.child,t.child=null):(a=n.sibling,n.sibling=null),No(t,!1,a,n,i);break;case"backwards":for(n=null,a=t.child,t.child=null;a!==null;){if(e=a.alternate,e!==null&&Ea(e)===null){t.child=a;break}e=a.sibling,a.sibling=n,n=a,a=e}No(t,!0,n,null,i);break;case"together":No(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function Ia(e,t){!(t.mode&1)&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function zt(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),fn|=t.lanes,!(n&t.childLanes))return null;if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,n=Jt(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=Jt(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Nd(e,t,n){switch(t.tag){case 3:Iu(t),Dn();break;case 5:Ks(t);break;case 1:Ve(t.type)&&pa(t);break;case 4:so(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,a=t.memoizedProps.value;se(ba,r._currentValue),r._currentValue=a;break;case 13:if(r=t.memoizedState,r!==null)return r.dehydrated!==null?(se(ye,ye.current&1),t.flags|=128,null):n&t.child.childLanes?Pu(e,t,n):(se(ye,ye.current&1),e=zt(e,t,n),e!==null?e.sibling:null);se(ye,ye.current&1);break;case 19:if(r=(n&t.childLanes)!==0,e.flags&128){if(r)return Uu(e,t,n);t.flags|=128}if(a=t.memoizedState,a!==null&&(a.rendering=null,a.tail=null,a.lastEffect=null),se(ye,ye.current),r)break;return null;case 22:case 23:return t.lanes=0,Tu(e,t,n)}return zt(e,t,n)}var Lu,Io,Mu,Au;Lu=function(e,t){for(var n=t.child;n!==null;){if(n.tag===5||n.tag===6)e.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return;n=n.return}n.sibling.return=n.return,n=n.sibling}},Io=function(){},Mu=function(e,t,n,r){var a=e.memoizedProps;if(a!==r){e=t.stateNode,un(Et.current);var i=null;switch(n){case"input":a=ii(e,a),r=ii(e,r),i=[];break;case"select":a=A({},a,{value:void 0}),r=A({},r,{value:void 0}),i=[];break;case"textarea":a=si(e,a),r=si(e,r),i=[];break;default:typeof a.onClick!="function"&&typeof r.onClick=="function"&&(e.onclick=ca)}ci(n,r);var o;n=null;for(y in a)if(!r.hasOwnProperty(y)&&a.hasOwnProperty(y)&&a[y]!=null)if(y==="style"){var c=a[y];for(o in c)c.hasOwnProperty(o)&&(n||(n={}),n[o]="")}else y!=="dangerouslySetInnerHTML"&&y!=="children"&&y!=="suppressContentEditableWarning"&&y!=="suppressHydrationWarning"&&y!=="autoFocus"&&(S.hasOwnProperty(y)?i||(i=[]):(i=i||[]).push(y,null));for(y in r){var f=r[y];if(c=a?.[y],r.hasOwnProperty(y)&&f!==c&&(f!=null||c!=null))if(y==="style")if(c){for(o in c)!c.hasOwnProperty(o)||f&&f.hasOwnProperty(o)||(n||(n={}),n[o]="");for(o in f)f.hasOwnProperty(o)&&c[o]!==f[o]&&(n||(n={}),n[o]=f[o])}else n||(i||(i=[]),i.push(y,n)),n=f;else y==="dangerouslySetInnerHTML"?(f=f?f.__html:void 0,c=c?c.__html:void 0,f!=null&&c!==f&&(i=i||[]).push(y,f)):y==="children"?typeof f!="string"&&typeof f!="number"||(i=i||[]).push(y,""+f):y!=="suppressContentEditableWarning"&&y!=="suppressHydrationWarning"&&(S.hasOwnProperty(y)?(f!=null&&y==="onScroll"&&fe("scroll",e),i||c===f||(i=[])):(i=i||[]).push(y,f))}n&&(i=i||[]).push("style",n);var y=i;(t.updateQueue=y)&&(t.flags|=4)}},Au=function(e,t,n,r){n!==r&&(t.flags|=4)};function xr(e,t){if(!me)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Me(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var a=e.child;a!==null;)n|=a.lanes|a.childLanes,r|=a.subtreeFlags&14680064,r|=a.flags&14680064,a.return=e,a=a.sibling;else for(a=e.child;a!==null;)n|=a.lanes|a.childLanes,r|=a.subtreeFlags,r|=a.flags,a.return=e,a=a.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function Id(e,t,n){var r=t.pendingProps;switch(Ji(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Me(t),null;case 1:return Ve(t.type)&&da(),Me(t),null;case 3:return r=t.stateNode,An(),de(Be),de(Ue),fo(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(ga(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,pt!==null&&(Ho(pt),pt=null))),Io(e,t),Me(t),null;case 5:uo(t);var a=un(kr.current);if(n=t.type,e!==null&&t.stateNode!=null)Mu(e,t,n,r,a),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!r){if(t.stateNode===null)throw Error(s(166));return Me(t),null}if(e=un(Et.current),ga(t)){r=t.stateNode,n=t.type;var i=t.memoizedProps;switch(r[kt]=t,r[gr]=i,e=(t.mode&1)!==0,n){case"dialog":fe("cancel",r),fe("close",r);break;case"iframe":case"object":case"embed":fe("load",r);break;case"video":case"audio":for(a=0;a<hr.length;a++)fe(hr[a],r);break;case"source":fe("error",r);break;case"img":case"image":case"link":fe("error",r),fe("load",r);break;case"details":fe("toggle",r);break;case"input":yl(r,i),fe("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!i.multiple},fe("invalid",r);break;case"textarea":wl(r,i),fe("invalid",r)}ci(n,i),a=null;for(var o in i)if(i.hasOwnProperty(o)){var c=i[o];o==="children"?typeof c=="string"?r.textContent!==c&&(i.suppressHydrationWarning!==!0&&ua(r.textContent,c,e),a=["children",c]):typeof c=="number"&&r.textContent!==""+c&&(i.suppressHydrationWarning!==!0&&ua(r.textContent,c,e),a=["children",""+c]):S.hasOwnProperty(o)&&c!=null&&o==="onScroll"&&fe("scroll",r)}switch(n){case"input":jr(r),Sl(r,i,!0);break;case"textarea":jr(r),El(r);break;case"select":case"option":break;default:typeof i.onClick=="function"&&(r.onclick=ca)}r=a,t.updateQueue=r,r!==null&&(t.flags|=4)}else{o=a.nodeType===9?a:a.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=_l(n)),e==="http://www.w3.org/1999/xhtml"?n==="script"?(e=o.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is=="string"?e=o.createElement(n,{is:r.is}):(e=o.createElement(n),n==="select"&&(o=e,r.multiple?o.multiple=!0:r.size&&(o.size=r.size))):e=o.createElementNS(e,n),e[kt]=t,e[gr]=r,Lu(e,t,!1,!1),t.stateNode=e;e:{switch(o=fi(n,r),n){case"dialog":fe("cancel",e),fe("close",e),a=r;break;case"iframe":case"object":case"embed":fe("load",e),a=r;break;case"video":case"audio":for(a=0;a<hr.length;a++)fe(hr[a],e);a=r;break;case"source":fe("error",e),a=r;break;case"img":case"image":case"link":fe("error",e),fe("load",e),a=r;break;case"details":fe("toggle",e),a=r;break;case"input":yl(e,r),a=ii(e,r),fe("invalid",e);break;case"option":a=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},a=A({},r,{value:void 0}),fe("invalid",e);break;case"textarea":wl(e,r),a=si(e,r),fe("invalid",e);break;default:a=r}ci(n,a),c=a;for(i in c)if(c.hasOwnProperty(i)){var f=c[i];i==="style"?xl(e,f):i==="dangerouslySetInnerHTML"?(f=f?f.__html:void 0,f!=null&&Rl(e,f)):i==="children"?typeof f=="string"?(n!=="textarea"||f!=="")&&Kn(e,f):typeof f=="number"&&Kn(e,""+f):i!=="suppressContentEditableWarning"&&i!=="suppressHydrationWarning"&&i!=="autoFocus"&&(S.hasOwnProperty(i)?f!=null&&i==="onScroll"&&fe("scroll",e):f!=null&&ue(e,i,f,o))}switch(n){case"input":jr(e),Sl(e,r,!1);break;case"textarea":jr(e),El(e);break;case"option":r.value!=null&&e.setAttribute("value",""+re(r.value));break;case"select":e.multiple=!!r.multiple,i=r.value,i!=null?bn(e,!!r.multiple,i,!1):r.defaultValue!=null&&bn(e,!!r.multiple,r.defaultValue,!0);break;default:typeof a.onClick=="function"&&(e.onclick=ca)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return Me(t),null;case 6:if(e&&t.stateNode!=null)Au(e,t,e.memoizedProps,r);else{if(typeof r!="string"&&t.stateNode===null)throw Error(s(166));if(n=un(kr.current),un(Et.current),ga(t)){if(r=t.stateNode,n=t.memoizedProps,r[kt]=t,(i=r.nodeValue!==n)&&(e=Je,e!==null))switch(e.tag){case 3:ua(r.nodeValue,n,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&ua(r.nodeValue,n,(e.mode&1)!==0)}i&&(t.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[kt]=t,t.stateNode=r}return Me(t),null;case 13:if(de(ye),r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(me&&Ze!==null&&t.mode&1&&!(t.flags&128))Hs(),Dn(),t.flags|=98560,i=!1;else if(i=ga(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(s(318));if(i=t.memoizedState,i=i!==null?i.dehydrated:null,!i)throw Error(s(317));i[kt]=t}else Dn(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;Me(t),i=!1}else pt!==null&&(Ho(pt),pt=null),i=!0;if(!i)return t.flags&65536?t:null}return t.flags&128?(t.lanes=n,t):(r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(t.child.flags|=8192,t.mode&1&&(e===null||ye.current&1?Ce===0&&(Ce=3):Bo())),t.updateQueue!==null&&(t.flags|=4),Me(t),null);case 4:return An(),Io(e,t),e===null&&mr(t.stateNode.containerInfo),Me(t),null;case 10:return ao(t.type._context),Me(t),null;case 17:return Ve(t.type)&&da(),Me(t),null;case 19:if(de(ye),i=t.memoizedState,i===null)return Me(t),null;if(r=(t.flags&128)!==0,o=i.rendering,o===null)if(r)xr(i,!1);else{if(Ce!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if(o=Ea(e),o!==null){for(t.flags|=128,xr(i,!1),r=o.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),t.subtreeFlags=0,r=n,n=t.child;n!==null;)i=n,e=r,i.flags&=14680066,o=i.alternate,o===null?(i.childLanes=0,i.lanes=e,i.child=null,i.subtreeFlags=0,i.memoizedProps=null,i.memoizedState=null,i.updateQueue=null,i.dependencies=null,i.stateNode=null):(i.childLanes=o.childLanes,i.lanes=o.lanes,i.child=o.child,i.subtreeFlags=0,i.deletions=null,i.memoizedProps=o.memoizedProps,i.memoizedState=o.memoizedState,i.updateQueue=o.updateQueue,i.type=o.type,e=o.dependencies,i.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),n=n.sibling;return se(ye,ye.current&1|2),t.child}e=e.sibling}i.tail!==null&&ke()>Wn&&(t.flags|=128,r=!0,xr(i,!1),t.lanes=4194304)}else{if(!r)if(e=Ea(o),e!==null){if(t.flags|=128,r=!0,n=e.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),xr(i,!0),i.tail===null&&i.tailMode==="hidden"&&!o.alternate&&!me)return Me(t),null}else 2*ke()-i.renderingStartTime>Wn&&n!==1073741824&&(t.flags|=128,r=!0,xr(i,!1),t.lanes=4194304);i.isBackwards?(o.sibling=t.child,t.child=o):(n=i.last,n!==null?n.sibling=o:t.child=o,i.last=o)}return i.tail!==null?(t=i.tail,i.rendering=t,i.tail=t.sibling,i.renderingStartTime=ke(),t.sibling=null,n=ye.current,se(ye,r?n&1|2:n&1),t):(Me(t),null);case 22:case 23:return Yo(),r=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(t.flags|=8192),r&&t.mode&1?et&1073741824&&(Me(t),t.subtreeFlags&6&&(t.flags|=8192)):Me(t),null;case 24:return null;case 25:return null}throw Error(s(156,t.tag))}function zd(e,t){switch(Ji(t),t.tag){case 1:return Ve(t.type)&&da(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return An(),de(Be),de(Ue),fo(),e=t.flags,e&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 5:return uo(t),null;case 13:if(de(ye),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));Dn()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return de(ye),null;case 4:return An(),null;case 10:return ao(t.type._context),null;case 22:case 23:return Yo(),null;case 24:return null;default:return null}}var za=!1,Ae=!1,Pd=typeof WeakSet=="function"?WeakSet:Set,M=null;function jn(e,t){var n=e.ref;if(n!==null)if(typeof n=="function")try{n(null)}catch(r){we(e,t,r)}else n.current=null}function Fu(e,t,n){try{n()}catch(r){we(e,t,r)}}var ju=!1;function Dd(e,t){if(Yi=Jr,e=gs(),Ui(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var a=r.anchorOffset,i=r.focusNode;r=r.focusOffset;try{n.nodeType,i.nodeType}catch{n=null;break e}var o=0,c=-1,f=-1,y=0,R=0,C=e,E=null;t:for(;;){for(var D;C!==n||a!==0&&C.nodeType!==3||(c=o+a),C!==i||r!==0&&C.nodeType!==3||(f=o+r),C.nodeType===3&&(o+=C.nodeValue.length),(D=C.firstChild)!==null;)E=C,C=D;for(;;){if(C===e)break t;if(E===n&&++y===a&&(c=o),E===i&&++R===r&&(f=o),(D=C.nextSibling)!==null)break;C=E,E=C.parentNode}C=D}n=c===-1||f===-1?null:{start:c,end:f}}else n=null}n=n||{start:0,end:0}}else n=null;for(Bi={focusedElem:e,selectionRange:n},Jr=!1,M=t;M!==null;)if(t=M,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,M=e;else for(;M!==null;){t=M;try{var F=t.alternate;if(t.flags&1024)switch(t.tag){case 0:case 11:case 15:break;case 1:if(F!==null){var H=F.memoizedProps,Ee=F.memoizedState,h=t.stateNode,d=h.getSnapshotBeforeUpdate(t.elementType===t.type?H:ht(t.type,H),Ee);h.__reactInternalSnapshotBeforeUpdate=d}break;case 3:var v=t.stateNode.containerInfo;v.nodeType===1?v.textContent="":v.nodeType===9&&v.documentElement&&v.removeChild(v.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(s(163))}}catch(I){we(t,t.return,I)}if(e=t.sibling,e!==null){e.return=t.return,M=e;break}M=t.return}return F=ju,ju=!1,F}function Tr(e,t,n){var r=t.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var a=r=r.next;do{if((a.tag&e)===e){var i=a.destroy;a.destroy=void 0,i!==void 0&&Fu(t,n,i)}a=a.next}while(a!==r)}}function Pa(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var n=t=t.next;do{if((n.tag&e)===e){var r=n.create;n.destroy=r()}n=n.next}while(n!==t)}}function zo(e){var t=e.ref;if(t!==null){var n=e.stateNode;switch(e.tag){case 5:e=n;break;default:e=n}typeof t=="function"?t(e):t.current=e}}function Hu(e){var t=e.alternate;t!==null&&(e.alternate=null,Hu(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[kt],delete t[gr],delete t[$i],delete t[vd],delete t[gd])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Wu(e){return e.tag===5||e.tag===3||e.tag===4}function Yu(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Wu(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Po(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.nodeType===8?n.parentNode.insertBefore(e,t):n.insertBefore(e,t):(n.nodeType===8?(t=n.parentNode,t.insertBefore(e,n)):(t=n,t.appendChild(e)),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=ca));else if(r!==4&&(e=e.child,e!==null))for(Po(e,t,n),e=e.sibling;e!==null;)Po(e,t,n),e=e.sibling}function Do(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Do(e,t,n),e=e.sibling;e!==null;)Do(e,t,n),e=e.sibling}var Ie=null,mt=!1;function Qt(e,t,n){for(n=n.child;n!==null;)Bu(e,t,n),n=n.sibling}function Bu(e,t,n){if(wt&&typeof wt.onCommitFiberUnmount=="function")try{wt.onCommitFiberUnmount(qr,n)}catch{}switch(n.tag){case 5:Ae||jn(n,t);case 6:var r=Ie,a=mt;Ie=null,Qt(e,t,n),Ie=r,mt=a,Ie!==null&&(mt?(e=Ie,n=n.stateNode,e.nodeType===8?e.parentNode.removeChild(n):e.removeChild(n)):Ie.removeChild(n.stateNode));break;case 18:Ie!==null&&(mt?(e=Ie,n=n.stateNode,e.nodeType===8?Qi(e.parentNode,n):e.nodeType===1&&Qi(e,n),or(e)):Qi(Ie,n.stateNode));break;case 4:r=Ie,a=mt,Ie=n.stateNode.containerInfo,mt=!0,Qt(e,t,n),Ie=r,mt=a;break;case 0:case 11:case 14:case 15:if(!Ae&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){a=r=r.next;do{var i=a,o=i.destroy;i=i.tag,o!==void 0&&(i&2||i&4)&&Fu(n,t,o),a=a.next}while(a!==r)}Qt(e,t,n);break;case 1:if(!Ae&&(jn(n,t),r=n.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(c){we(n,t,c)}Qt(e,t,n);break;case 21:Qt(e,t,n);break;case 22:n.mode&1?(Ae=(r=Ae)||n.memoizedState!==null,Qt(e,t,n),Ae=r):Qt(e,t,n);break;default:Qt(e,t,n)}}function Vu(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var n=e.stateNode;n===null&&(n=e.stateNode=new Pd),t.forEach(function(r){var a=Yd.bind(null,e,r);n.has(r)||(n.add(r),r.then(a,a))})}}function vt(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var a=n[r];try{var i=e,o=t,c=o;e:for(;c!==null;){switch(c.tag){case 5:Ie=c.stateNode,mt=!1;break e;case 3:Ie=c.stateNode.containerInfo,mt=!0;break e;case 4:Ie=c.stateNode.containerInfo,mt=!0;break e}c=c.return}if(Ie===null)throw Error(s(160));Bu(i,o,a),Ie=null,mt=!1;var f=a.alternate;f!==null&&(f.return=null),a.return=null}catch(y){we(a,t,y)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)qu(t,e),t=t.sibling}function qu(e,t){var n=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(vt(t,e),Rt(e),r&4){try{Tr(3,e,e.return),Pa(3,e)}catch(H){we(e,e.return,H)}try{Tr(5,e,e.return)}catch(H){we(e,e.return,H)}}break;case 1:vt(t,e),Rt(e),r&512&&n!==null&&jn(n,n.return);break;case 5:if(vt(t,e),Rt(e),r&512&&n!==null&&jn(n,n.return),e.flags&32){var a=e.stateNode;try{Kn(a,"")}catch(H){we(e,e.return,H)}}if(r&4&&(a=e.stateNode,a!=null)){var i=e.memoizedProps,o=n!==null?n.memoizedProps:i,c=e.type,f=e.updateQueue;if(e.updateQueue=null,f!==null)try{c==="input"&&i.type==="radio"&&i.name!=null&&bl(a,i),fi(c,o);var y=fi(c,i);for(o=0;o<f.length;o+=2){var R=f[o],C=f[o+1];R==="style"?xl(a,C):R==="dangerouslySetInnerHTML"?Rl(a,C):R==="children"?Kn(a,C):ue(a,R,C,y)}switch(c){case"input":oi(a,i);break;case"textarea":kl(a,i);break;case"select":var E=a._wrapperState.wasMultiple;a._wrapperState.wasMultiple=!!i.multiple;var D=i.value;D!=null?bn(a,!!i.multiple,D,!1):E!==!!i.multiple&&(i.defaultValue!=null?bn(a,!!i.multiple,i.defaultValue,!0):bn(a,!!i.multiple,i.multiple?[]:"",!1))}a[gr]=i}catch(H){we(e,e.return,H)}}break;case 6:if(vt(t,e),Rt(e),r&4){if(e.stateNode===null)throw Error(s(162));a=e.stateNode,i=e.memoizedProps;try{a.nodeValue=i}catch(H){we(e,e.return,H)}}break;case 3:if(vt(t,e),Rt(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{or(t.containerInfo)}catch(H){we(e,e.return,H)}break;case 4:vt(t,e),Rt(e);break;case 13:vt(t,e),Rt(e),a=e.child,a.flags&8192&&(i=a.memoizedState!==null,a.stateNode.isHidden=i,!i||a.alternate!==null&&a.alternate.memoizedState!==null||(Mo=ke())),r&4&&Vu(e);break;case 22:if(R=n!==null&&n.memoizedState!==null,e.mode&1?(Ae=(y=Ae)||R,vt(t,e),Ae=y):vt(t,e),Rt(e),r&8192){if(y=e.memoizedState!==null,(e.stateNode.isHidden=y)&&!R&&e.mode&1)for(M=e,R=e.child;R!==null;){for(C=M=R;M!==null;){switch(E=M,D=E.child,E.tag){case 0:case 11:case 14:case 15:Tr(4,E,E.return);break;case 1:jn(E,E.return);var F=E.stateNode;if(typeof F.componentWillUnmount=="function"){r=E,n=E.return;try{t=r,F.props=t.memoizedProps,F.state=t.memoizedState,F.componentWillUnmount()}catch(H){we(r,n,H)}}break;case 5:jn(E,E.return);break;case 22:if(E.memoizedState!==null){Ku(C);continue}}D!==null?(D.return=E,M=D):Ku(C)}R=R.sibling}e:for(R=null,C=e;;){if(C.tag===5){if(R===null){R=C;try{a=C.stateNode,y?(i=a.style,typeof i.setProperty=="function"?i.setProperty("display","none","important"):i.display="none"):(c=C.stateNode,f=C.memoizedProps.style,o=f!=null&&f.hasOwnProperty("display")?f.display:null,c.style.display=Cl("display",o))}catch(H){we(e,e.return,H)}}}else if(C.tag===6){if(R===null)try{C.stateNode.nodeValue=y?"":C.memoizedProps}catch(H){we(e,e.return,H)}}else if((C.tag!==22&&C.tag!==23||C.memoizedState===null||C===e)&&C.child!==null){C.child.return=C,C=C.child;continue}if(C===e)break e;for(;C.sibling===null;){if(C.return===null||C.return===e)break e;R===C&&(R=null),C=C.return}R===C&&(R=null),C.sibling.return=C.return,C=C.sibling}}break;case 19:vt(t,e),Rt(e),r&4&&Vu(e);break;case 21:break;default:vt(t,e),Rt(e)}}function Rt(e){var t=e.flags;if(t&2){try{e:{for(var n=e.return;n!==null;){if(Wu(n)){var r=n;break e}n=n.return}throw Error(s(160))}switch(r.tag){case 5:var a=r.stateNode;r.flags&32&&(Kn(a,""),r.flags&=-33);var i=Yu(e);Do(e,i,a);break;case 3:case 4:var o=r.stateNode.containerInfo,c=Yu(e);Po(e,c,o);break;default:throw Error(s(161))}}catch(f){we(e,e.return,f)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Ud(e,t,n){M=e,Qu(e)}function Qu(e,t,n){for(var r=(e.mode&1)!==0;M!==null;){var a=M,i=a.child;if(a.tag===22&&r){var o=a.memoizedState!==null||za;if(!o){var c=a.alternate,f=c!==null&&c.memoizedState!==null||Ae;c=za;var y=Ae;if(za=o,(Ae=f)&&!y)for(M=a;M!==null;)o=M,f=o.child,o.tag===22&&o.memoizedState!==null?Gu(a):f!==null?(f.return=o,M=f):Gu(a);for(;i!==null;)M=i,Qu(i),i=i.sibling;M=a,za=c,Ae=y}$u(e)}else a.subtreeFlags&8772&&i!==null?(i.return=a,M=i):$u(e)}}function $u(e){for(;M!==null;){var t=M;if(t.flags&8772){var n=t.alternate;try{if(t.flags&8772)switch(t.tag){case 0:case 11:case 15:Ae||Pa(5,t);break;case 1:var r=t.stateNode;if(t.flags&4&&!Ae)if(n===null)r.componentDidMount();else{var a=t.elementType===t.type?n.memoizedProps:ht(t.type,n.memoizedProps);r.componentDidUpdate(a,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var i=t.updateQueue;i!==null&&$s(t,i,r);break;case 3:var o=t.updateQueue;if(o!==null){if(n=null,t.child!==null)switch(t.child.tag){case 5:n=t.child.stateNode;break;case 1:n=t.child.stateNode}$s(t,o,n)}break;case 5:var c=t.stateNode;if(n===null&&t.flags&4){n=c;var f=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":f.autoFocus&&n.focus();break;case"img":f.src&&(n.src=f.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var y=t.alternate;if(y!==null){var R=y.memoizedState;if(R!==null){var C=R.dehydrated;C!==null&&or(C)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(s(163))}Ae||t.flags&512&&zo(t)}catch(E){we(t,t.return,E)}}if(t===e){M=null;break}if(n=t.sibling,n!==null){n.return=t.return,M=n;break}M=t.return}}function Ku(e){for(;M!==null;){var t=M;if(t===e){M=null;break}var n=t.sibling;if(n!==null){n.return=t.return,M=n;break}M=t.return}}function Gu(e){for(;M!==null;){var t=M;try{switch(t.tag){case 0:case 11:case 15:var n=t.return;try{Pa(4,t)}catch(f){we(t,n,f)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount=="function"){var a=t.return;try{r.componentDidMount()}catch(f){we(t,a,f)}}var i=t.return;try{zo(t)}catch(f){we(t,i,f)}break;case 5:var o=t.return;try{zo(t)}catch(f){we(t,o,f)}}}catch(f){we(t,t.return,f)}if(t===e){M=null;break}var c=t.sibling;if(c!==null){c.return=t.return,M=c;break}M=t.return}}var Ld=Math.ceil,Da=oe.ReactCurrentDispatcher,Uo=oe.ReactCurrentOwner,lt=oe.ReactCurrentBatchConfig,J=0,Oe=null,_e=null,ze=0,et=0,Hn=Wt(0),Ce=0,Or=null,fn=0,Ua=0,Lo=0,Nr=null,Qe=null,Mo=0,Wn=1/0,Pt=null,La=!1,Ao=null,$t=null,Ma=!1,Kt=null,Aa=0,Ir=0,Fo=null,Fa=-1,ja=0;function We(){return J&6?ke():Fa!==-1?Fa:Fa=ke()}function Gt(e){return e.mode&1?J&2&&ze!==0?ze&-ze:bd.transition!==null?(ja===0&&(ja=Wl()),ja):(e=ae,e!==0||(e=window.event,e=e===void 0?16:Xl(e.type)),e):1}function gt(e,t,n,r){if(50<Ir)throw Ir=0,Fo=null,Error(s(185));tr(e,n,r),(!(J&2)||e!==Oe)&&(e===Oe&&(!(J&2)&&(Ua|=n),Ce===4&&Xt(e,ze)),$e(e,r),n===1&&J===0&&!(t.mode&1)&&(Wn=ke()+500,ha&&Bt()))}function $e(e,t){var n=e.callbackNode;bf(e,t);var r=Kr(e,e===Oe?ze:0);if(r===0)n!==null&&Fl(n),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(n!=null&&Fl(n),t===1)e.tag===0?yd(Ju.bind(null,e)):Ls(Ju.bind(null,e)),hd(function(){!(J&6)&&Bt()}),n=null;else{switch(Yl(r)){case 1:n=yi;break;case 4:n=jl;break;case 16:n=Vr;break;case 536870912:n=Hl;break;default:n=Vr}n=oc(n,Xu.bind(null,e))}e.callbackPriority=t,e.callbackNode=n}}function Xu(e,t){if(Fa=-1,ja=0,J&6)throw Error(s(327));var n=e.callbackNode;if(Yn()&&e.callbackNode!==n)return null;var r=Kr(e,e===Oe?ze:0);if(r===0)return null;if(r&30||r&e.expiredLanes||t)t=Ha(e,r);else{t=r;var a=J;J|=2;var i=ec();(Oe!==e||ze!==t)&&(Pt=null,Wn=ke()+500,pn(e,t));do try{Fd();break}catch(c){Zu(e,c)}while(!0);ro(),Da.current=i,J=a,_e!==null?t=0:(Oe=null,ze=0,t=Ce)}if(t!==0){if(t===2&&(a=bi(e),a!==0&&(r=a,t=jo(e,a))),t===1)throw n=Or,pn(e,0),Xt(e,r),$e(e,ke()),n;if(t===6)Xt(e,r);else{if(a=e.current.alternate,!(r&30)&&!Md(a)&&(t=Ha(e,r),t===2&&(i=bi(e),i!==0&&(r=i,t=jo(e,i))),t===1))throw n=Or,pn(e,0),Xt(e,r),$e(e,ke()),n;switch(e.finishedWork=a,e.finishedLanes=r,t){case 0:case 1:throw Error(s(345));case 2:hn(e,Qe,Pt);break;case 3:if(Xt(e,r),(r&130023424)===r&&(t=Mo+500-ke(),10<t)){if(Kr(e,0)!==0)break;if(a=e.suspendedLanes,(a&r)!==r){We(),e.pingedLanes|=e.suspendedLanes&a;break}e.timeoutHandle=qi(hn.bind(null,e,Qe,Pt),t);break}hn(e,Qe,Pt);break;case 4:if(Xt(e,r),(r&4194240)===r)break;for(t=e.eventTimes,a=-1;0<r;){var o=31-ft(r);i=1<<o,o=t[o],o>a&&(a=o),r&=~i}if(r=a,r=ke()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*Ld(r/1960))-r,10<r){e.timeoutHandle=qi(hn.bind(null,e,Qe,Pt),r);break}hn(e,Qe,Pt);break;case 5:hn(e,Qe,Pt);break;default:throw Error(s(329))}}}return $e(e,ke()),e.callbackNode===n?Xu.bind(null,e):null}function jo(e,t){var n=Nr;return e.current.memoizedState.isDehydrated&&(pn(e,t).flags|=256),e=Ha(e,t),e!==2&&(t=Qe,Qe=n,t!==null&&Ho(t)),e}function Ho(e){Qe===null?Qe=e:Qe.push.apply(Qe,e)}function Md(e){for(var t=e;;){if(t.flags&16384){var n=t.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var a=n[r],i=a.getSnapshot;a=a.value;try{if(!dt(i(),a))return!1}catch{return!1}}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Xt(e,t){for(t&=~Lo,t&=~Ua,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var n=31-ft(t),r=1<<n;e[n]=-1,t&=~r}}function Ju(e){if(J&6)throw Error(s(327));Yn();var t=Kr(e,0);if(!(t&1))return $e(e,ke()),null;var n=Ha(e,t);if(e.tag!==0&&n===2){var r=bi(e);r!==0&&(t=r,n=jo(e,r))}if(n===1)throw n=Or,pn(e,0),Xt(e,t),$e(e,ke()),n;if(n===6)throw Error(s(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,hn(e,Qe,Pt),$e(e,ke()),null}function Wo(e,t){var n=J;J|=1;try{return e(t)}finally{J=n,J===0&&(Wn=ke()+500,ha&&Bt())}}function dn(e){Kt!==null&&Kt.tag===0&&!(J&6)&&Yn();var t=J;J|=1;var n=lt.transition,r=ae;try{if(lt.transition=null,ae=1,e)return e()}finally{ae=r,lt.transition=n,J=t,!(J&6)&&Bt()}}function Yo(){et=Hn.current,de(Hn)}function pn(e,t){e.finishedWork=null,e.finishedLanes=0;var n=e.timeoutHandle;if(n!==-1&&(e.timeoutHandle=-1,pd(n)),_e!==null)for(n=_e.return;n!==null;){var r=n;switch(Ji(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&da();break;case 3:An(),de(Be),de(Ue),fo();break;case 5:uo(r);break;case 4:An();break;case 13:de(ye);break;case 19:de(ye);break;case 10:ao(r.type._context);break;case 22:case 23:Yo()}n=n.return}if(Oe=e,_e=e=Jt(e.current,null),ze=et=t,Ce=0,Or=null,Lo=Ua=fn=0,Qe=Nr=null,sn!==null){for(t=0;t<sn.length;t++)if(n=sn[t],r=n.interleaved,r!==null){n.interleaved=null;var a=r.next,i=n.pending;if(i!==null){var o=i.next;i.next=a,r.next=o}n.pending=r}sn=null}return e}function Zu(e,t){do{var n=_e;try{if(ro(),_a.current=Ta,Ra){for(var r=be.memoizedState;r!==null;){var a=r.queue;a!==null&&(a.pending=null),r=r.next}Ra=!1}if(cn=0,Te=Re=be=null,Er=!1,_r=0,Uo.current=null,n===null||n.return===null){Ce=1,Or=t,_e=null;break}e:{var i=e,o=n.return,c=n,f=t;if(t=ze,c.flags|=32768,f!==null&&typeof f=="object"&&typeof f.then=="function"){var y=f,R=c,C=R.tag;if(!(R.mode&1)&&(C===0||C===11||C===15)){var E=R.alternate;E?(R.updateQueue=E.updateQueue,R.memoizedState=E.memoizedState,R.lanes=E.lanes):(R.updateQueue=null,R.memoizedState=null)}var D=Eu(o);if(D!==null){D.flags&=-257,_u(D,o,c,i,t),D.mode&1&&ku(i,y,t),t=D,f=y;var F=t.updateQueue;if(F===null){var H=new Set;H.add(f),t.updateQueue=H}else F.add(f);break e}else{if(!(t&1)){ku(i,y,t),Bo();break e}f=Error(s(426))}}else if(me&&c.mode&1){var Ee=Eu(o);if(Ee!==null){!(Ee.flags&65536)&&(Ee.flags|=256),_u(Ee,o,c,i,t),to(Fn(f,c));break e}}i=f=Fn(f,c),Ce!==4&&(Ce=2),Nr===null?Nr=[i]:Nr.push(i),i=o;do{switch(i.tag){case 3:i.flags|=65536,t&=-t,i.lanes|=t;var h=Su(i,f,t);Qs(i,h);break e;case 1:c=f;var d=i.type,v=i.stateNode;if(!(i.flags&128)&&(typeof d.getDerivedStateFromError=="function"||v!==null&&typeof v.componentDidCatch=="function"&&($t===null||!$t.has(v)))){i.flags|=65536,t&=-t,i.lanes|=t;var I=wu(i,c,t);Qs(i,I);break e}}i=i.return}while(i!==null)}nc(n)}catch(W){t=W,_e===n&&n!==null&&(_e=n=n.return);continue}break}while(!0)}function ec(){var e=Da.current;return Da.current=Ta,e===null?Ta:e}function Bo(){(Ce===0||Ce===3||Ce===2)&&(Ce=4),Oe===null||!(fn&268435455)&&!(Ua&268435455)||Xt(Oe,ze)}function Ha(e,t){var n=J;J|=2;var r=ec();(Oe!==e||ze!==t)&&(Pt=null,pn(e,t));do try{Ad();break}catch(a){Zu(e,a)}while(!0);if(ro(),J=n,Da.current=r,_e!==null)throw Error(s(261));return Oe=null,ze=0,Ce}function Ad(){for(;_e!==null;)tc(_e)}function Fd(){for(;_e!==null&&!cf();)tc(_e)}function tc(e){var t=ic(e.alternate,e,et);e.memoizedProps=e.pendingProps,t===null?nc(e):_e=t,Uo.current=null}function nc(e){var t=e;do{var n=t.alternate;if(e=t.return,t.flags&32768){if(n=zd(n,t),n!==null){n.flags&=32767,_e=n;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{Ce=6,_e=null;return}}else if(n=Id(n,t,et),n!==null){_e=n;return}if(t=t.sibling,t!==null){_e=t;return}_e=t=e}while(t!==null);Ce===0&&(Ce=5)}function hn(e,t,n){var r=ae,a=lt.transition;try{lt.transition=null,ae=1,jd(e,t,n,r)}finally{lt.transition=a,ae=r}return null}function jd(e,t,n,r){do Yn();while(Kt!==null);if(J&6)throw Error(s(327));n=e.finishedWork;var a=e.finishedLanes;if(n===null)return null;if(e.finishedWork=null,e.finishedLanes=0,n===e.current)throw Error(s(177));e.callbackNode=null,e.callbackPriority=0;var i=n.lanes|n.childLanes;if(Sf(e,i),e===Oe&&(_e=Oe=null,ze=0),!(n.subtreeFlags&2064)&&!(n.flags&2064)||Ma||(Ma=!0,oc(Vr,function(){return Yn(),null})),i=(n.flags&15990)!==0,n.subtreeFlags&15990||i){i=lt.transition,lt.transition=null;var o=ae;ae=1;var c=J;J|=4,Uo.current=null,Dd(e,n),qu(n,e),od(Bi),Jr=!!Yi,Bi=Yi=null,e.current=n,Ud(n),ff(),J=c,ae=o,lt.transition=i}else e.current=n;if(Ma&&(Ma=!1,Kt=e,Aa=a),i=e.pendingLanes,i===0&&($t=null),hf(n.stateNode),$e(e,ke()),t!==null)for(r=e.onRecoverableError,n=0;n<t.length;n++)a=t[n],r(a.value,{componentStack:a.stack,digest:a.digest});if(La)throw La=!1,e=Ao,Ao=null,e;return Aa&1&&e.tag!==0&&Yn(),i=e.pendingLanes,i&1?e===Fo?Ir++:(Ir=0,Fo=e):Ir=0,Bt(),null}function Yn(){if(Kt!==null){var e=Yl(Aa),t=lt.transition,n=ae;try{if(lt.transition=null,ae=16>e?16:e,Kt===null)var r=!1;else{if(e=Kt,Kt=null,Aa=0,J&6)throw Error(s(331));var a=J;for(J|=4,M=e.current;M!==null;){var i=M,o=i.child;if(M.flags&16){var c=i.deletions;if(c!==null){for(var f=0;f<c.length;f++){var y=c[f];for(M=y;M!==null;){var R=M;switch(R.tag){case 0:case 11:case 15:Tr(8,R,i)}var C=R.child;if(C!==null)C.return=R,M=C;else for(;M!==null;){R=M;var E=R.sibling,D=R.return;if(Hu(R),R===y){M=null;break}if(E!==null){E.return=D,M=E;break}M=D}}}var F=i.alternate;if(F!==null){var H=F.child;if(H!==null){F.child=null;do{var Ee=H.sibling;H.sibling=null,H=Ee}while(H!==null)}}M=i}}if(i.subtreeFlags&2064&&o!==null)o.return=i,M=o;else e:for(;M!==null;){if(i=M,i.flags&2048)switch(i.tag){case 0:case 11:case 15:Tr(9,i,i.return)}var h=i.sibling;if(h!==null){h.return=i.return,M=h;break e}M=i.return}}var d=e.current;for(M=d;M!==null;){o=M;var v=o.child;if(o.subtreeFlags&2064&&v!==null)v.return=o,M=v;else e:for(o=d;M!==null;){if(c=M,c.flags&2048)try{switch(c.tag){case 0:case 11:case 15:Pa(9,c)}}catch(W){we(c,c.return,W)}if(c===o){M=null;break e}var I=c.sibling;if(I!==null){I.return=c.return,M=I;break e}M=c.return}}if(J=a,Bt(),wt&&typeof wt.onPostCommitFiberRoot=="function")try{wt.onPostCommitFiberRoot(qr,e)}catch{}r=!0}return r}finally{ae=n,lt.transition=t}}return!1}function rc(e,t,n){t=Fn(n,t),t=Su(e,t,1),e=qt(e,t,1),t=We(),e!==null&&(tr(e,1,t),$e(e,t))}function we(e,t,n){if(e.tag===3)rc(e,e,n);else for(;t!==null;){if(t.tag===3){rc(t,e,n);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&($t===null||!$t.has(r))){e=Fn(n,e),e=wu(t,e,1),t=qt(t,e,1),e=We(),t!==null&&(tr(t,1,e),$e(t,e));break}}t=t.return}}function Hd(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),t=We(),e.pingedLanes|=e.suspendedLanes&n,Oe===e&&(ze&n)===n&&(Ce===4||Ce===3&&(ze&130023424)===ze&&500>ke()-Mo?pn(e,0):Lo|=n),$e(e,t)}function ac(e,t){t===0&&(e.mode&1?(t=$r,$r<<=1,!($r&130023424)&&($r=4194304)):t=1);var n=We();e=Nt(e,t),e!==null&&(tr(e,t,n),$e(e,n))}function Wd(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),ac(e,n)}function Yd(e,t){var n=0;switch(e.tag){case 13:var r=e.stateNode,a=e.memoizedState;a!==null&&(n=a.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(s(314))}r!==null&&r.delete(t),ac(e,n)}var ic;ic=function(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps||Be.current)qe=!0;else{if(!(e.lanes&n)&&!(t.flags&128))return qe=!1,Nd(e,t,n);qe=!!(e.flags&131072)}else qe=!1,me&&t.flags&1048576&&Ms(t,va,t.index);switch(t.lanes=0,t.tag){case 2:var r=t.type;Ia(e,t),e=t.pendingProps;var a=In(t,Ue.current);Mn(t,n),a=mo(null,t,r,e,a,n);var i=vo();return t.flags|=1,typeof a=="object"&&a!==null&&typeof a.render=="function"&&a.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,Ve(r)?(i=!0,pa(t)):i=!1,t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,lo(t),a.updater=Oa,t.stateNode=a,a._reactInternals=t,ko(t,r,e,n),t=Co(null,t,r,!0,i,n)):(t.tag=0,me&&i&&Xi(t),He(null,t,a,n),t=t.child),t;case 16:r=t.elementType;e:{switch(Ia(e,t),e=t.pendingProps,a=r._init,r=a(r._payload),t.type=r,a=t.tag=Vd(r),e=ht(r,e),a){case 0:t=Ro(null,t,r,e,n);break e;case 1:t=Nu(null,t,r,e,n);break e;case 11:t=Ru(null,t,r,e,n);break e;case 14:t=Cu(null,t,r,ht(r.type,e),n);break e}throw Error(s(306,r,""))}return t;case 0:return r=t.type,a=t.pendingProps,a=t.elementType===r?a:ht(r,a),Ro(e,t,r,a,n);case 1:return r=t.type,a=t.pendingProps,a=t.elementType===r?a:ht(r,a),Nu(e,t,r,a,n);case 3:e:{if(Iu(t),e===null)throw Error(s(387));r=t.pendingProps,i=t.memoizedState,a=i.element,qs(e,t),ka(t,r,null,n);var o=t.memoizedState;if(r=o.element,i.isDehydrated)if(i={element:r,isDehydrated:!1,cache:o.cache,pendingSuspenseBoundaries:o.pendingSuspenseBoundaries,transitions:o.transitions},t.updateQueue.baseState=i,t.memoizedState=i,t.flags&256){a=Fn(Error(s(423)),t),t=zu(e,t,r,n,a);break e}else if(r!==a){a=Fn(Error(s(424)),t),t=zu(e,t,r,n,a);break e}else for(Ze=Ht(t.stateNode.containerInfo.firstChild),Je=t,me=!0,pt=null,n=Bs(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(Dn(),r===a){t=zt(e,t,n);break e}He(e,t,r,n)}t=t.child}return t;case 5:return Ks(t),e===null&&eo(t),r=t.type,a=t.pendingProps,i=e!==null?e.memoizedProps:null,o=a.children,Vi(r,a)?o=null:i!==null&&Vi(r,i)&&(t.flags|=32),Ou(e,t),He(e,t,o,n),t.child;case 6:return e===null&&eo(t),null;case 13:return Pu(e,t,n);case 4:return so(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=Un(t,null,r,n):He(e,t,r,n),t.child;case 11:return r=t.type,a=t.pendingProps,a=t.elementType===r?a:ht(r,a),Ru(e,t,r,a,n);case 7:return He(e,t,t.pendingProps,n),t.child;case 8:return He(e,t,t.pendingProps.children,n),t.child;case 12:return He(e,t,t.pendingProps.children,n),t.child;case 10:e:{if(r=t.type._context,a=t.pendingProps,i=t.memoizedProps,o=a.value,se(ba,r._currentValue),r._currentValue=o,i!==null)if(dt(i.value,o)){if(i.children===a.children&&!Be.current){t=zt(e,t,n);break e}}else for(i=t.child,i!==null&&(i.return=t);i!==null;){var c=i.dependencies;if(c!==null){o=i.child;for(var f=c.firstContext;f!==null;){if(f.context===r){if(i.tag===1){f=It(-1,n&-n),f.tag=2;var y=i.updateQueue;if(y!==null){y=y.shared;var R=y.pending;R===null?f.next=f:(f.next=R.next,R.next=f),y.pending=f}}i.lanes|=n,f=i.alternate,f!==null&&(f.lanes|=n),io(i.return,n,t),c.lanes|=n;break}f=f.next}}else if(i.tag===10)o=i.type===t.type?null:i.child;else if(i.tag===18){if(o=i.return,o===null)throw Error(s(341));o.lanes|=n,c=o.alternate,c!==null&&(c.lanes|=n),io(o,n,t),o=i.sibling}else o=i.child;if(o!==null)o.return=i;else for(o=i;o!==null;){if(o===t){o=null;break}if(i=o.sibling,i!==null){i.return=o.return,o=i;break}o=o.return}i=o}He(e,t,a.children,n),t=t.child}return t;case 9:return a=t.type,r=t.pendingProps.children,Mn(t,n),a=it(a),r=r(a),t.flags|=1,He(e,t,r,n),t.child;case 14:return r=t.type,a=ht(r,t.pendingProps),a=ht(r.type,a),Cu(e,t,r,a,n);case 15:return xu(e,t,t.type,t.pendingProps,n);case 17:return r=t.type,a=t.pendingProps,a=t.elementType===r?a:ht(r,a),Ia(e,t),t.tag=1,Ve(r)?(e=!0,pa(t)):e=!1,Mn(t,n),yu(t,r,a),ko(t,r,a,n),Co(null,t,r,!0,e,n);case 19:return Uu(e,t,n);case 22:return Tu(e,t,n)}throw Error(s(156,t.tag))};function oc(e,t){return Al(e,t)}function Bd(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function st(e,t,n,r){return new Bd(e,t,n,r)}function Vo(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Vd(e){if(typeof e=="function")return Vo(e)?1:0;if(e!=null){if(e=e.$$typeof,e===nt)return 11;if(e===St)return 14}return 2}function Jt(e,t){var n=e.alternate;return n===null?(n=st(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&14680064,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n}function Wa(e,t,n,r,a,i){var o=2;if(r=e,typeof e=="function")Vo(e)&&(o=1);else if(typeof e=="string")o=5;else e:switch(e){case ge:return mn(n.children,a,i,t);case pe:o=8,a|=8;break;case tt:return e=st(12,n,t,a|2),e.elementType=tt,e.lanes=i,e;case je:return e=st(13,n,t,a),e.elementType=je,e.lanes=i,e;case ct:return e=st(19,n,t,a),e.elementType=ct,e.lanes=i,e;case Se:return Ya(n,a,i,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case De:o=10;break e;case Fe:o=9;break e;case nt:o=11;break e;case St:o=14;break e;case Ye:o=16,r=null;break e}throw Error(s(130,e==null?e:typeof e,""))}return t=st(o,n,t,a),t.elementType=e,t.type=r,t.lanes=i,t}function mn(e,t,n,r){return e=st(7,e,r,t),e.lanes=n,e}function Ya(e,t,n,r){return e=st(22,e,r,t),e.elementType=Se,e.lanes=n,e.stateNode={isHidden:!1},e}function qo(e,t,n){return e=st(6,e,null,t),e.lanes=n,e}function Qo(e,t,n){return t=st(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function qd(e,t,n,r,a){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Si(0),this.expirationTimes=Si(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Si(0),this.identifierPrefix=r,this.onRecoverableError=a,this.mutableSourceEagerHydrationData=null}function $o(e,t,n,r,a,i,o,c,f){return e=new qd(e,t,n,c,f),t===1?(t=1,i===!0&&(t|=8)):t=0,i=st(3,null,null,t),e.current=i,i.stateNode=e,i.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},lo(i),e}function Qd(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:ce,key:r==null?null:""+r,children:e,containerInfo:t,implementation:n}}function lc(e){if(!e)return Yt;e=e._reactInternals;e:{if(nn(e)!==e||e.tag!==1)throw Error(s(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(Ve(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(s(171))}if(e.tag===1){var n=e.type;if(Ve(n))return Ds(e,n,t)}return t}function sc(e,t,n,r,a,i,o,c,f){return e=$o(n,r,!0,e,a,i,o,c,f),e.context=lc(null),n=e.current,r=We(),a=Gt(n),i=It(r,a),i.callback=t??null,qt(n,i,a),e.current.lanes=a,tr(e,a,r),$e(e,r),e}function Ba(e,t,n,r){var a=t.current,i=We(),o=Gt(a);return n=lc(n),t.context===null?t.context=n:t.pendingContext=n,t=It(i,o),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=qt(a,t,o),e!==null&&(gt(e,a,o,i),wa(e,a,o)),o}function Va(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function uc(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function Ko(e,t){uc(e,t),(e=e.alternate)&&uc(e,t)}function $d(){return null}var cc=typeof reportError=="function"?reportError:function(e){console.error(e)};function Go(e){this._internalRoot=e}qa.prototype.render=Go.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));Ba(e,t,null,null)},qa.prototype.unmount=Go.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;dn(function(){Ba(null,e,null,null)}),t[Ct]=null}};function qa(e){this._internalRoot=e}qa.prototype.unstable_scheduleHydration=function(e){if(e){var t=ql();e={blockedOn:null,target:e,priority:t};for(var n=0;n<At.length&&t!==0&&t<At[n].priority;n++);At.splice(n,0,e),n===0&&Kl(e)}};function Xo(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Qa(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function fc(){}function Kd(e,t,n,r,a){if(a){if(typeof r=="function"){var i=r;r=function(){var y=Va(o);i.call(y)}}var o=sc(t,r,e,0,null,!1,!1,"",fc);return e._reactRootContainer=o,e[Ct]=o.current,mr(e.nodeType===8?e.parentNode:e),dn(),o}for(;a=e.lastChild;)e.removeChild(a);if(typeof r=="function"){var c=r;r=function(){var y=Va(f);c.call(y)}}var f=$o(e,0,!1,null,null,!1,!1,"",fc);return e._reactRootContainer=f,e[Ct]=f.current,mr(e.nodeType===8?e.parentNode:e),dn(function(){Ba(t,f,n,r)}),f}function $a(e,t,n,r,a){var i=n._reactRootContainer;if(i){var o=i;if(typeof a=="function"){var c=a;a=function(){var f=Va(o);c.call(f)}}Ba(t,o,e,a)}else o=Kd(n,t,e,a,r);return Va(o)}Bl=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var n=er(t.pendingLanes);n!==0&&(wi(t,n|1),$e(t,ke()),!(J&6)&&(Wn=ke()+500,Bt()))}break;case 13:dn(function(){var r=Nt(e,1);if(r!==null){var a=We();gt(r,e,1,a)}}),Ko(e,1)}},ki=function(e){if(e.tag===13){var t=Nt(e,134217728);if(t!==null){var n=We();gt(t,e,134217728,n)}Ko(e,134217728)}},Vl=function(e){if(e.tag===13){var t=Gt(e),n=Nt(e,t);if(n!==null){var r=We();gt(n,e,t,r)}Ko(e,t)}},ql=function(){return ae},Ql=function(e,t){var n=ae;try{return ae=e,t()}finally{ae=n}},hi=function(e,t,n){switch(t){case"input":if(oi(e,n),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var a=fa(r);if(!a)throw Error(s(90));gl(r),oi(r,a)}}}break;case"textarea":kl(e,n);break;case"select":t=n.value,t!=null&&bn(e,!!n.multiple,t,!1)}},Il=Wo,zl=dn;var Gd={usingClientEntryPoint:!1,Events:[yr,On,fa,Ol,Nl,Wo]},zr={findFiberByHostInstance:rn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Xd={bundleType:zr.bundleType,version:zr.version,rendererPackageName:zr.rendererPackageName,rendererConfig:zr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:oe.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Ll(e),e===null?null:e.stateNode},findFiberByHostInstance:zr.findFiberByHostInstance||$d,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Ka=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Ka.isDisabled&&Ka.supportsFiber)try{qr=Ka.inject(Xd),wt=Ka}catch{}}return Ke.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Gd,Ke.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Xo(t))throw Error(s(200));return Qd(e,t,null,n)},Ke.createRoot=function(e,t){if(!Xo(e))throw Error(s(299));var n=!1,r="",a=cc;return t!=null&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onRecoverableError!==void 0&&(a=t.onRecoverableError)),t=$o(e,1,!1,null,null,n,!1,r,a),e[Ct]=t.current,mr(e.nodeType===8?e.parentNode:e),new Go(t)},Ke.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(s(188)):(e=Object.keys(e).join(","),Error(s(268,e)));return e=Ll(t),e=e===null?null:e.stateNode,e},Ke.flushSync=function(e){return dn(e)},Ke.hydrate=function(e,t,n){if(!Qa(t))throw Error(s(200));return $a(null,e,t,!0,n)},Ke.hydrateRoot=function(e,t,n){if(!Xo(e))throw Error(s(405));var r=n!=null&&n.hydratedSources||null,a=!1,i="",o=cc;if(n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(i=n.identifierPrefix),n.onRecoverableError!==void 0&&(o=n.onRecoverableError)),t=sc(t,null,e,1,n??null,a,!1,i,o),e[Ct]=t.current,mr(e),r)for(e=0;e<r.length;e++)n=r[e],a=n._getVersion,a=a(n._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[n,a]:t.mutableSourceEagerHydrationData.push(n,a);return new qa(t)},Ke.render=function(e,t,n){if(!Qa(t))throw Error(s(200));return $a(null,e,t,!1,n)},Ke.unmountComponentAtNode=function(e){if(!Qa(e))throw Error(s(40));return e._reactRootContainer?(dn(function(){$a(null,null,e,!1,function(){e._reactRootContainer=null,e[Ct]=null})}),!0):!1},Ke.unstable_batchedUpdates=Wo,Ke.unstable_renderSubtreeIntoContainer=function(e,t,n,r){if(!Qa(n))throw Error(s(200));if(e==null||e._reactInternals===void 0)throw Error(s(38));return $a(e,t,n,!1,r)},Ke.version="18.3.1-next-f1338f8080-20240426",Ke}/**
 * @license React
 * react-dom.development.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */function Uc(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Uc)}catch(l){console.error(l)}}Uc(),Dc.exports=lp();var sp=Dc.exports,Lc,bc=sp;Lc=bc.createRoot,bc.hydrateRoot;var Zp,up=Object.defineProperty,cp=(l,u,s)=>u in l?up(l,u,{enumerable:!0,configurable:!0,writable:!0,value:s}):l[u]=s,Ga=(l,u,s)=>cp(l,typeof u!="symbol"?u+"":u,s),fp={stringify:l=>l?"true":"false",parse:l=>/^[ty1-9]/i.test(l)},dp={stringify:l=>l.name,parse:(l,u,s)=>{let m=(()=>{if(typeof window<"u"&&l in window)return window[l];if(typeof global<"u"&&l in global)return global[l]})();return typeof m=="function"?m.bind(s):void 0}},pp={stringify:l=>JSON.stringify(l),parse:l=>JSON.parse(l)},hp={stringify:l=>`${l}`,parse:l=>parseFloat(l)},mp={stringify:l=>l,parse:l=>l},Jo={string:mp,number:hp,boolean:fp,function:dp,json:pp};function vp(l){return l.replace(/([a-z0-9])([A-Z])/g,(u,s,m)=>`${s}-${m.toLowerCase()}`)}var Xa=Symbol.for("r2wc.render"),Ja=Symbol.for("r2wc.connected"),vn=Symbol.for("r2wc.context"),Dt=Symbol.for("r2wc.props");function gp(l,u,s){var m,S,g;u.props||(u.props=l.propTypes?Object.keys(l.propTypes):[]),u.events||(u.events=[]);let N=Array.isArray(u.props)?u.props.slice():Object.keys(u.props),k=Array.isArray(u.events)?u.events.slice():Object.keys(u.events),O={},j={},b={},x={};for(let T of N){O[T]=Array.isArray(u.props)?"string":u.props[T];let z=vp(T);b[T]=z,x[z]=T}for(let T of k)j[T]=Array.isArray(u.events)?{}:u.events[T];class w extends HTMLElement{constructor(){super(),Ga(this,g,!0),Ga(this,S),Ga(this,m,{}),Ga(this,"container"),u.shadow?this.container=this.attachShadow({mode:u.shadow}):this.container=this,this[Dt].container=this.container;for(let z of N){let L=b[z],U=this.getAttribute(L),q=O[z],X=q?Jo[q]:null;X!=null&&X.parse&&U&&(this[Dt][z]=X.parse(U,L,this))}for(let z of k)this[Dt][z]=L=>{let U=z.replace(/^on/,"").toLowerCase();this.dispatchEvent(new CustomEvent(U,{detail:L,...j[z]}))}}static get observedAttributes(){return Object.keys(x)}connectedCallback(){this[Ja]=!0,this[Xa]()}disconnectedCallback(){this[Ja]=!1,this[vn]&&s.unmount(this[vn]),delete this[vn]}attributeChangedCallback(z,L,U){let q=x[z],X=O[q],ue=X?Jo[X]:null;q in O&&ue!=null&&ue.parse&&U&&(this[Dt][q]=ue.parse(U,z,this),this[Xa]())}[(g=Ja,S=vn,m=Dt,Xa)](){this[Ja]&&(this[vn]?s.update(this[vn],this[Dt]):this[vn]=s.mount(this.container,l,this[Dt]))}}for(let T of N){let z=b[T],L=O[T];Object.defineProperty(w.prototype,T,{enumerable:!0,configurable:!0,get(){return this[Dt][T]},set(U){this[Dt][T]=U;let q=L?Jo[L]:null;if(q!=null&&q.stringify){let X=q.stringify(U,z,this);this.getAttribute(z)!==X&&this.setAttribute(z,X)}else this[Xa]()}})}return w}function yp(l,u,s){let m=Lc(l),S=Qn.createElement(u,s);return m.render(S),{root:m,ReactComponent:u}}function bp({root:l,ReactComponent:u},s){let m=Qn.createElement(u,s);l.render(m)}function Sp({root:l}){l.unmount()}function wp(l,u={}){return gp(l,u,{mount:yp,update:bp,unmount:Sp})}var Sc={PREFERRED_FRAME_SIZE:"preferred-frame-size",INITIAL_RENDER_DATA:"initial-render-data"},wc="mcpui.dev/ui-";function kp(l){let u;try{u=new URL(l)}catch(s){return console.error("Error parsing URL:",s),!1}return u.protocol==="http:"||u.protocol==="https:"}function Ep(l,u){if(l.mimeType!=="text/html"&&l.mimeType!=="text/uri-list")return{error:"Resource must be of type text/html (for HTML content) or text/uri-list (for URL content)."};if(l.mimeType==="text/uri-list"){let s="";if("text"in l&&typeof l.text=="string"&&l.text.trim()!=="")s=l.text;else if("blob"in l&&typeof l.blob=="string")try{s=new TextDecoder().decode(Uint8Array.from(atob(l.blob),g=>g.charCodeAt(0)))}catch(g){return console.error("Error decoding base64 blob for URL content:",g),{error:"Error decoding URL from blob."}}else return{error:"URL resource expects a non-empty text or blob field containing the URL."};if(s.trim()==="")return{error:"URL content is empty."};let m=s.split(`
`).map(g=>g.trim()).filter(g=>g&&!g.startsWith("#")&&kp(g));if(m.length===0)return{error:"No valid URLs found in uri-list content."};m.length>1&&console.warn(`Multiple URLs found in uri-list content. Using the first URL: "${m[0]}". Other URLs ignored:`,m.slice(1));let S=m[0];if(u&&u.trim()!=="")try{let g=new URL(u);if(typeof window<"u"&&g.host===window.location.host)console.error("For security, the proxy origin must not be the same as the host origin. Using original URL instead.");else return g.searchParams.set("url",S),{iframeSrc:g.toString(),iframeRenderMode:"src"}}catch(g){console.error(`Invalid proxy URL provided: "${u}". Falling back to direct URL.`,g instanceof Error?g.message:String(g))}return{iframeSrc:S,iframeRenderMode:"src"}}else if(l.mimeType==="text/html"){let s="";if("text"in l&&typeof l.text=="string")s=l.text;else if("blob"in l&&typeof l.blob=="string")try{s=new TextDecoder().decode(Uint8Array.from(atob(l.blob),m=>m.charCodeAt(0)))}catch(m){return console.error("Error decoding base64 blob for HTML content:",m),{error:"Error decoding HTML content from blob."}}else return{error:"HTML resource requires text or blob content."};if(u&&u.trim()!=="")try{let m=new URL(u);if(typeof window<"u"&&m.host===window.location.host)console.error("For security, the proxy origin must not be the same as the host origin. Using srcDoc rendering instead.");else return m.searchParams.set("contentType","rawhtml"),{iframeSrc:m.toString(),iframeRenderMode:"src",htmlString:s}}catch(m){console.error(`Invalid proxy URL provided: "${u}". Falling back to srcDoc rendering.`,m instanceof Error?m.message:String(m))}return{htmlString:s,iframeRenderMode:"srcDoc"}}else return{error:"Unsupported mimeType. Expected text/html or text/uri-list."}}function _p(l){if("text"in l&&typeof l.text=="string"&&l.text.trim()!=="")return{code:l.text};if("blob"in l&&typeof l.blob=="string")try{return{code:new TextDecoder().decode(Uint8Array.from(atob(l.blob),u=>u.charCodeAt(0)))}}catch(u){return console.error("Error decoding base64 blob for remote DOM content:",u),{error:"Error decoding remote DOM content from blob."}}return{error:"Remote DOM resource requires non-empty text or blob content."}}function Rp(l){return l._meta??{}}function Cp(l){let u=Rp(l),s={};return Object.entries(u).forEach(([m,S])=>{m.startsWith(wc)&&(s[m.slice(wc.length)]=S)}),s}var yt={UI_MESSAGE_RECEIVED:"ui-message-received",UI_MESSAGE_RESPONSE:"ui-message-response",UI_SIZE_CHANGE:"ui-size-change",UI_LIFECYCLE_IFRAME_READY:"ui-lifecycle-iframe-ready",UI_LIFECYCLE_IFRAME_RENDER_DATA:"ui-lifecycle-iframe-render-data",UI_REQUEST_RENDER_DATA:"ui-request-render-data",UI_PROXY_IFRAME_READY:"ui-proxy-iframe-ready",UI_HTML_CONTENT:"ui-html-content"},xp={WAIT_FOR_RENDER_DATA:"waitForRenderData"},Mc=({resource:l,onUIAction:u,style:s,proxy:m,iframeRenderData:S,autoResizeIframe:g,sandboxPermissions:N,iframeProps:k})=>{let O=ie.useRef(null);ie.useImperativeHandle(k?.ref,()=>O.current);let{error:j,iframeSrc:b,iframeRenderMode:x,htmlString:w}=ie.useMemo(()=>Ep(l,m),[l,m]),T=ie.useMemo(()=>Cp(l),[l]),z=T[Sc.PREFERRED_FRAME_SIZE]??["100%","100%"],L=T[Sc.INITIAL_RENDER_DATA]??void 0,U=ie.useMemo(()=>{if(!(!S&&!L))return{...L,...S}},[S,L]),q=ie.useMemo(()=>{if(b&&U){let oe=new URL(b);return oe.searchParams.set(xp.WAIT_FOR_RENDER_DATA,"true"),oe.toString()}return b},[b,U]),X=ie.useCallback(oe=>{var xe;if(U){let ce=oe.currentTarget.contentWindow,ge=q?new URL(q).origin:"*";gn(yt.UI_LIFECYCLE_IFRAME_RENDER_DATA,ce,ge,void 0,{renderData:U})}(xe=k?.onLoad)==null||xe.call(k,oe)},[U,q,k?.onLoad]),ue=ie.useMemo(()=>x==="srcDoc"?kc(N??"","allow-scripts"):kc(N??"","allow-scripts allow-same-origin"),[N,x]);return ie.useEffect(()=>{async function oe(xe){let{source:ce,origin:ge,data:pe}=xe;if(O.current&&ce===O.current.contentWindow){if(pe?.type===yt.UI_PROXY_IFRAME_READY){x==="src"&&w&&q!=null&&q.includes("contentType=rawhtml")&&gn(yt.UI_HTML_CONTENT,ce,ge,void 0,{html:w});return}if(pe?.type===yt.UI_LIFECYCLE_IFRAME_READY){U&&gn(yt.UI_LIFECYCLE_IFRAME_RENDER_DATA,ce,ge,void 0,{renderData:U});return}if(pe?.type===yt.UI_REQUEST_RENDER_DATA){gn(yt.UI_LIFECYCLE_IFRAME_RENDER_DATA,ce,ge,pe.messageId,{renderData:U});return}if(pe?.type===yt.UI_SIZE_CHANGE){let{width:De,height:Fe}=pe.payload;if(g&&O.current){let nt=(typeof g=="boolean"||g.height)&&Fe,je=(typeof g=="boolean"||g.width)&&De;nt&&(O.current.style.height=`${Fe}px`),je&&(O.current.style.width=`${De}px`)}return}let tt=pe;if(!tt)return;if(u){let De=tt.messageId;gn(yt.UI_MESSAGE_RECEIVED,ce,ge,De);try{let Fe=await u(tt);gn(yt.UI_MESSAGE_RESPONSE,ce,ge,De,{response:Fe})}catch(Fe){console.error("Error handling UI action result in HTMLResourceRenderer:",Fe),gn(yt.UI_MESSAGE_RESPONSE,ce,ge,De,{error:Fe})}}}}return window.addEventListener("message",oe),()=>window.removeEventListener("message",oe)},[u,U,x,w,q]),j?Z.jsx("p",{className:"text-red-500",children:j}):x==="srcDoc"?w==null?j?null:Z.jsx("p",{className:"text-orange-500",children:"No HTML content to display."}):Z.jsx("iframe",{srcDoc:w,sandbox:ue,style:{width:z[0],height:z[1],...s},title:"MCP HTML Resource (Embedded Content)",...k,ref:O,onLoad:X}):x==="src"?q==null?j?null:Z.jsx("p",{className:"text-orange-500",children:"No URL provided for HTML resource."}):Z.jsx("iframe",{src:q,sandbox:ue,style:{width:z[0],height:z[1],...s},title:"MCP HTML Resource (URL)",...k,ref:O,onLoad:X}):Z.jsx("p",{className:"text-gray-500",children:"Initializing HTML resource display..."})};Mc.displayName="HTMLResourceRenderer";function gn(l,u,s,m,S){let g=s&&s!=="null"?s:"*";u?.postMessage({type:l,messageId:m??void 0,payload:S},g)}function kc(l,u){return[...new Set([...l.split(" "),...u.split(" ")])].filter(Boolean).map(s=>s.trim()).join(" ")}var Ac=1,Fc=3,jc=8,Tp=9,Op=0,Np=1,Ip=2,zp=3,Fr=1,hl=2,ml=3,Lr="~";function Hc({call:l,insertChild:u,removeChild:s,updateText:m,updateProperty:S}){let g={[Op]:u,[Np]:s,[Ip]:m,[zp]:S};return{call:l,mutate(N){for(let[k,...O]of N)g[k](...O)}}}var tl=class{constructor({retain:u,release:s,methods:m}={}){Bn(this,"root",{id:Lr,type:Tp,children:[],version:0,properties:{},attributes:{},eventListeners:{}}),Bn(this,"attached",new Map([[Lr,this.root]])),Bn(this,"subscribers",new Map),Bn(this,"parents",new Map),Bn(this,"implementations",new Map);let{attached:S,parents:g,subscribers:N}=this;this.connection=Hc({call:(b,x,...w)=>{let T=this.implementations.get(b),z=T?.[x];if(typeof z!="function")throw new Error(`Node ${b} does not implement the ${x}() method`);return z(...w)},insertChild:(b,x,w)=>{let T=S.get(b),{children:z}=T,L=O(x,T);w===z.length?z.push(L):z.splice(w,0,L),T.version+=1,this.parents.set(x.id,T.id),k(T)},removeChild:(b,x)=>{let w=S.get(b),{children:T}=w,[z]=T.splice(x,1);z&&(w.version+=1,k(w),j(z))},updateProperty:(b,x,w,T=Fr)=>{let z=S.get(b);u?.(w);let L;switch(T){case Fr:L=z.properties;break;case hl:L=z.attributes;break;case ml:L=z.eventListeners;break}let U=L[x];L[x]=w,z.version+=1;let q;if(x==="slot"){let X=this.parents.get(b);q=X==null?X:S.get(X),q&&(q.version+=1)}k(z),q&&k(q),s?.(U)},updateText:(b,x)=>{let w=S.get(b);w.data=x,w.version+=1,k(w)}}),m&&this.implement(this.root,m);function k(b){let x=N.get(b.id);if(x)for(let w of x)w(b)}function O(b,x){let w;switch(b.type){case Fc:case jc:{let{id:T,type:z,data:L}=b;w={id:T,type:z,data:L,version:0};break}case Ac:{let{id:T,type:z,element:L,children:U,properties:q,attributes:X,eventListeners:ue}=b;u?.(q),u?.(ue);let oe=[];w={id:T,type:z,element:L,version:0,children:oe,properties:{...q},attributes:{...X},eventListeners:{...ue}};for(let xe of U)oe.push(O(xe,w));break}default:throw new Error(`Unknown node type: ${JSON.stringify(b)}`)}return S.set(w.id,w),g.set(w.id,x.id),w}function j(b){if(S.delete(b.id),g.delete(b.id),s&&("properties"in b&&s(b.properties),"eventListeners"in b&&s(b.eventListeners)),"children"in b)for(let x of b.children)j(x)}}get({id:u}){return this.attached.get(u)}implement({id:u},s){s==null?this.implementations.delete(u):this.implementations.set(u,s)}subscribe({id:u},s,{signal:m}={}){let S=this.subscribers.get(u);S==null&&(S=new Set,this.subscribers.set(u,S)),S.add(s),m?.addEventListener("abort",()=>{S.delete(s),S.size===0&&this.subscribers.delete(u)})}},Ec=new WeakMap,Za=new WeakMap,Wc=new WeakMap,nl=class{constructor({root:u,retain:s,release:m,call:S,cache:g}={}){Bn(this,"attached",new Map),this.root=u??document.createDocumentFragment();let{attached:N}=this,k=new Map;this.connection=Hc({call:(b,x,...w)=>{let T=b===Lr&&this.root.nodeType!==11?this.root:N.get(b);return S?S(T,x,...w):T[x](...w)},insertChild:(b,x,w)=>{let T=b===Lr?this.root:N.get(b),z=k.get(b);z&&clearTimeout(z),T.insertBefore(O(x),T.childNodes[w]||null)},removeChild:(b,x)=>{let w=(b===Lr?this.root:N.get(b)).childNodes[x];if(w.remove(),g!=null&&g.maxAge){let T=k.get(b);T&&clearTimeout(T);let z=setTimeout(()=>{j(w)},g.maxAge);k.set(b,z)}else j(w)},updateProperty:(b,x,w,T=Fr)=>{let z=N.get(b);s?.(w);let L=Za.get(z),U=L[x];L[x]=w,ei(z,x,w,T),m?.(U)},updateText:(b,x)=>{let w=N.get(b);w.data=x}});function O(b){let x=N.get(b.id);if(x)return x;let w;switch(b.type){case Ac:{if(w=document.createElement(b.element),b.properties){Za.set(w,b.properties);for(let T of Object.keys(b.properties)){let z=b.properties[T];s?.(z),ei(w,T,z,Fr)}}else Za.set(w,{});if(b.attributes)for(let T of Object.keys(b.attributes)){let z=b.attributes[T];s?.(z),ei(w,T,z,hl)}if(Wc.set(w,{}),b.eventListeners)for(let T of Object.keys(b.eventListeners)){let z=b.eventListeners[T];s?.(z),ei(w,T,z,ml)}for(let T of b.children)w.appendChild(O(T));break}case Fc:{w=document.createTextNode(b.data);break}case jc:{w=document.createComment(b.data);break}default:throw new Error(`Unknown node type: ${JSON.stringify(b)}`)}return Ec.set(w,b.id),N.set(b.id,w),w}function j(b){let x=Ec.get(b);x&&N.delete(x);let w=Za.get(b);if(w&&m&&m(w),b instanceof Element)for(let T of b.childNodes)j(T)}}connect(u){let s=this.root;this.root=u,s.childNodes.forEach(m=>{u.appendChild(m)})}disconnect(){if(this.root.nodeType===11)return this.root;let u=this.root,s=new DocumentFragment;return this.root=s,u.childNodes.forEach(m=>{s.appendChild(m)}),s}};function ei(l,u,s,m){switch(m){case Fr:{l[u]=s;break}case hl:{s==null?l.removeAttribute(u):l.setAttribute(u,s);break}case ml:{let S=Wc.get(l),g=S?.[u];if(g&&l.removeEventListener(u,g),s!=null){let N=k=>{var O;if(k.target!==l)return;let j=s(k.detail);(O=k.resolve)==null||O.call(k,j)};S&&(S[u]=N),l.addEventListener(u,N)}break}}}function vl(l,u){let[s,m]=ie.useState(()=>{let g=u.get(l);return{id:l.id,version:g?.version,value:g,receiver:u}}),S=s.value;if(s.receiver!==u||s.id!==l.id){let g=u.get(l);S=g,m({receiver:u,id:l.id,version:g?.version,value:S})}return ie.useDebugValue(S),ie.useEffect(()=>{let g=new AbortController,N=()=>{g.signal.aborted||m(k=>{let{id:O,version:j,receiver:b}=k,{id:x}=l;if(b!==u||O!==x)return k;let w=u.get(l),T=w?.version;return j===T?k:{receiver:u,value:w,id:x,version:T}})};return u.subscribe(l,N,{signal:g.signal}),N(),()=>{g.abort()}},[u,l.id]),S}function Pp({remote:l,receiver:u}){let s=vl(l,u);return s?Z.jsx(Z.Fragment,{children:s.data}):null}function rl(l,{receiver:u,components:s}){switch(l.type){case 1:{let m=s.get(l.element);if(m==null)throw new Error(`No component found for remote element: ${l.element}`);return Z.jsx(m,{element:l,receiver:u,components:s},l.id)}case 3:return Z.jsx(Pp,{remote:l,receiver:u},l.id);case 8:return null;default:throw new Error(`Unknown remote node type: ${String(l)}`)}}function Dp(l,u){if(!l)return;let{children:s,properties:m,attributes:S,eventListeners:g}=l,N=[],k={...m,...S,children:N};if(u.eventProps)for(let[O,j]of Object.entries(u.eventProps)){let b=j?.event;if(b==null)continue;let x=g[b];x&&(k[O]=_c(x))}else for(let[O,j]of Object.entries(g))k[`on${O[0].toUpperCase()}${O.slice(1)}`]=_c(j);for(let O of s)if(O.type===1&&typeof O.attributes.slot=="string"){let j=O.attributes.slot,b=rl(O,u);k[j]=k[j]?Z.jsxs(Z.Fragment,{children:[k[j],b]}):b}else N.push(rl(O,u));return k}function _c(l){return function(...u){if(u.length===1&&u[0]instanceof Event){let s=u[0];return s.target!==s.currentTarget?void 0:"detail"in s?l(s.detail):l()}return l(...u)}}var Up=Symbol.for("remote-dom.element"),Lp=Symbol.for("remote-dom.element.attached");function Mp(l,{name:u,eventProps:s}={}){let m=ie.memo(function({element:S,receiver:g,components:N}){let k=ie.useRef(),O=vl(S,g),j=O??S,b=j.id,x=Dp(j,{receiver:g,components:N,eventProps:s});if(x[Up]=j,x[Lp]=O!=null,k.current==null){let w={id:b,receiver:g};w.instanceRef=Ap(w),k.current=w}return k.current.id=b,k.current.receiver=g,ie.useEffect(()=>{var w;let T={id:b};return g.implement(T,(w=k.current)==null?void 0:w.instanceRef.current),()=>{g.implement(T,null)}},[b,g]),Z.jsx(l,{ref:k.current.instanceRef,...x})});return m.displayName=u??`RemoteComponentRenderer(${l.displayName??l.name??"Component"})`,m}function Ap(l){let u=null;return{get current(){return u},set current(s){u=s,l.receiver.implement(l,s)}}}function Fp(l){let{receiver:u}=l,{children:s}=vl(u.root,u);return Z.jsx(Z.Fragment,{children:s.map(m=>rl(m,l))})}var jp=`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body>
  <div id="root"></div>
  <script>
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
  var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
  var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
  var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

  // ../../../node_modules/.pnpm/@remote-dom+core@1.8.1_@preact+signals-core@1.10.0/node_modules/@remote-dom/core/build/esm/elements/RemoteEvent.mjs
  var RemoteEvent = class extends CustomEvent {
    /**
     * The last value received from a \`respondWith()\` call.
     */
    /**
     * Provides the \`response\` value to be sent as the return value for
     * the remote property function that triggered this event.
     */
    respondWith(response) {
      this.response = response;
    }
  };

  // ../../../node_modules/.pnpm/@remote-dom+core@1.8.1_@preact+signals-core@1.10.0/node_modules/@remote-dom/core/build/esm/constants.mjs
  var MUTATION_TYPE_INSERT_CHILD = 0;
  var MUTATION_TYPE_REMOVE_CHILD = 1;
  var MUTATION_TYPE_UPDATE_TEXT = 2;
  var MUTATION_TYPE_UPDATE_PROPERTY = 3;
  var UPDATE_PROPERTY_TYPE_PROPERTY = 1;
  var UPDATE_PROPERTY_TYPE_ATTRIBUTE = 2;
  var UPDATE_PROPERTY_TYPE_EVENT_LISTENER = 3;
  var ROOT_ID = "~";

  // ../../../node_modules/.pnpm/@remote-dom+core@1.8.1_@preact+signals-core@1.10.0/node_modules/@remote-dom/core/build/esm/elements/internals.mjs
  var REMOTE_CONNECTIONS = /* @__PURE__ */ new WeakMap();
  var REMOTE_IDS = /* @__PURE__ */ new WeakMap();
  var id = 0;
  function remoteId(node) {
    let remoteID = REMOTE_IDS.get(node);
    if (remoteID == null) {
      remoteID = String(id++);
      REMOTE_IDS.set(node, remoteID);
    }
    return remoteID;
  }
  var REMOTE_PROPERTIES = /* @__PURE__ */ new WeakMap();
  function remoteProperties(node) {
    return REMOTE_PROPERTIES.get(node);
  }
  var REMOTE_ATTRIBUTES = /* @__PURE__ */ new WeakMap();
  function remoteAttributes(node) {
    let attributes = REMOTE_ATTRIBUTES.get(node);
    if (attributes != null) return attributes;
    if (!(node instanceof Element) || node.tagName.includes("-")) return void 0;
    attributes = {};
    for (const {
      name,
      value
    } of node.attributes) {
      attributes[name] = value;
    }
    return attributes;
  }
  var REMOTE_EVENT_LISTENERS = /* @__PURE__ */ new WeakMap();
  function remoteEventListeners(node) {
    return REMOTE_EVENT_LISTENERS.get(node);
  }
  function updateRemoteElementProperty(node, property, value) {
    let properties = REMOTE_PROPERTIES.get(node);
    if (properties == null) {
      properties = {};
      REMOTE_PROPERTIES.set(node, properties);
    }
    if (properties[property] === value) return;
    properties[property] = value;
    const connection = REMOTE_CONNECTIONS.get(node);
    if (connection == null) return;
    connection.mutate([[MUTATION_TYPE_UPDATE_PROPERTY, remoteId(node), property, value, UPDATE_PROPERTY_TYPE_PROPERTY]]);
  }
  function updateRemoteElementAttribute(node, attribute, value) {
    let attributes = REMOTE_ATTRIBUTES.get(node);
    if (attributes == null) {
      attributes = {};
      REMOTE_ATTRIBUTES.set(node, attributes);
    }
    if (attributes[attribute] === value) return;
    if (value == null) {
      delete attributes[attribute];
    } else {
      attributes[attribute] = String(value);
    }
    const connection = REMOTE_CONNECTIONS.get(node);
    if (connection == null) return;
    connection.mutate([[MUTATION_TYPE_UPDATE_PROPERTY, remoteId(node), attribute, value, UPDATE_PROPERTY_TYPE_ATTRIBUTE]]);
  }
  function updateRemoteElementEventListener(node, event, listener) {
    let eventListeners = REMOTE_EVENT_LISTENERS.get(node);
    if (eventListeners == null) {
      eventListeners = {};
      REMOTE_EVENT_LISTENERS.set(node, eventListeners);
    }
    if (eventListeners[event] === listener) return;
    if (listener == null) {
      delete eventListeners[event];
    } else {
      eventListeners[event] = listener;
    }
    const connection = REMOTE_CONNECTIONS.get(node);
    if (connection == null) return;
    connection.mutate([[MUTATION_TYPE_UPDATE_PROPERTY, remoteId(node), event, listener, UPDATE_PROPERTY_TYPE_EVENT_LISTENER]]);
  }
  function connectRemoteNode(node, connection) {
    const existingConnection = REMOTE_CONNECTIONS.get(node);
    if (existingConnection === connection) return;
    REMOTE_CONNECTIONS.set(node, connection);
    if (node.childNodes) {
      for (let i = 0; i < node.childNodes.length; i++) {
        connectRemoteNode(node.childNodes[i], connection);
      }
    }
  }
  function disconnectRemoteNode(node) {
    const existingConnection = REMOTE_CONNECTIONS.get(node);
    if (existingConnection == null) return;
    REMOTE_CONNECTIONS.delete(node);
    if (node.childNodes) {
      for (let i = 0; i < node.childNodes.length; i++) {
        disconnectRemoteNode(node.childNodes[i]);
      }
    }
  }
  function serializeRemoteNode(node) {
    const {
      nodeType
    } = node;
    switch (nodeType) {
      // Element
      case 1: {
        return {
          id: remoteId(node),
          type: nodeType,
          element: node.localName,
          properties: cloneMaybeObject(remoteProperties(node)),
          attributes: cloneMaybeObject(remoteAttributes(node)),
          eventListeners: cloneMaybeObject(remoteEventListeners(node)),
          children: Array.from(node.childNodes).map(serializeRemoteNode)
        };
      }
      // TextNode
      case 3:
      // Comment
      // eslint-disable-next-line no-fallthrough
      case 8: {
        return {
          id: remoteId(node),
          type: nodeType,
          data: node.data
        };
      }
      default: {
        throw new Error(\`Cannot serialize node of type \${node.nodeType} (\${typeof node.nodeType})\`);
      }
    }
  }
  function cloneMaybeObject(maybeObject) {
    return maybeObject ? {
      ...maybeObject
    } : void 0;
  }
  function callRemoteElementMethod(node, method, ...args) {
    const id2 = REMOTE_IDS.get(node);
    const connection = REMOTE_CONNECTIONS.get(node);
    if (id2 == null || connection == null) {
      throw new Error(\`Cannot call method \${method} on an unconnected node\`);
    }
    return connection.call(id2, method, ...args);
  }

  // ../../../node_modules/.pnpm/@remote-dom+core@1.8.1_@preact+signals-core@1.10.0/node_modules/@remote-dom/core/build/esm/elements/RemoteElement.mjs
  var EMPTY_DEFINITION = Object.freeze({});
  var RemoteElement = class extends HTMLElement {
    static get observedAttributes() {
      return this.finalize().__observedAttributes;
    }
    /**
     * The resolved property definitions for this remote element.
     */
    static get remotePropertyDefinitions() {
      return this.finalize().__remotePropertyDefinitions;
    }
    /**
     * The resolved attribute definitions for this remote element.
     */
    static get remoteAttributeDefinitions() {
      return this.finalize().__remoteAttributeDefinitions;
    }
    /**
     * The resolved event listener definitions for this remote element.
     */
    static get remoteEventDefinitions() {
      return this.finalize().__remoteEventDefinitions;
    }
    /**
     * The resolved slot definitions for this remote element.
     */
    static get remoteSlotDefinitions() {
      return this.finalize().__remoteSlotDefinitions;
    }
    /**
     * Creates a new definition for a property that will be synchronized between
     * this remote element and its host representation.
     */
    static createProperty(name, definition) {
      saveRemoteProperty(name, definition, this.observedAttributes, this.remotePropertyDefinitions, this.__attributeToPropertyMap, this.__eventToPropertyMap);
    }
    /**
     * Consumes all the static members defined on the class and converts them
     * into the internal representation used to handle properties, attributes,
     * and event listeners.
     */
    static finalize() {
      if (this.hasOwnProperty("__finalized")) {
        return this;
      }
      this.__finalized = true;
      const {
        slottable,
        remoteSlots,
        remoteProperties: remoteProperties2,
        remoteAttributes: remoteAttributes2,
        remoteEvents,
        remoteMethods
      } = this;
      const SuperConstructor = Object.getPrototypeOf(this);
      const observedAttributes = /* @__PURE__ */ new Set();
      if (slottable) observedAttributes.add("slot");
      const attributeToPropertyMap = /* @__PURE__ */ new Map();
      const eventToPropertyMap = /* @__PURE__ */ new Map();
      const remoteSlotDefinitions = /* @__PURE__ */ new Map();
      const remotePropertyDefinitions = /* @__PURE__ */ new Map();
      const remoteAttributeDefinitions = /* @__PURE__ */ new Map();
      const remoteEventDefinitions = /* @__PURE__ */ new Map();
      if (typeof SuperConstructor.finalize === "function") {
        SuperConstructor.finalize();
        SuperConstructor.observedAttributes.forEach((attribute) => {
          observedAttributes.add(attribute);
        });
        SuperConstructor.remotePropertyDefinitions.forEach((definition, property) => {
          remotePropertyDefinitions.set(property, definition);
        });
        SuperConstructor.remoteAttributeDefinitions.forEach((definition, event) => {
          remoteAttributeDefinitions.set(event, definition);
        });
        SuperConstructor.remoteEventDefinitions.forEach((definition, event) => {
          remoteEventDefinitions.set(event, definition);
        });
        SuperConstructor.remoteSlotDefinitions.forEach((definition, slot) => {
          remoteSlotDefinitions.set(slot, definition);
        });
      }
      if (remoteSlots != null) {
        const slotNames = Array.isArray(remoteSlots) ? remoteSlots : Object.keys(remoteSlots);
        slotNames.forEach((slotName) => {
          remoteSlotDefinitions.set(slotName, EMPTY_DEFINITION);
        });
      }
      if (remoteProperties2 != null) {
        if (Array.isArray(remoteProperties2)) {
          remoteProperties2.forEach((propertyName) => {
            saveRemoteProperty(propertyName, void 0, observedAttributes, remotePropertyDefinitions, attributeToPropertyMap, eventToPropertyMap);
          });
        } else {
          Object.keys(remoteProperties2).forEach((propertyName) => {
            saveRemoteProperty(propertyName, remoteProperties2[propertyName], observedAttributes, remotePropertyDefinitions, attributeToPropertyMap, eventToPropertyMap);
          });
        }
      }
      if (remoteAttributes2 != null) {
        remoteAttributes2.forEach((attribute) => {
          remoteAttributeDefinitions.set(attribute, EMPTY_DEFINITION);
          observedAttributes.add(attribute);
        });
      }
      if (remoteEvents != null) {
        if (Array.isArray(remoteEvents)) {
          remoteEvents.forEach((event) => {
            remoteEventDefinitions.set(event, EMPTY_DEFINITION);
          });
        } else {
          Object.keys(remoteEvents).forEach((event) => {
            remoteEventDefinitions.set(event, remoteEvents[event]);
          });
        }
      }
      if (remoteMethods != null) {
        if (Array.isArray(remoteMethods)) {
          for (const method of remoteMethods) {
            this.prototype[method] = function(...args) {
              return this.callRemoteMethod(method, ...args);
            };
          }
        } else {
          Object.assign(this, remoteMethods);
        }
      }
      Object.defineProperties(this, {
        __observedAttributes: {
          value: [...observedAttributes],
          enumerable: false
        },
        __remoteSlotDefinitions: {
          value: remoteSlotDefinitions,
          enumerable: false
        },
        __remotePropertyDefinitions: {
          value: remotePropertyDefinitions,
          enumerable: false
        },
        __remoteAttributeDefinitions: {
          value: remoteAttributeDefinitions,
          enumerable: false
        },
        __remoteEventDefinitions: {
          value: remoteEventDefinitions,
          enumerable: false
        },
        __attributeToPropertyMap: {
          value: attributeToPropertyMap,
          enumerable: false
        },
        __eventToPropertyMap: {
          value: eventToPropertyMap,
          enumerable: false
        }
      });
      return this;
    }
    // Just need to use these types so TS doesn\u2019t lose track of them.
    /** @internal */
    /** @internal */
    /** @internal */
    /** @internal */
    constructor() {
      super();
      this.constructor.finalize();
      const propertyDescriptors = {};
      const initialPropertiesToSet = {};
      const prototype = Object.getPrototypeOf(this);
      const ThisClass = this.constructor;
      for (const [property, description] of ThisClass.remotePropertyDefinitions.entries()) {
        const aliasedName = description.name;
        if (prototype.hasOwnProperty(property)) {
          continue;
        }
        if (property === aliasedName) {
          initialPropertiesToSet[property] = description.default;
        }
        const propertyDescriptor = {
          configurable: true,
          enumerable: property === aliasedName,
          get: () => {
            return remoteProperties(this)?.[aliasedName];
          },
          set: (value) => {
            updateRemoteElementProperty(this, aliasedName, value);
          }
        };
        propertyDescriptors[property] = propertyDescriptor;
      }
      for (const [event, definition] of ThisClass.remoteEventDefinitions.entries()) {
        const propertyFromDefinition = definition.property ?? true;
        if (!propertyFromDefinition) continue;
        const property = propertyFromDefinition === true ? \`on\${event}\` : propertyFromDefinition;
        propertyDescriptors[property] = {
          configurable: true,
          enumerable: true,
          get: () => {
            return getRemoteEvents(this).properties.get(property) ?? null;
          },
          set: (value) => {
            const remoteEvents = getRemoteEvents(this);
            const currentListener = remoteEvents.properties.get(property);
            if (typeof value === "function") {
              let handler = function(...args) {
                return value.call(this, ...args);
              };
              remoteEvents.properties.set(property, handler);
              this.addEventListener(event, handler);
            } else {
              remoteEvents.properties.delete(property);
            }
            if (currentListener) {
              this.removeEventListener(event, currentListener);
            }
          }
        };
      }
      Object.defineProperties(this, propertyDescriptors);
      Object.assign(this, initialPropertiesToSet);
    }
    attributeChangedCallback(attribute, _oldValue, newValue) {
      if (attribute === "slot" && this.constructor.slottable) {
        updateRemoteElementAttribute(this, attribute, newValue ? String(newValue) : void 0);
        return;
      }
      const {
        remotePropertyDefinitions,
        remoteAttributeDefinitions,
        __attributeToPropertyMap: attributeToPropertyMap
      } = this.constructor;
      if (remoteAttributeDefinitions.has(attribute)) {
        updateRemoteElementAttribute(this, attribute, newValue);
        return;
      }
      const property = attributeToPropertyMap.get(attribute);
      const propertyDefinition = property == null ? property : remotePropertyDefinitions.get(property);
      if (propertyDefinition == null) return;
      this[property] = convertAttributeValueToProperty(newValue, propertyDefinition.type);
    }
    connectedCallback() {
      for (const [event, descriptor] of this.constructor.remoteEventDefinitions.entries()) {
        if (descriptor.bubbles) {
          this.addEventListener(event, noopBubblesEventListener);
        }
      }
    }
    disconnectedCallback() {
      for (const [event, descriptor] of this.constructor.remoteEventDefinitions.entries()) {
        if (descriptor.bubbles) {
          this.removeEventListener(event, noopBubblesEventListener);
        }
      }
    }
    addEventListener(type, listener, options) {
      const {
        remoteEventDefinitions,
        __eventToPropertyMap: eventToPropertyMap
      } = this.constructor;
      const listenerDefinition = remoteEventDefinitions.get(type);
      const property = eventToPropertyMap.get(type);
      if (listenerDefinition == null && property == null) {
        return super.addEventListener(type, listener, options);
      }
      const remoteEvents = getRemoteEvents(this);
      const remoteEvent = getRemoteEventRecord.call(this, type, {
        property,
        definition: listenerDefinition
      });
      const normalizedListener = typeof options === "object" && options?.once ? (...args) => {
        const result = typeof listener === "object" ? listener.handleEvent(...args) : listener.call(this, ...args);
        removeRemoteListener.call(this, type, listener, listenerRecord);
        return result;
      } : listener;
      const listenerRecord = [normalizedListener, remoteEvent];
      remoteEvent.listeners.add(listener);
      remoteEvents.listeners.set(listener, listenerRecord);
      super.addEventListener(type, normalizedListener, options);
      if (typeof options === "object" && options.signal) {
        options.signal.addEventListener("abort", () => {
          removeRemoteListener.call(this, type, listener, listenerRecord);
        }, {
          once: true
        });
      }
      if (listenerDefinition) {
        updateRemoteElementEventListener(this, type, remoteEvent.dispatch);
      } else {
        updateRemoteElementProperty(this, property, remoteEvent.dispatch);
      }
    }
    removeEventListener(type, listener, options) {
      const listenerRecord = REMOTE_EVENTS.get(this)?.listeners.get(listener);
      const normalizedListener = listenerRecord ? listenerRecord[0] : listener;
      super.removeEventListener(type, normalizedListener, options);
      if (listenerRecord == null) return;
      removeRemoteListener.call(this, type, listener, listenerRecord);
    }
    /**
     * Updates a single remote property on an element node. If the element is
     * connected to a remote root, this function will also make a \`mutate()\` call
     * to communicate the change to the host.
     */
    updateRemoteProperty(name, value) {
      updateRemoteElementProperty(this, name, value);
    }
    /**
     * Updates a single remote attribute on an element node. If the element is
     * connected to a remote root, this function will also make a \`mutate()\` call
     * to communicate the change to the host.
     */
    updateRemoteAttribute(name, value) {
      updateRemoteElementAttribute(this, name, value);
    }
    /**
     * Performs a method through \`RemoteConnection.call()\`, using the remote ID and
     * connection for the provided node.
     */
    callRemoteMethod(method, ...args) {
      return callRemoteElementMethod(this, method, ...args);
    }
  };
  __publicField(RemoteElement, "slottable", true);
  __publicField(RemoteElement, "__finalized", true);
  __publicField(RemoteElement, "__observedAttributes", []);
  __publicField(RemoteElement, "__attributeToPropertyMap", /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
  __publicField(RemoteElement, "__eventToPropertyMap", /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
  __publicField(RemoteElement, "__remotePropertyDefinitions", /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
  __publicField(RemoteElement, "__remoteAttributeDefinitions", /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
  __publicField(RemoteElement, "__remoteEventDefinitions", /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
  __publicField(RemoteElement, "__remoteSlotDefinitions", /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
  var REMOTE_EVENTS = /* @__PURE__ */ new WeakMap();
  function getRemoteEvents(element) {
    let events = REMOTE_EVENTS.get(element);
    if (events) return events;
    events = {
      events: /* @__PURE__ */ new Map(),
      properties: /* @__PURE__ */ new Map(),
      listeners: /* @__PURE__ */ new WeakMap()
    };
    REMOTE_EVENTS.set(element, events);
    return events;
  }
  function getRemoteEventRecord(type, {
    property,
    definition
  }) {
    const remoteEvents = getRemoteEvents(this);
    let remoteEvent = remoteEvents.events.get(type);
    if (remoteEvent == null) {
      remoteEvent = {
        name: type,
        property,
        definition,
        listeners: /* @__PURE__ */ new Set(),
        dispatch: (arg) => {
          const event = definition?.dispatchEvent?.call(this, arg) ?? new RemoteEvent(type, {
            detail: arg,
            bubbles: definition?.bubbles
          });
          this.dispatchEvent(event);
          return event.response;
        }
      };
      remoteEvents.events.set(type, remoteEvent);
    }
    return remoteEvent;
  }
  function removeRemoteListener(type, listener, listenerRecord) {
    const remoteEvents = getRemoteEvents(this);
    const remoteEvent = listenerRecord[1];
    remoteEvent.listeners.delete(listener);
    remoteEvents.listeners.delete(listener);
    if (remoteEvent.listeners.size > 0) return;
    remoteEvents.events.delete(type);
    if (remoteEvent.property) {
      if (remoteProperties(this)?.[remoteEvent.property] === remoteEvent.dispatch) {
        updateRemoteElementProperty(this, remoteEvent.property, void 0);
      }
    } else {
      if (remoteEventListeners(this)?.[type] === remoteEvent.dispatch) {
        updateRemoteElementEventListener(this, type, void 0);
      }
    }
  }
  function saveRemoteProperty(name, description, observedAttributes, remotePropertyDefinitions, attributeToPropertyMap, eventToPropertyMap) {
    if (remotePropertyDefinitions.has(name)) {
      return remotePropertyDefinitions.get(name);
    }
    const looksLikeEventCallback = name[0] === "o" && name[1] === "n";
    const resolvedDescription = description ?? {};
    let {
      alias
    } = resolvedDescription;
    const {
      type = looksLikeEventCallback ? Function : String,
      attribute = type !== Function,
      event = looksLikeEventCallback,
      default: defaultValue = type === Boolean ? false : void 0
    } = resolvedDescription;
    if (alias == null) {
      const lowercaseProperty = name.toLowerCase();
      if (lowercaseProperty !== name) {
        alias = [lowercaseProperty];
      }
      if (looksLikeEventCallback) {
        alias ?? (alias = []);
        alias.unshift(\`_\${name}\`);
      }
    }
    let attributeName;
    if (attribute === true) {
      attributeName = camelToKebabCase(name);
    } else if (typeof attribute === "string") {
      attributeName = attribute;
    }
    if (attributeName) {
      if (Array.isArray(observedAttributes)) {
        observedAttributes.push(attributeName);
      } else {
        observedAttributes.add(attributeName);
      }
      attributeToPropertyMap.set(attributeName, name);
    }
    let eventName;
    if (event === true) {
      eventName = camelToKebabCase(looksLikeEventCallback ? name.slice(2) : name);
    } else if (typeof event === "string") {
      eventName = event;
    }
    if (eventName) {
      eventToPropertyMap.set(eventName, name);
    }
    const definition = {
      name,
      type,
      alias,
      event: eventName,
      attribute: attributeName,
      default: defaultValue
    };
    remotePropertyDefinitions.set(name, definition);
    if (alias) {
      for (const propertyAlias of alias) {
        remotePropertyDefinitions.set(propertyAlias, definition);
      }
    }
    return definition;
  }
  function convertAttributeValueToProperty(value, type) {
    if (value == null) return void 0;
    switch (type) {
      case Boolean:
        return value != null && value !== "false";
      case Object:
      case Array:
        try {
          return JSON.parse(value);
        } catch {
          return void 0;
        }
      case String:
        return String(value);
      case Number:
        return Number.parseFloat(value);
      case Function:
        return void 0;
      default: {
        return type.parse?.(value);
      }
    }
  }
  function camelToKebabCase(str) {
    return str.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
  }
  function noopBubblesEventListener() {
  }

  // ../../../node_modules/.pnpm/@remote-dom+core@1.8.1_@preact+signals-core@1.10.0/node_modules/@remote-dom/core/build/esm/elements/RemoteMutationObserver.mjs
  var RemoteMutationObserver = class extends MutationObserver {
    constructor(connection) {
      super((records) => {
        const addedNodes = [];
        const remoteRecords = [];
        for (const record of records) {
          const targetId = remoteId(record.target);
          if (record.type === "childList") {
            const position = record.previousSibling ? indexOf(record.previousSibling, record.target.childNodes) + 1 : 0;
            record.removedNodes.forEach((node) => {
              disconnectRemoteNode(node);
              remoteRecords.push([MUTATION_TYPE_REMOVE_CHILD, targetId, position]);
            });
            record.addedNodes.forEach((node, index) => {
              if (addedNodes.some((addedNode) => {
                return addedNode === node || addedNode.contains(node);
              })) {
                return;
              }
              addedNodes.push(node);
              connectRemoteNode(node, connection);
              remoteRecords.push([MUTATION_TYPE_INSERT_CHILD, targetId, serializeRemoteNode(node), position + index]);
            });
          } else if (record.type === "characterData") {
            remoteRecords.push([MUTATION_TYPE_UPDATE_TEXT, targetId, record.target.textContent ?? ""]);
          } else if (record.type === "attributes" && record.attributeName != null && record.target instanceof Element && !record.target.tagName.includes("-")) {
            remoteRecords.push([MUTATION_TYPE_UPDATE_PROPERTY, targetId, record.attributeName, record.target.getAttribute(record.attributeName)]);
          }
        }
        connection.mutate(remoteRecords);
      });
      this.connection = connection;
    }
    /**
     * Starts watching changes to the element, and communicates changes to the
     * host environment. By default, this method will also communicate any initial
     * children of the element to the host environment.
     */
    observe(target, options) {
      REMOTE_IDS.set(target, ROOT_ID);
      if (options?.initial !== false && target.childNodes.length > 0) {
        const records = [];
        for (let i = 0; i < target.childNodes.length; i++) {
          const node = target.childNodes[i];
          connectRemoteNode(node, this.connection);
          records.push([MUTATION_TYPE_INSERT_CHILD, ROOT_ID, serializeRemoteNode(node), i]);
        }
        this.connection.mutate(records);
      }
      super.observe(target, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
        ...options
      });
    }
  };
  function indexOf(node, list) {
    for (let i = 0; i < list.length; i++) {
      if (list[i] === node) return i;
    }
    return -1;
  }

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/constants.mjs
  var MESSAGE_CALL = 1;
  var MESSAGE_CALL_RESULT = 2;
  var MESSAGE_FUNCTION_CALL = 3;
  var MESSAGE_FUNCTION_RESULT = 4;
  var MESSAGE_FUNCTION_RELEASE = 5;
  var SERIALIZE_METHOD = Symbol.for("quilt.threads.serialize");
  var TRANSFERABLE = Symbol.for("quilt.threads.transferable");

  // ../../../node_modules/.pnpm/@quilted+events@2.1.3/node_modules/@quilted/events/build/esm/abort/NestedAbortController.mjs
  var NestedAbortController = class extends AbortController {
    constructor(...parents) {
      super();
      const abortedSignal = parents.find((signal) => signal.aborted);
      if (abortedSignal) {
        this.abort(abortedSignal.reason);
      } else {
        const abort = (event) => this.abort(event.target.reason);
        const options = {
          signal: this.signal
        };
        for (const signal of parents) {
          signal.addEventListener("abort", abort, options);
        }
      }
    }
  };

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/errors.mjs
  var ThreadClosedError = class extends Error {
    constructor() {
      super("You attempted to call a function on a closed thread.");
    }
  };

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/nanoid.mjs
  var a = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";
  function nanoid(e = 21) {
    let t = "", r = crypto.getRandomValues(new Uint8Array(e));
    for (let n = 0; n < e; n++) t += a[63 & r[n]];
    return t;
  }

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/functions/ThreadFunctionsAutomatic.mjs
  var _functionsToId, _idsToFunction, _idsToProxy, _finalization, _ThreadFunctionsAutomatic_instances, finalizationRegistry_fn;
  var ThreadFunctionsAutomatic = class {
    constructor() {
      __privateAdd(this, _ThreadFunctionsAutomatic_instances);
      __privateAdd(this, _functionsToId, /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
      __privateAdd(this, _idsToFunction, /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
      __privateAdd(this, _idsToProxy, /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
      __privateAdd(this, _finalization, /* @__PURE__ */ (() => /* @__PURE__ */ new WeakMap())());
    }
    get(id2) {
      return __privateGet(this, _idsToFunction).get(id2);
    }
    release(id2) {
      const func = __privateGet(this, _idsToFunction).get(id2);
      if (func) {
        __privateGet(this, _idsToFunction).delete(id2);
        __privateGet(this, _functionsToId).delete(func);
      }
      return Boolean(func);
    }
    serialize(func) {
      let id2 = __privateGet(this, _functionsToId).get(func);
      if (id2 == null) {
        id2 = nanoid();
        __privateGet(this, _functionsToId).set(func, id2);
        __privateGet(this, _idsToFunction).set(id2, func);
      }
      return id2;
    }
    deserialize(id2, thread) {
      let proxy = __privateGet(this, _idsToProxy).get(id2)?.deref();
      if (proxy) return proxy;
      proxy = (...args) => {
        if (!__privateGet(this, _idsToProxy).has(id2)) {
          throw new Error("You attempted to call a function that was already revoked.");
        }
        return thread.call((callID, args2, transferable) => {
          thread.messages.send([MESSAGE_FUNCTION_CALL, callID, id2, args2], transferable);
        }, args);
      };
      __privateMethod(this, _ThreadFunctionsAutomatic_instances, finalizationRegistry_fn).call(this, thread)?.register(proxy, id2);
      __privateGet(this, _idsToProxy).set(id2, new WeakRef(proxy));
      return proxy;
    }
  };
  _functionsToId = new WeakMap();
  _idsToFunction = new WeakMap();
  _idsToProxy = new WeakMap();
  _finalization = new WeakMap();
  _ThreadFunctionsAutomatic_instances = new WeakSet();
  finalizationRegistry_fn = function(thread) {
    let finalization = __privateGet(this, _finalization).get(thread);
    if (typeof FinalizationRegistry === "undefined") {
      return void 0;
    }
    if (!finalization) {
      finalization = new FinalizationRegistry((id2) => {
        thread.messages.send([MESSAGE_FUNCTION_RELEASE, id2]);
      });
      __privateGet(this, _finalization).set(thread, finalization);
    }
    return finalization;
  };

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/serialization/shared.mjs
  function isIterator(value) {
    return value != null && (Symbol.asyncIterator in value || Symbol.iterator in value) && typeof value.next === "function";
  }
  function isBasicObject(value) {
    if (value == null || typeof value !== "object") return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype == null || prototype === Object.prototype;
  }

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/serialization/ThreadSerializationStructuredClone.mjs
  var FUNCTION = "_@f";
  var ASYNC_ITERATOR = "_@i";
  var _customSerializer, _customDeserializer, _ThreadSerializationStructuredClone_instances, serializeInternal_fn, deserializeInternal_fn;
  var ThreadSerializationStructuredClone = class {
    constructor(options) {
      __privateAdd(this, _ThreadSerializationStructuredClone_instances);
      __privateAdd(this, _customSerializer);
      __privateAdd(this, _customDeserializer);
      __privateSet(this, _customSerializer, options?.serialize);
      __privateSet(this, _customDeserializer, options?.deserialize);
    }
    /**
     * Serializes a value into a structured cloning-compatible format that can be transferred between threads.
     */
    serialize(value, thread, transferable) {
      return __privateMethod(this, _ThreadSerializationStructuredClone_instances, serializeInternal_fn).call(this, value, thread, transferable);
    }
    /**
     * Deserializes a structured cloning-compatible value from another thread.
     */
    deserialize(value, thread) {
      return __privateMethod(this, _ThreadSerializationStructuredClone_instances, deserializeInternal_fn).call(this, value, thread);
    }
  };
  _customSerializer = new WeakMap();
  _customDeserializer = new WeakMap();
  _ThreadSerializationStructuredClone_instances = new WeakSet();
  serializeInternal_fn = function(value, thread, transferable, seen = /* @__PURE__ */ new Map(), isApplyingDefault = false) {
    if (value == null) return value;
    if (seen.has(value)) return seen.get(value);
    seen.set(value, void 0);
    if (typeof value === "object") {
      if (__privateGet(this, _customSerializer) && !isApplyingDefault) {
        const customValue = __privateGet(this, _customSerializer).call(this, value, (value2) => __privateMethod(this, _ThreadSerializationStructuredClone_instances, serializeInternal_fn).call(this, value2, thread, transferable, seen, true), thread, transferable);
        if (customValue !== void 0) {
          seen.set(value, customValue);
          return customValue;
        }
      }
      if (value[TRANSFERABLE]) {
        transferable?.push(value);
        seen.set(value, value);
        return value;
      }
      const serializeValue = (value2) => {
        return __privateMethod(this, _ThreadSerializationStructuredClone_instances, serializeInternal_fn).call(this, value2, thread, transferable, seen);
      };
      if (typeof value[SERIALIZE_METHOD] === "function") {
        const result = value[SERIALIZE_METHOD]({
          serialize: serializeValue
        });
        seen.set(value, result);
        return result;
      }
      if (Array.isArray(value)) {
        const result = value.map((item) => serializeValue(item));
        seen.set(value, result);
        return result;
      }
      if (value instanceof Map) {
        const entries = [...value.entries()].map(([key, value2]) => {
          return [serializeValue(key), serializeValue(value2)];
        });
        const result = new Map(entries);
        seen.set(value, result);
        return result;
      }
      if (value instanceof Set) {
        const entries = [...value].map((entry) => serializeValue(entry));
        const result = new Set(entries);
        seen.set(value, result);
        return result;
      }
      const valueIsIterator = isIterator(value);
      if (isBasicObject(value) || valueIsIterator) {
        const result = {};
        for (const key of Object.keys(value)) {
          result[key] = serializeValue(value[key]);
        }
        if (valueIsIterator) {
          result.next ?? (result.next = serializeValue(value.next.bind(value)));
          result.return ?? (result.return = serializeValue(value.return.bind(value)));
          result.throw ?? (result.throw = serializeValue(value.throw.bind(value)));
          result[ASYNC_ITERATOR] = true;
        }
        seen.set(value, result);
        return result;
      }
    }
    if (typeof value === "function") {
      const serialized = thread.functions.serialize(value, thread, transferable);
      const result = {
        [FUNCTION]: serialized
      };
      seen.set(value, result);
      return result;
    }
    seen.set(value, value);
    return value;
  };
  deserializeInternal_fn = function(value, thread, isApplyingDefault = false) {
    if (value == null) return value;
    if (typeof value === "object") {
      if (__privateGet(this, _customDeserializer) && !isApplyingDefault) {
        const customValue = __privateGet(this, _customDeserializer).call(this, value, (value2) => __privateMethod(this, _ThreadSerializationStructuredClone_instances, deserializeInternal_fn).call(this, value2, thread, true), thread);
        if (customValue !== void 0) {
          return customValue;
        }
      }
      if (value == null) {
        return value;
      }
      if (Array.isArray(value)) {
        return value.map((value2) => __privateMethod(this, _ThreadSerializationStructuredClone_instances, deserializeInternal_fn).call(this, value2, thread));
      }
      if (value instanceof Map) {
        return new Map([...value].map(([key, value2]) => [__privateMethod(this, _ThreadSerializationStructuredClone_instances, deserializeInternal_fn).call(this, key, thread), __privateMethod(this, _ThreadSerializationStructuredClone_instances, deserializeInternal_fn).call(this, value2, thread)]));
      }
      if (value instanceof Set) {
        return new Set([...value].map((entry) => __privateMethod(this, _ThreadSerializationStructuredClone_instances, deserializeInternal_fn).call(this, entry, thread)));
      }
      if (FUNCTION in value) {
        const func = thread.functions.deserialize(value[FUNCTION], thread);
        return func;
      }
      if (!isBasicObject(value)) {
        return value;
      }
      const result = {};
      for (const key of Object.keys(value)) {
        if (key === ASYNC_ITERATOR) {
          result[Symbol.asyncIterator] = () => result;
        } else {
          result[key] = __privateMethod(this, _ThreadSerializationStructuredClone_instances, deserializeInternal_fn).call(this, value[key], thread);
        }
      }
      return result;
    }
    return value;
  };

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/Thread.mjs
  var _abort, _idsToResolver, _Thread_instances, callLocal_fn, handlerForCall_fn, resolveCall_fn, waitForResult_fn;
  var Thread = class {
    constructor(messages, {
      imports,
      exports,
      functions = new ThreadFunctionsAutomatic(),
      serialization = new ThreadSerializationStructuredClone(),
      signal
    } = {}) {
      __privateAdd(this, _Thread_instances);
      __privateAdd(this, _abort);
      __privateAdd(this, _idsToResolver, /* @__PURE__ */ (() => /* @__PURE__ */ new Map())());
      this.messages = messages;
      __privateSet(this, _abort, signal ? new NestedAbortController(signal) : new AbortController());
      this.exports = exports ?? {};
      this.imports = createThreadImports(__privateMethod(this, _Thread_instances, handlerForCall_fn).bind(this), imports);
      this.functions = functions;
      this.serialization = serialization;
      this.functions.start?.(this);
      this.serialization.start?.(this);
      this.signal.addEventListener("abort", () => {
        for (const id2 of __privateGet(this, _idsToResolver).keys()) {
          __privateMethod(this, _Thread_instances, resolveCall_fn).call(this, id2, void 0, new ThreadClosedError());
        }
        __privateGet(this, _idsToResolver).clear();
      }, {
        once: true
      });
      messages.listen(async (rawData) => {
        const isThreadMessageData = Array.isArray(rawData) && typeof rawData[0] === "number";
        if (!isThreadMessageData) {
          return;
        }
        const data = rawData;
        switch (data[0]) {
          case MESSAGE_CALL: {
            const [, id2, property, args] = data;
            const func = this.exports[property] ?? (() => {
              throw new Error(\`No '\${property}' method is exported from this thread\`);
            });
            await __privateMethod(this, _Thread_instances, callLocal_fn).call(this, func, args, (value, error, transferable) => {
              this.messages.send([MESSAGE_CALL_RESULT, id2, value, error], transferable);
            });
            break;
          }
          case MESSAGE_FUNCTION_CALL: {
            const [, callID, funcID, args] = data;
            const func = this.functions.get(funcID, this) ?? missingThreadFunction;
            await __privateMethod(this, _Thread_instances, callLocal_fn).call(this, func, args, (value, error, transferable) => {
              this.messages.send([MESSAGE_FUNCTION_RESULT, callID, value, error], transferable);
            });
            break;
          }
          case MESSAGE_CALL_RESULT:
          case MESSAGE_FUNCTION_RESULT: {
            __privateMethod(this, _Thread_instances, resolveCall_fn).call(this, ...data.slice(1));
            break;
          }
          case MESSAGE_FUNCTION_RELEASE: {
            const id2 = data[1];
            this.functions.release(id2, this);
            break;
          }
        }
      }, {
        signal: this.signal
      });
    }
    /**
     * An object that exposes the methods that can be called on the paired thread.
     * This object will automatically encode and decode arguments and return values
     * as necessary.
     */
    /**
     * An object that exposes the methods that can be called on this thread by the
     * paired thread. To set these methods, pass the \`exports\` option when creating
     * a new \`Thread\`.
     */
    /**
     * An object that provides the message-passing interface that allows communication
     * to flow between environments.
     */
    /**
     * An object that manages how functions are proxied between threads.
     */
    /**
     * An object that manages how values are serialized and deserialized between threads.
     */
    /**
     * An \`AbortSignal\` that indicates whether the communication channel is still open.
     */
    get signal() {
      return __privateGet(this, _abort).signal;
    }
    /**
     * A boolean indicating whether the communication channel is still open.
     */
    get closed() {
      return __privateGet(this, _abort).signal.aborted;
    }
    /**
     * Closes the communication channel between the two threads. This will prevent
     * any further communication between the threads, and will clean up any memory
     * associated with in-progress communication. It will also reject any inflight
     * function calls between threads with a \`ThreadClosedError\`.
     */
    close() {
      __privateGet(this, _abort).abort();
    }
    /**
     * Requests that the thread provide the context needed to make a function
     * call between threads. You provide this method a function to call and the
     * unserialized arguments you wish to call it with, and the thread will call
     * the function you provided with a serialized call ID, the serialized arguments,
     * and any transferable objects that need to be passed between threads.
     */
    call(func, args) {
      if (this.closed) {
        return Promise.reject(new ThreadClosedError());
      }
      const transferable = [];
      const serialized = this.serialization.serialize(args, this, transferable);
      const id2 = nanoid();
      const done = __privateMethod(this, _Thread_instances, waitForResult_fn).call(this, id2);
      func(id2, serialized, transferable);
      return done;
    }
  };
  _abort = new WeakMap();
  _idsToResolver = new WeakMap();
  _Thread_instances = new WeakSet();
  callLocal_fn = async function(func, args, withResult) {
    try {
      const result = this.functions.call ? await this.functions.call(func, args, this) : await func(...this.serialization.deserialize(args, this));
      const transferable = [];
      const serialized = this.serialization.serialize(result, this, transferable);
      withResult(serialized, void 0, transferable);
    } catch (error) {
      withResult(void 0, this.serialization.serialize(error, this));
    }
  };
  handlerForCall_fn = function(property) {
    return (...args) => {
      try {
        if (typeof property !== "string" && typeof property !== "number") {
          throw new Error(\`Can\u2019t call a symbol method on a thread: \${property.toString()}\`);
        }
        return this.call((id2, serializedArgs, transferable) => {
          this.messages.send([MESSAGE_CALL, id2, property, serializedArgs], transferable);
        }, args);
      } catch (error) {
        return Promise.reject(error);
      }
    };
  };
  resolveCall_fn = function(...args) {
    const callID = args[0];
    const resolver = __privateGet(this, _idsToResolver).get(callID);
    if (resolver) {
      resolver(...args);
      __privateGet(this, _idsToResolver).delete(callID);
    }
  };
  waitForResult_fn = function(id2) {
    const promise = new Promise((resolve, reject) => {
      __privateGet(this, _idsToResolver).set(id2, (_, value, error) => {
        if (error == null) {
          resolve(this.serialization.deserialize(value, this));
        } else {
          reject(this.serialization.deserialize(error, this));
        }
      });
    });
    Object.defineProperty(promise, Symbol.asyncIterator, {
      async *value() {
        const result = await promise;
        Object.defineProperty(result, Symbol.asyncIterator, {
          value: () => result
        });
        yield* result;
      }
    });
    return promise;
  };
  function createThreadImports(handlerForImport, imported) {
    let call;
    if (imported == null) {
      if (typeof Proxy !== "function") {
        throw new Error(\`You must pass an array of callable methods in environments without Proxies.\`);
      }
      const cache = /* @__PURE__ */ new Map();
      call = new Proxy({}, {
        get(_target, property) {
          if (cache.has(property)) {
            return cache.get(property);
          }
          const handler = handlerForImport(property);
          cache.set(property, handler);
          return handler;
        }
      });
    } else {
      call = {};
      for (const method of imported) {
        Object.defineProperty(call, method, {
          value: handlerForImport(method),
          writable: false,
          configurable: true,
          enumerable: true
        });
      }
    }
    return call;
  }
  function missingThreadFunction() {
    throw new Error(\`You attempted to call a function that is not stored. It may have already been released.\`);
  }

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/threads/window/shared.mjs
  var CHECK_MESSAGE = "quilt.threads.ping";
  var RESPONSE_MESSAGE = "quilt.threads.pong";

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/threads/window/ThreadNestedWindow.mjs
  function nestedWindowToThreadTarget(parent, {
    targetOrigin = "*"
  } = {}) {
    const ready = () => {
      const respond = () => parent.postMessage(RESPONSE_MESSAGE, targetOrigin);
      self.addEventListener("message", ({
        data,
        source
      }) => {
        if (source !== parent) return;
        if (data === CHECK_MESSAGE) respond();
      });
      respond();
    };
    if (document.readyState === "complete") {
      ready();
    } else {
      document.addEventListener("readystatechange", () => {
        if (document.readyState === "complete") {
          ready();
        }
      });
    }
    return {
      send(message, transfer) {
        return parent.postMessage(message, targetOrigin, transfer);
      },
      listen(listen, {
        signal
      }) {
        self.addEventListener("message", (event) => {
          if (event.data === CHECK_MESSAGE) return;
          listen(event.data);
        }, {
          signal
        });
      }
    };
  }

  // ../../../node_modules/.pnpm/@quilted+threads@3.1.3_@preact+signals-core@1.10.0/node_modules/@quilted/threads/build/esm/threads/ThreadNestedIframe.mjs
  var ThreadNestedIframe = class extends Thread {
    constructor({
      parent = globalThis.parent,
      targetOrigin = "*",
      ...options
    } = {}) {
      if (typeof self === "undefined" || parent == null) {
        throw new Error("You are not inside an iframe, because there is no parent window.");
      }
      super(nestedWindowToThreadTarget(parent, {
        targetOrigin
      }), options);
      this.parent = parent;
    }
  };

  // scripts/iframe-entry.js
  new ThreadNestedIframe({
    exports: {
      async render(options, receiver, hostApi) {
        if (options.remoteElements) {
          options.remoteElements.forEach((def) => {
            if (customElements.get(def.tagName)) return;
            const remoteElement = class extends RemoteElement {
              static get remoteAttributes() {
                return def.remoteAttributes || [];
              }
              static get remoteEvents() {
                return def.remoteEvents || [];
              }
            };
            Object.defineProperty(remoteElement, "name", {
              value: \`Remote\${def.tagName.replace(
                /(^w|-w)/g,
                (c) => c.replace("-", "").toUpperCase()
              )}\`
            });
            customElements.define(def.tagName, remoteElement);
          });
        }
        const root = document.querySelector("#root");
        const observer = new RemoteMutationObserver(receiver);
        observer.observe(root);
        const { code } = options;
        if (code && root) {
          try {
            const scriptFunction = new Function("root", "console", code);
            scriptFunction(root, console);
          } catch (e) {
            console.error("Error executing remote script:", e);
          }
        }
      }
    }
  });
})();

  <\/script>
</body>
</html>`,Yc=1,Rc=2,Bc=3,Cc=4,Vc=5,xc=Symbol.for("quilt.threads.serialize"),Hp=Symbol.for("quilt.threads.transferable"),al=class extends AbortController{constructor(...u){super();let s=u.find(m=>m.aborted);if(s)this.abort(s.reason);else{let m=g=>this.abort(g.target.reason),S={signal:this.signal};for(let g of u)g.addEventListener("abort",m,S)}}},ai=class extends Error{constructor(){super("You attempted to call a function on a closed thread.")}},Wp="useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";function qc(l=21){let u="",s=crypto.getRandomValues(new Uint8Array(l));for(let m=0;m<l;m++)u+=Wp[63&s[m]];return u}var Dr,Vn,Ur,ni,il,Qc,ol=class{constructor(){bt(this,il),bt(this,Dr,new Map),bt(this,Vn,new Map),bt(this,Ur,new Map),bt(this,ni,new WeakMap)}get(u){return ve(this,Vn).get(u)}release(u){let s=ve(this,Vn).get(u);return s&&(ve(this,Vn).delete(u),ve(this,Dr).delete(s)),!!s}serialize(u){let s=ve(this,Dr).get(u);return s==null&&(s=qc(),ve(this,Dr).set(u,s),ve(this,Vn).set(s,u)),s}deserialize(u,s){var m,S;let g=(m=ve(this,Ur).get(u))==null?void 0:m.deref();return g||(g=(...N)=>{if(!ve(this,Ur).has(u))throw new Error("You attempted to call a function that was already revoked.");return s.call((k,O,j)=>{s.messages.send([Bc,k,u,O],j)},N)},(S=Pe(this,il,Qc).call(this,s))==null||S.register(g,u),ve(this,Ur).set(u,new WeakRef(g)),g)}};Dr=new WeakMap,Vn=new WeakMap,Ur=new WeakMap,ni=new WeakMap,il=new WeakSet,Qc=function(l){let u=ve(this,ni).get(l);if(!(typeof FinalizationRegistry>"u"))return u||(u=new FinalizationRegistry(s=>{l.messages.send([Vc,s])}),ve(this,ni).set(l,u)),u};function Yp(l){return l!=null&&(Symbol.asyncIterator in l||Symbol.iterator in l)&&typeof l.next=="function"}function Tc(l){if(l==null||typeof l!="object")return!1;let u=Object.getPrototypeOf(l);return u==null||u===Object.prototype}var Zo="_@f",Oc="_@i",Mr,Ar,ut,ri,en,ll=class{constructor(u){bt(this,ut),bt(this,Mr),bt(this,Ar),el(this,Mr,u?.serialize),el(this,Ar,u?.deserialize)}serialize(u,s,m){return Pe(this,ut,ri).call(this,u,s,m)}deserialize(u,s){return Pe(this,ut,en).call(this,u,s)}};Mr=new WeakMap,Ar=new WeakMap,ut=new WeakSet,ri=function(l,u,s,m=new Map,S=!1){if(l==null)return l;if(m.has(l))return m.get(l);if(m.set(l,void 0),typeof l=="object"){if(ve(this,Mr)&&!S){let k=ve(this,Mr).call(this,l,O=>Pe(this,ut,ri).call(this,O,u,s,m,!0),u,s);if(k!==void 0)return m.set(l,k),k}if(l[Hp])return s?.push(l),m.set(l,l),l;let g=k=>Pe(this,ut,ri).call(this,k,u,s,m);if(typeof l[xc]=="function"){let k=l[xc]({serialize:g});return m.set(l,k),k}if(Array.isArray(l)){let k=l.map(O=>g(O));return m.set(l,k),k}if(l instanceof Map){let k=[...l.entries()].map(([j,b])=>[g(j),g(b)]),O=new Map(k);return m.set(l,O),O}if(l instanceof Set){let k=[...l].map(j=>g(j)),O=new Set(k);return m.set(l,O),O}let N=Yp(l);if(Tc(l)||N){let k={};for(let O of Object.keys(l))k[O]=g(l[O]);return N&&(k.next??(k.next=g(l.next.bind(l))),k.return??(k.return=g(l.return.bind(l))),k.throw??(k.throw=g(l.throw.bind(l))),k[Oc]=!0),m.set(l,k),k}}if(typeof l=="function"){let g=u.functions.serialize(l,u,s),N={[Zo]:g};return m.set(l,N),N}return m.set(l,l),l},en=function(l,u,s=!1){if(l==null)return l;if(typeof l=="object"){if(ve(this,Ar)&&!s){let S=ve(this,Ar).call(this,l,g=>Pe(this,ut,en).call(this,g,u,!0),u);if(S!==void 0)return S}if(l==null)return l;if(Array.isArray(l))return l.map(S=>Pe(this,ut,en).call(this,S,u));if(l instanceof Map)return new Map([...l].map(([S,g])=>[Pe(this,ut,en).call(this,S,u),Pe(this,ut,en).call(this,g,u)]));if(l instanceof Set)return new Set([...l].map(S=>Pe(this,ut,en).call(this,S,u)));if(Zo in l)return u.functions.deserialize(l[Zo],u);if(!Tc(l))return l;let m={};for(let S of Object.keys(l))S===Oc?m[Symbol.asyncIterator]=()=>m:m[S]=Pe(this,ut,en).call(this,l[S],u);return m}return l};var qn,yn,tn,sl,$c,ul,Kc,cl=class{constructor(u,{imports:s,exports:m,functions:S=new ol,serialization:g=new ll,signal:N}={}){bt(this,tn),bt(this,qn),bt(this,yn,new Map);var k,O,j,b;this.messages=u,el(this,qn,N?new al(N):new AbortController),this.exports=m??{},this.imports=Bp(Pe(this,tn,$c).bind(this),s),this.functions=S,this.serialization=g,(O=(k=this.functions).start)==null||O.call(k,this),(b=(j=this.serialization).start)==null||b.call(j,this),this.signal.addEventListener("abort",()=>{for(let x of ve(this,yn).keys())Pe(this,tn,ul).call(this,x,void 0,new ai);ve(this,yn).clear()},{once:!0}),u.listen(async x=>{if(!(Array.isArray(x)&&typeof x[0]=="number"))return;let w=x;switch(w[0]){case Yc:{let[,T,z,L]=w,U=this.exports[z]??(()=>{throw new Error(`No '${z}' method is exported from this thread`)});await Pe(this,tn,sl).call(this,U,L,(q,X,ue)=>{this.messages.send([Rc,T,q,X],ue)});break}case Bc:{let[,T,z,L]=w,U=this.functions.get(z,this)??Vp;await Pe(this,tn,sl).call(this,U,L,(q,X,ue)=>{this.messages.send([Cc,T,q,X],ue)});break}case Rc:case Cc:{Pe(this,tn,ul).call(this,...w.slice(1));break}case Vc:{let T=w[1];this.functions.release(T,this);break}}},{signal:this.signal})}get signal(){return ve(this,qn).signal}get closed(){return ve(this,qn).signal.aborted}close(){ve(this,qn).abort()}call(u,s){if(this.closed)return Promise.reject(new ai);let m=[],S=this.serialization.serialize(s,this,m),g=qc(),N=Pe(this,tn,Kc).call(this,g);return u(g,S,m),N}};qn=new WeakMap,yn=new WeakMap,tn=new WeakSet,sl=async function(l,u,s){try{let m=this.functions.call?await this.functions.call(l,u,this):await l(...this.serialization.deserialize(u,this)),S=[],g=this.serialization.serialize(m,this,S);s(g,void 0,S)}catch(m){s(void 0,this.serialization.serialize(m,this))}},$c=function(l){return(...u)=>{try{if(typeof l!="string"&&typeof l!="number")throw new Error(`Can\u2019t call a symbol method on a thread: ${l.toString()}`);return this.call((s,m,S)=>{this.messages.send([Yc,s,l,m],S)},u)}catch(s){return Promise.reject(s)}}},ul=function(...l){let u=l[0],s=ve(this,yn).get(u);s&&(s(...l),ve(this,yn).delete(u))},Kc=function(l){let u=new Promise((s,m)=>{ve(this,yn).set(l,(S,g,N)=>{N==null?s(this.serialization.deserialize(g,this)):m(this.serialization.deserialize(N,this))})});return Object.defineProperty(u,Symbol.asyncIterator,{async*value(){let s=await u;Object.defineProperty(s,Symbol.asyncIterator,{value:()=>s}),yield*s}}),u};function Bp(l,u){let s;if(u==null){if(typeof Proxy!="function")throw new Error("You must pass an array of callable methods in environments without Proxies.");let m=new Map;s=new Proxy({},{get(S,g){if(m.has(g))return m.get(g);let N=l(g);return m.set(g,N),N}})}else{s={};for(let m of u)Object.defineProperty(s,m,{value:l(m),writable:!1,configurable:!0,enumerable:!0})}return s}function Vp(){throw new Error("You attempted to call a function that is not stored. It may have already been released.")}var qp="quilt.threads.ping",Nc="quilt.threads.pong";function Qp(l,{targetOrigin:u="*"}={}){let s=!1,m=function(g,N){l.postMessage(g,u,N)},S=new Promise(g=>{let N=new AbortController;globalThis.window.addEventListener("message",k=>{k.source===l&&k.data===Nc&&(s=!0,N.abort(),g())},{signal:N.signal}),N.signal.addEventListener("abort",()=>g(),{once:!0}),m(qp)});return{send(g,N){return s?m(g,N):S.then(()=>{if(s)return m(g,N)})},listen(g,{signal:N}){self.addEventListener("message",k=>{k.source===l&&k.data!==Nc&&g(k.data)},{signal:N})}}}var fl=class extends cl{constructor(u,{targetOrigin:s="*",...m}={}){super(Qp(u.contentWindow,{targetOrigin:s}),m),this.iframe=u}},Gc=Qn.forwardRef(({content:l,children:u,...s},m)=>Z.jsx("span",{ref:m,...s,children:l||u}));Gc.displayName="UIText";var Xc=Qn.forwardRef(({label:l,onPress:u,onClick:s,children:m,...S},g)=>{let N=k=>{u&&u(),s&&s(k)};return Z.jsx("button",{ref:g,onClick:N,style:{padding:"8px 16px",backgroundColor:"#007bff",color:"white",border:"none",borderRadius:"4px",cursor:"pointer"},...S,children:l||m})});Xc.displayName="UIButton";var Jc=Qn.forwardRef(({direction:l="vertical",spacing:u="8",align:s="stretch",justify:m="flex-start",children:S,...g},N)=>Z.jsx("div",{ref:N,style:{display:"flex",flexDirection:l==="horizontal"?"row":"column",gap:`${u}px`,alignItems:s,justifyContent:m},...g,children:S}));Jc.displayName="UIStack";var Zc=Qn.forwardRef(({src:l,alt:u,width:s,height:m,children:S,...g},N)=>Z.jsx("img",{ref:N,src:l,alt:u,width:s,height:m,style:{maxWidth:"100%",height:"auto",borderRadius:"8px",boxShadow:"0 2px 8px rgba(0, 0, 0, 0.1)"},...g}));Zc.displayName="UIImage";var ef={name:"basic",elements:[{tagName:"ui-text",component:Gc,propMapping:{content:"content"},eventMapping:{}},{tagName:"ui-button",component:Xc,propMapping:{label:"label"},eventMapping:{press:"onPress"}},{tagName:"ui-stack",component:Jc,propMapping:{direction:"direction",spacing:"spacing",align:"align",justify:"justify"},eventMapping:{}},{tagName:"ui-image",component:Zc,propMapping:{src:"src",alt:"alt",width:"width",height:"height"},eventMapping:{}}]},$p=({receiver:l})=>{let u=ie.useRef(null);return ie.useEffect(()=>{if(u.current)return l.connect(u.current),()=>{l.disconnect()}},[l]),Z.jsx("div",{ref:u,"data-testid":"standard-dom-renderer-container"})},Kp=({resource:l,library:u,remoteElements:s=[],onUIAction:m})=>{let S=ie.useRef(null),g=ie.useRef(null),[N,k]=ie.useState(null),O=ie.useMemo(()=>(l.mimeType||"").includes("framework=react")?"react":"webcomponents",[l.mimeType]),j=`${u?.name}-${O}`,{receiver:b,components:x}=ie.useMemo(()=>{switch(O){case"react":{let T=new tl,z=u||ef,L=new Map;return z&&z.elements.forEach(U=>{let q=Mp(U.component);L.set(U.tagName,q)}),{receiver:T,components:L}}case"webcomponents":default:return{receiver:new nl,components:null}}},[l,u,s]);ie.useEffect(()=>{function T(z){var L;if(S.current&&z.source===S.current.contentWindow){let U=z.data;if(!U)return;(L=m?.(U))==null||L.catch(q=>{console.error("Error handling UI action result in RemoteDOMResourceRenderer:",q)})}}return window.addEventListener("message",T),()=>window.removeEventListener("message",T)},[m]),ie.useEffect(()=>{let T=g.current;return g.current=null,()=>{T?.close()}},[j]);let w=()=>{let T=S.current;if(!T||g.current)return;let z=new fl(T);g.current=z;let{code:L,error:U}=_p(l);if(U){k(U);return}if(L&&b!=null&&b.connection){let q={code:L,remoteElements:s,useReactRenderer:O==="react",componentLibrary:u?.name};z.imports.render(q,b.connection).catch(X=>console.error("Error calling remote render:",X))}};return N?Z.jsx("p",{className:"text-red-500",children:N}):Z.jsxs(Z.Fragment,{children:[Z.jsx("iframe",{ref:S,srcDoc:jp,sandbox:"allow-scripts",style:{display:"none"},title:"Remote DOM Sandbox",onLoad:w},j),O==="react"&&x?Z.jsx(Fp,{receiver:b,components:x}):Z.jsx($p,{receiver:b})]})};function Gp(l){var u;if(l.contentType)return l.contentType;if(l.mimeType==="text/html")return"rawHtml";if(l.mimeType==="text/uri-list")return"externalUrl";if((u=l.mimeType)!=null&&u.startsWith("application/vnd.mcp-ui.remote-dom"))return"remoteDom"}var tf=l=>{let{resource:u,onUIAction:s,supportedContentTypes:m,htmlProps:S,remoteDomProps:g}=l,N=Gp(u);if(m&&N&&!m.includes(N))return Z.jsxs("p",{className:"text-red-500",children:["Unsupported content type: ",N,"."]});switch(N){case"rawHtml":case"externalUrl":return Z.jsx(Mc,{resource:u,onUIAction:s,...S});case"remoteDom":return Z.jsx(Kp,{resource:u,onUIAction:s,library:g?.library||ef,...g});default:return Z.jsx("p",{className:"text-red-500",children:"Unsupported resource type."})}};tf.displayName="UIResourceRenderer";function ti(l){if(typeof l=="object"&&l!==null)return l;if(typeof l=="string"&&l.trim()!=="")try{return JSON.parse(l)}catch(u){console.error("Failed to parse JSON prop:",{prop:l,error:u});return}}var Xp=l=>{let{resource:u,supportedContentTypes:s,htmlProps:m,remoteDomProps:S}=l,g=ti(u),N=ti(s),k=ti(m),O=ti(S),j=ie.useRef(null),b=ie.useCallback(async x=>{if(j.current){let w=new CustomEvent("onUIAction",{detail:x,composed:!0,bubbles:!0});j.current.dispatchEvent(w)}},[]);return g?Z.jsx("div",{ref:j,children:Z.jsx(tf,{resource:g,supportedContentTypes:N,htmlProps:k,remoteDomProps:O,onUIAction:b})}):Z.jsx("p",{style:{color:"red"},children:"Resource not provided."})},Jp=wp(Xp,{props:{resource:"json",supportedContentTypes:"json",htmlProps:"json",remoteDomProps:"json"}}),dl=class extends Jp{connectedMoveCallback(){}};customElements.define("ui-resource-renderer",dl);export{Xp as UIResourceRendererWCWrapper};

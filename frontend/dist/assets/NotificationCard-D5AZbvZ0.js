import{c as s,j as e}from"./index-BekhxPTF.js";import{a as l,C as c}from"./Header-CRbmSYnH.js";/**
 * @license lucide-react v0.294.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=s("AlertCircle",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]]);/**
 * @license lucide-react v0.294.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n=s("Info",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]]);function m({notification:r}){const t=()=>{switch(r.type){case"class":return e.jsx(c,{className:"w-5 h-5 text-blue-600"});case"transport":return e.jsx(x,{className:"w-5 h-5 text-orange-600"});case"event":return e.jsx(l,{className:"w-5 h-5 text-purple-600"});default:return e.jsx(n,{className:"w-5 h-5 text-gray-600"})}},a=()=>{switch(r.type){case"class":return"bg-blue-50 border-blue-200";case"transport":return"bg-orange-50 border-orange-200";case"event":return"bg-purple-50 border-purple-200";default:return"bg-gray-50 border-gray-200"}};return e.jsx("div",{className:`${a()} rounded-lg p-4 border-l-4`,children:e.jsxs("div",{className:"flex items-start space-x-3",children:[e.jsx("div",{className:"mt-1",children:t()}),e.jsxs("div",{className:"flex-1",children:[e.jsx("h3",{className:"font-semibold text-gray-800 mb-1",children:r.title}),r.body&&e.jsx("p",{className:"text-sm text-gray-600",children:r.body}),e.jsx("p",{className:"text-xs text-gray-500 mt-2",children:new Date(r.createdAt).toLocaleString()})]})]})})}export{m as N};

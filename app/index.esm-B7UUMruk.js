import{r as A,_ as V,C as $,a as K,E as it,F as H,g as h,b as Ft,i as ot,v as Mt,L as C,c as Pt,S as Dt,d as Lt}from"./index.esm2017-CC8rtAov.js";const Rt=(e,t)=>t.some(n=>e instanceof n);let Q,Z;function kt(){return Q||(Q=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Ot(){return Z||(Z=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const at=new WeakMap,x=new WeakMap,ct=new WeakMap,L=new WeakMap,z=new WeakMap;function Nt(e){const t=new Promise((n,s)=>{const r=()=>{e.removeEventListener("success",i),e.removeEventListener("error",o)},i=()=>{n(m(e.result)),r()},o=()=>{s(e.error),r()};e.addEventListener("success",i),e.addEventListener("error",o)});return t.then(n=>{n instanceof IDBCursor&&at.set(n,e)}).catch(()=>{}),z.set(t,e),t}function Bt(e){if(x.has(e))return;const t=new Promise((n,s)=>{const r=()=>{e.removeEventListener("complete",i),e.removeEventListener("error",o),e.removeEventListener("abort",o)},i=()=>{n(),r()},o=()=>{s(e.error||new DOMException("AbortError","AbortError")),r()};e.addEventListener("complete",i),e.addEventListener("error",o),e.addEventListener("abort",o)});x.set(e,t)}let U={get(e,t,n){if(e instanceof IDBTransaction){if(t==="done")return x.get(e);if(t==="objectStoreNames")return e.objectStoreNames||ct.get(e);if(t==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return m(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in e}};function jt(e){U=e(U)}function Vt(e){return e===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...n){const s=e.call(R(this),t,...n);return ct.set(s,t.sort?t.sort():[t]),m(s)}:Ot().includes(e)?function(...t){return e.apply(R(this),t),m(at.get(this))}:function(...t){return m(e.apply(R(this),t))}}function $t(e){return typeof e=="function"?Vt(e):(e instanceof IDBTransaction&&Bt(e),Rt(e,kt())?new Proxy(e,U):e)}function m(e){if(e instanceof IDBRequest)return Nt(e);if(L.has(e))return L.get(e);const t=$t(e);return t!==e&&(L.set(e,t),z.set(t,e)),t}const R=e=>z.get(e);function xt(e,t,{blocked:n,upgrade:s,blocking:r,terminated:i}={}){const o=indexedDB.open(e,t),u=m(o);return s&&o.addEventListener("upgradeneeded",a=>{s(m(o.result),a.oldVersion,a.newVersion,m(o.transaction),a)}),n&&o.addEventListener("blocked",a=>n(a.oldVersion,a.newVersion,a)),u.then(a=>{i&&a.addEventListener("close",()=>i()),r&&a.addEventListener("versionchange",c=>r(c.oldVersion,c.newVersion,c))}).catch(()=>{}),u}const Ut=["get","getKey","getAll","getAllKeys","count"],qt=["put","add","delete","clear"],k=new Map;function tt(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t=="string"))return;if(k.get(t))return k.get(t);const n=t.replace(/FromIndex$/,""),s=t!==n,r=qt.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(r||Ut.includes(n)))return;const i=async function(o,...u){const a=this.transaction(o,r?"readwrite":"readonly");let c=a.store;return s&&(c=c.index(u.shift())),(await Promise.all([c[n](...u),r&&a.done]))[0]};return k.set(t,i),i}jt(e=>({...e,get:(t,n,s)=>tt(t,n)||e.get(t,n,s),has:(t,n)=>!!tt(t,n)||e.has(t,n)}));const ut="@firebase/installations",G="0.6.11";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const lt=1e4,gt=`w:${G}`,ft="FIS_v2",Kt="https://firebaseinstallations.googleapis.com/v1",Ht=60*60*1e3,zt="installations",Gt="Installations";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Wt={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"not-registered":"Firebase Installation is not registered.","installation-not-found":"Firebase Installation not found.","request-failed":'{$requestName} request failed with error "{$serverCode} {$serverStatus}: {$serverMessage}"',"app-offline":"Could not process request. Application offline.","delete-pending-registration":"Can't delete installation while there is a pending registration request."},b=new it(zt,Gt,Wt);function ht(e){return e instanceof H&&e.code.includes("request-failed")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function dt({projectId:e}){return`${Kt}/projects/${e}/installations`}function pt(e){return{token:e.token,requestStatus:2,expiresIn:Yt(e.expiresIn),creationTime:Date.now()}}async function mt(e,t){const s=(await t.json()).error;return b.create("request-failed",{requestName:e,serverCode:s.code,serverMessage:s.message,serverStatus:s.status})}function wt({apiKey:e}){return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":e})}function Jt(e,{refreshToken:t}){const n=wt(e);return n.append("Authorization",Xt(t)),n}async function It(e){const t=await e();return t.status>=500&&t.status<600?e():t}function Yt(e){return Number(e.replace("s","000"))}function Xt(e){return`${ft} ${e}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Qt({appConfig:e,heartbeatServiceProvider:t},{fid:n}){const s=dt(e),r=wt(e),i=t.getImmediate({optional:!0});if(i){const c=await i.getHeartbeatsHeader();c&&r.append("x-firebase-client",c)}const o={fid:n,authVersion:ft,appId:e.appId,sdkVersion:gt},u={method:"POST",headers:r,body:JSON.stringify(o)},a=await It(()=>fetch(s,u));if(a.ok){const c=await a.json();return{fid:c.fid||n,registrationStatus:2,refreshToken:c.refreshToken,authToken:pt(c.authToken)}}else throw await mt("Create Installation",a)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Tt(e){return new Promise(t=>{setTimeout(t,e)})}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Zt(e){return btoa(String.fromCharCode(...e)).replace(/\+/g,"-").replace(/\//g,"_")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const te=/^[cdef][\w-]{21}$/,q="";function ee(){try{const e=new Uint8Array(17);(self.crypto||self.msCrypto).getRandomValues(e),e[0]=112+e[0]%16;const n=ne(e);return te.test(n)?n:q}catch{return q}}function ne(e){return Zt(e).substr(0,22)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function F(e){return`${e.appName}!${e.appId}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bt=new Map;function St(e,t){const n=F(e);Et(n,t),se(n,t)}function Et(e,t){const n=bt.get(e);if(n)for(const s of n)s(t)}function se(e,t){const n=re();n&&n.postMessage({key:e,fid:t}),ie()}let T=null;function re(){return!T&&"BroadcastChannel"in self&&(T=new BroadcastChannel("[Firebase] FID Change"),T.onmessage=e=>{Et(e.data.key,e.data.fid)}),T}function ie(){bt.size===0&&T&&(T.close(),T=null)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const oe="firebase-installations-database",ae=1,S="firebase-installations-store";let O=null;function W(){return O||(O=xt(oe,ae,{upgrade:(e,t)=>{switch(t){case 0:e.createObjectStore(S)}}})),O}async function v(e,t){const n=F(e),r=(await W()).transaction(S,"readwrite"),i=r.objectStore(S),o=await i.get(n);return await i.put(t,n),await r.done,(!o||o.fid!==t.fid)&&St(e,t.fid),t}async function _t(e){const t=F(e),s=(await W()).transaction(S,"readwrite");await s.objectStore(S).delete(t),await s.done}async function M(e,t){const n=F(e),r=(await W()).transaction(S,"readwrite"),i=r.objectStore(S),o=await i.get(n),u=t(o);return u===void 0?await i.delete(n):await i.put(u,n),await r.done,u&&(!o||o.fid!==u.fid)&&St(e,u.fid),u}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function J(e){let t;const n=await M(e.appConfig,s=>{const r=ce(s),i=ue(e,r);return t=i.registrationPromise,i.installationEntry});return n.fid===q?{installationEntry:await t}:{installationEntry:n,registrationPromise:t}}function ce(e){const t=e||{fid:ee(),registrationStatus:0};return Ct(t)}function ue(e,t){if(t.registrationStatus===0){if(!navigator.onLine){const r=Promise.reject(b.create("app-offline"));return{installationEntry:t,registrationPromise:r}}const n={fid:t.fid,registrationStatus:1,registrationTime:Date.now()},s=le(e,n);return{installationEntry:n,registrationPromise:s}}else return t.registrationStatus===1?{installationEntry:t,registrationPromise:ge(e)}:{installationEntry:t}}async function le(e,t){try{const n=await Qt(e,t);return v(e.appConfig,n)}catch(n){throw ht(n)&&n.customData.serverCode===409?await _t(e.appConfig):await v(e.appConfig,{fid:t.fid,registrationStatus:0}),n}}async function ge(e){let t=await et(e.appConfig);for(;t.registrationStatus===1;)await Tt(100),t=await et(e.appConfig);if(t.registrationStatus===0){const{installationEntry:n,registrationPromise:s}=await J(e);return s||n}return t}function et(e){return M(e,t=>{if(!t)throw b.create("installation-not-found");return Ct(t)})}function Ct(e){return fe(e)?{fid:e.fid,registrationStatus:0}:e}function fe(e){return e.registrationStatus===1&&e.registrationTime+lt<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function he({appConfig:e,heartbeatServiceProvider:t},n){const s=de(e,n),r=Jt(e,n),i=t.getImmediate({optional:!0});if(i){const c=await i.getHeartbeatsHeader();c&&r.append("x-firebase-client",c)}const o={installation:{sdkVersion:gt,appId:e.appId}},u={method:"POST",headers:r,body:JSON.stringify(o)},a=await It(()=>fetch(s,u));if(a.ok){const c=await a.json();return pt(c)}else throw await mt("Generate Auth Token",a)}function de(e,{fid:t}){return`${dt(e)}/${t}/authTokens:generate`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Y(e,t=!1){let n;const s=await M(e.appConfig,i=>{if(!yt(i))throw b.create("not-registered");const o=i.authToken;if(!t&&we(o))return i;if(o.requestStatus===1)return n=pe(e,t),i;{if(!navigator.onLine)throw b.create("app-offline");const u=Te(i);return n=me(e,u),u}});return n?await n:s.authToken}async function pe(e,t){let n=await nt(e.appConfig);for(;n.authToken.requestStatus===1;)await Tt(100),n=await nt(e.appConfig);const s=n.authToken;return s.requestStatus===0?Y(e,t):s}function nt(e){return M(e,t=>{if(!yt(t))throw b.create("not-registered");const n=t.authToken;return be(n)?Object.assign(Object.assign({},t),{authToken:{requestStatus:0}}):t})}async function me(e,t){try{const n=await he(e,t),s=Object.assign(Object.assign({},t),{authToken:n});return await v(e.appConfig,s),n}catch(n){if(ht(n)&&(n.customData.serverCode===401||n.customData.serverCode===404))await _t(e.appConfig);else{const s=Object.assign(Object.assign({},t),{authToken:{requestStatus:0}});await v(e.appConfig,s)}throw n}}function yt(e){return e!==void 0&&e.registrationStatus===2}function we(e){return e.requestStatus===2&&!Ie(e)}function Ie(e){const t=Date.now();return t<e.creationTime||e.creationTime+e.expiresIn<t+Ht}function Te(e){const t={requestStatus:1,requestTime:Date.now()};return Object.assign(Object.assign({},e),{authToken:t})}function be(e){return e.requestStatus===1&&e.requestTime+lt<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Se(e){const t=e,{installationEntry:n,registrationPromise:s}=await J(t);return s?s.catch(console.error):Y(t).catch(console.error),n.fid}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ee(e,t=!1){const n=e;return await _e(n),(await Y(n,t)).token}async function _e(e){const{registrationPromise:t}=await J(e);t&&await t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ce(e){if(!e||!e.options)throw N("App Configuration");if(!e.name)throw N("App Name");const t=["projectId","apiKey","appId"];for(const n of t)if(!e.options[n])throw N(n);return{appName:e.name,projectId:e.options.projectId,apiKey:e.options.apiKey,appId:e.options.appId}}function N(e){return b.create("missing-app-config-values",{valueName:e})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const At="installations",ye="installations-internal",Ae=e=>{const t=e.getProvider("app").getImmediate(),n=Ce(t),s=K(t,"heartbeat");return{app:t,appConfig:n,heartbeatServiceProvider:s,_delete:()=>Promise.resolve()}},ve=e=>{const t=e.getProvider("app").getImmediate(),n=K(t,At).getImmediate();return{getId:()=>Se(n),getToken:r=>Ee(n,r)}};function Fe(){V(new $(At,Ae,"PUBLIC")),V(new $(ye,ve,"PRIVATE"))}Fe();A(ut,G);A(ut,G,"esm2017");const B="@firebase/remote-config",st="0.4.11";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Me{constructor(){this.listeners=[]}addEventListener(t){this.listeners.push(t)}abort(){this.listeners.forEach(t=>t())}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const vt="remote-config";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Pe={"registration-window":"Undefined window object. This SDK only supports usage in a browser environment.","registration-project-id":"Undefined project identifier. Check Firebase app initialization.","registration-api-key":"Undefined API key. Check Firebase app initialization.","registration-app-id":"Undefined app identifier. Check Firebase app initialization.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","storage-delete":"Error thrown when deleting from storage. Original error: {$originalErrorMessage}.","fetch-client-network":"Fetch client failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-timeout":'The config fetch request timed out.  Configure timeout using "fetchTimeoutMillis" SDK setting.',"fetch-throttle":'The config fetch request timed out while in an exponential backoff state. Configure timeout using "fetchTimeoutMillis" SDK setting. Unix timestamp in milliseconds when fetch request throttling ends: {$throttleEndTimeMillis}.',"fetch-client-parse":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","indexed-db-unavailable":"Indexed DB is not supported by current browser"},l=new it("remoteconfig","Remote Config",Pe);function De(e,t){return e instanceof H&&e.code.indexOf(t)!==-1}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Le=!1,Re="",rt=0,ke=["1","true","t","yes","y","on"];class j{constructor(t,n=Re){this._source=t,this._value=n}asString(){return this._value}asBoolean(){return this._source==="static"?Le:ke.indexOf(this._value.toLowerCase())>=0}asNumber(){if(this._source==="static")return rt;let t=Number(this._value);return isNaN(t)&&(t=rt),t}getSource(){return this._source}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function en(e=Ft()){return e=h(e),K(e,vt).getImmediate()}async function Oe(e){const t=h(e),[n,s]=await Promise.all([t._storage.getLastSuccessfulFetchResponse(),t._storage.getActiveConfigEtag()]);return!n||!n.config||!n.eTag||n.eTag===s?!1:(await Promise.all([t._storageCache.setActiveConfig(n.config),t._storage.setActiveConfigEtag(n.eTag)]),!0)}function Ne(e){const t=h(e);return t._initializePromise||(t._initializePromise=t._storageCache.loadFromStorage().then(()=>{t._isInitializationComplete=!0})),t._initializePromise}async function Be(e){const t=h(e),n=new Me;setTimeout(async()=>{n.abort()},t.settings.fetchTimeoutMillis);try{await t._client.fetch({cacheMaxAgeMillis:t.settings.minimumFetchIntervalMillis,signal:n}),await t._storageCache.setLastFetchStatus("success")}catch(s){const r=De(s,"fetch-throttle")?"throttle":"failure";throw await t._storageCache.setLastFetchStatus(r),s}}function nn(e){const t=h(e);return je(t._storageCache.getActiveConfig(),t.defaultConfig).reduce((n,s)=>(n[s]=P(e,s),n),{})}function sn(e,t){return P(h(e),t).asBoolean()}function rn(e,t){return P(h(e),t).asNumber()}function on(e,t){return P(h(e),t).asString()}function P(e,t){const n=h(e);n._isInitializationComplete||n._logger.debug(`A value was requested for key "${t}" before SDK initialization completed. Await on ensureInitialized if the intent was to get a previously activated value.`);const s=n._storageCache.getActiveConfig();return s&&s[t]!==void 0?new j("remote",s[t]):n.defaultConfig&&n.defaultConfig[t]!==void 0?new j("default",String(n.defaultConfig[t])):(n._logger.debug(`Returning static value for key "${t}". Define a default or remote value if this is unintentional.`),new j("static"))}function an(e,t){const n=h(e);switch(t){case"debug":n._logger.logLevel=C.DEBUG;break;case"silent":n._logger.logLevel=C.SILENT;break;default:n._logger.logLevel=C.ERROR}}function je(e={},t={}){return Object.keys(Object.assign(Object.assign({},e),t))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ve{constructor(t,n,s,r){this.client=t,this.storage=n,this.storageCache=s,this.logger=r}isCachedDataFresh(t,n){if(!n)return this.logger.debug("Config fetch cache check. Cache unpopulated."),!1;const s=Date.now()-n,r=s<=t;return this.logger.debug(`Config fetch cache check. Cache age millis: ${s}. Cache max age millis (minimumFetchIntervalMillis setting): ${t}. Is cache hit: ${r}.`),r}async fetch(t){const[n,s]=await Promise.all([this.storage.getLastSuccessfulFetchTimestampMillis(),this.storage.getLastSuccessfulFetchResponse()]);if(s&&this.isCachedDataFresh(t.cacheMaxAgeMillis,n))return s;t.eTag=s&&s.eTag;const r=await this.client.fetch(t),i=[this.storageCache.setLastSuccessfulFetchTimestampMillis(Date.now())];return r.status===200&&i.push(this.storage.setLastSuccessfulFetchResponse(r)),await Promise.all(i),r}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function $e(e=navigator){return e.languages&&e.languages[0]||e.language}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class xe{constructor(t,n,s,r,i,o){this.firebaseInstallations=t,this.sdkVersion=n,this.namespace=s,this.projectId=r,this.apiKey=i,this.appId=o}async fetch(t){const[n,s]=await Promise.all([this.firebaseInstallations.getId(),this.firebaseInstallations.getToken()]),i=`${window.FIREBASE_REMOTE_CONFIG_URL_BASE||"https://firebaseremoteconfig.googleapis.com"}/v1/projects/${this.projectId}/namespaces/${this.namespace}:fetch?key=${this.apiKey}`,o={"Content-Type":"application/json","Content-Encoding":"gzip","If-None-Match":t.eTag||"*"},u={sdk_version:this.sdkVersion,app_instance_id:n,app_instance_id_token:s,app_id:this.appId,language_code:$e()},a={method:"POST",headers:o,body:JSON.stringify(u)},c=fetch(i,a),g=new Promise((f,p)=>{t.signal.addEventListener(()=>{const X=new Error("The operation was aborted.");X.name="AbortError",p(X)})});let w;try{await Promise.race([c,g]),w=await c}catch(f){let p="fetch-client-network";throw(f==null?void 0:f.name)==="AbortError"&&(p="fetch-timeout"),l.create(p,{originalErrorMessage:f==null?void 0:f.message})}let d=w.status;const D=w.headers.get("ETag")||void 0;let E,_;if(w.status===200){let f;try{f=await w.json()}catch(p){throw l.create("fetch-client-parse",{originalErrorMessage:p==null?void 0:p.message})}E=f.entries,_=f.state}if(_==="INSTANCE_STATE_UNSPECIFIED"?d=500:_==="NO_CHANGE"?d=304:(_==="NO_TEMPLATE"||_==="EMPTY_CONFIG")&&(E={}),d!==304&&d!==200)throw l.create("fetch-status",{httpStatus:d});return{status:d,eTag:D,config:E}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ue(e,t){return new Promise((n,s)=>{const r=Math.max(t-Date.now(),0),i=setTimeout(n,r);e.addEventListener(()=>{clearTimeout(i),s(l.create("fetch-throttle",{throttleEndTimeMillis:t}))})})}function qe(e){if(!(e instanceof H)||!e.customData)return!1;const t=Number(e.customData.httpStatus);return t===429||t===500||t===503||t===504}class Ke{constructor(t,n){this.client=t,this.storage=n}async fetch(t){const n=await this.storage.getThrottleMetadata()||{backoffCount:0,throttleEndTimeMillis:Date.now()};return this.attemptFetch(t,n)}async attemptFetch(t,{throttleEndTimeMillis:n,backoffCount:s}){await Ue(t.signal,n);try{const r=await this.client.fetch(t);return await this.storage.deleteThrottleMetadata(),r}catch(r){if(!qe(r))throw r;const i={throttleEndTimeMillis:Date.now()+Lt(s),backoffCount:s+1};return await this.storage.setThrottleMetadata(i),this.attemptFetch(t,i)}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const He=60*1e3,ze=12*60*60*1e3;class Ge{get fetchTimeMillis(){return this._storageCache.getLastSuccessfulFetchTimestampMillis()||-1}get lastFetchStatus(){return this._storageCache.getLastFetchStatus()||"no-fetch-yet"}constructor(t,n,s,r,i){this.app=t,this._client=n,this._storageCache=s,this._storage=r,this._logger=i,this._isInitializationComplete=!1,this.settings={fetchTimeoutMillis:He,minimumFetchIntervalMillis:ze},this.defaultConfig={}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function y(e,t){const n=e.target.error||void 0;return l.create(t,{originalErrorMessage:n&&(n==null?void 0:n.message)})}const I="app_namespace_store",We="firebase_remote_config",Je=1;function Ye(){return new Promise((e,t)=>{try{const n=indexedDB.open(We,Je);n.onerror=s=>{t(y(s,"storage-open"))},n.onsuccess=s=>{e(s.target.result)},n.onupgradeneeded=s=>{const r=s.target.result;switch(s.oldVersion){case 0:r.createObjectStore(I,{keyPath:"compositeKey"})}}}catch(n){t(l.create("storage-open",{originalErrorMessage:n==null?void 0:n.message}))}})}class Xe{constructor(t,n,s,r=Ye()){this.appId=t,this.appName=n,this.namespace=s,this.openDbPromise=r}getLastFetchStatus(){return this.get("last_fetch_status")}setLastFetchStatus(t){return this.set("last_fetch_status",t)}getLastSuccessfulFetchTimestampMillis(){return this.get("last_successful_fetch_timestamp_millis")}setLastSuccessfulFetchTimestampMillis(t){return this.set("last_successful_fetch_timestamp_millis",t)}getLastSuccessfulFetchResponse(){return this.get("last_successful_fetch_response")}setLastSuccessfulFetchResponse(t){return this.set("last_successful_fetch_response",t)}getActiveConfig(){return this.get("active_config")}setActiveConfig(t){return this.set("active_config",t)}getActiveConfigEtag(){return this.get("active_config_etag")}setActiveConfigEtag(t){return this.set("active_config_etag",t)}getThrottleMetadata(){return this.get("throttle_metadata")}setThrottleMetadata(t){return this.set("throttle_metadata",t)}deleteThrottleMetadata(){return this.delete("throttle_metadata")}async get(t){const n=await this.openDbPromise;return new Promise((s,r)=>{const o=n.transaction([I],"readonly").objectStore(I),u=this.createCompositeKey(t);try{const a=o.get(u);a.onerror=c=>{r(y(c,"storage-get"))},a.onsuccess=c=>{const g=c.target.result;s(g?g.value:void 0)}}catch(a){r(l.create("storage-get",{originalErrorMessage:a==null?void 0:a.message}))}})}async set(t,n){const s=await this.openDbPromise;return new Promise((r,i)=>{const u=s.transaction([I],"readwrite").objectStore(I),a=this.createCompositeKey(t);try{const c=u.put({compositeKey:a,value:n});c.onerror=g=>{i(y(g,"storage-set"))},c.onsuccess=()=>{r()}}catch(c){i(l.create("storage-set",{originalErrorMessage:c==null?void 0:c.message}))}})}async delete(t){const n=await this.openDbPromise;return new Promise((s,r)=>{const o=n.transaction([I],"readwrite").objectStore(I),u=this.createCompositeKey(t);try{const a=o.delete(u);a.onerror=c=>{r(y(c,"storage-delete"))},a.onsuccess=()=>{s()}}catch(a){r(l.create("storage-delete",{originalErrorMessage:a==null?void 0:a.message}))}})}createCompositeKey(t){return[this.appId,this.appName,this.namespace,t].join()}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Qe{constructor(t){this.storage=t}getLastFetchStatus(){return this.lastFetchStatus}getLastSuccessfulFetchTimestampMillis(){return this.lastSuccessfulFetchTimestampMillis}getActiveConfig(){return this.activeConfig}async loadFromStorage(){const t=this.storage.getLastFetchStatus(),n=this.storage.getLastSuccessfulFetchTimestampMillis(),s=this.storage.getActiveConfig(),r=await t;r&&(this.lastFetchStatus=r);const i=await n;i&&(this.lastSuccessfulFetchTimestampMillis=i);const o=await s;o&&(this.activeConfig=o)}setLastFetchStatus(t){return this.lastFetchStatus=t,this.storage.setLastFetchStatus(t)}setLastSuccessfulFetchTimestampMillis(t){return this.lastSuccessfulFetchTimestampMillis=t,this.storage.setLastSuccessfulFetchTimestampMillis(t)}setActiveConfig(t){return this.activeConfig=t,this.storage.setActiveConfig(t)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ze(){V(new $(vt,e,"PUBLIC").setMultipleInstances(!0)),A(B,st),A(B,st,"esm2017");function e(t,{instanceIdentifier:n}){const s=t.getProvider("app").getImmediate(),r=t.getProvider("installations-internal").getImmediate();if(typeof window>"u")throw l.create("registration-window");if(!ot())throw l.create("indexed-db-unavailable");const{projectId:i,apiKey:o,appId:u}=s.options;if(!i)throw l.create("registration-project-id");if(!o)throw l.create("registration-api-key");if(!u)throw l.create("registration-app-id");n=n||"firebase";const a=new Xe(u,s.name,n),c=new Qe(a),g=new Pt(B);g.logLevel=C.ERROR;const w=new xe(r,Dt,n,i,o,u),d=new Ke(w,a),D=new Ve(d,a,c,g),E=new Ge(s,D,c,a,g);return Ne(E),E}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function cn(e){return e=h(e),await Be(e),Oe(e)}async function un(){if(!ot())return!1;try{return await Mt()}catch{return!1}}Ze();export{Oe as activate,Ne as ensureInitialized,cn as fetchAndActivate,Be as fetchConfig,nn as getAll,sn as getBoolean,rn as getNumber,en as getRemoteConfig,on as getString,P as getValue,un as isSupported,an as setLogLevel};
//# sourceMappingURL=index.esm-B7UUMruk.js.map

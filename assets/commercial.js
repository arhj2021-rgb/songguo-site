/* 松果网络 · 官网商业化交互：账号注册登录 / 个人中心 / 邀请 / 激活码 / 客服入口 */
(function(){
  'use strict';
  var API = '/api';
  var TOKEN_KEY = 'sg_token';
  var EMAIL_KEY = 'sg_email';
  var INVITE_KEY = 'sg_invite';
  var DEVICE_KEY = 'sg_web_device';
  var token = '';
  try { token = localStorage.getItem(TOKEN_KEY) || ''; } catch(e){}
  var state = { invite: '', authMode: 'login', regPlan: 'personal', cooldownTimer: null, loading: false };
  var LEGAL_DOCS = {
    terms: {
      title: '用户协议',
      html: '<h4>一、服务说明</h4><p>松果网络是松果科技提供的 iPhone GPS 定位模拟与多机定位管理工具。它只修改手机定位，只控制手机，不接管、不登录、不操作任何社交账号，不提供任何账号自动化或批量互动功能。你可以在官网注册账号、下载 Windows / 安卓客户端，并在遵守所在地法律法规及平台规则的前提下用于个人学习、开发测试、跨境直播等合法用途。</p><h4>二、账号规则</h4><ul><li>账号使用邮箱注册，请填写你本人可正常收信的邮箱，并妥善保管密码和验证码。</li><li>注册时需选择「个人版」或「专业版」。版本一经注册永久不可更改，不支持补差价升级、降级或按天折算；需要更换版本请使用新邮箱重新注册。</li><li>同一账号同一时间只允许一个主控客户端（Windows 或安卓）在线，新登录会立即将旧客户端下线；官网个人中心和管理后台登录不会影响客户端在线。</li><li>账号仅限本人使用，不得出租、出借、转卖或共享给他人；因违规使用、恶意注册、刷邀请奖励等行为，我们有权暂停或停用账号。</li></ul><h4>三、套餐与设备</h4><ul><li>个人版设备池上限为 1 台 iPhone，可删除旧设备后绑定新 iPhone，不永久绑定具体手机。</li><li>专业版在体验期及未付费的赠送期内最多添加 10 台 iPhone；兑换任意一张付费专业版激活码后支持 10 台以上 iPhone，后续续费不降回 10 台。</li><li>新账号赠送 7 天对应版本体验，在首次登录 Windows 或安卓客户端时开始计时；提前兑换的付费激活码天数会与体验天数在首次登录后合并计算。</li></ul><h4>四、使用规范与免责</h4><p>本软件仅用于个人学习、技术交流与位置模拟体验，不得用于任何违反法律法规、侵害他人权益、规避平台风控或扰乱平台秩序的场景。因使用本软件导致的账号限流、风控、封禁、冻结、财产损失、平台处罚或法律责任，均由使用者自行承担，本软件及开发者不承担任何责任，也不承诺解封。正确用法提示仅供降低风险参考，不构成效果保证。详见《免责声明》。</p><h4>五、服务变更与中断</h4><p>我们会持续修复问题并发布更新。因系统维护、网络故障、第三方服务异常或不可抗力导致的服务暂时中断，我们会尽力恢复；因客户端兼容性差异（例如 iOS 版本、安卓系统限制）造成的部分功能限制，以官网说明和实际测试为准。</p><h4>六、其他</h4><p>本协议自你注册账号之日起生效。如有疑问，请通过官网在线客服联系我们。</p>'
    },
    privacy: {
      title: '隐私政策',
      html: '<h4>一、我们收集的信息</h4><ul><li>账号信息：邮箱地址、加密后的密码、注册时选择的版本。</li><li>登录与安全信息：登录 IP、设备标识、客户端类型、会话时间、登录尝试记录。</li><li>设备池信息：你在客户端主动添加的 iPhone 设备标识、设备名称、系统版本和备注。</li><li>订单与邀请信息：绑定邮箱的激活码生成 / 兑换记录、邀请关系与奖励天数、后台备注。</li></ul><h4>二、信息用途</h4><p>上述信息仅用于账号登录与安全校验、套餐与试用计时、设备数量限制、邀请奖励发放、离线收款后的激活码绑定以及客服查询。</p><h4>三、信息存储与保护</h4><p>数据存储在我们自有的服务器数据库中，密码仅保存不可逆哈希，登录凭证仅保存摘要。我们不会出售你的个人信息，也不会向无关第三方提供。</p><h4>四、第三方服务</h4><p>注册和找回密码的邮箱验证码可能通过 Brevo 邮件服务发送，仅传递你的邮箱地址和验证码邮件内容；官网在线客服由站点内嵌客服系统提供。</p><h4>五、你的权利</h4><p>你可以在官网个人中心查看账号状态、邀请记录和兑换记录。如需更正或删除账号信息，请联系官网在线客服处理。</p>'
    },
    risk: {
      title: '免责声明与使用风险提示',
      html: '<h4>一、用途限制</h4><p>松果网络仅用于个人学习、技术交流与位置模拟体验，不得用于欺诈、冒充他人、规避平台风控、虚假营销或任何违法违规用途。使用者应遵守所在地区法律法规及目标平台规则。</p><h4>二、免责声明</h4><p>本软件只做 iPhone 的 GPS 位置模拟，只修改手机定位，不接管、不登录或操作任何社交账号，不提供任何账号自动化、批量互动或营销功能；不修改任何 App 的数据，不绕过平台风控，也无法保证任何账号的安全、流量或解封。因使用本软件导致的账号限流、风控、封禁、冻结、扣分、财产损失、数据丢失或法律责任，均由使用者自行承担，本软件及开发者不承担任何责任。</p><h4>三、建议的正确用法（仅作风险提示，不构成效果保证）</h4><ul><li>适用于所有 App（TK 只是举例）：先把目标 App 从后台彻底划掉，再在松果网络里改好定位并确认生效，最后重新打开 App；不要在 App 运行、登录校验或直播时拖地图跳点。</li><li>直播或使用结束：先把目标 App 从后台多任务里彻底划掉（确认完全关闭），再回到软件点「恢复 iPhone 真实 GPS」，确认恢复后再断开或关闭软件；顺序千万别反，没关 App 就先恢复真实 GPS 容易直接触发账号异常甚至废号。</li><li>尽量固定同一国家/城市，保持出口 IP 与定位地区大致一致；避免短时间跨城跨洲跳点、频繁重连或切换网络。</li><li>新注册或刚登录的账号先稳定观察；遇到验证、风控或限流时先把相关 App 从后台彻底划掉退出，再恢复真实 GPS 并停止操作，不要反复切换节点重试。</li></ul><h4>四、确认</h4><p>继续下载、购买或使用本软件，即表示你已阅读、理解并同意本免责声明，自愿承担相关使用风险。</p>'
    },
    purchase: {
      title: '虚拟商品购买须知',
      html: '<h4>1. 价格与套餐</h4><p>个人版：30 天 ¥9.9、90 天 ¥24.9、365 天 ¥89，均不赠送天数。专业版：30 天 ¥168、90 天 ¥448（送 7 天，共 97 天）、365 天 ¥1580（送 30 天，共 395 天）；同一档位每购买一份赠送一份，可叠加。</p><h4>2. 购买方式</h4><p>官网暂不提供在线支付，也不支持 USDT。请通过官网在线客服联系人工购买：告知客服你的注册邮箱、版本和购买档位，按客服确认的收款方式付款；客服核对收款后，会在后台生成绑定你邮箱的激活码发给你。</p><h4>3. 激活码使用</h4><p>激活码绑定注册邮箱和账号版本，长期有效，只能在绑定的邮箱账号兑换，不能跨账号或跨版本使用；兑换时请到官网个人中心或客户端输入。激活码输入不区分大小写，可忽略空格和横杠。</p><h4>4. 售后规则</h4><ul><li>未兑换的激活码如填错邮箱或需要更换，可联系客服作废后重发。</li><li>激活码一经兑换，不支持退款、退换、折现或跨版本折算。</li><li>个人版 / 专业版注册后不可更改，不提供补差价升级或降级；需要换版本请新注册账号。</li><li>本服务暂不提供发票，请在购买前知悉。</li></ul><h4>5. 使用提醒</h4><p>请通过官网公布的在线客服购买，不要向陌生第三方转账，避免买到无效或已作废的激活码。</p>'
    }
  };

  var RISK_SHORT = '<b>⚠ 风险提示（使用前必读）</b>：本软件只做 iPhone 的 GPS 定位模拟，只修改手机定位，不接管、不登录或操作任何社交账号，不提供任何账号自动化或批量互动功能；不修改 App、不绕过平台风控、不保证账号安全或解封。因使用导致的账号限流、风控、封禁、冻结等风险由使用者自行承担，本软件及开发者不承担任何责任。通用规范（所有 App 均适用，TK 只是举例）：改定位前先彻底关闭目标 App → 改好并确认生效 → 再打开目标 App；下播 / 用完先把目标 App 从后台彻底划掉，再点「恢复 iPhone 真实 GPS」；固定地区别频繁跨城跨洲跳点；遇到验证 / 风控先把相关 App 划掉退出，再恢复真实 GPS 并停止操作。<button type="button" class="sgx-link" data-sg-legal="risk">查看完整免责声明</button>';

  var OLD_DOC = {};

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function fmtDate(iso){
    if(!iso) return '—';
    var d = new Date(iso); if(isNaN(d)) return '—';
    var p = function(n){ return (n<10?'0':'')+n; };
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
  }
  function planLabel(p){ return p === 'pro' ? '专业版' : '个人版'; }

  var toastTimer = null;
  function toast(msg){
    var el = $('sgxToast'); if(!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function(){ el.classList.remove('show'); }, 2400);
  }
  function copyText(text, okMsg){
    var done = function(){ toast(okMsg || '已复制'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallbackCopy(text, done); });
    } else { fallbackCopy(text, done); }
  }
  function fallbackCopy(text, done){
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch(e){ toast('复制失败，请手动长按复制'); }
    document.body.removeChild(ta);
  }

  function api(method, path, body, tk){
    var headers = { 'Accept': 'application/json' };
    if(body !== undefined) headers['Content-Type'] = 'application/json';
    if(tk) headers['Authorization'] = 'Bearer ' + tk;
    return fetch(API + path, {
      method: method || 'GET', headers: headers, cache: 'no-store',
      body: body !== undefined ? JSON.stringify(body) : undefined
    }).then(function(res){
      return res.json().catch(function(){ return { ok:false, error:{ message:'服务器返回异常（HTTP '+res.status+'）' } }; }).then(function(j){
        if(!res.ok || !j.ok){
          var e = new Error((j.error && j.error.message) || '请求失败');
          e.code = (j.error && j.error.code) || 'ERROR'; e.status = res.status; e.extra = j.error || {};
          throw e;
        }
        return j.data;
      });
    });
  }

  function getWebDeviceId(){
    try {
      var id = localStorage.getItem(DEVICE_KEY);
      if(!id){ id = 'web-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,10); localStorage.setItem(DEVICE_KEY, id); }
      return id;
    } catch(e){ return 'web-unknown'; }
  }
  function setSession(tk, email){
    token = tk || '';
    try { if(token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY); } catch(e){}
    try { if(email) localStorage.setItem(EMAIL_KEY, email); else if(!token) localStorage.removeItem(EMAIL_KEY); } catch(e){}
  }
  function getSavedEmail(){ try { return localStorage.getItem(EMAIL_KEY) || ''; } catch(e){ return ''; } }

  function setMsg(id, type, text){
    var el = $(id); if(!el) return;
    el.className = 'sgx-msg' + (text ? ' show ' + (type || 'err') : '');
    el.textContent = text || '';
  }

  function openOverlay(id){
    var el = $(id); if(!el) return;
    el.classList.add('open'); el.setAttribute('aria-hidden','false');
    document.documentElement.style.overflow = 'hidden';
  }
  function closeOverlay(id){
    var el = $(id); if(!el) return;
    el.classList.remove('open'); el.setAttribute('aria-hidden','true');
    if(!document.querySelector('.sgx-overlay.open')) document.documentElement.style.overflow = '';
  }
  function closeAccount(){ closeOverlay('sgxAccountOverlay'); }
  function closeLegal(){ closeOverlay('sgxLegalOverlay'); }

  function panelHead(title, sub){
    return '<div class="sgx-head"><div class="sgx-brand"><img src="/assets/squirrel.png" alt=""><div><h3>'+esc(title)+'</h3><small>'+esc(sub)+'</small></div></div><button type="button" class="sgx-close" data-sgx-close aria-label="关闭">×</button></div>';
  }
  function bindClose(root, fn){
    root.querySelectorAll('[data-sgx-close]').forEach(function(b){ b.onclick = fn; });
  }

  // ---------- Legal overlay ----------
  function openLegal(key){
    key = LEGAL_DOCS[key] ? key : 'terms';
    var panel = $('sgxLegalPanel'); if(!panel) return;
    var tabs = Object.keys(LEGAL_DOCS).map(function(k){
      return '<button type="button" data-legal="'+k+'" class="'+(k===key?'active':'')+'">'+esc(LEGAL_DOCS[k].title)+'</button>';
    }).join('');
    panel.innerHTML = panelHead('松果网络 · 条款说明', '请在使用前阅读并知悉') +
      '<div class="sgx-legal-tabs">'+tabs+'</div>' +
      '<div class="sgx-legal-body">'+LEGAL_DOCS[key].html+'</div>';
    openOverlay('sgxLegalOverlay');
    bindClose(panel, closeLegal);
    panel.querySelectorAll('[data-legal]').forEach(function(b){ b.onclick = function(){ openLegal(b.getAttribute('data-legal')); }; });
  }

  // ---------- Auth views ----------
  function clearCooldown(){
    if(state.cooldownTimer){ clearInterval(state.cooldownTimer); state.cooldownTimer = null; }
  }
  function startCooldown(btn){
    clearCooldown();
    var left = 60; btn.disabled = true; btn.textContent = left + ' 秒';
    state.cooldownTimer = setInterval(function(){
      left--;
      if(left <= 0){ clearCooldown(); btn.disabled = false; btn.textContent = '获取验证码'; }
      else { btn.textContent = left + ' 秒'; }
    }, 1000);
  }

  function renderAuth(mode, flash){
    mode = mode || 'login';
    state.authMode = mode;
    var panel = $('sgxAccountPanel'); if(!panel) return;
    clearCooldown();
    var tabs = '<div class="sgx-tabs">' +
      '<button type="button" data-auth-tab="login" class="'+(mode==='login'?'active':'')+'">登录</button>' +
      '<button type="button" data-auth-tab="register" class="'+(mode==='register'?'active':'')+'">注册账号</button>' +
      '<button type="button" data-auth-tab="reset" class="'+(mode==='reset'?'active':'')+'">找回密码</button></div>';
    var html = panelHead('松果网络账号', '一个账号通用官网 · Windows · 安卓') + tabs +
      '<div class="sgx-msg" id="sgxAuthMsg"></div>';
    if(mode === 'login'){
      html += '<form id="sgxLoginForm" autocomplete="off">' +
        '<div class="sgx-field"><label>邮箱账号</label><input class="sgx-input" id="sgxLoginId" type="text" placeholder="输入注册邮箱（管理员输入管理员账号）" autocapitalize="off" autocomplete="username" required></div>' +
        '<div class="sgx-field"><label>密码</label><input class="sgx-input" id="sgxLoginPw" type="password" placeholder="输入登录密码" autocomplete="current-password" required></div>' +
        '<button type="submit" class="sgx-btn primary" id="sgxLoginBtn" style="margin-top:4px">登录</button></form>' +
        '<p class="sgx-hint">还没有账号？<button type="button" class="sgx-link" data-auth-tab="register">立即注册</button>，新账号送对应版本 7 天体验。忘记密码点上方「找回密码」。</p>';
    } else if(mode === 'register'){
      html += '<div class="sgx-welcome-note">新账号注册即送所选版本 <b>7 天体验</b>，首次登录 Windows / 安卓客户端才开始计时；版本注册后不可更改。</div>' +
        '<form id="sgxRegisterForm" autocomplete="off">' +
        '<div class="sgx-field"><label>邮箱（用于登录和绑定激活码）</label><input class="sgx-input" id="sgxRegEmail" type="email" placeholder="例如 you@example.com" autocapitalize="off" autocomplete="email" required></div>' +
        '<div class="sgx-field"><label>邮箱验证码</label><div class="sgx-row"><input class="sgx-input" id="sgxRegCode" type="text" inputmode="numeric" maxlength="6" placeholder="6 位验证码" autocomplete="one-time-code" required><button type="button" class="sgx-code-btn" id="sgxRegSend">获取验证码</button></div></div>' +
        '<div class="sgx-field"><label>设置密码（6–64 位）</label><input class="sgx-input" id="sgxRegPw" type="password" placeholder="请设置登录密码" autocomplete="new-password" required></div>' +
        '<div class="sgx-field"><label>选择账号版本（注册后永久不可更改）</label><div class="sgx-plan-pick">' +
          '<button type="button" class="sgx-plan'+(state.regPlan==='personal'?' active':'')+'" data-reg-plan="personal"><b>个人版</b><span>1 台 iPhone · 可删旧换新</span><small>30 天 ¥9.9 起 · 不送天数</small></button>' +
          '<button type="button" class="sgx-plan pro'+(state.regPlan==='pro'?' active':'')+'" data-reg-plan="pro"><b>专业版</b><span>体验 10 台 iPhone / 付费 10 台以上</span><small>30 天 ¥168 起 · 多机定位</small></button>' +
        '</div></div>' +
        '<div class="sgx-field"><label>邀请码（选填，从邀请链接进入会自动带出）</label><input class="sgx-input" id="sgxRegInvite" type="text" placeholder="8 位邀请码" autocapitalize="characters" maxlength="24" value="'+esc(state.invite)+'"></div>' +
        '<div class="sgx-risk-note">'+RISK_SHORT+'</div>' +
        '<label class="sgx-check"><input type="checkbox" id="sgxRegAgree" checked><span>我已阅读并同意 <button type="button" class="sgx-link" data-sg-legal="terms">用户协议</button>、<button type="button" class="sgx-link" data-sg-legal="privacy">隐私政策</button>、<button type="button" class="sgx-link" data-sg-legal="risk">免责声明</button> 和 <button type="button" class="sgx-link" data-sg-legal="purchase">虚拟商品购买须知</button>，并知晓平台风控 / 封禁风险由本人自行承担</span></label>' +
        '<button type="submit" class="sgx-btn primary" id="sgxRegBtn">注册并登录</button></form>' +
        '<p class="sgx-hint">已有账号？<button type="button" class="sgx-link" data-auth-tab="login">直接登录</button></p>';
    } else {
      html += '<form id="sgxResetForm" autocomplete="off">' +
        '<div class="sgx-field"><label>注册邮箱</label><input class="sgx-input" id="sgxResetEmail" type="email" placeholder="输入注册时的邮箱" autocapitalize="off" required></div>' +
        '<div class="sgx-field"><label>邮箱验证码</label><div class="sgx-row"><input class="sgx-input" id="sgxResetCode" type="text" inputmode="numeric" maxlength="6" placeholder="6 位验证码" autocomplete="one-time-code" required><button type="button" class="sgx-code-btn" id="sgxResetSend">获取验证码</button></div></div>' +
        '<div class="sgx-field"><label>新密码（6–64 位）</label><input class="sgx-input" id="sgxResetPw" type="password" placeholder="设置新密码" autocomplete="new-password" required></div>' +
        '<button type="submit" class="sgx-btn primary" id="sgxResetBtn">重置密码</button></form>' +
        '<p class="sgx-hint">想起来了？<button type="button" class="sgx-link" data-auth-tab="login">返回登录</button></p>';
    }
    panel.innerHTML = html;
    openOverlay('sgxAccountOverlay');
    bindClose(panel, closeAccount);
    if(flash) setMsg('sgxAuthMsg', flash.type || 'ok', flash.text || '');
    panel.querySelectorAll('[data-auth-tab]').forEach(function(b){ b.onclick = function(){ renderAuth(b.getAttribute('data-auth-tab')); }; });
    panel.querySelectorAll('[data-reg-plan]').forEach(function(b){
      b.onclick = function(){
        state.regPlan = b.getAttribute('data-reg-plan');
        panel.querySelectorAll('[data-reg-plan]').forEach(function(x){ x.classList.toggle('active', x === b); });
      };
    });
    panel.querySelectorAll('[data-sg-legal]').forEach(function(b){ b.onclick = function(){ openLegal(b.getAttribute('data-sg-legal')); }; });

    var loginForm = $('sgxLoginForm');
    if(loginForm){
      loginForm.onsubmit = function(ev){
        ev.preventDefault();
        var id = $('sgxLoginId').value.trim(), pw = $('sgxLoginPw').value;
        if(!id || !pw){ setMsg('sgxAuthMsg','err','请输入账号和密码'); return; }
        var btn = $('sgxLoginBtn'); btn.disabled = true; btn.textContent = '正在登录…';
        api('POST','/auth/login',{identifier:id,password:pw,portal:'web',platform:'web',device_name:'官网',device_id:getWebDeviceId()}).then(function(d){
          if(d.user && d.user.role === 'gm'){
            try { localStorage.setItem('sg_admin_token', d.token); } catch(e){}
            location.href = '/admin/';
            return;
          }
          setSession(d.token, d.user.email);
          toast('登录成功');
          openAccount();
        }).catch(function(e){
          btn.disabled = false; btn.textContent = '登录'; setMsg('sgxAuthMsg','err',e.message);
        });
      };
    }

    var sendReg = $('sgxRegSend');
    if(sendReg){
      sendReg.onclick = function(){
        var email = $('sgxRegEmail').value.trim();
        if(!email){ setMsg('sgxAuthMsg','err','请先输入邮箱'); return; }
        sendReg.disabled = true; sendReg.textContent = '发送中…';
        api('POST','/auth/send-code',{email:email,purpose:'register'}).then(function(d){
          startCooldown(sendReg);
          if(d.test_code){
            $('sgxRegCode').value = d.test_code;
            setMsg('sgxAuthMsg','info','当前为测试发信模式（Brevo Key 尚未配置），验证码：'+d.test_code+'，已自动填入。');
          } else {
            setMsg('sgxAuthMsg','ok','验证码已发送到邮箱，10 分钟内有效。');
          }
        }).catch(function(e){
          sendReg.disabled = false; sendReg.textContent = '获取验证码'; setMsg('sgxAuthMsg','err',e.message);
        });
      };
    }
    var regForm = $('sgxRegisterForm');
    if(regForm){
      regForm.onsubmit = function(ev){
        ev.preventDefault();
        var email = $('sgxRegEmail').value.trim(), code = $('sgxRegCode').value.trim(), pw = $('sgxRegPw').value;
        var invite = $('sgxRegInvite').value.trim().toUpperCase();
        if(!email || !code || !pw){ setMsg('sgxAuthMsg','err','请填写邮箱、验证码和密码'); return; }
        if(pw.length < 6 || pw.length > 64){ setMsg('sgxAuthMsg','err','密码长度需在 6–64 位之间'); return; }
        if(!$('sgxRegAgree').checked){ setMsg('sgxAuthMsg','err','请先阅读并同意用户协议、隐私政策和购买须知'); return; }
        var btn = $('sgxRegBtn'); btn.disabled = true; btn.textContent = '正在注册…';
        api('POST','/auth/register',{email:email,password:pw,plan:state.regPlan,code:code,invite_code:invite,device_id:getWebDeviceId()}).then(function(){
          return api('POST','/auth/login',{identifier:email,password:pw,portal:'web',platform:'web',device_name:'官网',device_id:getWebDeviceId()});
        }).then(function(d){
          if(d.user && d.user.role === 'gm'){ try{localStorage.setItem('sg_admin_token',d.token);}catch(e){} location.href='/admin/'; return; }
          setSession(d.token, d.user.email);
          toast('注册成功，已自动登录');
          openAccount();
        }).catch(function(e){
          btn.disabled = false; btn.textContent = '注册并登录'; setMsg('sgxAuthMsg','err',e.message);
        });
      };
    }

    var sendReset = $('sgxResetSend');
    if(sendReset){
      sendReset.onclick = function(){
        var email = $('sgxResetEmail').value.trim();
        if(!email){ setMsg('sgxAuthMsg','err','请先输入邮箱'); return; }
        sendReset.disabled = true; sendReset.textContent = '发送中…';
        api('POST','/auth/send-code',{email:email,purpose:'reset'}).then(function(d){
          startCooldown(sendReset);
          if(d.test_code){
            $('sgxResetCode').value = d.test_code;
            setMsg('sgxAuthMsg','info','当前为测试发信模式（Brevo Key 尚未配置），验证码：'+d.test_code+'，已自动填入。');
          } else { setMsg('sgxAuthMsg','ok','验证码已发送到邮箱，10 分钟内有效。'); }
        }).catch(function(e){
          sendReset.disabled = false; sendReset.textContent = '获取验证码'; setMsg('sgxAuthMsg','err',e.message);
        });
      };
    }
    var resetForm = $('sgxResetForm');
    if(resetForm){
      resetForm.onsubmit = function(ev){
        ev.preventDefault();
        var email = $('sgxResetEmail').value.trim(), code = $('sgxResetCode').value.trim(), pw = $('sgxResetPw').value;
        if(pw.length < 6 || pw.length > 64){ setMsg('sgxAuthMsg','err','新密码长度需在 6–64 位之间'); return; }
        var btn = $('sgxResetBtn'); btn.disabled = true; btn.textContent = '正在重置…';
        api('POST','/auth/reset-password',{email:email,code:code,new_password:pw}).then(function(){
          setSession('',''); clearCooldown(); renderAuth('login',{type:'ok',text:'密码已重置，请用新密码登录。'});
        }).catch(function(e){
          btn.disabled = false; btn.textContent = '重置密码'; setMsg('sgxAuthMsg','err',e.message);
        });
      };
    }
  }

  // ---------- Account center ----------
  function openAccount(flash){
    openOverlay('sgxAccountOverlay');
    var panel = $('sgxAccountPanel'); if(!panel) return;
    clearCooldown();
    if(!token){ renderAuth('login'); return; }
    panel.innerHTML = panelHead('松果网络账号', '个人中心') + '<div class="sgx-loading">正在读取账号信息…</div>';
    bindClose(panel, closeAccount);
    api('GET','/account',undefined,token).then(function(d){
      try { localStorage.setItem(EMAIL_KEY, d.user.email); } catch(e){}
      renderAccount(d, flash);
    }).catch(function(e){
      if(e.status === 401 || e.code === 'AUTH_REQUIRED' || e.code === 'SESSION_REVOKED'){
        setSession('',''); renderAuth('login',{type:'info',text:'登录已失效，请重新登录。'});
      } else {
        panel.innerHTML = panelHead('松果网络账号', '个人中心') + '<div class="sgx-msg show err">加载失败：'+esc(e.message)+'</div><button class="sgx-btn ghost" id="sgxRetryAcct">重试</button>';
        bindClose(panel, closeAccount);
        var rb = $('sgxRetryAcct'); if(rb) rb.onclick = openAccount;
      }
    });
  }

  function statusBadge(u){
    if(u.role === 'gm') return { cls:'gm', text:'GM 管理员' };
    if(u.status === 'disabled') return { cls:'bad', text:'已停用' };
    if(u.inactive_reason === 'not_started') return { cls:'warn', text:'待启用' };
    if(!u.active) return { cls:'bad', text:'已到期' };
    if(u.expiring_soon) return { cls:'warn', text:'即将到期' };
    return { cls:'active', text:'生效中' };
  }

  function renderAccount(d, flash){
    var panel = $('sgxAccountPanel'); if(!panel) return;
    var u = d.user;
    var sb = statusBadge(u);
    var planCls = u.role === 'gm' ? 'gm' : (u.plan === 'pro' ? 'pro' : 'personal');
    var planText = u.role === 'gm' ? 'GM 通用账号' : planLabel(u.plan);
    var heroBig = '', heroSmall = '';
    if(u.role === 'gm'){
      heroBig = 'GM 管理员<small>不限时长</small>';
      heroSmall = 'Windows / 安卓客户端与管理后台通用 · iPhone 设备上限 10 台以上';
    } else if(u.status === 'disabled'){
      heroBig = '账号已停用';
      heroSmall = '请联系客服了解处理方式。';
    } else if(!u.trial_started){
      heroBig = '待启用 '+u.days_waiting+' 天<small>已到账</small>';
      heroSmall = '首次登录 Windows 或安卓客户端后开始计时；此前兑换的付费天数也会一起累计。';
    } else if(!u.active){
      heroBig = '已到期';
      heroSmall = '到期后已停止模拟定位并断开；设备列表和设置保留，续费后直接接着用。到期日：'+fmtDate(u.expires_at);
    } else {
      heroBig = '剩余 '+u.days_left+' 天' + (u.expiring_soon ? '<small>即将到期</small>' : '');
      heroSmall = '到期时间：'+fmtDate(u.expires_at)+(u.expiring_soon ? ' · 请及时续费，避免控制中断。' : '');
    }
    var limitLine = '';
    if(u.role === 'gm') limitLine = '设备池：支持 10 台以上 iPhone · 可登录全部客户端与后台';
    else if(u.plan === 'personal') limitLine = '设备池上限：1 台 iPhone（删除旧手机后可绑定新手机，不永久锁死设备）';
    else if(u.paid_pro_unlocked) limitLine = '设备池：支持 10 台以上 iPhone（已解锁专业版付费权益）';
    else limitLine = '设备池：体验 / 赠送期最多 10 台 iPhone；兑换任意付费专业版激活码后支持 10 台以上 iPhone';

    var html = panelHead('松果网络账号', '个人中心') +
      '<div class="sgx-acct-hero">' +
        '<div class="sgx-acct-top"><span class="sgx-acct-email">'+esc(u.email)+'</span><span class="sgx-acct-badges"><span class="sgx-badge '+planCls+'">'+esc(planText)+'</span><span class="sgx-badge '+sb.cls+'">'+esc(sb.text)+'</span></span></div>' +
        '<div class="sgx-acct-big">'+heroBig+'</div>' +
        '<div class="sgx-acct-sub">'+esc(heroSmall)+'</div>' +
        '<div class="sgx-acct-sub" style="margin-top:5px">'+esc(limitLine)+'</div>' +
      '</div>' +
      '<div class="sgx-msg" id="sgxAcctMsg"></div>' +
      '<div class="sgx-risk-note">'+RISK_SHORT+'</div>';

    if(u.role === 'gm'){
      html += '<div class="sgx-card"><h4>管理后台</h4><p>你当前是 GM 管理员，可直接进入手机自适应管理后台查看客户、生成激活码。</p><button type="button" class="sgx-btn primary" id="sgxGoAdmin" style="margin-top:9px">进入管理后台</button></div>';
    } else {
      html += '<div class="sgx-card"><h4>兑换激活码 <small>绑定邮箱：'+esc(u.email)+'</small></h4>' +
        '<form id="sgxRedeemForm" class="sgx-inline" autocomplete="off"><input class="sgx-input" id="sgxRedeemCode" placeholder="输入客服发给你的激活码" autocapitalize="characters" style="text-transform:uppercase"><button type="submit" class="sgx-btn sun sm" id="sgxRedeemBtn">兑换</button></form>' +
        '<p class="sgx-hint">不区分大小写，可去空格和横杠。激活码必须与注册邮箱、账号版本一致；兑换后立即顺延，个人版不送天数，专业版按档位自动赠送。</p></div>';

      var inv = d.invite_stats || {total:0,rewarded:0,pending:0};
      var link = u.invite_url || ('https://songguo.qd.je/?invite=' + encodeURIComponent(u.invite_code || ''));
      var qr = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=2&data=' + encodeURIComponent(link);
      var inviteItems = (d.invitees || []).slice(0, 8).map(function(x){
        var st = x.status === 'rewarded' ? '<span class="good">已到账 +'+x.reward_days+' 天</span>' : (x.status === 'pending' ? '<span class="wait">待好友首次登录</span>' : '<span class="bad">未计奖'+(x.reject_reason ? ' · '+(x.reject_reason==='same_device'?'同设备':'同IP限频') : '')+'</span>');
        return '<li><b>'+esc(x.email)+'</b>'+st+'</li>';
      }).join('');
      html += '<div class="sgx-card"><h4>邀请好友 <small>已到账 '+inv.rewarded+' 人 · 待登录 '+inv.pending+' 人</small></h4>' +
        '<div class="sgx-invite-box"><img class="sgx-invite-qr" alt="邀请二维码" src="'+esc(qr)+'" onerror="this.style.display=\'none\'">' +
        '<div class="sgx-invite-info"><div class="row-sub" style="font-size:11.5px;color:var(--ink-3);margin-bottom:2px">我的专属邀请码</div><div class="sgx-invite-code">'+esc(u.invite_code||'—')+'</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px"><button type="button" class="sgx-btn ghost sm" id="sgxCopyInviteCode">复制邀请码</button><button type="button" class="sgx-btn ghost sm" id="sgxCopyInviteLink">复制邀请链接</button></div></div></div>' +
        '<p>好友通过你的链接注册并首次登录客户端后，你按当前账号版本 <b style="color:var(--red)">+7 天</b>，不封顶。被邀请人仍为默认 7 天体验，不叠加成 14 天。</p>' +
        '<ul class="sgx-mini-list">'+(inviteItems || '<li><span>还没有邀请记录</span></li>')+'</ul></div>';

      if((d.redemptions || []).length){
        var reds = d.redemptions.slice(0, 8).map(function(r){
          return '<li><b>'+esc(r.plan_name)+' · '+r.days_base+' 天'+(r.days_bonus?' + 赠 '+r.days_bonus+' 天':'')+'（共 '+r.days_total+' 天）</b><span>'+fmtDate(r.redeemed_at)+'</span></li>';
        }).join('');
        html += '<div class="sgx-card"><h4>兑换记录</h4><ul class="sgx-mini-list">'+reds+'</ul></div>';
      }
    }
    html += '<div class="sgx-acct-actions"><button type="button" class="sgx-btn ghost" id="sgxAcctSupport">联系客服</button><button type="button" class="sgx-btn red" id="sgxLogoutBtn">退出登录</button></div>';
    panel.innerHTML = html;
    bindClose(panel, closeAccount);
    panel.querySelectorAll('[data-sg-legal]').forEach(function(b){ b.onclick = function(){ openLegal(b.getAttribute('data-sg-legal')); }; });
    if(flash) setMsg('sgxAcctMsg', flash.type || 'ok', flash.text || '');

    var goAdmin = $('sgxGoAdmin'); if(goAdmin) goAdmin.onclick = function(){ location.href = '/admin/'; };
    var redeemForm = $('sgxRedeemForm');
    if(redeemForm){
      redeemForm.onsubmit = function(ev){
        ev.preventDefault();
        var code = $('sgxRedeemCode').value.trim();
        if(!code){ setMsg('sgxAcctMsg','err','请输入激活码'); return; }
        var btn = $('sgxRedeemBtn'); btn.disabled = true; btn.textContent = '兑换中…';
        api('POST','/account/redeem',{code:code},token).then(function(res){
          toast('激活成功：+'+res.redemption.days_total+' 天');
          openAccount({type:'ok', text:'激活成功：'+res.redemption.plan_name+' +'+res.redemption.days_total+' 天，已生效。'});
        }).catch(function(e){
          btn.disabled = false; btn.textContent = '兑换'; setMsg('sgxAcctMsg','err',e.message);
        });
      };
    }
    var cc1 = $('sgxCopyInviteCode'), cc2 = $('sgxCopyInviteLink');
    if(cc1) cc1.onclick = function(){ copyText(u.invite_code || '', '邀请码已复制'); };
    if(cc2) cc2.onclick = function(){ copyText(link, '邀请链接已复制'); };
    var sup = $('sgxAcctSupport');
    if(sup) sup.onclick = function(){
      var em = u.email || '';
      copyText(em, '已复制账号邮箱');
      closeAccount();
      setTimeout(function(){ openSupportChat(em); }, 220);
    };
    var lo = $('sgxLogoutBtn');
    if(lo) lo.onclick = function(){
      var tk = token; api('POST','/auth/logout',{},tk).catch(function(){}).then(function(){
        setSession('',''); toast('已退出登录'); closeAccount();
      });
    };
  }

  // ---------- Support / purchase ----------
  function openSupportChat(email){
    try {
      if(typeof window.sgOpenHumanChat === 'function'){ window.sgOpenHumanChat(); return; }
    } catch(e){}
    var faq = document.querySelector('[data-open-chat]');
    if(faq) faq.click();
  }

  function initBuyButtons(){
    document.querySelectorAll('[data-sg-buy]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var plan = btn.getAttribute('data-sg-buy') === 'pro' ? '专业版' : '个人版';
        var email = getSavedEmail();
        var msg = '你好，我要购买松果网络' + plan + '。' + (email ? '我的账号邮箱：' + email : '我还没有账号，购买后注册时选' + plan + '。') + ' 请告知收款方式和激活码，谢谢。';
        copyText(msg, '购买信息已复制，打开客服后直接发给客服');
        openSupportChat(email);
      });
    });
  }

  function initAccountTriggers(){
    document.querySelectorAll('[data-sg-open-account]').forEach(function(el){
      el.addEventListener('click', function(ev){ ev.preventDefault(); openAccount(); });
    });
    document.querySelectorAll('[data-sg-legal]').forEach(function(el){
      el.addEventListener('click', function(ev){ ev.preventDefault(); openLegal(el.getAttribute('data-sg-legal')); });
    });
  }

  function parseUrl(){
    var q = {};
    try {
      var sp = new URLSearchParams(location.search);
      sp.forEach(function(v,k){ q[k] = v; });
    } catch(e){}
    if(q.invite){
      state.invite = String(q.invite).trim().toUpperCase().slice(0, 24);
      try { localStorage.setItem(INVITE_KEY, state.invite); } catch(e){}
    } else {
      try { state.invite = localStorage.getItem(INVITE_KEY) || ''; } catch(e){}
    }
    if(q.email){ try { localStorage.setItem(EMAIL_KEY, q.email); } catch(e){} }
    return q;
  }

  function initDockAutoHide(){
    var dock = document.querySelector('.site-nav-wrap');
    if(!dock) return;
    var reduce = false;
    try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}
    var lastY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var downAcc = 0;
    var ticking = false;
    function update(){
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var max = Math.max(0, (document.documentElement.scrollHeight || document.body.scrollHeight || 0) - window.innerHeight);
      var dy = y - lastY;
      if(y < 140 || (max > 0 && y > max - 220)){
        dock.classList.remove('dock-quiet');
        downAcc = 0;
      } else if(dy > 2){
        downAcc += dy;
        if(downAcc > 56) dock.classList.add('dock-quiet');
      } else if(dy < -2){
        downAcc = 0;
        dock.classList.remove('dock-quiet');
      }
      lastY = y;
    }
    if(reduce) return;
    window.addEventListener('scroll', function(){
      if(!ticking){ ticking = true; window.requestAnimationFrame(update); }
    }, {passive:true});
    dock.addEventListener('focusin', function(){ dock.classList.remove('dock-quiet'); });
  }

  function boot(){
    var q = parseUrl();
    var acct = document.createElement('div');
    acct.className = 'sgx-overlay'; acct.id = 'sgxAccountOverlay'; acct.setAttribute('aria-hidden','true');
    acct.innerHTML = '<div class="sgx-panel" id="sgxAccountPanel" role="dialog" aria-modal="true" aria-label="松果网络账号"></div>';
    document.body.appendChild(acct);
    var legal = document.createElement('div');
    legal.className = 'sgx-overlay'; legal.id = 'sgxLegalOverlay'; legal.setAttribute('aria-hidden','true');
    legal.innerHTML = '<div class="sgx-panel wide" id="sgxLegalPanel" role="dialog" aria-modal="true" aria-label="条款说明"></div>';
    document.body.appendChild(legal);
    var toastEl = document.createElement('div'); toastEl.className = 'sgx-toast'; toastEl.id = 'sgxToast'; document.body.appendChild(toastEl);

    initBuyButtons();
    initAccountTriggers();
    initDockAutoHide();
    acct.addEventListener('click', function(e){ if(e.target === acct) closeAccount(); });
    legal.addEventListener('click', function(e){ if(e.target === legal) closeLegal(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ closeLegal(); closeAccount(); } });

    if(q.chat === '1' || location.hash === '#chat'){
      var em = q.email || getSavedEmail();
      if(em){
        try { navigator.clipboard.writeText(em).catch(function(){}); } catch(e){}
      }
      setTimeout(function(){ openSupportChat(em); }, 1000);
    } else if(q.account === '1' || location.hash === '#account'){
      setTimeout(openAccount, 200);
    } else if(q.register === '1'){
      setTimeout(function(){ renderAuth('register'); }, 200);
    }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
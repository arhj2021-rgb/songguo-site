/* 松果科技官网 · 客服中心常见问题（按产品筛选 / 搜索 / 分类 / 详情 / 问题反馈） */
(function(){
  'use strict';

  var root = document.getElementById('sgSupportOverlay');
  var body = document.getElementById('sgFaqBody');
  var data = window.SG_FAQ_DATA;
  if(!root || !body || !data || !data.items) return;

  var products = data.products || [];
  var categories = data.categories || {};
  var productCats = data.productCats || {};
  var versions = data.productVersions || {};
  var defaultProduct = root.getAttribute('data-product') || 'all';
  if(!products.some(function(p){ return p.id === defaultProduct; })) defaultProduct = 'all';

  var state = { product: defaultProduct, cat: 'all', query: '', view: 'list', currentId: null };
  var toastTimer = null;

  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function escAttr(s){ return esc(s).replace(/'/g,'&#39;'); }
  function productMeta(id){
    for(var i = 0; i < products.length; i++){ if(products[i].id === id) return products[i]; }
    return { id: id, label: id, short: id };
  }
  function catMeta(id){ return categories[id] || { label: '常见问题', ico: '问' }; }
  function itemById(id){
    for(var i = 0; i < data.items.length; i++){ if(data.items[i].id === id) return data.items[i]; }
    return null;
  }
  function catsFor(productId){
    var ids = productCats[productId] || [];
    return ids.filter(function(id){ return !!categories[id]; }).map(function(id){
      return { id: id, label: categories[id].label, ico: categories[id].ico };
    });
  }

  var headerMap = {
    all: ['松果客服中心', '产品选型 · 安装 · 常见问题 · 问题反馈'],
    network: ['松果网络 · 客服中心', '安装 · 连接 · 多机定位 · 授权售后'],
    matrix: ['松果跨设备矩阵 · 客服中心', '安装 · 连接 · 群控 · 自动化 · 问题反馈'],
    chuhai: ['松果云出海 · 客服中心', '订阅导入 · 连接 · 节点测速 · 系统代理 · 问题反馈']
  };

  function updateHeader(){
    var h = headerMap[state.product] || headerMap.all;
    var title = document.getElementById('sgSupportTitle');
    var sub = root.querySelector('.sg-support-brand small');
    if(title) title.textContent = h[0];
    if(sub) sub.textContent = h[1];
  }

  function filteredItems(){
    var q = (state.query || '').trim().toLowerCase();
    var words = q ? q.split(/\s+/) : [];
    if(state.product === 'all' && !words.length){
      var picks = [];
      ['network', 'matrix', 'chuhai'].forEach(function(pid){
        var n = 0;
        data.items.forEach(function(it){
          if(it.product === pid && it.hot && n < 4){ picks.push(it); n++; }
        });
      });
      return picks;
    }
    var list = data.items.filter(function(item){
      if(state.product !== 'all' && item.product !== state.product) return false;
      if(state.cat !== 'all' && item.cat !== state.cat) return false;
      if(!words.length) return true;
      var hay = [
        item.title, item.desc || '', item.note || '',
        catMeta(item.cat).label, productMeta(item.product).label,
        (item.steps || []).join(' ')
      ].join(' ').toLowerCase();
      for(var i = 0; i < words.length; i++){ if(hay.indexOf(words[i]) < 0) return false; }
      return true;
    });
    return list.sort(function(a, b){ return (b.hot ? 1 : 0) - (a.hot ? 1 : 0); });
  }

  function productTabsHtml(){
    return products.map(function(p){
      var active = state.product === p.id;
      return '<button type="button" class="sgf-prod-btn' + (active ? ' active' : '') + '" data-sgf-product="' + escAttr(p.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(p.label) + '</button>';
    }).join('');
  }

  function chipsHtml(){
    var list = catsFor(state.product);
    if(!list.length) return '';
    var html = '<button type="button" class="sgf-chip' + (state.cat === 'all' ? ' active' : '') + '" data-sgf-cat="all" aria-pressed="' + (state.cat === 'all' ? 'true' : 'false') + '">全部</button>';
    list.forEach(function(c){
      var active = state.cat === c.id;
      html += '<button type="button" class="sgf-chip' + (active ? ' active' : '') + '" data-sgf-cat="' + escAttr(c.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(c.label) + '</button>';
    });
    return html;
  }

  function updateProductTabs(){
    var tabs = body.querySelectorAll('#sgFaqProducts .sgf-prod-btn');
    for(var i = 0; i < tabs.length; i++){
      var active = tabs[i].getAttribute('data-sgf-product') === state.product;
      tabs[i].classList.toggle('active', active);
      tabs[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function updateChips(){
    var wrap = document.getElementById('sgFaqChips');
    if(!wrap) return;
    var html = chipsHtml();
    wrap.innerHTML = html;
    wrap.style.display = html ? 'flex' : 'none';
  }

  function itemHtml(item){
    var pm = productMeta(item.product);
    var cm = catMeta(item.cat);
    var kicker = state.product === 'all' ? pm.label + ' · ' + cm.label : cm.label;
    return '<button type="button" class="sgf-item" data-faq-id="' + escAttr(item.id) + '">' +
      '<span class="sgf-item-ico" aria-hidden="true">' + esc(cm.ico) + '</span>' +
      '<span class="sgf-item-main">' +
        '<span class="sgf-item-kicker">' + esc(kicker) + '</span>' +
        '<span class="sgf-item-title">' + esc(item.title) + (item.hot ? '<span class="sgf-hot">热门</span>' : '') + '</span>' +
        '<span class="sgf-item-desc">' + esc(item.desc || '') + '</span>' +
      '</span>' +
      '<svg class="sgf-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' +
    '</button>';
  }

  function updateList(){
    var wrap = document.getElementById('sgFaqList');
    var meta = document.getElementById('sgFaqMeta');
    if(!wrap) return;
    var list = filteredItems();
    var q = (state.query || '').trim();
    if(!list.length){
      wrap.innerHTML = '<div class="sgf-empty"><b>没有找到相关问题</b>换个关键词试试，或直接联系人工客服提交问题反馈。<br><button type="button" data-sgf-reset>清空筛选</button></div>';
      if(meta) meta.textContent = '找到 0 个问题';
      return;
    }
    wrap.innerHTML = list.map(itemHtml).join('');
    if(meta){
      if(state.product === 'all' && !q) meta.textContent = '各产品热门问题 · 共 ' + data.items.length + ' 个问题，选择产品可查看全部';
      else if(q || state.cat !== 'all') meta.textContent = '找到 ' + list.length + ' 个相关问题';
      else meta.textContent = '共 ' + list.length + ' 个常见问题';
    }
  }

  function renderList(){
    state.view = 'list';
    state.currentId = null;
    updateHeader();
    var welcome = state.product === 'all'
      ? '您好，这里是松果自助客服中心。先搜索问题或选择产品；解决不了可直接转人工客服或提交问题反馈。'
      : '这里汇总了「' + productMeta(state.product).label + '」常见问题与排查步骤。先搜索或按分类查看；解决不了可直接转人工或提交问题反馈。';
    body.innerHTML =
      '<div class="sgf-welcome"><span class="sgf-welcome-dot" aria-hidden="true"></span><p>' + esc(welcome) + '</p></div>' +
      '<div class="sgf-search">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.2 4.2"/></svg>' +
        '<input id="sgFaqSearch" type="search" placeholder="搜索问题：安装、连接、授权、反馈…" aria-label="搜索常见问题" autocomplete="off" value="' + escAttr(state.query) + '">' +
      '</div>' +
      '<div class="sgf-products" id="sgFaqProducts" role="group" aria-label="按产品筛选">' + productTabsHtml() + '</div>' +
      '<div class="sgf-chips" id="sgFaqChips"></div>' +
      '<div class="sgf-meta" id="sgFaqMeta"></div>' +
      '<div class="sgf-list" id="sgFaqList"></div>';
    var input = document.getElementById('sgFaqSearch');
    if(input){
      input.addEventListener('input', function(){ state.query = this.value || ''; updateList(); });
    }
    updateChips();
    updateList();
    body.scrollTop = 0;
  }

  function openDetail(id){
    var item = itemById(id);
    if(!item) return;
    state.view = 'detail';
    state.currentId = id;
    var pm = productMeta(item.product);
    var cm = catMeta(item.cat);
    var steps = (item.steps || []).map(function(step){ return '<li>' + esc(step) + '</li>'; }).join('');
    body.innerHTML =
      '<button type="button" class="sgf-back" data-sgf-back>← 返回问题列表</button>' +
      '<div class="sgf-detail-card">' +
        '<span class="sgf-cat-tag">' + esc(pm.label + ' · ' + cm.label) + '</span>' +
        '<h3>' + esc(item.title) + '</h3>' +
        '<ol class="sgf-steps">' + steps + '</ol>' +
        (item.note ? '<div class="sgf-note"><b>提示</b><p>' + esc(item.note) + '</p></div>' : '') +
      '</div>' +
      '<div class="sgf-detail-actions">' +
        '<button type="button" class="sgf-primary" data-sg-support-human>没解决？联系人工客服 / 提交问题反馈 →</button>' +
        '<div class="sgf-detail-sub">' +
          '<button type="button" class="sgf-secondary" data-sgf-copy>复制问题反馈模板</button>' +
          '<button type="button" class="sgf-secondary" data-sgf-back>再看看其他问题</button>' +
        '</div>' +
      '</div>';
    body.scrollTop = 0;
  }

  function currentItem(){ return state.currentId ? itemById(state.currentId) : null; }

  function feedbackTemplate(item){
    if(!item) return '';
    var pm = productMeta(item.product);
    var ver = versions[item.product] || '';
    return [
      '【松果问题反馈】',
      '产品：' + pm.label,
      '软件版本：' + (ver || '（请填写）'),
      '问题：' + item.title,
      '设备与系统（Windows / 手机型号 / 系统版本）：',
      '操作步骤与报错：',
      '已尝试的排查：'
    ].join('\n');
  }

  function showToast(msg){
    var t = document.getElementById('sgfToast');
    if(!t){
      t = document.createElement('div');
      t.id = 'sgfToast';
      t.className = 'sgf-toast';
      t.setAttribute('role', 'status');
      var panel = root.querySelector('.sg-support');
      if(panel) panel.appendChild(t);
    }
    t.textContent = msg;
    t.hidden = false;
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.hidden = true; }, 2600);
  }

  function fallbackCopy(text){
    try{
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      showToast(ok ? '反馈模板已复制，打开在线客服后粘贴发送' : '复制失败，请手动整理问题信息后发给客服');
    }catch(e){
      showToast('复制失败，请手动整理问题信息后发给客服');
    }
  }

  function copyFeedback(){
    var text = feedbackTemplate(currentItem());
    if(!text) return;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){
        showToast('反馈模板已复制，打开在线客服后粘贴发送');
      }, function(){
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  body.addEventListener('click', function(e){
    var reset = e.target.closest('[data-sgf-reset]');
    if(reset){ e.preventDefault(); state.cat = 'all'; state.query = ''; renderList(); return; }

    var prod = e.target.closest('[data-sgf-product]');
    if(prod){
      e.preventDefault();
      state.product = prod.getAttribute('data-sgf-product');
      state.cat = 'all';
      updateHeader();
      if(state.view === 'detail') renderList();
      else { updateProductTabs(); updateChips(); updateList(); body.scrollTop = 0; }
      return;
    }

    var chip = e.target.closest('[data-sgf-cat]');
    if(chip){
      e.preventDefault();
      state.cat = chip.getAttribute('data-sgf-cat');
      updateChips();
      updateList();
      return;
    }

    var back = e.target.closest('[data-sgf-back]');
    if(back){ e.preventDefault(); renderList(); return; }

    var copy = e.target.closest('[data-sgf-copy]');
    if(copy){ e.preventDefault(); copyFeedback(); return; }

    var item = e.target.closest('[data-faq-id]');
    if(item){ e.preventDefault(); openDetail(item.getAttribute('data-faq-id')); return; }
  });

  document.addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('[data-open-chat]')){
      state.product = defaultProduct;
      state.cat = 'all';
      state.query = '';
      state.view = 'list';
      state.currentId = null;
      renderList();
    }
  });

  renderList();
})();
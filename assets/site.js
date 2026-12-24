/* 松果科技官网 · 共享交互（导航、滚动显现、客服中心、下载校验值复制） */
(function(){
  'use strict';

  /* Header shadow on scroll */
  var header = document.getElementById('siteHeader');
  function onScroll(){
    if(!header) return;
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && revealEls.length){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold:.12, rootMargin:'0px 0px -40px 0px'});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* Support center */
  var support = document.getElementById('sgSupportOverlay');
  var lastFocus = null;
  function openSupport(){
    if(!support) return;
    lastFocus = document.activeElement;
    support.classList.add('open');
    support.setAttribute('aria-hidden','false');
    document.documentElement.style.overflow = 'hidden';
    var closeBtn = support.querySelector('.sg-close');
    if(closeBtn) try{ closeBtn.focus({preventScroll:true}); }catch(e){}
  }
  function closeSupport(){
    if(!support) return;
    support.classList.remove('open');
    support.setAttribute('aria-hidden','true');
    if(!document.querySelector('.sgx-overlay.open')) document.documentElement.style.overflow = '';
    if(lastFocus && lastFocus.focus) try{ lastFocus.focus({preventScroll:true}); }catch(e){}
  }

  document.addEventListener('click', function(e){
    var trigger = e.target.closest('[data-open-chat]');
    if(trigger){ e.preventDefault(); openSupport(); return; }
    var human = e.target.closest('[data-sg-support-human]');
    if(human){
      e.preventDefault();
      closeSupport();
      window.sgOpenHumanChat();
      return;
    }
    if(e.target.closest('[data-sg-support-close]')){ e.preventDefault(); closeSupport(); }
  });
  if(support){
    support.addEventListener('click', function(e){ if(e.target === support) closeSupport(); });
  }
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && support && support.classList.contains('open')) closeSupport();
  });

  /* Live Helper Chat widget */
  window.LHC_API = window.LHC_API || {};
  window.LHC_API.args = {
    mode:'widget',
    lhc_base_url:'https://songguo.qd.je/chat/index.php/',
    wheight:520, wwidth:360, pheight:560, pwidth:420,
    department:['1'], lang:'chn/', leaveamessage:true, check_messages:false,
    proactive:false, position:'api', hide_status:true,
    identifier:'songguo-site', domain:'songguo.qd.je'
  };
  (function(){
    try{
      var po = document.createElement('script');
      po.type = 'text/javascript';
      po.setAttribute('crossorigin','anonymous');
      po.async = true;
      var date = new Date();
      po.src = 'https://songguo.qd.je/chat/design/defaulttheme/js/widgetv2/index.js?' + ('' + date.getFullYear() + date.getMonth() + date.getDate());
      var first = document.getElementsByTagName('script')[0];
      if(first && first.parentNode) first.parentNode.insertBefore(po, first);
      else document.head.appendChild(po);
    }catch(e){}
  })();

  var chatTimer = null;
  function chatFrameShowFallback(){
    try{
      var f = document.getElementById('lhc_widget_v2');
      if(f && f.style && f.style.display === 'none'){ f.style.setProperty('display','block','important'); }
      var c = document.getElementById('lhc_container_v2');
      if(c && c.style && c.style.display === 'none'){ c.style.setProperty('display','block','important'); }
    }catch(e){}
  }
  function openHumanChat(){
    if(chatTimer){ clearTimeout(chatTimer); chatTimer = null; }
    var tries = 0;
    function fire(){
      if(window.$_LHC && window.$_LHC.ready){
        try{ window.postMessage('lhc::showWidget::[]', '*'); }catch(e){}
        setTimeout(function(){
          try{ window.postMessage('lhc::showAction::[]', '*'); }catch(e){}
          chatFrameShowFallback();
        }, 80);
        setTimeout(chatFrameShowFallback, 420);
        return;
      }
      if(tries++ < 80) chatTimer = setTimeout(fire, 150);
    }
    fire();
  }
  window.sgOpenHumanChat = openHumanChat;

  /* Copy SHA-256 on click */
  document.addEventListener('click', function(e){
    var code = e.target.closest('.dl-sha code');
    if(!code) return;
    var text = (code.textContent || '').trim();
    if(!text) return;
    var done = function(){
      var old = code.getAttribute('data-copy-tip') || '';
      code.setAttribute('data-copy-tip', '已复制');
      code.classList.add('copied');
      if(!old) code.setAttribute('title','已复制校验值');
      setTimeout(function(){ code.classList.remove('copied'); code.setAttribute('data-copy-tip',''); }, 1400);
    };
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done, function(){});
      }
    }catch(e){}
  });

  /* CDN downloads: fetch as blob so progress + original filename both work; fall back to direct link on any failure */
  var cdnLinks = document.querySelectorAll('a.dl-btn[href*="aka.doubaocdn.com"]:not([data-direct])');
  if(cdnLinks.length && window.XMLHttpRequest && window.Blob && window.URL && URL.createObjectURL){
    Array.prototype.forEach.call(cdnLinks, function(a){
      a.addEventListener('click', function(e){
        e.preventDefault();
        if(a.dataset.busy === '1') return;
        var label = a.querySelector('.dl-label');
        if(!label){ window.location.href = a.href; return; }
        var original = a.getAttribute('data-orig-label') || (label.textContent || '').replace(/^\s+|\s+$/g,'');
        a.setAttribute('data-orig-label', original);
        a.dataset.busy = '1';
        label.textContent = '连接下载节点…';
        var xhr = new XMLHttpRequest();
        xhr.open('GET', a.href, true);
        xhr.responseType = 'blob';
        xhr.timeout = 600000;
        var last = -1;
        xhr.onprogress = function(ev){
          if(ev.lengthComputable && ev.total){
            var pct = Math.min(100, Math.round(ev.loaded * 100 / ev.total));
            if(pct !== last){ last = pct; label.textContent = '下载中 ' + pct + '%'; }
          } else if(ev.loaded){
            label.textContent = '下载中 ' + (ev.loaded / 1048576).toFixed(1) + ' MB';
          }
        };
        function fallback(){
          a.dataset.busy = '';
          label.textContent = original;
          window.location.href = a.href;
        }
        xhr.onload = function(){
          if(xhr.status >= 200 && xhr.status < 300 && xhr.response && xhr.response.size){
            var objUrl = URL.createObjectURL(xhr.response);
            var tmp = document.createElement('a');
            tmp.href = objUrl;
            tmp.download = a.getAttribute('download') || 'download';
            tmp.style.display = 'none';
            document.body.appendChild(tmp);
            tmp.click();
            tmp.remove();
            setTimeout(function(){ URL.revokeObjectURL(objUrl); }, 60000);
            label.textContent = '已开始下载';
            setTimeout(function(){ label.textContent = original; a.dataset.busy = ''; }, 2500);
          } else {
            fallback();
          }
        };
        xhr.onerror = fallback;
        xhr.ontimeout = fallback;
        xhr.send();
      });
    });
  }
})();
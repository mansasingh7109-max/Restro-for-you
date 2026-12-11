/* restro-master-fix.js - V2 - DOUBLE FIX - OLD CODE SAFE */
/* Sirf RESTRO Saved line banayegi, OTP wali dobara nahi banayegi */

(function(){
  if(window.__RESTRO_MASTER_V2__) return;
  window.__RESTRO_MASTER_V2__ = true;

  function wordBadlo(){
    try{
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
      var nodes=[]; var nn;
      while(nn = walker.nextNode()){ nodes.push(nn); }
      nodes.forEach(function(tn){
        if(!tn.nodeValue) return;
        var p = tn.parentNode;
        if(!p || p.tagName==='SCRIPT' || p.tagName==='STYLE' || p.tagName==='INPUT' || p.tagName==='TEXTAREA') return;
        var old = tn.nodeValue;
        var naya = old;
        naya = naya.replace(/Admin dekh lega/g, 'RESTRO FOR YOU dekh lega');
        naya = naya.replace(/Admin Saved/g, 'RESTRO FOR YOU Saved');
        naya = naya.replace(/Admin ne/g, 'RESTRO FOR YOU ne');
        naya = naya.replace(/Admin/g, 'RESTRO FOR YOU');
        naya = naya.replace(/Firebase/g, '');
        naya = naya.replace(/firebase/g, '');
        if(naya !== old) tn.nodeValue = naya;
      });
    }catch(e){}
  }
  setInterval(wordBadlo, 1000);

  function doubleHatao(){
    var cards = document.querySelectorAll('.order-card');
    cards.forEach(function(card){
      var masterBoxes = card.querySelectorAll('.restro-master-saved');
      masterBoxes.forEach(function(mb){
        var innerDivs = mb.querySelectorAll('div');
        innerDivs.forEach(function(idiv){
          var itxt = idiv.innerText||'';
          // Master ke andar OTP wali line ho to usko hata do - kyunki purani wali me pehle se hai
          if(itxt.indexOf('OTP Saved by Customer')!==-1){
            idiv.style.display = 'none';
          }
        });
      });
    });
    wordBadlo();
  }

  function savedLineLagao(){
    if(!window.allOrders) return;
    window.allOrders.forEach(function(order){
      var card = null;
      var cards = document.querySelectorAll('.order-card');
      for(var i=0;i<cards.length;i++){
        if(cards[i].innerText.indexOf(order.id)!==-1){ card=cards[i]; break; }
      }
      if(!card) return;
      if(card.querySelector('.restro-master-saved')) return;
      var lines = '';
      // SIRF RESTRO wali line - OTP wali yahan MAT banao
      if(order.lastStatusBy && order.lastStatus){
        lines += '<div style="background:#e0f2fe;border:1.5px solid #0284c7;border-radius:8px;padding:6px;margin:6px auto;max-width:360px;text-align:center;font-size:11px;font-weight:bold;color:#0c4a6e">✅ Saved by RESTRO FOR YOU — '+order.lastStatus+'<br><span style="color:#0284c7">🕒 '+(order.lastStatusTime||'')+'</span></div>';
      } else if(order.status){
        lines += '<div style="background:#e0f2fe;border:1.5px solid #0284c7;border-radius:8px;padding:6px;margin:6px auto;max-width:360px;text-align:center;font-size:11px;font-weight:bold;color:#0c4a6e">✅ Saved by RESTRO FOR YOU — '+order.status+'</div>';
      }
      if(order.cancelOTPSavedByCustomer){
        lines += '<div style="background:#fee2e2;border:1.5px solid #ef4444;border-radius:8px;padding:6px;margin:6px auto;max-width:360px;text-align:center;font-size:11px;font-weight:bold;color:#991b1b">✅ Cancel OTP Saved by Customer</div>';
      }
      if(lines){
        var div = document.createElement('div');
        div.className = 'restro-master-saved';
        div.innerHTML = lines;
        var header = card.querySelector('.order-header');
        if(header) header.appendChild(div);
        else card.prepend(div);
      }
    });
    doubleHatao();
  }

  function fastLoadLagao(){
    if(typeof window.loadOrdersClean !== 'function') return;
    if(window.loadOrdersClean.__masterFast) return;
    var purana = window.loadOrdersClean;
    var naya = function(){
      var mobile = window.currentCustomerMobile || localStorage.getItem('restro_mobile') || localStorage.getItem('customer_mobile') || '';
      if(!mobile) return purana();
      var db = null;
      try{ if(firebase.apps.length) db = firebase.firestore(); }catch(e){}
      if(!db) return purana();
      var bar = document.getElementById('statusBar');
      if(bar) bar.innerHTML = 'Loading orders for '+mobile+'...';
      var map = {};
      var q1 = db.collection('orders').where('mobile','==',mobile).get().then(function(s){ s.forEach(function(d){ map[d.id]={id:d.id,...d.data()}; }); }).catch(function(){});
      var q2 = db.collection('orders').where('customerMobile','==',mobile).get().then(function(s){ s.forEach(function(d){ map[d.id]={...map[d.id],id:d.id,...d.data()}; }); }).catch(function(){});
      var q3 = db.collection('restro_orders').where('mobile','==',mobile).get().then(function(s){ s.forEach(function(d){ map[d.id]={...map[d.id],id:d.id,...d.data()}; }); }).catch(function(){});
      var q4 = db.collection('restro_orders').where('customerMobile','==',mobile).get().then(function(s){ s.forEach(function(d){ map[d.id]={...map[d.id],id:d.id,...d.data()}; }); }).catch(function(){});
      var q5 = db.collection('customers').doc(String(mobile).slice(-10)).collection('orders').get().then(function(s){ s.forEach(function(d){ map[d.id]={...map[d.id],id:d.id,...d.data()}; }); }).catch(function(){});
      Promise.all([q1,q2,q3,q4,q5]).then(function(){
        var arr = Object.values(map);
        arr = arr.filter(function(o){ var id=String(o.id||o.orderId||'').toUpperCase(); return o.isLocal || id.startsWith('RESTRO'); });
        arr = arr.filter(function(o){ var m=String(o.mobile||o.loginMobile||o.customerMobile||'').slice(-10); return m===String(mobile).slice(-10); });
        arr.sort(function(a,b){ var ta=a.createdAt&&a.createdAt.toMillis?a.createdAt.toMillis():new Date(a.date||0).getTime()||0; var tb=b.createdAt&&b.createdAt.toMillis?b.createdAt.toMillis():new Date(b.date||0).getTime()||0; return tb-ta; });
        arr.forEach(function(o,i){ o._serial=arr.length-i; });
        window.allOrders=arr; window.orderMap=map;
        if(window.showCustomerProfile) window.showCustomerProfile();
        if(window.renderOrders) window.renderOrders(arr);
        if(bar) bar.innerHTML=arr.length+' Orders Found - Mobile: '+mobile;
        setTimeout(savedLineLagao, 300);
        setTimeout(doubleHatao, 500);
      }).catch(function(){ return purana(); });
    };
    naya.__masterFast = true;
    window.loadOrdersClean = naya;
    if(window.loadProductCacheThenOrders){
      window.loadProductCacheThenOrders = function(){ if(window.loadOrdersClean) window.loadOrdersClean(); };
    }
  }

  fastLoadLagao();
  setInterval(function(){ savedLineLagao(); doubleHatao(); }, 2000);
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(function(){ fastLoadLagao(); savedLineLagao(); doubleHatao(); }, 800); });
  setTimeout(function(){ fastLoadLagao(); savedLineLagao(); doubleHatao(); }, 1000);
})();
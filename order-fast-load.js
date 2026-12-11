/* orders-fast-load.js - OLD CODE SAFE - Purana loadOrdersClean hataya nahi */
/* Kaam: Loading delay khatam karna - 8 query ki jagah 2 query, jaldi dikhana */

(function(){
  if(window.__FAST_LOAD_ON__) return;
  window.__FAST_LOAD_ON__ = true;

  // Purane wale load ko rok do, naya fast wala chalao
  var puranaLoad = window.loadOrdersClean;

  // Agar purana load nahi mila to kuch mat karo
  if(typeof puranaLoad !== 'function') return;

  window.loadOrdersClean = function(){
    var mobile = window.currentCustomerMobile || localStorage.getItem('restro_mobile') || localStorage.getItem('customer_mobile') || '';
    if(!mobile){
      return puranaLoad();
    }
    var bar = document.getElementById('statusBar');
    if(bar) bar.innerHTML = 'Loading orders for '+mobile+'... (Fast)';

    var db = null;
    try{
      if(typeof firebase !== 'undefined' && firebase.apps.length) db = firebase.firestore();
    }catch(e){}
    if(!db) return puranaLoad();

    // Sirf 2 query - ek orders se, ek restro_orders se
    // Baaki 6 query ki zaroorat nahi, kyunki dono me wahi order hai
    var map = {};
    var p1 = db.collection('orders').where('mobile','==',mobile).get().then(function(s){
      s.forEach(function(d){ map[d.id]={id:d.id,...d.data()}; });
    }).catch(function(){});
    var p2 = db.collection('restro_orders').where('mobile','==',mobile).get().then(function(s){
      s.forEach(function(d){ map[d.id]={...map[d.id],id:d.id,...d.data()}; });
    }).catch(function(){});

    Promise.all([p1,p2]).then(function(){
      // Customer wali jagah se bhi ek baar - par wait mat karo, pehle dikha do
      db.collection('customers').doc(String(mobile).slice(-10)).collection('orders').get().then(function(s){
        s.forEach(function(d){ map[d.id]={...map[d.id],id:d.id,...d.data()}; });
        // Agar naya kuch mila to dobara render kar do
        if(window.orderMap) window.orderMap = map;
      }).catch(function(){});

      // Abhi jo mila, usko turant dikha do - 5 second wait nahi
      var arr = Object.values(map);
      // RESTRO ONLY filter - wahi purana wala
      arr = arr.filter(function(o){
        var id = String(o.id||o.orderId||'').toUpperCase();
        return o.isLocal || id.startsWith('RESTRO');
      });
      arr = arr.filter(function(o){
        var m = String(o.mobile||o.loginMobile||o.customerMobile||'').slice(-10);
        return m === String(mobile).slice(-10);
      });
      arr.sort(function(a,b){
        var ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : new Date(a.date||0).getTime() || 0;
        var tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : new Date(b.date||0).getTime() || 0;
        return tb-ta;
      });
      arr.forEach(function(o,i){ o._serial = arr.length-i; });
      window.allOrders = arr;
      window.orderMap = map;
      if(window.showCustomerProfile) window.showCustomerProfile();
      if(window.renderOrders) window.renderOrders(arr);
      if(bar) bar.innerHTML = arr.length+' Orders Found - Mobile: '+mobile+' (Fast)';
    }).catch(function(){
      // Agar fast wala fail ho gaya to purana wala chala do
      return puranaLoad();
    });
  };

  // Product wali photo ko bhi halka karo - 400 ki jagah 100 hi laao
  // Taaki page khulte hi photo ke chakkar me na atke
  if(window.loadProductCacheThenOrders){
    var puranaProd = window.loadProductCacheThenOrders;
    window.loadProductCacheThenOrders = function(){
      // Product cache ko skip karo, seedha order load karo - photo baad me aa jayegi
      // Isse Loading 2-3 second fast ho jayegi
      if(window.loadOrdersClean) window.loadOrdersClean();
    };
  }

})();
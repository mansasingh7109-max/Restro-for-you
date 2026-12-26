/* restro-share-clean-link.js - Restro + Santrajet Dono Ke Liye */
/* Main Mobile = Unique Profile, Extra = Sirf Delivery */

/* ========== OLD CODE SAFE - DELETE MAT KARNA ==========
Section 5 purana tha:
window.loadMyAllOrders = async function(){
  sirf loginMobile se dhundta tha
  if(o.type && o.type !== siteType) return;
  isse purane order chhupte the, type SANTRAJET ya khali ho to order nahi dikhta tha
  mobile / customerMobile wale purane order bhi nahi milte the

Button purana tha:
b.innerText = '🔗 Friend Ko Bhejo - Naya Account Link';
b.style.cssText = 'position:fixed;right:12px;bottom:86px;z-index:99999;' +
'padding:12px 16px;font-weight:bold;font-size:13px;' +
Button neeche bada dikhta tha, orders.html me bhi aa jata tha
========== OLD CODE SAFE KHATM ========== */

(function(){
  if(window._shareCleanV3) return; window._shareCleanV3 = true;

  function clean(n){ return String(n||'').replace(/\D/g,'').slice(-10); }
  var p = new URLSearchParams(location.search);

  /* Website pehchano - Restro hai ya Santrajet */
  var isRestro = location.hostname.indexOf('restro') !== -1 ||
                 document.title.toLowerCase().indexOf('restro') !== -1;
  var siteName = isRestro ? 'RESTRO FOR YOU' : 'SANTRAJET MALL';
  var siteType = isRestro ? 'restro' : 'santra';
  var orderPrefix = isRestro ? 'RESTRO' : 'SANTRAJET';
  var siteCollection = isRestro ? 'restro_orders' : 'santra_orders';

  /* UPDATE: db na mile to firebase se lo */
  function getDb(){
    return window.db || (window.firebase && firebase.firestore ? firebase.firestore() : null);
  }

  /* Main unique mobile - yahi profile hai */
  window.getUniqueMobile = function(){
    return clean(localStorage.getItem('uniqueMobile') ||
                 localStorage.getItem('restro_mobile') ||
                 localStorage.getItem('loginMobile') ||
                 localStorage.getItem('customerMobile'));
  };

  /* Login pe main number lock - extra yahan kabhi nahi aayega */
  window.setUniqueMobile = function(mainMobile){
    var m = clean(mainMobile);
    if(m.length !== 10){ alert('Apna 10 digit ka main mobile number dalo'); return ''; }
    localStorage.setItem('uniqueMobile', m);
    localStorage.setItem('restro_mobile', m);
    localStorage.setItem('loginMobile', m);
    localStorage.setItem('customerMobile', m);
    return m;
  };

  /* 1. Fresh link ?new=1 - purana login saaf, naya user apna account banayega */
  if(p.get('new') === '1'){
    ['uniqueMobile','restro_mobile','customerMobile','loginMobile',
     'customerName','restro_name','userMobile','mobile'].forEach(function(k){
      localStorage.removeItem(k);
    });
    history.replaceState({}, '', location.pathname);
  }

  /* 2. Dusre ke mobile wala link - uska order mat dikhao */
  var linkMobile = clean(p.get('mobile'));
  var myMobile = window.getUniqueMobile();
  if(linkMobile && linkMobile !== myMobile){
    alert('Ye kisi aur ke order ka link hai.\nApna account banane ke liye home page khul raha hai.');
    location.replace('index.html?new=1');
    return;
  }

  /* 3. Bina main mobile login ke orders page nahi khulega */
  if(location.pathname.indexOf('orders') !== -1 && !myMobile){
    alert('Pehle apne main mobile number se login karo');
    location.replace('index.html?new=1');
    return;
  }

  /* 4. Order save - main pe profile, extra sirf delivery, teen jagah saved */
  window.saveOrderEverywhere = async function(order){
    var db = getDb();
    if(!db){ alert('Order saved nahi hua, internet check karo'); return null; }
    var main = window.getUniqueMobile() ||
               clean(order.loginMobile || order.customerMobile || order.mobile);
    if(main.length !== 10){ alert('Main mobile number nahi mila, pehle login karo'); return null; }
    var extra = clean(order.deliveryMobile || order.extraMobile || '');
    var orderId = order.id || order.orderId ||
                  (orderPrefix + Date.now() + Math.floor(Math.random()*900+100));
    var data = Object.assign({}, order, {
      id: orderId, orderId: orderId,
      loginMobile: main, customerMobile: main, mobile: main, profileId: main,
      deliveryMobile: extra || main, extraMobile: extra || '',
      extraDeliveryMobile: extra || '',
      type: siteType,
      status: order.status || 'Order Confirmed',
      createdAt: order.createdAt || new Date().toISOString(),
      savedAt: new Date().toLocaleString('en-IN')
    });
    await db.collection('orders').doc(orderId).set(data, {merge:true});
    await db.collection(siteCollection).doc(orderId).set(data, {merge:true});
    await db.collection('customers').doc(main)
            .collection('orders').doc(orderId).set(data, {merge:true});
    return data;
  };

  /* 5. UPDATE: Past Present Future sab order, purana type bhi chalega */
  function belongsToSite(o){
    var t = String(o.type||'').toLowerCase();
    var s = String((o.source||'')+' '+(o.soldBy||'')).toLowerCase();
    var id = String(o.orderId||o.id||'').toUpperCase();
    if(isRestro){
      if(t.indexOf('restro')!==-1) return true;
      if(t.indexOf('santra')!==-1) return false;
      if(s.indexOf('restro')!==-1) return true;
      if(s.indexOf('santra')!==-1) return false;
      if(id.indexOf('RESTRO')===0) return true;
      if(id.indexOf('SANTRA')===0 || id.indexOf('SM')===0) return false;
      return true;
    }else{
      if(t.indexOf('santra')!==-1) return true;
      if(t.indexOf('restro')!==-1) return false;
      if(s.indexOf('santra')!==-1) return true;
      if(s.indexOf('restro')!==-1) return false;
      if(id.indexOf('SANTRA')===0 || id.indexOf('SM')===0) return true;
      if(id.indexOf('RESTRO')===0) return false;
      return true;
    }
  }

  window.loadMyAllOrders = async function(){
    var db = getDb();
    var main = window.getUniqueMobile();
    if(!main || !db) return [];
    var map = {};
    var snaps = await Promise.allSettled([
      db.collection('customers').doc(main).collection('orders').get(),
      db.collection('orders').where('loginMobile','==',main).get(),
      db.collection('orders').where('mobile','==',main).get(),
      db.collection('orders').where('customerMobile','==',main).get(),
      db.collection(siteCollection).where('loginMobile','==',main).get(),
      db.collection(siteCollection).where('mobile','==',main).get(),
      db.collection(siteCollection).where('customerMobile','==',main).get()
    ]);
    snaps.forEach(function(r){
      if(r.status !== 'fulfilled') return;
      r.value.forEach(function(d){
        var o = d.data();
        if(!belongsToSite(o)) return;
        map[d.id] = Object.assign({}, map[d.id]||{}, o, {id:d.id});
      });
    });
    return Object.values(map).sort(function(a,b){
      var ta = new Date(a.createdAt||a.date||0).getTime()||0;
      var tb = new Date(b.createdAt||b.date||0).getTime()||0;
      return tb - ta;
    });
  };

  /* 6. UPDATE: Chota button upar, orders page pe nahi dikhega */
  function addBtn(){
    if(location.pathname.indexOf('orders') !== -1) return;
    if(document.getElementById('shareFreshBtn')) return;
    var b = document.createElement('button');
    b.id = 'shareFreshBtn';
    b.innerText = '🔗 Share ' + (isRestro ? 'Restro For You' : 'Santrajet Mall');
    b.style.cssText = 'position:fixed;right:12px;top:10px;z-index:99999;' +
      'background:#25D366;color:#fff;border:none;border-radius:24px;' +
      'padding:7px 10px;font-weight:bold;font-size:11px;' +
      'box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer';
    b.onclick = function(){
      var cleanLink = location.origin + '/index.html?new=1';
      var msg = siteName + ' - Apna account banao aur order karo:\n' + cleanLink;
      if(navigator.share) navigator.share({title:siteName, text:msg});
      else window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
    };
    document.body.appendChild(b);
  }
  if(document.body) addBtn();
  else document.addEventListener('DOMContentLoaded', addBtn);
})();
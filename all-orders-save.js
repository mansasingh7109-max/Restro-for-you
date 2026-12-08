// all-orders-save.js - ALL ORDERS SAVE - Firebase + Customer ID + Admin
// Kaam: Har order ko 3 jagah save karega
// 1. Firebase main collections - orders + restro_orders + santra_orders + album_orders
// 2. Customer ki apni ID me - customers/{mobile}/orders/{orderId}
// 3. LocalStorage me - usi phone me backup
// Admin wali file ko sirf Firebase se dikhega, isliye ye file sabse important hai

(function(){
  // Agar pehle se ye file lag gayi hai to dobara mat chalao
  if(window.__ALL_ORDERS_SAVE_LOADED__) return;
  window.__ALL_ORDERS_SAVE_LOADED__ = true;

  // --- Firebase DB lene ka kaam ---
  function getDB(){
    try{
      if(window.db && window.db.collection) return window.db;
      if(typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length){
        return firebase.firestore();
      }
      // Agar firebase abhi init nahi hua, to config se init karo
      if(typeof firebase !== 'undefined' && window.MY_FIREBASE_CONFIG){
        firebase.initializeApp(window.MY_FIREBASE_CONFIG);
        return firebase.firestore();
      }
    }catch(e){}
    return null;
  }

  // --- Customer ID nikalna - Mobile hi ID hai ---
  function getCustomerId(order){
    let m = order.mobile || order.loginMobile || order.customerMobile || order.phone || order.customerPhone || '';
    m = String(m || '').replace(/\D/g,'').slice(-10);
    if(m) return m;
    // Agar mobile nahi mila to localStorage se lo
    let lm = localStorage.getItem('restro_mobile') || localStorage.getItem('customer_mobile') || localStorage.getItem('popup_login') || '';
    lm = String(lm).replace(/\D/g,'').slice(-10);
    if(lm) return lm;
    return 'NO_MOBILE';
  }

  // --- Order ka Type pata karna - RESTRO / SANTRA / ALBUM ---
  function getOrderType(order){
    let id = String(order.orderId || order.id || '').toUpperCase();
    if(id.startsWith('ALBUM') || order.albumId || order.isAlbum) return 'ALBUM';
    if(id.startsWith('RESTRO') || order.site === 'restro' || order.shop === 'restro') return 'RESTRO';
    if(id.startsWith('SANTRA') || id.startsWith('SM') || order.site === 'santra') return 'SANTRA';
    return order.orderType || 'RESTRO';
  }

  // --- MAIN FUNCTION - Isko har jagah se call karna hai ---
  // Use: window.saveAllOrder(order)
  // order me kam se kam ye hona chahiye: { orderId, mobile, items, grandTotal, status }
  window.saveAllOrder = async function(order){
    if(!order || typeof order !== 'object'){
      console.log('saveAllOrder - order nahi mila');
      return false;
    }

    // Order ID pakka karo
    let orderId = order.orderId || order.id || ('RESTRO' + Date.now());
    order.orderId = orderId;
    order.id = orderId;

    // Customer ID pakka karo
    let custId = getCustomerId(order);
    order.mobile = order.mobile || order.loginMobile || order.customerMobile || custId;
    order.loginMobile = order.loginMobile || order.mobile;
    order.customerMobile = order.customerMobile || order.mobile;
    order.customerId = custId;

    // Date / Time pakka karo
    if(!order.date) order.date = new Date().toISOString();
    if(!order.dateStr) order.dateStr = new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});
    if(!order.status) order.status = 'Pending';
    order.orderType = getOrderType(order);
    order.savedBy = 'all-orders-save.js';
    order.savedAt = Date.now();

    // 1. LocalStorage me save - Customer ki apni ID me backup
    try{
      localStorage.setItem('lastOrderId', orderId);
      if(order.items || order.cart){
        localStorage.setItem('lastOrderCartBackup', JSON.stringify(order.items || order.cart));
      }
      // Customer ke saare orders ki list bhi save karo
      let key = 'my_orders_' + custId;
      let oldList = [];
      try{ oldList = JSON.parse(localStorage.getItem(key) || '[]'); }catch(e){ oldList = []; }
      // Purana wala same ID ho to hata do, naya wala upar dalo
      oldList = oldList.filter(o => (o.orderId || o.id) !== orderId);
      oldList.unshift(order);
      localStorage.setItem(key, JSON.stringify(oldList.slice(0,50)));
    }catch(e){}

    // 2. Firebase me save - Admin ko yahi dikhega
    let db = getDB();
    if(!db){
      console.log('saveAllOrder - Firebase DB nahi mila, sirf local me save hua');
      return false;
    }

    // Firebase ke liye saaf data banao - undefined hata do
    let clean = JSON.parse(JSON.stringify(order, (k,v)=> v===undefined ? null : v));

    try{
      // A. Main collection - orders - sabse main
      await db.collection('orders').doc(orderId).set(clean, {merge:true});
    }catch(e){ console.log('orders save fail', e); }

    try{
      // B. Restro wali collection
      if(order.orderType === 'RESTRO'){
        await db.collection('restro_orders').doc(orderId).set(clean, {merge:true});
      }
    }catch(e){}

    try{
      // C. Santra wali collection
      if(order.orderType === 'SANTRA'){
        await db.collection('santra_orders').doc(orderId).set(clean, {merge:true});
      }
    }catch(e){}

    try{
      // D. Album wali collection
      if(order.orderType === 'ALBUM'){
        await db.collection('album_orders').doc(orderId).set(clean, {merge:true});
      }
    }catch(e){}

    try{
      // E. Customer ki apni ID me - customers/{mobile}/orders/{orderId}
      // Ye sabse important hai - Customer apni ID se apna order dekhega
      if(custId && custId !== 'NO_MOBILE'){
        await db.collection('customers').doc(custId).collection('orders').doc(orderId).set(clean, {merge:true});
        // Customer ka profile bhi update karo
        await db.collection('customers').doc(custId).set({
          mobile: custId,
          loginMobile: custId,
          name: order.customerName || order.name || '',
          lastOrderId: orderId,
          lastOrderAt: Date.now(),
          updatedAt: Date.now()
        }, {merge:true});
      }
    }catch(e){ console.log('customer id save fail', e); }

    console.log('✅ saveAllOrder DONE - ' + orderId + ' - Customer: ' + custId);
    return true;
  };

  // --- Purane NEW / Local wale orders ko bhi Firebase me bhejo ---
  // Ye kaam orders.html khulte hi apne aap hoga
  window.pushLocalOrdersToFirebase = async function(){
    try{
      let lastId = localStorage.getItem('lastOrderId') || '';
      let lastCart = [];
      try{ lastCart = JSON.parse(localStorage.getItem('lastOrderCartBackup') || '[]'); }catch(e){}
      if(lastId && lastCart.length){
        let oldOrder = {
          orderId: lastId,
          id: lastId,
          items: lastCart,
          cart: lastCart,
          mobile: localStorage.getItem('restro_mobile') || localStorage.getItem('customer_mobile') || '',
          customerName: localStorage.getItem('popup_name') || 'Customer',
          address: localStorage.getItem('popup_fulladdr') || '',
          status: 'Pending',
          isLocal: false
        };
        // Total nikal lo
        let sub = 0;
        lastCart.forEach(it => sub += (parseFloat(it.price)||0) * (parseInt(it.qty)||1));
        oldOrder.subtotal = sub;
        oldOrder.total = sub + 80;
        oldOrder.grandTotal = sub + 80;
        await window.saveAllOrder(oldOrder);
        console.log('✅ Purana NEW order Firebase me bhej diya - ' + lastId);
      }
    }catch(e){}
  };

  // Page khulte hi 1 second baad purana order bhej do
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(function(){ window.pushLocalOrdersToFirebase(); }, 1000);
  });

})();
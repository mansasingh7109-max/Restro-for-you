// order-sync.js - UPDATED V2 - Customer OTP + Admin Status - SAB SYNC
// 1. Galat OTP save nahi hoga - Admin wale OTP se check hoga
// 2. Admin OTP save -> Confirm Ordered by Restro
// 3. Customer sahi OTP -> Order OTP Confirm by Customer
// 4. Admin Status -> Confirmed / Packed / Out / Delivered - dono jagah dikhega

(function(){
  if(window.__ORDER_SYNC_LOADED__) return;
  window.__ORDER_SYNC_LOADED__ = true;

  function getDB(){
    try{
      if(window.db && window.db.collection) return window.db;
      if(typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) return firebase.firestore();
      if(typeof firebase !== 'undefined' && window.MY_FIREBASE_CONFIG){
        firebase.initializeApp(window.MY_FIREBASE_CONFIG);
        return firebase.firestore();
      }
    }catch(e){}
    return null;
  }

  function cleanMobile(m){
    return String(m || '').replace(/\D/g,'').slice(-10);
  }

  function getMobileFromOrder(order){
    let m = cleanMobile(order.mobile || order.loginMobile || order.customerMobile || '');
    if(m) return m;
    let lm = cleanMobile(localStorage.getItem('restro_mobile') || localStorage.getItem('customer_mobile') || '');
    return lm;
  }

  function nowStr(){
    return new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true});
  }

  async function saveToAllPlaces(orderId, upd, orderObj){
    let db = getDB();
    if(!db || !orderId) return false;
    let mobile = getMobileFromOrder(orderObj || {});
    try{ await db.collection('orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    try{ await db.collection('restro_orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    try{ await db.collection('santra_orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    try{ await db.collection('album_orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    try{ await db.collection('order_otps').doc(orderId).set(upd, {merge:true}); }catch(e){}
    try{
      if(mobile){
        await db.collection('customers').doc(mobile).collection('orders').doc(orderId).set(upd, {merge:true});
      }
    }catch(e){}
    return true;
  }

  // Admin ne jo OTP bheja hai, wo lao - order_otps / orders / restro_orders se
  async function getAdminOTP(orderId){
    let db = getDB();
    if(!db) return '';
    // 1. order_otps - sabse pakka - Admin yahi save karta hai
    try{
      let s1 = await db.collection('order_otps').doc(orderId).get();
      if(s1.exists){
        let d = s1.data();
        if(d.adminOTP) return String(d.adminOTP).trim();
        // Agar customer ne abhi tak save nahi kiya hai, to otp hi admin wala hai
        if(!d.otpSavedByCustomer && d.otp) return String(d.otp).trim();
        if(d.adminOTP) return String(d.adminOTP).trim();
      }
    }catch(e){}
    // 2. orders
    try{
      let s2 = await db.collection('orders').doc(orderId).get();
      if(s2.exists){
        let d = s2.data();
        if(d.adminOTP) return String(d.adminOTP).trim();
        if(!d.otpSavedByCustomer && d.otp) return String(d.otp).trim();
      }
    }catch(e){}
    // 3. restro_orders
    try{
      let s3 = await db.collection('restro_orders').doc(orderId).get();
      if(s3.exists){
        let d = s3.data();
        if(d.adminOTP) return String(d.adminOTP).trim();
        if(!d.otpSavedByCustomer && d.otp) return String(d.otp).trim();
      }
    }catch(e){}
    return '';
  }

  // ============ ADMIN SIDE - Admin OTP Save ============
  // Admin jab OTP save karega to ye chalega
  // Admin file me Save OTP button se isko jodna hai
  window.adminSaveOrderOTP = async function(orderId, otp){
    if(!orderId) return alert('Order ID nahi mila');
    otp = String(otp || '').trim();
    if(otp.length !== 6) return alert('6 digit OTP likho');
    let order = {};
    try{
      if(window.allOrders) order = window.allOrders.find(o => (o.id===orderId || o.orderId===orderId)) || {};
      if(!order.id && window.orderMap && window.orderMap[orderId]) order = window.orderMap[orderId];
    }catch(e){}
    let upd = {
      orderId: orderId, id: orderId,
      adminOTP: otp,
      otp: otp,
      adminOtpSaved: true,
      adminOtpSaveTime: nowStr(),
      otpSavedByAdmin: true,
      // Yahi line Admin + Customer dono ko dikhegi
      adminOtpStatus: 'Confirm Ordered by Restro',
      customerMessage: '✅ Confirm Ordered by Restro - Admin ne OTP bheja hai, apna OTP dalo',
      status: 'Confirm Ordered by Restro',
      adminStatus: 'Confirm Ordered by Restro'
    };
    await saveToAllPlaces(orderId, upd, order);
    alert('✅ Admin OTP Saved - Confirm Ordered by Restro\nAb Customer ko orders.html me bhi dikhega');
    try{ if(window.renderTable) window.renderTable(); }catch(e){}
    return true;
  };

  // ============ 1. CUSTOMER SIDE - WhatsApp OTP SAVE - CHECK ke sath ============
  window.saveCustomerOTP = async function(orderId, otp){
    if(!orderId) return alert('Order ID nahi mila');
    otp = String(otp || '').trim();
    if(otp.length !== 6) return alert('6 digit OTP likho');

    // Admin wala OTP lao
    let adminOTP = await getAdminOTP(orderId);

    if(!adminOTP){
      return alert('❌ Admin ne abhi tak OTP bheja hi nahi hai\nPehle Admin se OTP mango, phir dalo. Save nahi hua.');
    }

    // Galat OTP hai to SAVE MAT KARO
    if(otp !== adminOTP){
      alert('❌ Wrong OTP hai! Save nahi hua.\nTumne dala: ' + otp + '\nSahi OTP WhatsApp pe Admin wala dalo.');
      return false;
    }

    // Sahi OTP hai to hi save karo
    let order = {};
    try{ order = (window.allOrders || []).find(o => (o.id===orderId || o.orderId===orderId)) || {}; }catch(e){}
    let upd = {
      orderId: orderId, id: orderId,
      otp: otp, customerOTP: otp,
      adminOTP: adminOTP,
      otpSavedByCustomer: true,
      otpSaveTime: nowStr(),
      verifiedAt: Date.now(),
      otpMatched: true,
      customerOtpStatus: 'Order OTP Confirm by Customer',
      // Yahi line Customer ke orders.html me dikhegi
      customerMessage: '✅ Order OTP Confirm by Customer - OTP sahi hai, Order Confirm ho gaya',
      status: 'Order OTP Confirm by Customer',
      orderConfirmedByCustomer: true
    };
    await saveToAllPlaces(orderId, upd, order);
    alert('✅ Sahi OTP hai - Order OTP Confirm by Customer\nAb Admin ko bhi dikhega');
    try{ if(window.loadOrdersClean) window.loadOrdersClean(); }catch(e){}
    return true;
  };

  

  
   // ============ ADMIN SIDE - Admin Cancel OTP Save ============
  // Admin jab Cancel OTP save karega to ye chalega
  window.adminSaveCancelOTP = async function(orderId, otp){
    if(!orderId) return alert('Order ID nahi mila');
    otp = String(otp || '').trim();
    if(otp.length !== 6) return alert('6 digit Cancel OTP likho');
    let order = {};
    try{
      if(window.allOrders) order = window.allOrders.find(o => (o.id===orderId || o.orderId===orderId)) || {};
      if(!order.id && window.orderMap && window.orderMap[orderId]) order = window.orderMap[orderId];
    }catch(e){}
    let upd = {
      orderId: orderId, id: orderId,
      adminCancelOTP: otp,
      cancelOTP: otp,
      adminCancelOtpSaved: true,
      adminCancelOtpSaveTime: nowStr(),
      cancelOTPSavedByAdmin: true,
      // Yahi line Admin + Customer dono ko dikhegi
      adminCancelOtpStatus: 'Cancel Confirm by Restro',
      customerMessage: '❌ Cancel Confirm by Restro - Admin ne Cancel OTP bheja hai, apna Cancel OTP dalo',
      status: 'Cancel Confirm by Restro',
      adminStatus: 'Cancel Confirm by Restro',
      cancelRequest: true
    };
    await saveToAllPlaces(orderId, upd, order);
    alert('✅ Admin Cancel OTP Saved - Cancel Confirm by Restro\nAb Customer ko bhi dikhega');
    try{ if(window.renderTable) window.renderTable(); }catch(e){}
    return true;
  };

  // Admin se Cancel OTP lao - check karne ke liye
  async function getAdminCancelOTP(orderId){
    let db = getDB();
    if(!db) return '';
    try{
      let s1 = await db.collection('order_otps').doc(orderId).get();
      if(s1.exists){
        let d = s1.data();
        if(d.adminCancelOTP) return String(d.adminCancelOTP).trim();
        if(!d.cancelOTPSavedByCustomer && d.cancelOTP) return String(d.cancelOTP).trim();
      }
    }catch(e){}
    try{
      let s2 = await db.collection('orders').doc(orderId).get();
      if(s2.exists){
        let d = s2.data();
        if(d.adminCancelOTP) return String(d.adminCancelOTP).trim();
        if(!d.cancelOTPSavedByCustomer && d.cancelOTP) return String(d.cancelOTP).trim();
      }
    }catch(e){}
    try{
      let s3 = await db.collection('restro_orders').doc(orderId).get();
      if(s3.exists){
        let d = s3.data();
        if(d.adminCancelOTP) return String(d.adminCancelOTP).trim();
        if(!d.cancelOTPSavedByCustomer && d.cancelOTP) return String(d.cancelOTP).trim();
      }
    }catch(e){}
    return '';
  }

  // ============ CUSTOMER SIDE - Cancel OTP SAVE - CHECK ke sath ============
  window.saveCustomerCancelOTP = async function(orderId, otp){
    if(!orderId) return alert('Order ID nahi mila');
    otp = String(otp || '').trim();
    if(otp.length !== 6) return alert('6 digit Cancel OTP likho');

    // Admin wala Cancel OTP lao
    let adminCancelOTP = await getAdminCancelOTP(orderId);

    if(!adminCancelOTP){
      return alert('❌ Admin ne abhi tak Cancel OTP bheja hi nahi hai\nPehle Admin se Cancel OTP mango, phir dalo. Save nahi hua.');
    }

    // Galat hai to SAVE MAT KARO
    if(otp !== adminCancelOTP){
      alert('❌ Wrong Cancel OTP hai! Save nahi hua.\nTumne dala: ' + otp + '\nSahi Cancel OTP WhatsApp pe Admin wala dalo.');
      return false;
    }

    // Sahi hai to hi save karo
    let order = {};
    try{ order = (window.allOrders || []).find(o => (o.id===orderId || o.orderId===orderId)) || {}; }catch(e){}
    let upd = {
      orderId: orderId, id: orderId,
      cancelOTP: otp,
      adminCancelOTP: adminCancelOTP,
      cancelOTPSavedByCustomer: true,
      cancelOTPSaveTime: nowStr(),
      cancelOtpMatched: true,
      customerCancelOtpStatus: 'Cancel OTP Confirm by Customer',
      // Yahi line Customer ke orders.html me dikhegi
      customerMessage: '✅ Cancel OTP Confirm by Customer - Cancel OTP sahi hai, Order Cancel ho jayega',
      status: 'Cancel OTP Confirm by Customer',
      cancelConfirmedByCustomer: true
    };
    await saveToAllPlaces(orderId, upd, order);
    alert('✅ Sahi Cancel OTP hai - Cancel OTP Confirm by Customer\nAb Admin ko bhi dikhega');
    try{ if(window.loadOrdersClean) window.loadOrdersClean(); }catch(e){}
    return true;
  }; 
    

  

  
  // ============ 2. ADMIN SIDE - Status Update ============
  window.adminUpdateOrder = async function(orderId, newStatus, extraNote){
    if(!orderId) return alert('Order ID nahi mila');
    if(!newStatus) return alert('Status chuno');
    let order = {};
    try{
      if(window.allOrders) order = window.allOrders.find(o => (o.id===orderId || o.orderId===orderId)) || {};
      if(!order.id && window.orderMap && window.orderMap[orderId]) order = window.orderMap[orderId];
    }catch(e){}

    let upd = {
      orderId: orderId, id: orderId,
      status: newStatus,
      adminStatus: newStatus,
      adminUpdatedAt: Date.now(),
      adminUpdateTime: nowStr(),
      lastUpdate: nowStr(),
      lastUpdateBy: 'Admin'
    };
    if(newStatus === 'Confirmed'){
      upd.customerMessage = '✅ Order Confirm ho gaya hai - Confirm Ordered by Restro';
      upd.orderConfirmed = true;
      upd.confirmTime = nowStr();
    }
    if(newStatus === 'Packed'){
      upd.customerMessage = '📦 Order Packed ho gaya hai - Packing ho rahi hai';
      upd.packedTime = nowStr();
    }
    if(newStatus === 'Out for Delivery' || newStatus === 'Shipped'){
      upd.customerMessage = '🚚 Order Out for Delivery hai - Raste me hai';
      upd.shippedTime = nowStr();
    }
    if(newStatus === 'Delivered'){
      upd.customerMessage = '✅ Order Delivered ho gaya hai - Thank You';
      upd.deliveredTime = nowStr();
    }
    if(newStatus === 'Cancelled'){
      upd.customerMessage = '❌ Order Cancelled ho gaya hai';
      upd.cancelTime = nowStr();
    }
    if(extraNote) upd.adminNote = extraNote;

    await saveToAllPlaces(orderId, upd, order);
    alert('✅ Admin Update Saved - ' + newStatus + '\nAb Customer ko orders.html me bhi dikhega');
    try{ if(window.loadAdminOrders) window.loadAdminOrders(); }catch(e){}
    try{ if(window.renderTable) window.renderTable(); }catch(e){}
    return true;
  };

  window.adminConfirmOrder = function(id){ return window.adminUpdateOrder(id, 'Confirmed'); };
  window.adminPackedOrder = function(id){ return window.adminUpdateOrder(id, 'Packed'); };
  window.adminShipOrder = function(id){ return window.adminUpdateOrder(id, 'Out for Delivery'); };
  window.adminDeliveredOrder = function(id){ return window.adminUpdateOrder(id, 'Delivered'); };

})();
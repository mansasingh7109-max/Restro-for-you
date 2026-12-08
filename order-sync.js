// order-sync.js - SEPARATE FILE - Customer OTP + Admin Status - SAB SYNC
// Kaam:
// Customer OTP save -> orders + restro_orders + santra_orders + album_orders + customers/{mobile}/orders
// Admin Status update -> wahi 5 jagah update
// Isliye Customer ko orders.html me dikhega aur Admin ko admin.html me dikhega - dono same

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

  // Sab collection me ek sath save karne wala main function
  async function saveToAllPlaces(orderId, upd, orderObj){
    let db = getDB();
    if(!db || !orderId) return false;
    let mobile = getMobileFromOrder(orderObj || {});
    // 1. orders - main
    try{ await db.collection('orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    // 2. restro_orders
    try{ await db.collection('restro_orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    // 3. santra_orders
    try{ await db.collection('santra_orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    // 4. album_orders
    try{ await db.collection('album_orders').doc(orderId).set(upd, {merge:true}); }catch(e){}
    // 5. Customer ki apni ID me - customers/{mobile}/orders/{orderId} - SABSE IMPORTANT
    try{
      if(mobile){
        await db.collection('customers').doc(mobile).collection('orders').doc(orderId).set(upd, {merge:true});
      }
    }catch(e){}
    return true;
  }

  // ============ 1. CUSTOMER SIDE - WhatsApp OTP SAVE ============
  // orders.html se call hoga: saveCustomerOTP(orderId, otp)
  window.saveCustomerOTP = async function(orderId, otp){
    if(!orderId) return alert('Order ID nahi mila');
    if(!otp || String(otp).trim().length !== 6) return alert('6 digit OTP likho');
    otp = String(otp).trim();
    let order = {};
    try{ order = (window.allOrders || []).find(o => (o.id===orderId || o.orderId===orderId)) || {}; }catch(e){}
    let upd = {
      orderId: orderId, id: orderId,
      otp: otp, customerOTP: otp,
      otpSavedByCustomer: true,
      otpSaveTime: nowStr(),
      verifiedAt: Date.now(),
      customerOtpStatus: 'OTP SAVED',
      // Customer ne OTP save kiya, ab Admin ko pata chalega order confirm karne ke liye
      customerMessage: 'Customer ne WhatsApp OTP save kar diya hai - Order Confirm karo'
    };
    await saveToAllPlaces(orderId, upd, order);
    alert('✅ WhatsApp Order OTP Saved\nAb Admin ko bhi dikhega - Customer ne OTP save kiya hai');
    try{ if(window.loadOrdersClean) window.loadOrdersClean(); }catch(e){}
    return true;
  };

  // Customer Cancel OTP
  window.saveCustomerCancelOTP = async function(orderId, otp){
    if(!orderId) return alert('Order ID nahi mila');
    if(!otp || String(otp).trim().length !== 6) return alert('6 digit Cancel OTP likho');
    otp = String(otp).trim();
    let order = {};
    try{ order = (window.allOrders || []).find(o => (o.id===orderId || o.orderId===orderId)) || {}; }catch(e){}
    let upd = {
      orderId: orderId, id: orderId,
      cancelOTP: otp,
      cancelOTPSavedByCustomer: true,
      cancelOTPSaveTime: nowStr(),
      customerCancelOtpStatus: 'CANCEL OTP SAVED'
    };
    await saveToAllPlaces(orderId, upd, order);
    alert('✅ WhatsApp Cancel OTP Saved');
    try{ if(window.loadOrdersClean) window.loadOrdersClean(); }catch(e){}
    return true;
  };

  // ============ 2. ADMIN SIDE - Status Update ============
  // admin.html se call hoga: adminUpdateOrder(orderId, 'Confirmed')
  // Status: Pending, Confirmed, Packed, Out for Delivery, Shipped, Delivered, Cancelled
  window.adminUpdateOrder = async function(orderId, newStatus, extraNote){
    if(!orderId) return alert('Order ID nahi mila');
    if(!newStatus) return alert('Status chuno');
    let order = {};
    try{
      // Admin wali file me allOrders ya orderMap ho sakta hai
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
    // Status ke hisab se customer ko dikhne wala message
    if(newStatus === 'Confirmed'){
      upd.customerMessage = '✅ Order Confirm ho gaya hai - OTP Saved';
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
    try{ if(window.loadOrdersClean) window.loadOrdersClean(); }catch(e){}
    return true;
  };

  // Admin ke liye shortcut buttons ke liye
  window.adminConfirmOrder = function(id){ return window.adminUpdateOrder(id, 'Confirmed'); };
  window.adminPackedOrder = function(id){ return window.adminUpdateOrder(id, 'Packed'); };
  window.adminShipOrder = function(id){ return window.adminUpdateOrder(id, 'Out for Delivery'); };
  window.adminDeliveredOrder = function(id){ return window.adminUpdateOrder(id, 'Delivered'); };

})();
// all-orders-catch.js - Past Present Future - Sab Order Pakdega
// Isko admin wali file me sabse neeche jodna hai

async function loadOrdersCatchAll(){
  let tbody = document.getElementById('tbody');
  if(tbody) tbody.innerHTML = '<tr><td colspan=10 style="text-align:center;padding:20px">Loading ALL Orders - Past Present Future - No Limit...</td></tr>';
  await ensureAuth();
  try{
    let orderMap = {};
    function addDoc(id, data){
      if(!id) return;
      let old = orderMap[id] || {};
      // Purana data mat udao, naya data uske upar jodo
      orderMap[id] = {...old, ...data, id: id};
    }
    async function addCollection(name){
      try{
        let snap = await db.collection(name).get(); // No limit, No orderBy
        snap.forEach(d=> addDoc(d.id, d.data()));
      }catch(e){ console.log('Miss Collection: '+name, e.message); }
    }
    // Sab collections se uthao - ek bhi mat chhodo
    await addCollection('orders');
    await addCollection('restro_orders');
    await addCollection('album_orders');
await addCollection('albumOrders');
await addCollection('photo_orders');
    await addCollection('customerOrders');
    await addCollection('adminOrders');
    await addCollection('customer_orders');
    await addCollection('allOrders');

    // Realtime wale bhi
    try{
      let rt = await firebase.database().ref('orders').once('value');
      if(rt.exists()){
        Object.values(rt.val()).forEach(v=>{
          if(v && v.orderId) addDoc(v.orderId, v);
        });
      }
    }catch(e){}
    try{
      let rt2 = await firebase.database().ref('restro_orders').once('value');
      if(rt2.exists()){
        Object.values(rt2.val()).forEach(v=>{
          if(v && v.orderId) addDoc(v.orderId, v);
        });
      }
    }catch(e){}

    try{
  let rtAlbum = await firebase.database().ref('album_orders').once('value');
  if(rtAlbum.exists()){
    Object.values(rtAlbum.val()).forEach(v=>{
      if(v && (v.orderId || v.albumId)) addDoc(v.orderId || v.albumId, v);
    });
  }
}catch(e){}
    
    // OTP map bhi sab se
    try{
      let otps = await db.collection('order_otps').get();
      otpMap = {};
      otps.forEach(d=> otpMap[d.id] = d.data());
    }catch(e){}

    allOrders = Object.values(orderMap);
    // Date se sort - jisme date nahi hai wo neeche chala jayega, gayab nahi hoga
    allOrders.sort((a,b)=>{
      let da = a.createdAt?.toMillis?.() || new Date(a.date||a.createdAt||0).getTime() || 0;
      let db2 = b.createdAt?.toMillis?.() || new Date(b.date||b.createdAt||0).getTime() || 0;
      return db2 - da;
    });

    // Count update
    let restroCount = allOrders.filter(o=> window.isRestroOrder ? window.isRestroOrder(o) : String(o.id).startsWith('RESTRO')).length;
    if(document.getElementById('countAll')) document.getElementById('countAll').innerText = allOrders.length;
    if(document.getElementById('countRestro')) document.getElementById('countRestro').innerText = restroCount;
    if(document.getElementById('countSantra')) document.getElementById('countSantra').innerText = allOrders.length - restroCount;

    renderTable();
    console.log('✅ ALL ORDERS CATCHED: ' + allOrders.length);
  }catch(e){
    if(tbody) tbody.innerHTML = '<tr><td colspan=10 style="color:red">Error Catch All: '+e.message+'</td></tr>';
  }
}

// Purane loadOrders ko naye wale se badal do - bina purana code delete kiye
window.loadOrders = loadOrdersCatchAll;
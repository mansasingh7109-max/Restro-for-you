// share.js - RESTRO FOR YOU - OLD CODE SAVE WITH UPDATE - DNA SAFE
/* ========== OLD CODE SAFE - DELETE MAT KARNA ==========
var BASE_URL="https://santramarketshoppingmall.web.app";
delivery 80 tha, santra ka base url tha
type:"RESTRO" bada tha, isliye order page me order chhupta tha
Order sirf orders + restro_orders me saved tha
customers/mobile/orders me saved nahi tha
uniqueMobile set nahi hota tha
========== OLD CODE SAFE KHATM ========== */

// UPDATE: Restro ka apna link
var BASE_URL="https://restroforyou.web.app";var DELIVERY_CHARGE=150;

function openSharePopupForce(){var o=document.getElementById("shareAddrPopupOverlay");if(o){o.style.display="flex";o.style.zIndex="9999999";return;}var d=document.createElement("div");d.id="shareAddrPopupOverlay";d.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:9999999;display:flex;align-items:center;justify-content:center;padding:12px;";var s={};try{s=JSON.parse(localStorage.getItem("restro_customer")||"{}");}catch(e){}d.innerHTML='<div style="background:#fff;border-radius:12px;padding:16px;max-width:400px;width:100%;"><h3>📍 Delivery Address</h3><input id="sp_name" placeholder="Name *" value="'+(s.name||"")+'" style="width:100%;padding:10px;margin:5px 0;border:1px solid #ddd;border-radius:8px;"><input id="sp_mobile" placeholder="Mobile *" value="'+(s.mobile||s.loginMobile||"")+'" style="width:100%;padding:10px;margin:5px 0;border:1px solid #ddd;border-radius:8px;"><input id="sp_extra" placeholder="Extra Mobile" value="'+(s.extra||s.deliveryMobile||"")+'" style="width:100%;padding:10px;margin:5px 0;border:1px solid #ddd;border-radius:8px;"><textarea id="sp_addr" placeholder="Full Address *" style="width:100%;padding:10px;margin:5px 0;border:1px solid #ddd;border-radius:8px;">'+(s.address||"")+'</textarea><div style="display:flex;gap:6px;"><input id="sp_city" placeholder="City" value="'+(s.city||"JODHPUR")+'" style="flex:1;padding:10px;margin:5px 0;border:1px solid #ddd;border-radius:8px;"><input id="sp_pin" placeholder="Pincode" value="'+(s.pincode||"")+'" style="flex:1;padding:10px;margin:5px 0;border:1px solid #ddd;border-radius:8px;"></div><div style="display:flex;gap:8px;margin-top:10px;"><button onclick="saveSharePopupAndSendWhatsAppForce()" style="flex:2;background:#25D366;color:#fff;border:none;padding:12px;border-radius:8px;font-weight:bold;cursor:pointer;">📲 Send Order</button><button onclick="document.getElementById(\'shareAddrPopupOverlay\').style.display=\'none\'" style="flex:1;background:#999;color:#fff;border:none;padding:12px;border-radius:8px;cursor:pointer;">Cancel</button></div></div>';document.body.appendChild(d);}

function saveSharePopupAndSendWhatsAppForce(){var g=function(id){var e=document.getElementById(id);return e?e.value.trim():"";};var name=g("sp_name"),mobile=g("sp_mobile"),extra=g("sp_extra"),addr=g("sp_addr"),city=g("sp_city"),pin=g("sp_pin");if(name.length<2){alert("Naam likho");return;}if(mobile.length<10){alert("Mobile sahi likho");return;}if(addr.length<5){alert("Address likho");return;}try{var oldCust={};try{oldCust=JSON.parse(localStorage.getItem("restro_customer")||"{}");}catch(e){}localStorage.setItem("restro_customer",JSON.stringify(Object.assign(oldCust,{name:name,mobile:mobile,loginMobile:mobile,extra:extra,deliveryMobile:extra||mobile,address:addr,city:city,pincode:pin})));}catch(e){}document.getElementById("shareAddrPopupOverlay").style.display="none";shareCartDirectForce(name,mobile,extra,addr,city,pin);}

/* UPDATE START: Pehle Firebase me Saved, phir WhatsApp */
function shareRestroDb(){try{if(!window.firebase||!firebase.firestore)return null;if(!firebase.apps.length){firebase.initializeApp({apiKey:"AIzaSyApXIGoX071cYEvGbfhBF69DB9Kv5YlSMA",authDomain:"santramarketshoppingmall.firebaseapp.com",databaseURL:"https://santramarketshoppingmall-default-rtdb.firebaseio.com",projectId:"santramarketshoppingmall",storageBucket:"santramarketshoppingmall.firebasestorage.app",messagingSenderId:"398490252924",appId:"1:398490252924:web:232bf04b7c11d0c13b7bf9"});}return firebase.firestore();}catch(e){return null;}}

async function shareCartDirectForce(name,mobile,extra,addr,city,pin){try{var cart=[];
var keys=["restroCart_v2","restro_cart","santraMallCart","santra_cart"];for(var k=0;k<keys.length;k++){try{var c=JSON.parse(localStorage.getItem(keys[k])||"[]");if(c&&c.length){cart=c;break;}}catch(e){}}
if(!cart.length){alert("Cart khali hai");return;}

/* UPDATE: Main mobile unique profile, extra sirf delivery */
mobile=String(mobile||"").replace(/\D/g,"").slice(-10);
extra=String(extra||"").replace(/\D/g,"").slice(-10);
if(mobile.length!==10){alert("Apna 10 digit ka main mobile number dalo");return;}
try{localStorage.setItem("uniqueMobile",mobile);localStorage.setItem("restro_mobile",mobile);localStorage.setItem("loginMobile",mobile);localStorage.setItem("customerMobile",mobile);}catch(e){}

var orderId="RESTRO"+Date.now();var subtotal=0,items_text="";cart.forEach(function(it,i){var qty=parseInt(it.qty||1),price=parseFloat(it.price||0);subtotal+=qty*price;items_text+="• "+(it.name||"Item")+" x "+qty+" = ₹"+(qty*price)+"\n";var _pid=(it.id||it.code||"");if(_pid){items_text+="Code:"+_pid+"\n";items_text+="View:"+BASE_URL+"/product?id="+_pid+"\n";}});
var delivery=subtotal>=500?0:80;var grand=subtotal+delivery;
var finalAddress=addr+", "+city+" - "+pin;var email="";try{email=(JSON.parse(localStorage.getItem("restro_customer")||"{}").email)||localStorage.getItem("restro_email")||"";}catch(e){}

/* UPDATE: type chhota restro, profileId main mobile */
var orderData={id:orderId,orderId:orderId,customerName:name,name:name,customerMobile:mobile,mobile:mobile,loginMobile:mobile,profileId:mobile,deliveryMobile:extra||mobile,extraMobile:extra||"",extraDeliveryMobile:extra||"",email:email,address:finalAddress,fullAddress:finalAddress,city:city,pincode:pin,items:cart,cart:cart,subtotal:subtotal,deliveryCharge:delivery,delivery:delivery,total:grand,grandTotal:grand,paymentMethod:"Cash on Delivery",status:"Pending",type:"restro",source:"RESTRO FOR YOU",date:new Date().toISOString(),createdAt:new Date().toISOString(),savedAt:new Date().toLocaleString("en-IN")};

/* UPDATE: Teen jagah saved - Admin + Firebase + Customer profile */
var db=shareRestroDb();
if(!db){alert("Order saved nahi hua, internet check karke dobara try karo");return;}
await db.collection("orders").doc(orderId).set(orderData,{merge:true});
await db.collection("restro_orders").doc(orderId).set(orderData,{merge:true});
await db.collection("customers").doc(mobile).collection("orders").doc(orderId).set(orderData,{merge:true});
/* UPDATE END */

var msg="Restro For You\n"+BASE_URL+"\n\n"+"*RESTRO FOR YOU - NEW ORDER*\n"+"Order ID: "+orderId+"\n"+"Date: "+new Date().toLocaleString("en-IN")+"\n"+"Name: "+name+"\n"+"Mobile: "+mobile+"\n"+"Extra: "+(extra||mobile)+"\n"+(email?"Email: "+email+"\n":"")+"Address: "+addr+", "+city+" - "+pin+"\n\n"+"Items:\n"+items_text+"\n"+"Subtotal: ₹"+subtotal+"\n"+"Delivery: "+(delivery===0?"FREE":"₹"+delivery)+"\n"+"Grand Total: ₹"+grand+"\n";msg+="\nVerify: "+BASE_URL+"/share-otp-verify?mobile="+encodeURIComponent(mobile)+"&orderId="+orderId+"\n";msg+="Orders: "+BASE_URL+"/orders?mobile="+encodeURIComponent(mobile)+"\n";try{localStorage.setItem("lastOrderId",orderId);}catch(e){}
var a=document.createElement("a");a.href="https://wa.me/918769171078?text="+encodeURIComponent(msg);a.target="_blank";document.body.appendChild(a);a.click();a.remove();
try{localStorage.setItem("santraMallCart","[]");localStorage.setItem("restro_cart","[]");localStorage.setItem("restroCart_v2","[]");localStorage.setItem("santra_cart","[]");}catch(e){}setTimeout(function(){window.location.href=BASE_URL+"/orders?mobile="+encodeURIComponent(mobile);},800);}catch(e){alert("Error: "+e.message);}}

function shareCart(){openSharePopupForce();}
setTimeout(function(){try{document.querySelectorAll("button").forEach(function(b){if((b.innerText||"").toLowerCase().indexOf("send order")>=0){b.onclick=function(e){e.preventDefault();shareCart();};}});}catch(e){}},1000);
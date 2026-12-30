const foods = [
  {id:"margherita",name:"Classic Margherita",category:"Pizza",price:349,rating:4.9,description:"San Marzano tomato, creamy mozzarella & fresh basil.",tag:"BESTSELLER",image:"https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"truffle-pizza",name:"Wild Truffle Pizza",category:"Pizza",price:499,rating:4.8,description:"Mushroom, truffle oil & a little parmesan magic.",tag:"CHEF'S PICK",image:"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"smash-burger",name:"The Big Smash",category:"Burger",price:329,rating:4.9,description:"Double smashed patty, aged cheddar & house sauce.",tag:"FAN FAVORITE",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80",vegetarian:false},
  {id:"veggie-burger",name:"Crispy Veggie Burger",category:"Burger",price:249,rating:4.7,description:"Crispy potato patty, crunchy slaw & mint mayo.",tag:"VEG PICK",image:"https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"dum-biryani",name:"Hyderabadi Dum Biryani",category:"Biryani",price:389,rating:4.9,description:"Slow-cooked basmati, saffron & our secret spice blend.",tag:"MUST TRY",image:"https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=700&q=80",vegetarian:false},
  {id:"paneer-biryani",name:"Paneer Tikka Biryani",category:"Biryani",price:329,rating:4.7,description:"Smoky paneer tikka tucked into aromatic basmati rice.",tag:"VEG PICK",image:"https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"masala-dosa",name:"Mysore Masala Dosa",category:"South Indian",price:199,rating:4.8,description:"Golden, crisp dosa with spiced potato & coconut chutney.",tag:"CRISPY & GOLDEN",image:"https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"hakka-noodles",name:"Street-Style Hakka",category:"Chinese",price:269,rating:4.6,description:"Wok-tossed noodles, crunchy veggies & a kick of chilli.",tag:"WOK-TOSSED",image:"https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"chocolate-cake",name:"Chocolate Lava Cake",category:"Desserts",price:179,rating:4.9,description:"Warm, gooey chocolate centre. Need we say more?",tag:"SWEET SPOT",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"mango-lassi",name:"Mango Lassi",category:"Beverages",price:129,rating:4.8,description:"Alphonso mango, creamy yogurt & a pinch of cardamom.",tag:"SEASONAL",image:"https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"chilli-paneer",name:"Chilli Paneer",category:"Chinese",price:289,rating:4.7,description:"Crispy paneer tossed in a tangy, fiery Indo-Chinese sauce.",tag:"SPICY FAVORITE",image:"https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=80",vegetarian:true},
  {id:"gulab-jamun",name:"Gulab Jamun (2 pcs)",category:"Desserts",price:99,rating:4.8,description:"Soft, syrup-soaked dumplings with a hint of rose.",tag:"CLASSIC",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80",vegetarian:true}
];
const categories = [
  {name:"All",emoji:"✨"},{name:"Pizza",emoji:"🍕"},{name:"Burger",emoji:"🍔"},{name:"Biryani",emoji:"🍛"},
  {name:"South Indian",emoji:"🥞"},{name:"Chinese",emoji:"🥡"},{name:"Desserts",emoji:"🍰"},{name:"Beverages",emoji:"🥤"}
];
const CART_KEY = "foodiehub-cart-v1";
const ORDER_KEY = "foodiehub-order-v1";
let cart = loadCart();
let activeCategory = "All";
let activeCoupon = "";
let toastTimer;
let orderTimer;

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const formatPrice = amount => `₹${Math.round(amount).toLocaleString("en-IN")}`;
function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(item => foods.some(food => food.id === item.id) && Number.isInteger(item.quantity) && item.quantity > 0)
      .map(item => ({id:item.id,quantity:Math.min(item.quantity,99)}));
  } catch (error) {
    console.warn("Could not load saved cart.", error);
    return [];
  }
}
function persistCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
  catch (error) { console.warn("Could not save cart.", error); }
}
function renderCategories() {
  $("#category-list").innerHTML = categories.map(category => {
    const count = category.name === "All" ? foods.length : foods.filter(food => food.category === category.name).length;
    return `<button class="category-card ${activeCategory===category.name?"selected":""}" data-category="${category.name}" aria-pressed="${activeCategory===category.name}"><span class="category-emoji">${category.emoji}</span><strong>${category.name==="All"?"Everything":category.name}</strong><small>${count} delicious picks</small></button>`;
  }).join("");
  $("#filter-pills").innerHTML = categories.map(category => `<button class="filter-pill ${activeCategory===category.name?"active":""}" data-category="${category.name}" aria-pressed="${activeCategory===category.name}">${category.name==="All"?"All dishes":category.name}</button>`).join("");
}
function renderMenu() {
  const query = $("#food-search").value.trim().toLowerCase();
  const results = foods.filter(food => (activeCategory==="All" || food.category===activeCategory) &&
    (!query || `${food.name} ${food.category} ${food.description}`.toLowerCase().includes(query)));
  $("#food-grid").innerHTML = results.map(food => `<article class="food-card"><div class="food-photo"><img src="${food.image}" alt="${food.name}" loading="lazy"><span class="food-tag ${food.vegetarian?"green":""}">${food.vegetarian?'<i class="fa-solid fa-leaf"></i> ':''}${food.tag}</span></div><div class="food-info"><div class="food-title-line"><h3>${food.name}</h3><span class="food-rating"><i class="fa-solid fa-star"></i><span>${food.rating}</span></span></div><p class="food-desc">${food.description}</p><div class="food-bottom"><span class="food-price">${formatPrice(food.price)} <small>/ serving</small></span><button class="add-button" data-add="${food.id}" aria-label="Add ${food.name} to cart"><i class="fa-solid fa-plus"></i></button></div></div></article>`).join("");
  $("#results-count").textContent = `${results.length} ${results.length===1?"dish":"dishes"}`;
  $("#food-grid").classList.toggle("hidden", results.length===0);
  $("#menu-empty").classList.toggle("hidden", results.length!==0);
  renderCategories();
}
function cartDetails() {
  return cart.map(item => ({...item,food:foods.find(food => food.id===item.id)})).filter(item => item.food);
}
function getTotals() {
  const subtotal = cartDetails().reduce((sum,item) => sum + item.food.price*item.quantity,0);
  const discount = activeCoupon==="YUM20" ? Math.round(subtotal*.2) : activeCoupon==="FEAST50" && subtotal>=799 ? 50 : 0;
  return {subtotal,discount,total:subtotal-discount};
}
function renderCart() {
  const items = cartDetails();
  const count = items.reduce((sum,item)=>sum+item.quantity,0);
  $("#cart-count").textContent = count;
  $("#drawer-count").textContent = `(${count})`;
  $("#cart-content").innerHTML = items.length ? items.map(item=>`<article class="cart-item"><img src="${item.food.image}" alt=""><div><h3>${item.food.name}</h3><small>${formatPrice(item.food.price)} each</small><div class="quantity-controls"><button data-quantity="${item.id}" data-change="-1" aria-label="Decrease ${item.food.name} quantity">−</button><span>${item.quantity}</span><button data-quantity="${item.id}" data-change="1" aria-label="Increase ${item.food.name} quantity">+</button></div></div><div class="cart-item-side"><b>${formatPrice(item.food.price*item.quantity)}</b><button class="remove-item" data-remove="${item.id}">Remove</button></div></article>`).join("") : `<div class="cart-empty"><i class="fa-solid fa-bag-shopping"></i><h3>Your cart is feeling lonely</h3><p>Add something delicious to get things started.</p><button class="button button-primary" id="browse-menu">Browse the menu <i class="fa-solid fa-arrow-right"></i></button></div>`;
  const totals=getTotals();
  $("#cart-subtotal").textContent=formatPrice(totals.subtotal);
  $("#cart-discount").textContent=`−${formatPrice(totals.discount)}`;
  $("#cart-total").textContent=formatPrice(totals.total);
  $("#cart-discount-row").classList.toggle("hidden",!totals.discount);
  $("#cart-footer").classList.toggle("hidden",items.length===0);
  $("#checkout-open").disabled=items.length===0;
}
function saveAndRenderCart() { persistCart(); renderCart(); }
function showToast(message) {
  const toast=$("#toast");
  toast.innerHTML=`<i class="fa-solid fa-circle-check"></i> ${message}`;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove("show"),2400);
}
function setCategory(category) {
  activeCategory=category;
  renderMenu();
}
function openCart() {
  $("#overlay").classList.add("visible");
  $("#cart-drawer").classList.add("open");
  $("#cart-drawer").setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
}
function closeCart() {
  $("#cart-drawer").classList.remove("open");
  $("#cart-drawer").setAttribute("aria-hidden","true");
  if (!$("#checkout-modal").classList.contains("open")) {
    $("#overlay").classList.remove("visible");
    document.body.style.overflow="";
  }
}
function openCheckout() {
  if (!cart.length) return;
  const summary=cartDetails().map(item=>`<div class="checkout-summary-row"><span>${item.food.name} × ${item.quantity}</span><b>${formatPrice(item.food.price*item.quantity)}</b></div>`).join("");
  $("#checkout-summary").innerHTML=summary;
  $("#checkout-total").textContent=formatPrice(getTotals().total);
  closeCart();
  $("#overlay").classList.add("visible");
  $("#checkout-modal").classList.add("open");
  $("#checkout-modal").setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  setTimeout(()=>$("#checkout-form [name=name]").focus(),100);
}
function closeCheckout() {
  $("#checkout-modal").classList.remove("open");
  $("#checkout-modal").setAttribute("aria-hidden","true");
  $("#overlay").classList.remove("visible");
  document.body.style.overflow="";
}
function updateTracking(order) {
  if (!order) return;
  const statuses=["Order received","Preparing your food","Out for delivery","Delivered"];
  const details=["We got your order and sent it to the kitchen.","Our chefs are making your meal fresh.","Your foodie favorites are on their way.","Your order has arrived. Enjoy every bite!"];
  const steps=$$(".track-step");
  steps.forEach((step,index)=>{
    step.classList.toggle("complete",index<order.step);
    step.classList.toggle("active",index===order.step);
    if(index<steps.length-1) step.nextElementSibling.classList.toggle("complete",index<order.step);
  });
  $("#tracking-message").textContent=`${statuses[order.step]} · #${order.id}`;
  $("#tracking-details").textContent=details[order.step];
}
function restoreOrder() {
  try {
    const order=JSON.parse(localStorage.getItem(ORDER_KEY)||"null");
    if (!order || !Number.isInteger(order.step) || order.step<0 || order.step>3) return;
    updateTracking(order);
    if(order.step<3) scheduleOrderProgress(order);
  } catch(error) { console.warn("Could not restore saved order status.",error); }
}
function scheduleOrderProgress(order) {
  clearTimeout(orderTimer);
  if(order.step>=3) return;
  orderTimer=setTimeout(()=>{
    order.step++;
    try { localStorage.setItem(ORDER_KEY,JSON.stringify(order)); }
    catch(error) { console.warn("Could not save order status.",error); }
    updateTracking(order);
    if(order.step<3) scheduleOrderProgress(order);
    else showToast("Your order has been delivered. Enjoy!");
  },15000);
}
$("#category-list").addEventListener("click",event=>{
  const button=event.target.closest("[data-category]");
  if(button) { setCategory(button.dataset.category); $("#menu").scrollIntoView({behavior:"smooth"}); }
});
$("#filter-pills").addEventListener("click",event=>{
  const button=event.target.closest("[data-category]");
  if(button) setCategory(button.dataset.category);
});
$("#food-search").addEventListener("input",renderMenu);
$("#clear-filters").addEventListener("click",()=>{$("#food-search").value="";setCategory("All");});
$("#food-grid").addEventListener("click",event=>{
  const button=event.target.closest("[data-add]");
  if(!button) return;
  const existing=cart.find(item=>item.id===button.dataset.add);
  if(existing) existing.quantity=Math.min(99,existing.quantity+1);
  else cart.push({id:button.dataset.add,quantity:1});
  saveAndRenderCart();
  const food=foods.find(item=>item.id===button.dataset.add);
  showToast(`${food.name} added to your cart`);
});
$("#cart-open").addEventListener("click",openCart);
$("#cart-close").addEventListener("click",closeCart);
$("#overlay").addEventListener("click",()=>{closeCart();closeCheckout();});
$("#cart-content").addEventListener("click",event=>{
  if(event.target.id==="browse-menu"){closeCart();$("#menu").scrollIntoView({behavior:"smooth"});return;}
  const remove=event.target.closest("[data-remove]");
  if(remove){cart=cart.filter(item=>item.id!==remove.dataset.remove);saveAndRenderCart();return;}
  const quantity=event.target.closest("[data-quantity]");
  if(quantity){
    const item=cart.find(row=>row.id===quantity.dataset.quantity);
    if(!item) return;
    item.quantity+=Number(quantity.dataset.change);
    if(item.quantity<=0) cart=cart.filter(row=>row.id!==item.id);
    saveAndRenderCart();
  }
});
$("#apply-coupon").addEventListener("click",()=>{
  const code=$("#coupon-input").value.trim().toUpperCase();
  const message=$("#coupon-message");
  if(code==="YUM20"){activeCoupon=code;message.textContent="20% off applied — enjoy!";message.style.color="var(--green)";}
  else if(code==="FEAST50"&&getTotals().subtotal>=799){activeCoupon=code;message.textContent="₹50 off applied — enjoy!";message.style.color="var(--green)";}
  else if(code==="FEAST50"){message.textContent="Add items worth ₹799 to use this code.";message.style.color="var(--red)";return;}
  else{activeCoupon="";message.textContent="That code didn't work. Try YUM20 or FEAST50.";message.style.color="var(--red)";renderCart();return;}
  renderCart();
});
$("#checkout-open").addEventListener("click",openCheckout);
$$("[data-close-modal]").forEach(button=>button.addEventListener("click",closeCheckout));
document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeCart();closeCheckout();}});
$$("[data-coupon]").forEach(button=>button.addEventListener("click",()=>{
  $("#coupon-input").value=button.dataset.coupon;
  openCart();
  $("#apply-coupon").click();
}));
$("#checkout-form").addEventListener("submit",event=>{
  event.preventDefault();
  if(!$("#checkout-form").reportValidity()||cart.length===0) return;
  const form=new FormData(event.currentTarget);
  const order={id:String(Math.floor(100000+Math.random()*900000)),step:0,name:form.get("name"),phone:form.get("phone"),address:form.get("address"),total:getTotals().total,createdAt:Date.now()};
  try { localStorage.setItem(ORDER_KEY,JSON.stringify(order)); }
  catch(error) { console.warn("Could not save order status.",error); }
  cart=[];
  activeCoupon="";
  saveAndRenderCart();
  event.currentTarget.reset();
  closeCheckout();
  updateTracking(order);
  scheduleOrderProgress(order);
  showToast(`Order #${order.id} confirmed — thank you, ${order.name.split(" ")[0]}!`);
  $("#tracking").scrollIntoView({behavior:"smooth"});
});
$("#newsletter-form").addEventListener("submit",event=>{
  event.preventDefault();
  $("#newsletter-message").textContent="You're on the list — thanks for joining!";
  event.currentTarget.reset();
});
$("#mobile-menu-toggle").addEventListener("click",event=>{
  const nav=$(".main-nav");
  const expanded=nav.classList.toggle("mobile-open");
  event.currentTarget.setAttribute("aria-expanded",String(expanded));
  event.currentTarget.innerHTML=expanded?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>';
});
$$(".main-nav a").forEach(link=>link.addEventListener("click",()=>{
  $(".main-nav").classList.remove("mobile-open");
  $("#mobile-menu-toggle").setAttribute("aria-expanded","false");
  $("#mobile-menu-toggle").innerHTML='<i class="fa-solid fa-bars"></i>';
}));
document.addEventListener("keydown",event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){event.preventDefault();$("#food-search").focus();$("#menu").scrollIntoView({behavior:"smooth"});}
});
renderCategories();
renderMenu();
renderCart();
restoreOrder();

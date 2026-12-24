//1.select HTML elements
const grid= document.getElementById("grid");
const search=document.getElementById("search");
const cartBtn=document.getElementById("cartBtn");
const wishBtn=document.getElementById("wishBtn");
const drawer=document.getElementById("drawer");
const overlay=document.getElementById("overlay");
const drawerBody=document.getElementById("drawerBody");

//2.store application data
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

let category="all";
let searchText="";
let drawerView="cart";

//3.Format price
function money(price) {
    return "₹" + price.toLocaleString("en-IN");
}

//4.Save data in localstorage

function saveData(){
    localStorage.setItem("cart", JSON.stringify(cart));
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

//5.display products
function displayProducts(){

    let filteredProducts= products.filter((product)=>{
        let categoryMatch =
            category === "all" || product.category === category;
        
        let searchMatch=
            product.name.toLowerCase().includes(searchText);

        return categoryMatch && searchMatch;
    });

    grid.innerHTML ="";

    if(filteredProducts.length===0){
        grid.innerHTML = "<p class='empty'>No dresses found.</p>";
        return;
    }

    filteredProducts.forEach((product)=>{

        let liked= wishlist.includes(product.id);

        grid.innerHTML += `
            <div class="card">
                  
                  <div class="thumb">
                       <img src="${product.image}" alt="${product.name}">
                       <button class="heart" data-wish="${product.id}">
                             ${liked ?  "♥" : "♡"}
                       </button>
                 </div>
             
                <h3>${product.name}</h3>

                <p class ="cat">${product.category}</p>

                <div class="row">
                     <strong>${money(product.price)}</strong>

                     <button class="btn small" data-add="${product.id}">
                         Add to cart
                     </button>
               </div>

            </div>
        `;
    });
document.querySelectorAll(".thumb img").forEach(function(img) {
        img.addEventListener("error", function(){
            img.src="https://placehold.co/400x500?text=Dress";
        });
     
    });
}

//6.add product to cart
function addToCart(id){

    let item= cart.find(function(product){
        return product.id === id;
    });

    if (item){
        item.qty++;
    }else{
        cart.push({id:id, qty:1});
    }

    showToast("Added to cart");
    update();
}

//7.ADD OR REMOVE WISHLIST

function toggleWishlist(id){
    if(wishlist.includes(id)){

        wishlist=wishlist.filter(function(item){
            return item!==id;
        });
        showToast("Removed from wishlist");
    }else{
        wishlist.push(id);
        showToast("added to wishlist");
    }

    update();
}
// cart qty changing
function changeQuanity(id,amount){
    let item=cart.find(function(product){
        return product.id===id;
    });

    item.qty=item.qty+amount;

    if(item.qty<=0){
        removeFromCart(id);
    }
    update();
}

//remove product from cart
function removeFromCart(id){

    cart=cart.filter(function(item){
        return item.id!==id;
    });
    update();
}


//calculate total
function calculateTotal(){

    let total=0;
    cart.forEach(function(item){
        let product=products.find(function(p){
            return p.id===item.id;
        });
        total+= product.price * item.qty;
    });
    
    return total;
}
// display cart and wishlist
function displayDrawer(){
    let html="";

    if(drawerView === "cart"){

        document.getElementById("drawerTitle").textContent="your cart";

        if(cart.length===0){
            html="<p class='empty'> Your cart is empty.</p>";
        }

    cart.forEach(function(item){

        let product=products.find(function(p){
            return p.id===item.id;
        });

    html +=`
        <div class="line">
              <img src="${product.image}" alt=${product.name}">
              <div>
                   <h4>${product.name}</h4>
                   <p>${money(product.price)}each</p>
              </div>

              <div class="qty">
                  <button data-dec="${product.id}">-</button>

                  <span>${item.qty}</span>

                  <button data-inc="${product.id}">+</button>

                  <button data-remove="${product.id}">✕</button>
             </div>
        </div>
    `;    
    });
    }else{
        document.getElementById("drawerTitle").textContent="Your Wishlist";

        let savedProducts=products.filter(function(product){
            return wishlist.includes(product.id);

        });

        if(savedProducts.length === 0){
            html="<p class='empty'>Your wishlist is empty.</p>";
        }

        savedProducts.forEach(function(product){
            html+=`
            <div class="line">
                <img src="${product.image}" alt="${product.name}">
            
                <div>
                    <h4>"${product.name}</h4>
                    <p>${money(product.price)}</p>
                </div>

                <div class="qty">
                    
                     <button data-add="${product.id}">🛍</button>
                     <button data-wish="${product.id}">✕</button>
                </div>
            </div>
        `;
        });
    }

    drawerBody.innerHTML= html;

    if(drawerView==="cart" && cart.length>0){
        document.getElementById("drawerFoot").style.display ="block";
    }else{
        document.getElementById("drawerFoot").style.display="none"; 
    }

    document.getElementById("total").textContent=
       money(calculateTotal());

    //missing images handling
    drawerBody.querySelectorAll("img").forEach(function(img){
        img.addEventListener("error",function(){
            img.src= "https://placehold.co/100x100?text=Dress";
        });

    });

}

function update(){
     
    saveData();

    document.getElementById("cartCount").textContent=
       cart.reduce(function(total,item){
            return total+ item.qty;
       },0);

    document.getElementById("wishCount").textContent=
       wishlist.length;
    displayProducts();
    displayDrawer();
}

function openDrawer(view){
    drawerView=view;

    displayDrawer();

    drawer.classList.add("open");
    overlay.classList.add("open");

}

function closeDrawer(){
    drawer.classList.remove("open");
    overlay.classList.remove("open");
}

cartBtn.addEventListener("click", function(){
    openDrawer("cart");
});

wishBtn.addEventListener("click",function(){
    openDrawer("wishlist");
});

document.getElementById("closeBtn").addEventListener("click",closeDrawer);
overlay.addEventListener("click", closeDrawer);

//close dwer usng esc key
document.addEventListener("keydown",function(e){
    if(e.key === "Escape") {
        closeDrawer();
    }
});
// handle product and cart
document.addEventListener("click",function(e){
    let button=e.target.closest("button");

    if(!button) return;

    if(button.dataset.add){
        addToCart(Number(button.dataset.add));
    }

    else if(button.dataset.wish){
        toggleWishlist(Number(button.dataset.wish));
    }

    else if(button.dataset.inc){
        changeQuanity(Number(button.dataset.inc),1);
    }
    else if(button.dataset.dec){
        changeQuanity(Number(button.dataset.dec),-1);
    }
    else if(button.dataset.remove){
        removeFromCart(Number(button.dataset.remove));
    }
    else if(button.dataset.cat){
        category=button.dataset.cat;

        document.querySelectorAll(".chip").forEach(function(chip){
            chip.classList.remove("active");
        });

        button.classList.add("active");
        displayProducts();
    }
});

search.addEventListener("input",function(){
    searchText=search.value.toLowerCase().trim();
    displayProducts();
});

//checkout form
document.getElementById("checkout").addEventListener("submit", function(e){
    e.preventDefault();

    let name=document.getElementById("name").value.trim();
    let phone=document.getElementById("phone").value.trim();
    let address=document.getElementById("address").value.trim();

    let error=document.getElementById("formError");

    if (name.length<2){
        error.textContent="enter your full name.";
        return;
    }

    if(!/^\d{10}$/.test(phone)){
        error.textContent="enter a valid 10-digit phone number.";
        return;
    }

    if (address.length<10){
        error.textContent="enter your delivery address.";
        return;
    }
    
    error.textContent="";
    cart=[];

    this.reset();

    update();
    closeDrawer();

    showToast("Order placed successfully!");
});

function setTheme(theme){
    document.documentElement.dataset.theme = theme;

    document.getElementById("themeBtn").textContent =
        theme === "dark" ? "☀️" : "🌙";

    localStorage.setItem("theme", theme);
}

let savedTheme=localStorage.getItem("theme") || "light";
setTheme(savedTheme);

document.getElementById("themeBtn").addEventListener("click",function(){
    let currentTheme=document.documentElement.dataset.theme;

    if(currentTheme === "light"){
        setTheme("dark");
    }else{
        setTheme("light");
    }   
});

function showToast(message){
    let toast=document.getElementById("toast");
    toast.textContent=message;
    toast.classList.add("show");

    setTimeout(function(){
        toast.classList.remove("show");
    },1800);
 } 

update();
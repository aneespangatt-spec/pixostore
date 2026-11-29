
// PIXOSTORE PRODUCT DATA

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "Electronics",
        price: 1499,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        id: 2,
        name: "Smart Watch",
        category: "Accessories",
        price: 1999,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 3,
        name: "Running Shoes",
        category: "Fashion",
        price: 2499,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 4,
        name: "Smartphone",
        category: "Mobiles",
        price: 12999,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
    },
    {
        id: 5,
        name: "Digital Camera",
        category: "Electronics",
        price: 8999,
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
    },
    {
        id: 6,
        name: "Stylish Sunglasses",
        category: "Accessories",
        price: 799,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500"
    },
    {
        id: 7,
        name: "Casual T-Shirt",
        category: "Fashion",
        price: 599,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
    },
    {
        id: 8,
        name: "Home Coffee Maker",
        category: "Home",
        price: 3499,
        image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500"
    }
];

// CART
let cart = JSON.parse(localStorage.getItem("pixoCart")) || [];


// DISPLAY PRODUCTS

function displayProducts(productList) {
    const productGrid = document.getElementById("productGrid");
    const noProducts = document.getElementById("noProducts");

    productGrid.innerHTML = "";

    if (productList.length === 0) {
        noProducts.hidden = false;
        return;
    }

    noProducts.hidden = true;

    productList.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const info = document.createElement("div");
        info.className = "product-info";

        const category = document.createElement("p");
        category.textContent = product.category || "";
        category.style.cssText = "font-size:12px;color:#64748b;margin:8px 0 4px;";

        const title = document.createElement("h3");
        title.textContent = product.name;

        const regularPrice = Number(product.price);
        const offerPrice = Number(product.offer_price);
        const hasOffer = offerPrice > 0 && offerPrice < regularPrice;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = "₹" + (hasOffer ? offerPrice : regularPrice).toLocaleString("en-IN");

        if (hasOffer) {
            const oldPrice = document.createElement("span");
            oldPrice.textContent = " ₹" + regularPrice.toLocaleString("en-IN");
            oldPrice.style.cssText = "text-decoration:line-through;color:#94a3b8;font-size:13px;margin-left:8px;";
            price.appendChild(oldPrice);
        }

        const stock = Number(product.stock_quantity || 0);
        const stockLabel = document.createElement("p");
        stockLabel.textContent = stock > 0 ? "✓ In Stock" : "Out of Stock";
        stockLabel.style.cssText = `font-size:12px;font-weight:700;color:${stock > 0 ? "#15803d" : "#dc2626"};`;

        const options = document.createElement("p");
        options.textContent = [
            product.product_size ? "Size: " + product.product_size : "",
            product.product_color ? "Colour: " + product.product_color : ""
        ].filter(Boolean).join("  |  ");

        options.style.cssText = "font-size:12px;color:#64748b;";

        const viewButton = document.createElement("button");
        viewButton.className = "add-cart";
        viewButton.textContent = "View Details";
        viewButton.onclick = () => showProductDetails(product.id);

        const cartButton = document.createElement("button");
        cartButton.className = "add-cart";
        cartButton.style.marginTop = "8px";
        cartButton.textContent = stock > 0 ? "Add to Cart" : "Out of Stock";
        cartButton.disabled = stock <= 0;

        if (stock <= 0) {
            cartButton.style.opacity = "0.5";
            cartButton.style.cursor = "not-allowed";
        } else {
            cartButton.onclick = () => addToCart(product.id);
        }

        info.append(category, title, price, stockLabel);

        if (options.textContent) {
            info.appendChild(options);
        }

        info.append(viewButton, cartButton);
       image.style.cursor = "pointer";
title.style.cursor = "pointer";

image.onclick = () => showProductDetails(product.id);
title.onclick = () => showProductDetails(product.id);

card.append(image, info);
        productGrid.appendChild(card);
    });
}


// UPDATE CART COUNT
function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = cart.length;
    }
}

// SAVE CART
function saveCart() {
    localStorage.setItem("pixoCart", JSON.stringify(cart));
    updateCartCount();
}

// ADD TO CART FROM PRODUCT CARD
function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    cart.push({ ...product });
    saveCart();

   showAddCartPopup(product, 1);
}
// LOAD PRODUCTS FROM SUPABASE
async function loadStoreProducts() {

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("product_status", "Active")
        .order("id", { ascending: false });

    if (error) {
        console.error("Product loading failed:", error.message);
        return;
    }

    products.splice(0, products.length, ...data);

    displayProducts(products);
}
// SEARCH PRODUCTS
function searchProducts() {
    const searchValue = document
        .getElementById("searchInput")
        .value.toLowerCase()
        .trim();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchValue) ||
        product.category.toLowerCase().includes(searchValue)
    );

    displayProducts(filteredProducts);
}

// SEARCH BUTTON
document.getElementById("searchBtn").addEventListener("click", searchProducts);

// SEARCH USING ENTER KEY
document.getElementById("searchInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchProducts();
    }
});

// CATEGORY FILTER
document.querySelectorAll(".categories a").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        const category = link.dataset.category;

        if (category === "All") {
            displayProducts(products);
        } else {
            const filtered = products.filter(product =>
                product.category === category
            );

            displayProducts(filtered);
        }
    });
});

// SCROLL TO PRODUCTS
function scrollToProducts() {
    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}

// SHOW PRODUCT DETAILS
function showProductDetails(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    document.getElementById("detailImage").src = product.image;
    document.getElementById("detailName").textContent = product.name;

    const regularPrice = Number(product.price);
    const offerPrice = Number(product.offer_price);

    document.getElementById("detailPrice").textContent =
        "₹" + (
            offerPrice > 0 && offerPrice < regularPrice
                ? offerPrice
                : regularPrice
        ).toLocaleString("en-IN");

    document.getElementById("detailRegularPrice").textContent =
        offerPrice > 0 && offerPrice < regularPrice
            ? "Regular Price: ₹" + regularPrice.toLocaleString("en-IN")
            : "";

    document.getElementById("detailDescription").textContent =
        product.description || "No description available.";

    document.getElementById("detailStock").textContent =
        "Available Stock: " + (product.stock_quantity ?? 0);

    document.getElementById("detailSize").textContent =
        "Size: " + (product.product_size || "Not specified");

    document.getElementById("detailColor").textContent =
        "Colour: " + (product.product_color || "Not specified");

    document.getElementById("detailQuantity").value = 1;

    window.currentProductId = productId;

   document.getElementById("productModal").style.display = "block";
document.body.style.overflow = "hidden";
window.scrollTo(0, 0);
}

// CLOSE PRODUCT DETAILS

function closeProductDetails() {
    document.getElementById("productModal").style.display = "none";
    document.body.style.overflow = "";
}


// ADD PRODUCT FROM DETAILS
function addDetailToCart(goToCart = false) {
    const product = products.find(
        item => item.id === window.currentProductId
    );

    if (!product) return;

    const quantity = Number(
        document.getElementById("detailQuantity").value
    );

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        alert("Select quantity between 1 and 10");
        return;
    }

    for (let i = 0; i < quantity; i++) {
        cart.push({ ...product });
    }

    saveCart();
    closeProductDetails();

    if (goToCart) {
        window.location.href = "cart.html";
    } else {
        showAddCartPopup(product, quantity);
    }
}

// BUY NOW
function buyNow() {
    addDetailToCart(true);
}

// LOAD PRODUCTS WHEN WEBSITE OPENS

updateCartCount();
// LOGIN SYSTEM


window.openLogin = openLogin;
async function loginWithGoogle() {
    const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: window.location.origin
        }
    });

    if (error) {
        alert(error.message);
    }
}

window.loginWithGoogle = loginWithGoogle;
function openLogin() {
    document.getElementById("loginModal").style.display = "flex";
}

function closeLogin() {
    document.getElementById("loginModal").style.display = "none";
}

function switchLoginMode(event) {
    event.preventDefault();

    isSignup = !isSignup;

    document.getElementById("loginTitle").textContent =
        isSignup ? "Create Your Account" : "Welcome to PixoStore";

    document.getElementById("loginName").style.display =
        isSignup ? "block" : "none";

    document.getElementById("loginName").required = isSignup;

    document.getElementById("loginSubmit").textContent =
        isSignup ? "Sign Up" : "Login";

    document.getElementById("switchText").textContent =
        isSignup ? "Already have an account?" : "Don't have an account?";

    document.getElementById("switchLink").textContent =
        isSignup ? "Login" : "Sign Up";

    document.getElementById("loginMessage").textContent = "";
}
// SUPABASE LOGIN / SIGNUP

const SUPABASE_URL = "https://bwpuqyxkfnwdzjjmhrbf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_3zFlUtP3nBHJOud1o7cDqw_Daq-w25z";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

let currentUser = null;
loadStoreProducts();

async function updateLoginButton() {
    const loginButton = document.getElementById("loginButton");
    if (!loginButton) return;

    if (currentUser) {
        loginButton.textContent = "Profile";
        loginButton.onclick = openProfile;
    } else {
        loginButton.textContent = "Login";
        loginButton.onclick = openLogin;
    }
}


function openProfile() {
    if (!currentUser) return;

    const name = currentUser.user_metadata?.full_name
        || currentUser.user_metadata?.name
        || "Welcome";

    document.getElementById("profileName").textContent = name;
    document.getElementById("profileEmail").textContent = currentUser.email || "";
document.getElementById("profileAvatarImage").src =
    currentUser.user_metadata?.avatar_url || "";
    document.getElementById("profileModal").style.display = "block";

    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
}



function closeProfile() {
    document.getElementById("profileModal").style.display = "none";

    document.body.style.overflow = "";
}

function openLogin() {
    window.location.href = "login.html";
}

function closeLogin() {
    document.getElementById("loginModal").style.display = "none";
}

let isSignup = false;

function switchLoginMode(event) {
    event.preventDefault();

    isSignup = !isSignup;

    document.getElementById("loginTitle").textContent =
        isSignup ? "Create Your Account" : "Welcome to PixoStore";

    document.getElementById("loginName").style.display =
        isSignup ? "block" : "none";

    document.getElementById("loginName").required = isSignup;

    document.getElementById("loginSubmit").textContent =
        isSignup ? "Sign Up" : "Login";

    document.getElementById("switchText").textContent =
        isSignup ? "Already have an account?" : "Don't have an account?";

    document.getElementById("switchLink").textContent =
        isSignup ? "Login" : "Sign Up";

    document.getElementById("loginMessage").textContent = "";
}

document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("loginName").value.trim();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    if (password.length < 6) {
        message.textContent = "Password must be at least 6 characters.";
        return;
    }

    message.textContent = "Please wait...";

    try {
        let result;

        if (isSignup) {
            result = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: name }
                }
            });
        } else {
            result = await supabaseClient.auth.signInWithPassword({
                email,
                password
            });
        }

        if (result.error) throw result.error;

        if (isSignup && !result.data.session) {
            message.textContent = "Account created! Check your email.";
        } else {
            currentUser = result.data.user;
            message.textContent = "Login successful!";
            updateLoginButton();
            setTimeout(closeLogin, 1000);
        }

    } catch (error) {
        message.textContent = error.message;
    }
});

supabaseClient.auth.getSession().then(({ data }) => {
    currentUser = data.session ? data.session.user : null;
    updateLoginButton();
});

supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUser = session ? session.user : null;
    updateLoginButton();
});

updateLoginButton();
window.openLogin = openLogin;
window.openProfile = openProfile;
window.openMyOrders = openMyOrders;
window.closeOrders = closeOrders;
window.closeProfile = closeProfile;



function openMyAccount() {
    if (!currentUser) return;

    const name = currentUser.user_metadata?.full_name
        || currentUser.user_metadata?.name
        || "User";

    const email = currentUser.email || "";
    const phone = currentUser.user_metadata?.phone || "Not added";

    closeProfile();

    document.getElementById("accountName").textContent = name;
    document.getElementById("accountEmail").textContent = email;
    document.getElementById("accountFullName").textContent = name;
    document.getElementById("accountEmailDetail").textContent = email;
    document.getElementById("accountPhone").textContent = phone;
const avatar = currentUser.user_metadata?.avatar_url || "";

document.getElementById("accountAvatarImage").src = avatar;
    document.getElementById("accountModal").style.display = "block";

    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
}

function closeMyAccount() {
    document.getElementById("accountModal").style.display = "none";
    document.body.style.overflow = "";
}



async function openMyOrders() {

    closeProfile();

    document.getElementById("ordersModal").style.display = "block";
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const ordersList = document.getElementById("ordersList");
    ordersList.innerHTML = "<p>Loading orders...</p>";

    const { data, error } = await supabaseClient
        .from("orders")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

    if (error) {
        ordersList.textContent = "Failed to load orders: " + error.message;
        return;
    }

    if (!data || data.length === 0) {
        ordersList.innerHTML = "<p>You haven't placed any orders yet.</p>";
        return;
    }

    ordersList.innerHTML = "";

    data.forEach(order => {

        const card = document.createElement("div");

        card.style.padding = "15px";
        card.style.marginTop = "15px";
        card.style.border = "1px solid #ddd";
        card.style.borderRadius = "12px";

        const date = new Date(order.created_at).toLocaleDateString("en-IN");

        const heading = document.createElement("h3");
        heading.textContent = "Order #" + order.id;

        const dateText = document.createElement("p");
        dateText.textContent = "Date: " + date;

        const status = document.createElement("p");
        status.textContent = "Status: " + (order.order_status || "Pending");

        const top = document.createElement("div");
        top.className = "order-top";

        const orderInfo = document.createElement("div");

        heading.className = "order-id";
        dateText.className = "order-date";
        status.className = "order-status";

        orderInfo.append(heading, dateText);
        top.append(orderInfo, status);
        card.appendChild(top);

        // PAYMENT STATUS - ABOVE PRODUCTS
        const paymentBox = document.createElement("div");

        const paymentStatus = order.payment_status || "Pending";

        paymentBox.textContent =
            paymentStatus === "Approved"
                ? "✓ Payment Approved"
                : paymentStatus === "Rejected"
                    ? "✕ Payment Rejected"
                    : "⏳ Payment Verification Pending";

        paymentBox.style.cssText = `
            display:inline-block;
            margin-top:15px;
            margin-bottom:5px;
            padding:10px 15px;
            border-radius:8px;
            font-weight:700;
            font-size:14px;
        `;

        if (paymentStatus === "Approved") {
            paymentBox.style.background = "#dcfce7";
            paymentBox.style.color = "#166534";
        } else if (paymentStatus === "Rejected") {
            paymentBox.style.background = "#fee2e2";
            paymentBox.style.color = "#991b1b";
        } else {
            paymentBox.style.background = "#fef3c7";
            paymentBox.style.color = "#92400e";
        }

        card.appendChild(paymentBox);

        // REJECTED MESSAGE
        if (paymentStatus === "Rejected") {
            const rejectedMessage = document.createElement("p");
            rejectedMessage.textContent =
                "Your payment was rejected. Please contact us for assistance.";
            rejectedMessage.style.color = "#dc2626";
            card.appendChild(rejectedMessage);
        }

        // ORDER TRACKING
        const tracking = document.createElement("div");
        tracking.className = "tracking-steps";

        const steps = ["Order Placed", "Processing", "Shipped", "Delivered"];

        const currentStatus = (order.order_status || "Pending").toLowerCase();

        const statusIndex = {
            "pending": 0,
            "order placed": 0,
            "processing": 1,
            "shipped": 2,
            "delivered": 3
        };

        steps.forEach((step, index) => {
            const item = document.createElement("span");
            item.textContent = step;
            item.style.color =
                index <= (statusIndex[currentStatus] ?? 0) ? "green" : "black";
            item.style.fontWeight = "bold";
            tracking.appendChild(item);

            if (index < steps.length - 1) {
                tracking.appendChild(document.createTextNode(" → "));
            }
        });

        card.appendChild(tracking);

        // PRODUCTS
        let products = order.order_items || [];

        if (typeof products === "string") {
            try {
                products = JSON.parse(products);
            } catch {
                products = [];
            }
        }

        products.forEach(product => {

            const item = document.createElement("div");
            item.className = "order-product";
            item.style.display = "flex";
            item.style.alignItems = "center";
            item.style.gap = "12px";
            item.style.marginTop = "12px";

            const img = document.createElement("img");
            img.src = product.image || product.image_url || "";
            img.alt = product.name || "Product";
            img.style.width = "100px";
            img.style.height = "100px";
            img.style.objectFit = "cover";
            img.style.borderRadius = "8px";

            const details = document.createElement("div");

            const name = document.createElement("p");
            name.className = "order-product-name";
            name.textContent = product.name || product.title || "Product";

            const price = document.createElement("p");
            price.className = "order-product-price";
            price.textContent = "₹" + product.price;

            details.append(name, price);
            item.append(img, details);

            card.appendChild(item);
        });

        // TOTAL
        const bottom = document.createElement("div");
        bottom.className = "order-bottom";

        const totalLabel = document.createElement("span");
        totalLabel.textContent = "Total Amount";

        const total = document.createElement("strong");
        total.textContent =
            "₹" + Number(order.total_amount || 0).toLocaleString("en-IN");

        bottom.append(totalLabel, total);
        card.appendChild(bottom);

        ordersList.appendChild(card);
    });
}



function closeOrders() {
    document.getElementById("ordersModal").style.display = "none";
    document.body.style.overflow = "";
}
function showAddCartPopup(product, quantity) {

    const popup = document.getElementById("addCartModal");

    document.getElementById("addedProductName").textContent =
        product.name;

    document.getElementById("addedProductQty").textContent =
        "Quantity: " + quantity;

    popup.style.display = "flex";
}

function closeAddCartPopup() {
    document.getElementById("addCartModal").style.display = "none";
}

function viewCart() {
    window.location.href = "cart.html";
}

function openEditProfile() {
    if (!currentUser) return;

    const name = currentUser.user_metadata?.full_name
        || currentUser.user_metadata?.name || "";

    const phone = currentUser.user_metadata?.phone || "";
    const avatar = currentUser.user_metadata?.avatar_url || "";

    document.getElementById("editProfileName").value = name;
    document.getElementById("editProfilePhone").value = phone;
    document.getElementById("editProfilePreview").src = avatar;

    document.getElementById("editProfileImage").value = "";

    document.getElementById("editProfileForm").style.display = "block";
}


function closeEditProfile() {
    document.getElementById("editProfileForm").style.display = "none";
}


async function saveProfileChanges() {
    if (!currentUser) return;

    const name = document.getElementById("editProfileName").value.trim();
    const phone = document.getElementById("editProfilePhone").value.trim();
    const imageFile = document.getElementById("editProfileImage").files[0];

    if (!name) {
        alert("Please enter your name.");
        return;
    }

    let avatarUrl = currentUser.user_metadata?.avatar_url || "";

    if (imageFile) {
        const extension = imageFile.name.split(".").pop().toLowerCase();
        const filePath = currentUser.id + "/profile-" + Date.now() + "." + extension;

        const { error: uploadError } = await supabaseClient.storage
            .from("profile-images")
            .upload(filePath, imageFile);

        if (uploadError) {
            alert("Photo upload failed: " + uploadError.message);
            return;
        }

        const { data: urlData } = supabaseClient.storage
            .from("profile-images")
            .getPublicUrl(filePath);

        avatarUrl = urlData.publicUrl;
    }

    const { data, error } = await supabaseClient.auth.updateUser({
        data: {
            full_name: name,
            phone: phone,
            avatar_url: avatarUrl
        }
    });

    if (error) {
        alert("Update failed: " + error.message);
        return;
    }

    currentUser = data.user;

    document.getElementById("accountName").textContent = name;
    document.getElementById("accountFullName").textContent = name;
    document.getElementById("accountEmail").textContent = currentUser.email || "";
    document.getElementById("accountEmailDetail").textContent = currentUser.email || "";
    document.getElementById("accountPhone").textContent = phone || "Not added";
if (avatarUrl) {
    document.getElementById("accountAvatarImage").src = avatarUrl;
}
    if (avatarUrl) {
        document.getElementById("accountAvatarImage").src = avatarUrl;
    }

    closeEditProfile();
    alert("Profile updated successfully!");
}
// PIXOSTORE DYNAMIC AUTO SLIDER

let currentSlide = 0;
let sliderTimer;

const sliderTrack = document.getElementById("sliderTrack");
const sliderDots = document.getElementById("sliderDots");

async function loadWebsiteBanners() {

    if (!sliderTrack || !sliderDots) return;

    const { data, error } = await supabaseClient.storage
        .from("banners")
        .list();

    if (error) {
        console.error("Banner Loading Error:", error.message);
        return;
    }

    const banners = (data || [])
        .filter(file => file.id)
        .sort((a, b) => a.created_at.localeCompare(b.created_at));

    sliderTrack.innerHTML = "";
    sliderDots.innerHTML = "";

    if (banners.length === 0) {
        sliderTrack.innerHTML =
            '<div class="slide"><p>No banners available</p></div>';
        return;
    }

    banners.forEach((file, index) => {

        const { data: urlData } = supabaseClient.storage
            .from("banners")
            .getPublicUrl(file.name);

        const slide = document.createElement("div");
        slide.className = "slide";

        const img = document.createElement("img");
        img.src = urlData.publicUrl;
        img.alt = "PixoStore Banner";

        slide.appendChild(img);
        sliderTrack.appendChild(slide);

        const dot = document.createElement("button");
        dot.className = "slider-dot";

        dot.onclick = () => window.goToSlide(index);

        sliderDots.appendChild(dot);
    });

    currentSlide = 0;
    updateSlider();

    clearInterval(sliderTimer);

    if (banners.length > 1) {
        sliderTimer = setInterval(() => {
            window.moveSlide(1);
        }, 4000);
    }
}

function updateSlider() {

    if (!sliderTrack) return;

    const slides = sliderTrack.querySelectorAll(".slide");

    sliderTrack.style.transform =
        `translateX(-${currentSlide * 100}%)`;

    document.querySelectorAll("#sliderDots .slider-dot")
        .forEach((dot, index) => {
            dot.classList.toggle("active", index === currentSlide);
        });
}

window.moveSlide = function(direction) {

    const slides = sliderTrack.querySelectorAll(".slide");

    if (slides.length <= 1) return;

    currentSlide =
        (currentSlide + direction + slides.length) % slides.length;

    updateSlider();
};

window.goToSlide = function(index) {

    currentSlide = index;
    updateSlider();
};

loadWebsiteBanners();
console.log("PixoStore Banners:", sliderTrack?.innerHTML);
async function logoutUser() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    window.location.href = "index.html";
}
const SUPABASE_URL = "https://bwpuqyxkfnwdzjjmhrbf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_3zFlUtP3nBHJOud1o7cDqw_Daq-w25z";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
// PIXOSTORE SHOPPING CART

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("pixoCart")) || [];
} catch (error) {
    cart = [];
}


// SAVE CART

function saveCart() {
    localStorage.setItem("pixoCart", JSON.stringify(cart));
}


// DISPLAY CART

function displayCart() {

    const cartItems = document.getElementById("cartItems");

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">
                <h2>🛒 Your Cart is Empty</h2>
                <p>Add some products to start shopping!</p>

                <button onclick="location.href='index.html'">
                    Continue Shopping
                </button>
            </div>
        `;

        updateSummary();
        return;
    }

    // Group same products together

    const grouped = {};

    cart.forEach(product => {

        if (!grouped[product.id]) {
            grouped[product.id] = {
                ...product,
                quantity: 0
            };
        }

        grouped[product.id].quantity++;

    });


    Object.values(grouped).forEach(product => {

        const item = document.createElement("div");
        item.className = "cart-item";

        item.innerHTML = `
            <img src="${product.image}" alt="Product">

            <div>
                <h3>${product.name}</h3>

                <p class="cart-item-price">
                    ₹${product.price.toLocaleString("en-IN")}
                </p>

                <div class="quantity-controls">
                    <button onclick="changeQuantity(${product.id}, -1)">−</button>

                    <span>${product.quantity}</span>

                    <button onclick="changeQuantity(${product.id}, 1)">+</button>
                </div>
            </div>

            <div class="remove-area">
                <strong>
                    ₹${(product.price * product.quantity).toLocaleString("en-IN")}
                </strong>

                <br>

                <button class="remove-btn"
                    onclick="removeProduct(${product.id})">
                    Remove
                </button>
            </div>
        `;

        cartItems.appendChild(item);

    });

    updateSummary();

}


// CHANGE QUANTITY

function changeQuantity(productId, change) {

    if (change > 0) {

        const existingQuantity = cart.filter(
            item => item.id === productId
        ).length;

        if (existingQuantity >= 10) {
            alert("Maximum quantity is 10.");
            return;
        }

        const product = cart.find(
            item => item.id === productId
        );

        if (product) {
            cart.push({...product});
        }

    } else {

        const index = cart.findIndex(
            item => item.id === productId
        );

        if (index !== -1) {
            cart.splice(index, 1);
        }

    }

    saveCart();
    displayCart();

}


// REMOVE PRODUCT

function removeProduct(productId) {

    cart = cart.filter(
        item => item.id !== productId
    );

    saveCart();
    displayCart();

}


// UPDATE PRICE SUMMARY

function updateSummary() {

    const subtotal = cart.reduce(
        (total, product) => total + product.price,
        0
    );

    document.getElementById("subtotal").textContent =
        "₹" + subtotal.toLocaleString("en-IN");

    document.getElementById("delivery").textContent = "FREE";

    document.getElementById("total").textContent =
        "₹" + subtotal.toLocaleString("en-IN");

}


// REAL CHECKOUT


async function checkout() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !user) {
        alert("Please login before placing an order.");
        window.location.href = "index.html";
        return;
    }

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();
    const city = document.getElementById("customerCity").value.trim();
    const state = document.getElementById("customerState").value.trim();
    const pincode = document.getElementById("customerPincode").value.trim();

    if (!name || !phone || !address || !city || !state || !pincode) {
        alert("Please fill all delivery details.");
        return;
    }

    const total = cart.reduce(
        (sum, product) => sum + Number(product.price),
        0
    );

    const { data, error } = await supabaseClient
        .from("orders")
        .insert({
            user_id: user.id,
            order_items: cart,
            total_amount: total,
            customer_name: name,
            customer_phone: phone,
            customer_address: address,
            customer_city: city,
            customer_state: state,
            customer_pincode: pincode
        })
        .select()
        .single();

    if (error) {
        alert("Order failed: " + error.message);
        return;
    }
// Send new order email notification
const { error: emailError } = await supabaseClient.functions.invoke(
    "send-order-email",
    {
        body: {
            order_id: data.id
        }
    }
);

if (emailError) {
    console.error("Order email failed:", emailError);
}
    // Save order ID and amount for payment page
    localStorage.setItem("pendingOrderId", data.id);
    localStorage.setItem("pendingOrderAmount", total);

    // Go to payment page
    window.location.href = "payment.html";
}


function continueShopping() {
    window.location.href = "index.html";
}
// LOAD CART

displayCart();

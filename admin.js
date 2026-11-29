// SUPABASE CONNECTION

const SUPABASE_URL = "https://bwpuqyxkfnwdzjjmhrbf.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_3zFlUtP3nBHJOud1o7cDqw_Daq-w25z";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
// ADMIN EMAIL
const ADMIN_EMAIL = "aneespangatt@gmail.com";

// SHOW ADD PRODUCT FORM
function showAddProduct() {
    document.getElementById("addProductForm").style.display = "block";
}

// SAVE NEW PRODUCT

async function saveNewProduct() {

    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user || user.email !== ADMIN_EMAIL) {
        alert("Admin access only!");
        return;
    }

    const name = document.getElementById("newProductName").value.trim();
    const category = document.getElementById("newProductCategory").value.trim();
    const description = document.getElementById("newProductDescription").value.trim();
    const price = Number(document.getElementById("newProductPrice").value);
    const offerPriceValue = document.getElementById("newProductOfferPrice").value;
    const offer_price = offerPriceValue ? Number(offerPriceValue) : null;
    const stock_quantity = Number(document.getElementById("newProductStock").value || 0);
    const product_size = document.getElementById("newProductSize").value.trim();
    const product_color = document.getElementById("newProductColor").value.trim();
    const product_status = document.getElementById("newProductStatus").value;
    const imageFile = document.getElementById("newProductImage").files[0];

    if (!name || !category || !price || price <= 0) {
        alert("Please fill Product Name, Category and Price.");
        return;
    }

    if (offer_price !== null && (offer_price <= 0 || offer_price > price)) {
        alert("Offer price must be valid and cannot exceed regular price.");
        return;
    }

    if (stock_quantity < 0) {
        alert("Stock cannot be negative.");
        return;
    }

    if (!imageFile) {
        alert("Please select a product image.");
        return;
    }

    const fileName = Date.now() + "_" + imageFile.name;

    const { data: uploadData, error: uploadError } = await supabaseClient
        .storage
        .from("product-images")
        .upload(fileName, imageFile);

    if (uploadError) {
        alert("Image upload failed: " + uploadError.message);
        return;
    }

    const { data: publicData } = supabaseClient
        .storage
        .from("product-images")
        .getPublicUrl(uploadData.path);

    const image = publicData.publicUrl;

    const { error } = await supabaseClient
        .from("products")
        .insert([{
            name,
            category,
            description,
            price,
            offer_price,
            stock_quantity,
            product_size,
            product_color,
            product_status,
            image
        }]);

    if (error) {
        alert("Product save failed: " + error.message);
        return;
    }

    document.getElementById("productSuccessModal").style.display = "flex";

    document.getElementById("newProductName").value = "";
    document.getElementById("newProductCategory").value = "";
    document.getElementById("newProductDescription").value = "";
    document.getElementById("newProductPrice").value = "";
    document.getElementById("newProductOfferPrice").value = "";
    document.getElementById("newProductStock").value = "";
    document.getElementById("newProductSize").value = "";
    document.getElementById("newProductColor").value = "";
    document.getElementById("newProductStatus").value = "Active";
    document.getElementById("newProductImage").value = "";

    document.getElementById("productImagePreview").style.display = "none";

    document.getElementById("addProductForm").style.display = "none";

}

function closeProductSuccess() {
    const modal = document.getElementById("productSuccessModal");
    modal.style.display = "none";
    modal.querySelector("h2").textContent = "Product Added Successfully!";
    modal.querySelector("p").textContent = "Your product has been saved successfully.";
}
// LOAD ADMIN PRODUCTS
async function loadAdminProducts() {

    const list = document.getElementById("productList");
    list.innerHTML = "Loading products...";

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .order("id", { ascending: false });

    if (error) {
        list.textContent = "Failed to load products: " + error.message;
        return;
    }

    if (!data || data.length === 0) {
        list.textContent = "No products found.";
        return;
    }

    list.innerHTML = "";

    data.forEach(product => {

        const card = document.createElement("div");
        card.className = "admin-product-card";

        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;

        const details = document.createElement("div");
        details.className = "admin-product-details";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = product.category;

        const price = document.createElement("h3");
        price.textContent = "₹" + Number(product.price).toLocaleString("en-IN");

        const actions = document.createElement("div");
        actions.className = "admin-product-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "product-edit-btn";
        editBtn.onclick = () => editProduct(product.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "product-delete-btn";
        deleteBtn.onclick = () => deleteProduct(product.id);

        details.append(name, category, price);
        actions.append(editBtn, deleteBtn);
        card.append(img, details, actions);

        list.appendChild(card);
    });
}
// OPEN EDIT PRODUCT FORM
async function editProduct(productId) {
    const { data: product, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

    if (error || !product) {
        alert("Product not found: " + (error?.message || "Unknown error"));
        return;
    }

    // Load every product field currently supported by the PixoStore products table.
    document.getElementById("editProductId").value = product.id;
    document.getElementById("editProductName").value = product.name ?? "";
    document.getElementById("editProductCategory").value = product.category ?? "";
    document.getElementById("editProductDescription").value = product.description ?? "";
    document.getElementById("editProductPrice").value = product.price ?? "";
    document.getElementById("editProductOfferPrice").value = product.offer_price ?? "";
    document.getElementById("editProductStock").value = product.stock_quantity ?? 0;
    document.getElementById("editProductSize").value = product.product_size ?? "";
    document.getElementById("editProductColor").value = product.product_color ?? "";
    document.getElementById("editProductStatus").value = product.product_status || "Active";
    document.getElementById("editProductImage").value = "";

    const preview = document.getElementById("editProductImagePreview");
    if (product.image) {
        preview.src = product.image;
        preview.style.display = "block";
    } else {
        preview.removeAttribute("src");
        preview.style.display = "none";
    }

    document.getElementById("editProductModal").style.display = "flex";
}

// CLOSE EDIT FORM
function closeEditProduct() {
    document.getElementById("editProductModal").style.display = "none";
}

// UPDATE ALL EXISTING PRODUCT FIELDS IN SUPABASE
async function updateProduct() {
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user || user.email !== ADMIN_EMAIL) {
        alert("Admin access only. Please sign in with the admin account.");
        return;
    }

    const id = document.getElementById("editProductId").value;
    const name = document.getElementById("editProductName").value.trim();
    const category = document.getElementById("editProductCategory").value.trim();
    const description = document.getElementById("editProductDescription").value.trim();
    const priceValue = document.getElementById("editProductPrice").value;
    const offerValue = document.getElementById("editProductOfferPrice").value.trim();
    const stockValue = document.getElementById("editProductStock").value;
    const product_size = document.getElementById("editProductSize").value.trim();
    const product_color = document.getElementById("editProductColor").value.trim();
    const product_status = document.getElementById("editProductStatus").value;
    const imageFile = document.getElementById("editProductImage").files[0];

    const price = Number(priceValue);
    const offer_price = offerValue === "" ? null : Number(offerValue);
    const stock_quantity = stockValue === "" ? 0 : Number(stockValue);

    if (!id || !name || !category || priceValue === "" || !Number.isFinite(price) || price <= 0) {
        alert("Please enter a product name, category and valid regular price.");
        return;
    }
    if (offer_price !== null && (!Number.isFinite(offer_price) || offer_price <= 0 || offer_price > price)) {
        alert("Offer price must be greater than zero and cannot exceed regular price.");
        return;
    }
    if (!Number.isInteger(stock_quantity) || stock_quantity < 0) {
        alert("Stock quantity must be a whole number greater than or equal to zero.");
        return;
    }

    const updateData = {
        name,
        category,
        description,
        price,
        offer_price,
        stock_quantity,
        product_size,
        product_color,
        product_status
    };

    // Replace the product image only if a new file was selected.
    if (imageFile) {
        const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const fileName = Date.now() + "_" + safeName;
        const { data: uploadData, error: uploadError } = await supabaseClient
            .storage
            .from("product-images")
            .upload(fileName, imageFile);

        if (uploadError) {
            alert("Image upload failed: " + uploadError.message);
            return;
        }

        const { data: publicData } = supabaseClient
            .storage
            .from("product-images")
            .getPublicUrl(uploadData.path);
        updateData.image = publicData.publicUrl;
    }

    const { error } = await supabaseClient
        .from("products")
        .update(updateData)
        .eq("id", id);

    if (error) {
        alert("Product update failed: " + error.message);
        return;
    }

    closeEditProduct();
    await loadAdminProducts();
    const successModal = document.getElementById("productSuccessModal");
    successModal.querySelector("h2").textContent = "Product Updated Successfully!";
    successModal.querySelector("p").textContent = "All product details have been updated.";
    successModal.style.display = "flex";
}

// OPEN DELETE CONFIRMATION
async function deleteProduct(productId) {

    const { data: product, error } = await supabaseClient
        .from("products")
        .select("name")
        .eq("id", productId)
        .single();

    if (error) {
        alert("Product not found!");
        return;
    }

    document.getElementById("deleteProductId").value = productId;
    document.getElementById("deleteProductName").textContent = product.name;

    document.getElementById("deleteProductModal").style.display = "flex";
}

// CLOSE DELETE POPUP
function closeDeleteModal() {
    document.getElementById("deleteProductModal").style.display = "none";
}

// CONFIRM DELETE
async function confirmDeleteProduct() {

    const productId = document.getElementById("deleteProductId").value;

    const { error } = await supabaseClient
        .from("products")
        .delete()
        .eq("id", productId);

    if (error) {
        alert("Delete failed: " + error.message);
        return;
    }

    closeDeleteModal();
    loadAdminProducts();

    document.getElementById("productSuccessModal").style.display = "flex";
}

// ORDER FILTER SETTINGS
let currentOrderFilter = "All";

function filterOrdersByStatus(status, button) {
    currentOrderFilter = status;

    document.querySelectorAll(".orders-tabs button").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    filterAdminOrders();
}

function filterAdminOrders() {
    const search = document.getElementById("orderSearchInput")
        .value.toLowerCase().trim();

    document.querySelectorAll(".admin-order-card").forEach(card => {
        const status = card.dataset.status || "";
        const text = card.textContent.toLowerCase();

        const matchesStatus =
            currentOrderFilter === "All" ||
            status === currentOrderFilter.toLowerCase();

        const matchesSearch = text.includes(search);

        card.style.display =
            matchesStatus && matchesSearch ? "grid" : "none";
    });
}
// LOAD ADMIN ORDERS


async function loadAdminOrders() {
    const list = document.getElementById("adminOrders");
    list.innerHTML = "Loading orders...";

    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        list.textContent = "Admin access only!";
        return;
    }

    const { data, error } = await supabaseClient
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        list.textContent = "Failed to load orders: " + error.message;
        return;
    }

    if (!data || data.length === 0) {
        list.textContent = "No orders found.";
        return;
    }

    list.innerHTML = "";

    for (const order of data) {
        const card = document.createElement("div");
        card.className = "admin-order-card premium-order";
        card.style.cssText = `
            display:grid;
            grid-template-columns:180px minmax(0,1fr);
            gap:25px;
            padding:25px;
            margin-bottom:22px;
            background:white;
            border:1px solid #e5e7eb;
            border-radius:16px;
            box-sizing:border-box;
            width:100%;
        `;

        // ORDER INFORMATION
        const orderInfo = document.createElement("div");
        orderInfo.style.cssText = `
            display:flex;
            flex-direction:column;
            gap:12px;
            padding:15px;
            background:#f8fafc;
            border-radius:12px;
            min-width:0;
        `;

        const title = document.createElement("h2");
        title.textContent = "Order #" + order.id;

        const date = document.createElement("span");
        date.textContent = order.created_at
            ? new Date(order.created_at).toLocaleDateString("en-IN")
            : "";

        const summary = document.createElement("div");
        summary.style.cssText = `
            background:#bfdbfe;
            border-radius:12px;
            padding:18px;
            display:flex;
            flex-direction:column;
            gap:12px;
        `;

        const customerSummary = document.createElement("strong");
        customerSummary.textContent =
            "Customer: " + (order.customer_name || "N/A");

        const totalSummary = document.createElement("strong");
        totalSummary.textContent =
            "Total: ₹" + Number(order.total_amount || 0).toLocaleString("en-IN");

        const statusSummary = document.createElement("strong");
        statusSummary.textContent =
            "Order Status: " + (order.order_status || "Pending");

        summary.append(customerSummary, totalSummary, statusSummary);
        orderInfo.append(title, date, summary);

        // RIGHT CONTENT
        const rightContent = document.createElement("div");
        rightContent.style.cssText = `
            display:flex;
            flex-direction:column;
            gap:20px;
            min-width:0;
        `;

        // CUSTOMER DETAILS
        const customerBox = document.createElement("div");
        customerBox.className = "admin-order-customer";

        const customerTitle = document.createElement("h3");
        customerTitle.textContent = "CUSTOMER DETAILS";

        const customer = document.createElement("p");
        customer.textContent = order.customer_name || "Name unavailable";

        const phone = document.createElement("p");
        phone.textContent = "☎ " + (order.customer_phone || "N/A");

        const address = document.createElement("p");
        address.textContent = "📍 " + [
            order.customer_address,
            order.customer_city,
            order.customer_state,
            order.customer_pincode
        ].filter(Boolean).join(", ");

        customerBox.append(customerTitle, customer, phone, address);

        // ORDERED PRODUCTS
        const productsBox = document.createElement("div");
        productsBox.className = "admin-order-products";

        const productsTitle = document.createElement("h3");
        productsTitle.textContent = "ORDERED PRODUCTS";
        productsBox.appendChild(productsTitle);

        let items = order.order_items;

        if (typeof items === "string") {
            try {
                items = JSON.parse(items);
            } catch {
                items = [];
            }
        }

        if (Array.isArray(items)) {
            items.forEach(item => {
                const row = document.createElement("div");
                row.className = "admin-order-product-row";
                row.style.cssText = `
                    display:flex;
                    align-items:center;
                    gap:18px;
                    padding:15px 0;
                    border-bottom:1px solid #e5e7eb;
                `;

                const image = document.createElement("img");
                image.src = item.image || item.image_url || item.product_image || "";
                image.alt = item.name || item.title || "Product";
                image.style.cssText = `
                    width:90px;
                    height:90px;
                    object-fit:cover;
                    border-radius:10px;
                `;

                const details = document.createElement("div");

                const name = document.createElement("strong");
                name.textContent = item.name || item.title || "Product";

                const quantity = document.createElement("p");
                quantity.textContent =
                    "Quantity: " + (item.quantity || item.qty || 1);

                const price = document.createElement("p");
                price.textContent =
                    "₹" + Number(item.price || 0).toLocaleString("en-IN");

                details.append(name, quantity, price);
                row.append(image, details);
                productsBox.appendChild(row);
            });
        }

        // PAYMENT VERIFICATION
        const paymentBox = document.createElement("div");
        paymentBox.style.cssText = `
            padding:18px;
            background:#f8fafc;
            border:1px solid #e5e7eb;
            border-radius:12px;
        `;

        const paymentTitle = document.createElement("h3");
        paymentTitle.textContent = "PAYMENT VERIFICATION";

        const paymentStatus = document.createElement("p");
        paymentStatus.style.fontWeight = "800";

        function showPaymentStatus() {
            const current = order.payment_status || "Pending";
            paymentStatus.textContent = "Payment Status: " + current;

            paymentStatus.style.color =
                current === "Approved" ? "#15803d" :
                current === "Rejected" ? "#dc2626" : "#b45309";
        }

        showPaymentStatus();
        paymentBox.append(paymentTitle, paymentStatus);

        let hasProof = false;

        if (order.payment_proof_path) {
            const { data: proofData, error: proofError } =
                await supabaseClient.storage
                    .from("payment-proofs")
                    .createSignedUrl(order.payment_proof_path, 300);

            if (proofData?.signedUrl) {
                hasProof = true;

                const proofImage = document.createElement("img");
                proofImage.src = proofData.signedUrl;
                proofImage.alt = "Customer Payment Screenshot";
                proofImage.style.cssText = `
                    display:block;
                    width:100%;
                    max-width:350px;
                    border-radius:12px;
                    margin:12px 0;
                    border:1px solid #ddd;
                `;

                paymentBox.appendChild(proofImage);

                const viewLink = document.createElement("a");
                viewLink.href = proofData.signedUrl;
                viewLink.target = "_blank";
                viewLink.rel = "noopener";
                viewLink.textContent = "View Full Screenshot";
                paymentBox.appendChild(viewLink);

            } else {
                const errorText = document.createElement("p");
                errorText.textContent =
                    "Screenshot unavailable: " +
                    (proofError?.message || "Could not load image");
                paymentBox.appendChild(errorText);
            }
        } else {
            const noProof = document.createElement("p");
            noProof.textContent = "No payment screenshot uploaded yet.";
            paymentBox.appendChild(noProof);
        }

        // APPROVE / REJECT BUTTONS
        const paymentButtons = document.createElement("div");
        paymentButtons.style.cssText = `
            display:flex;
            flex-wrap:wrap;
            gap:10px;
            margin-top:15px;
        `;

        const approveBtn = document.createElement("button");
        approveBtn.textContent = "✓ Approve Payment";
        approveBtn.style.cssText = `
            background:#16a34a;
            color:white;
            padding:12px 18px;
            border:0;
            border-radius:8px;
            cursor:pointer;
            font-weight:700;
        `;
        approveBtn.disabled = !hasProof;
        approveBtn.onclick = () =>
            updatePaymentStatus(order.id, "Approved");

        const rejectBtn = document.createElement("button");
        rejectBtn.textContent = "✕ Reject Payment";
        rejectBtn.style.cssText = `
            background:#dc2626;
            color:white;
            padding:12px 18px;
            border:0;
            border-radius:8px;
            cursor:pointer;
            font-weight:700;
        `;
        rejectBtn.disabled = !hasProof;
        rejectBtn.onclick = () =>
            updatePaymentStatus(order.id, "Rejected");

        paymentButtons.append(approveBtn, rejectBtn);
        paymentBox.appendChild(paymentButtons);

        // ORDER STATUS
        const footer = document.createElement("div");
        footer.className = "admin-order-footer";
        footer.style.cssText = `
            grid-column:1 / -1;
            border-top:1px solid #e5e7eb;
            padding-top:20px;
        `;

        const label = document.createElement("label");
        label.textContent = "ORDER STATUS: ";

        const select = document.createElement("select");
        select.className = "admin-order-select";

        ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]
            .forEach(status => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;
                select.appendChild(option);
            });

        select.value = order.order_status || "Pending";

        const updateBtn = document.createElement("button");
        updateBtn.textContent = "Update Status";
        updateBtn.className = "admin-order-update";
        updateBtn.onclick = () =>
            updateOrderStatus(order.id, select.value);

        footer.append(label, select, updateBtn);

        // FINAL LAYOUT
        rightContent.append(customerBox, productsBox, paymentBox);
        card.append(orderInfo, rightContent, footer);
        list.appendChild(card);
    }
}


// UPDATE PAYMENT STATUS
async function updatePaymentStatus(orderId, newStatus) {

    const { error } = await supabaseClient
        .from("orders")
        .update({ payment_status: newStatus })
        .eq("id", orderId);

    if (error) {
        alert("Payment update failed: " + error.message);
        return;
    }

    alert("Payment " + newStatus + " successfully!");
    await loadAdminOrders();
}


// UPDATE ORDER STATUS
async function updateOrderStatus(orderId, newStatus) {

    const { error } = await supabaseClient
        .from("orders")
        .update({ order_status: newStatus })
        .eq("id", orderId);

    if (error) {
        alert("Status update failed: " + error.message);
        return;
    }

    alert("Order status updated successfully!");
    await loadAdminOrders();
}

// SEARCH ADMIN CUSTOMERS
function filterAdminCustomers() {

    const search = document.getElementById("customerSearch")
        .value.toLowerCase().trim();

    document.querySelectorAll("#adminCustomers .customer-card")
        .forEach(card => {
            const customerInfo = card.textContent.toLowerCase();

            card.style.display = customerInfo.includes(search)
                ? "block"
                : "none";
        });
}
// LOAD INDIVIDUAL CUSTOMER ORDERS

async function viewCustomerOrders(phone, name) {

    showSection("customerOrderHistory");

    document.getElementById("customerHistoryName").textContent = name;
    document.getElementById("customerHistoryPhone").textContent = phone;

    const list = document.getElementById("customerOrderList");
    list.innerHTML = "Loading orders...";

    const { data, error } = await supabaseClient
        .from("orders")
        .select("*")
        .eq("customer_phone", phone)
        .order("created_at", { ascending: false });

    if (error) {
        list.textContent = "Failed to load orders: " + error.message;
        return;
    }

    list.innerHTML = "";

    if (!data || data.length === 0) {
        list.textContent = "No orders found.";
        return;
    }

    data.forEach(order => {

        const card = document.createElement("div");
        card.className = "customer-card";

        const title = document.createElement("h3");
        title.textContent = "Order #" + order.id;

        const date = document.createElement("p");
        date.textContent = "Date: " +
            new Date(order.created_at).toLocaleDateString("en-IN");

        const status = document.createElement("p");
        status.textContent = "Status: " + order.order_status;

        const productsBox = document.createElement("div");
        productsBox.style.cssText = `
            margin-top: 18px;
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
        `;

        let items = order.order_items;

        if (typeof items === "string") {
            try {
                items = JSON.parse(items);
            } catch {
                items = [];
            }
        }

        if (Array.isArray(items)) {
            items.forEach(item => {

                const row = document.createElement("div");
                row.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 18px;
                    padding: 15px 0;
                    border-bottom: 1px solid #e5e7eb;
                `;

                const image = document.createElement("img");
                image.src = item.image || item.image_url ||
                    item.product_image || "";
                image.alt = item.name || item.title || "Product";
                image.style.cssText = `
                    width: 90px;
                    height: 90px;
                    min-width: 90px;
                    object-fit: cover;
                    border-radius: 10px;
                `;

                const details = document.createElement("div");

                const productName = document.createElement("strong");
                productName.textContent = item.name || item.title || "Product";

                const quantity = document.createElement("p");
                quantity.textContent = "Quantity: " +
                    (item.quantity || item.qty || 1);

                const price = document.createElement("p");
                price.textContent = "Price: ₹" +
                    Number(item.price || 0).toLocaleString("en-IN");

                details.append(productName, quantity, price);
                row.append(image, details);
                productsBox.appendChild(row);
            });
        }

        const total = document.createElement("h3");
        total.textContent = "Order Total: ₹" +
            Number(order.total_amount).toLocaleString("en-IN");

        card.append(title, date, status, productsBox, total);
        list.appendChild(card);
    });
}
// VIEW CUSTOMER DETAILS
function viewCustomerDetails(name, phone, orders, total, address, city, state, pincode) {

    showSection("customerDetailsPage");

    const content = document.getElementById("customerDetailsContent");

    content.innerHTML = `
        <div class="customer-card">
            <h2>${name}</h2>
            <p>Mobile Number: ${phone}</p>
            <p>Address: ${address || "Not available"}</p>
<p>City: ${city || "Not available"}</p>
<p>State: ${state || "Not available"}</p>
<p>Pincode: ${pincode || "Not available"}</p>
            <p>Total Orders: ${orders}</p>
            <h3>Total Purchase: ₹${Number(total).toLocaleString("en-IN")}</h3>
        </div>
    `;
}
// LOAD ADMIN DASHBOARD
async function loadAdminDashboard() {
    const { data: { session }, error: sessionError } =
    await supabaseClient.auth.getSession();

console.log("ADMIN SESSION:", session?.user?.email);
console.log("SESSION ERROR:", sessionError);
    document.getElementById("dashboardRecentOrders").textContent = "Dashboard function started...";

const [ordersResult, productsResult] = await Promise.all([

    supabaseClient
        .from("orders")
        .select("id, total_amount, order_status, customer_name, customer_phone, created_at")
        .order("created_at", { ascending: false }),

    supabaseClient
        .from("products")
        .select("id", { count: "exact", head: true })

]);

const { data: orders, error } = ordersResult;
console.log("Dashboard orders:", orders);
console.log("Dashboard error details:", JSON.stringify(error, null, 2));
const { count: productCount, error: productError } = productsResult;

if (error || productError) {

    const message = error || productError;

    console.error("Dashboard Error:", message);

    document.getElementById("dashboardRecentOrders").textContent =
        "Loading Failed: " + message.message;

    return;
}
   

    const customers = new Set();

    let totalSales = 0;
    let todaySales = 0;
    let pendingOrders = 0;

    orders.forEach(order => {
        totalSales += Number(order.total_amount || 0);
if (new Date(order.created_at).toDateString() === new Date().toDateString()) {
    todaySales += Number(order.total_amount || 0);
}
        customers.add(
            order.customer_phone || order.customer_name || "Unknown"
        );

        if ((order.order_status || "").toLowerCase() === "pending") {
            pendingOrders++;
        }
    });

    document.getElementById("dashTotalOrders").textContent = orders.length;
    document.getElementById("dashTotalSales").textContent =
        "₹" + totalSales.toLocaleString("en-IN");
        document.getElementById("dashTodaySales").textContent =
    "₹" + todaySales.toLocaleString("en-IN");
    document.getElementById("dashTotalProducts").textContent = productCount || 0;
    document.getElementById("dashTotalCustomers").textContent = customers.size;
    document.getElementById("dashPendingOrders").textContent = pendingOrders;

    const recent = document.getElementById("dashboardRecentOrders");
    recent.innerHTML = "";

    orders.slice(0, 5).forEach(order => {
        const item = document.createElement("div");

        item.className = "customer-card";
        item.style.marginBottom = "12px";

        item.textContent =
            "Order #" + order.id +
            " | " + (order.customer_name || "Unknown") +
            " | ₹" + Number(order.total_amount || 0).toLocaleString("en-IN") +
            " | " + (order.order_status || "Pending");

        recent.appendChild(item);
    });

    loadSalesChart();
}
// SALES CHART
let salesChartInstance = null;

async function loadSalesChart() {

    const filter = document.getElementById("salesChartFilter").value;
if (salesChartInstance) salesChartInstance.destroy();
    const { data, error } = await supabaseClient
        .from("orders")
        .select("total_amount, created_at")
.order("created_at", { ascending: false })
.limit(500);

    if (error) {
        console.error(error);
        return;
    }

    const labels = [];
    const values = [];

    const now = new Date();

    if (filter === "daily") {

        for (let i = 6; i >= 0; i--) {
            const day = new Date(now);
            day.setDate(now.getDate() - i);

            const key = day.toLocaleDateString("en-CA");
            labels.push(day.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short"
            }));

            const total = data
                .filter(order =>
                    new Date(order.created_at).toLocaleDateString("en-CA") === key
                )
                .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

            values.push(total);
        }

    } else {

        for (let i = 5; i >= 0; i--) {
            const month = new Date(now.getFullYear(), now.getMonth() - i, 1);

            labels.push(month.toLocaleDateString("en-IN", {
                month: "short",
                year: "2-digit"
            }));

            const total = data
                .filter(order => {
                    const date = new Date(order.created_at);
                    return date.getMonth() === month.getMonth() &&
                           date.getFullYear() === month.getFullYear();
                })
                .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

            values.push(total);
        }
    }

    const ctx = document.getElementById("salesChart");

    if (salesChartInstance) {
        salesChartInstance.destroy();
    }

    salesChartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Sales (₹)",
                data: values,
                borderColor: "#263db5",
                backgroundColor: "rgba(38, 61, 181, 0.10)",
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}// ADD NEW BANNER
async function addBanner() {

    const file = document.getElementById("bannerImage").files[0];

    if (!file) {
        alert("Please select a banner image!");
        return;
    }

    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user || user.email !== ADMIN_EMAIL) {
        alert("Admin access only!");
        return;
    }

    const fileName = Date.now() + "_" + file.name.replace(/\s/g, "_");

    const { error } = await supabaseClient.storage
        .from("banners")
        .upload(fileName, file);

    if (error) {
        alert("Upload failed: " + error.message);
        return;
    }

    document.getElementById("bannerImage").value = "";

    alert("Banner uploaded successfully!");

    loadAdminBanners();
}
// LOAD ADMIN BANNERS
async function loadAdminBanners() {

    const list = document.getElementById("adminBannerList");
    list.innerHTML = "Loading banners...";

    const { data, error } = await supabaseClient.storage
        .from("banners")
        .list();

    if (error) {
        list.textContent = "Failed to load banners: " + error.message;
        return;
    }

    list.innerHTML = "";

    const banners = data.filter(file => file.name);

    if (banners.length === 0) {
        list.textContent = "No banners uploaded yet.";
        return;
    }

    banners.forEach(file => {

        const { data: urlData } = supabaseClient.storage
            .from("banners")
            .getPublicUrl(file.name);

        const card = document.createElement("div");
        card.className = "customer-card";

        const img = document.createElement("img");
        img.src = urlData.publicUrl;
        img.style.width = "100%";
        img.style.aspectRatio = "16 / 9";
        img.style.objectFit = "cover";
        img.style.borderRadius = "12px";

        const name = document.createElement("p");
        name.textContent = file.name;

        card.appendChild(img);
        card.appendChild(name);
const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete Banner";
deleteBtn.style.background = "#dc2626";
deleteBtn.style.color = "white";
deleteBtn.style.padding = "11px 18px";
deleteBtn.style.border = "none";
deleteBtn.style.borderRadius = "8px";
deleteBtn.style.cursor = "pointer";

deleteBtn.onclick = () => deleteBanner(file.name);

card.appendChild(deleteBtn);
        list.appendChild(card);
    });
}
// BANNER IMAGE PREVIEW
document.getElementById("bannerImage").addEventListener("change", function () {

    const file = this.files[0];
    const preview = document.getElementById("bannerPreview");

    preview.innerHTML = "";

    if (!file) return;

    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);

    preview.appendChild(img);
});
// DELETE BANNER
async function deleteBanner(fileName) {

    const confirmDelete = confirm("Are you sure you want to delete this banner?");

    if (!confirmDelete) return;

    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user || user.email !== ADMIN_EMAIL) {
        alert("Admin access only!");
        return;
    }

    const { error } = await supabaseClient.storage
        .from("banners")
        .remove([fileName]);

    if (error) {
        alert("Delete failed: " + error.message);
        return;
    }

    alert("Banner deleted successfully!");

    loadAdminBanners();
}

// PAYMENT QR CODE UPLOAD AND SAVE

async function uploadPaymentQR() {

    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user || user.email !== ADMIN_EMAIL) {
        alert("Admin access only!");
        return;
    }

    const file = document.getElementById("paymentQRFile").files[0];

    if (!file) {
        alert("Please select a QR code image.");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must be below 5 MB.");
        return;
    }

    const message = document.getElementById("qrUploadMessage");
    message.textContent = "Uploading QR code...";

    const fileName = "upi-qr-" + Date.now() + "." +
        file.name.split(".").pop();

    const { data, error } = await supabaseClient
        .storage
        .from("payment-qr")
        .upload(fileName, file);

    if (error) {
        message.textContent = "Upload failed: " + error.message;
        return;
    }

    const { data: publicData } = supabaseClient
        .storage
        .from("payment-qr")
        .getPublicUrl(data.path);

    const qrURL = publicData.publicUrl;

    // Save QR URL in Supabase Database
    const { error: saveError } = await supabaseClient
        .from("site_settings")
        .upsert({
            setting_key: "payment_qr_url",
            setting_value: qrURL
        }, {
            onConflict: "setting_key"
        });

    if (saveError) {
        message.textContent = "Database save failed: " + saveError.message;
        return;
    }

    const preview = document.getElementById("adminQRPreview");
    preview.src = qrURL;
    preview.style.display = "block";

    message.textContent = "QR Code saved successfully!";
}

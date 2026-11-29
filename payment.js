
const PAYMENT_SUPABASE_URL = "https://bwpuqyxkfnwdzjjmhrbf.supabase.co";

const PAYMENT_SUPABASE_KEY = "sb_publishable_3zFlUtP3nBHJOud1o7cDqw_Daq-w25z";

const paymentClient = window.supabase.createClient(
    PAYMENT_SUPABASE_URL,
    PAYMENT_SUPABASE_KEY
);

async function loadPaymentDetails() {

    const amount = localStorage.getItem("pendingOrderAmount");
console.log("Payment Amount:", amount);
    if (!amount) {
        alert("No pending order found!");
        window.location.href = "cart.html";
        return;
    }

    document.getElementById("paymentAmount").textContent = "₹" + amount;

    const { data, error } = await paymentClient
        .from("site_settings")
        .select("setting_value")
        .eq("setting_key", "payment_qr_url")
        .single();

    if (error || !data) {
        alert("Payment QR not available. Please contact admin.");
        console.error(error);
        return;
    }

    document.getElementById("paymentQR").src = data.setting_value;
}

document.addEventListener("DOMContentLoaded", loadPaymentDetails);


async function submitPaymentProof() {
    const message = document.getElementById("paymentProofMessage");
    const file = document.getElementById("paymentProofFile").files[0];

    if (!file) {
        message.textContent = "Please select your payment screenshot.";
        return;
    }

    if (!file.type.startsWith("image/")) {
        message.textContent = "Please select a valid image.";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        message.textContent = "Image must be below 5 MB.";
        return;
    }

    const orderId = localStorage.getItem("pendingOrderId");

    if (!orderId) {
        message.textContent = "Order not found. Please try again.";
        return;
    }

    message.textContent = "Uploading screenshot...";

    const { data: { user }, error: userError } =
        await paymentClient.auth.getUser();

    if (userError || !user) {
        message.textContent = "Please login again.";
        return;
    }

    const fileName = `${user.id}/${orderId}/${Date.now()}_${file.name}`;

    const { data, error } = await paymentClient.storage
        .from("payment-proofs")
        .upload(fileName, file);

    if (error) {
        message.textContent = "Upload failed: " + error.message;
        return;
    }

    const { error: updateError } = await paymentClient
        .from("orders")
        .update({
            payment_proof_path: data.path,
            payment_status: "Pending"
        })
        .eq("id", orderId)
        .eq("user_id", user.id);

    if (updateError) {
        message.textContent = "Saving failed: " + updateError.message;
        return;
    }

    message.textContent = "Payment submitted successfully! Redirecting...";

setTimeout(() => {
    window.location.href = "index.html?showOrders=1";
}, 1000);
}
document.getElementById("paymentProofFile").addEventListener("change", function () {
    document.getElementById("selectedFileName").textContent =
        this.files[0] ? this.files[0].name : "";
});


const PAYMENT_SUPABASE_URL = "https://bwpuqyxkfnwdzjjmhrbf.supabase.co";

const PAYMENT_SUPABASE_KEY = "sb_publishable_3zFlUtP3nBHJOud1o7cDqw_Daq-w25z";

const paymentClient = window.supabase.createClient(
    PAYMENT_SUPABASE_URL,
    PAYMENT_SUPABASE_KEY
);

async function loadPaymentDetails() {

    const amount = localStorage.getItem("pendingOrderAmount");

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

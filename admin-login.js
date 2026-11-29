
const SUPABASE_URL = "https://bwpuqyxkfnwdzjjmhrbf.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_3zFlUtP3nBHJOud1o7cDqw_Daq-w25z";

const ADMIN_EMAIL = "aneespangatt@gmail.com";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        message.style.color = "red";
        message.textContent = "Access denied. Admin only.";
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
    message.textContent = "";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        message.style.color = "red";
        message.textContent = error.message;
        loginButton.disabled = false;
        loginButton.textContent = "Login to Dashboard";
        return;
    }

    if (data.user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await supabaseClient.auth.signOut();

        message.style.color = "red";
        message.textContent = "Unauthorized account.";
        loginButton.disabled = false;
        loginButton.textContent = "Login to Dashboard";
        return;
    }

    window.location.href = "admin.html";
});
document.getElementById("googleLogin").addEventListener("click", async function () {

    const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: "https://pixostore.vercel.app/admin.html"
        }
    });

    if (error) {
        document.getElementById("message").textContent = error.message;
    }

});
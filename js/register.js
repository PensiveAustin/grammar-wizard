console.log("register.js loaded successfully!");

const form = document.getElementById("registerForm");

console.log("Form:", form);

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    console.log("Submit clicked");

    const account_name = document.getElementById("account-name").value.trim();
    const password = document.getElementById("password").value;

    console.log("Sending:", account_name);

    try {
        const response = await fetch("https://grammarwizard-api.official-austin1228.workers.dev/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                account_name,
                password
            })
        });

        console.log("Response status:", response.status);

        const result = await response.json();

        console.log("Backend response:", result);

        if (result.success) {
            alert("Account created successfully!");
            window.location.href = "login.html";
        } else {
            alert(result.message);
        }

    } catch (error) {
        console.error("Fetch error:", error);
        alert("Failed to connect to the server.");
    }
});
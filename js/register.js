const form = document.querySelector("form");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const account_name = document.getElementById("account-name").value.trim();
    const password = document.getElementById("password").value;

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

    const result = await response.json();

    if (result.success) {
        alert("Account created successfully!");

        window.location.href = "login.html";
    } else {
        alert(result.message);
    }
});
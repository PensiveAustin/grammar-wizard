console.log("login.js loaded");

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const account_name = document
            .getElementById("account-name")
            .value
            .trim();

        const password = document
            .getElementById("password")
            .value;

        try {

            const response = await fetch(
                "https://grammarwizard-api.official-austin1228.workers.dev/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        account_name,
                        password
                    })
                }
            );

            const result = await response.json();

            console.log(result);

            if (result.success) {

                alert("Login successful!");

                if (result.user.role === "teacher") {
                    window.location.href = "teacher-dashboard.html";
                } else {
                    window.location.href = "student-dashboard.html";
                }

            } else {
                alert(result.message);
            }

        } catch (err) {
            console.error(err);
            alert("Unable to connect to the server.");
        }

    });

});
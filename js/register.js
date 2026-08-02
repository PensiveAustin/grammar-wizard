console.log("register.js loaded");

document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM loaded");

    const form = document.getElementById("registerForm");

    console.log("Form:", form);

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        alert("IT WORKS!");

        console.log("Submit fired");
    });
});
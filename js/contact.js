/* =========================================================
   contact.js - contact form behaviour (OWN CODE)
   Omkar Ravsaheb Kumbharde - Portfolio
   ---------------------------------------------------------
   Features:
     1. Shows the interview date/time field only when
        "Interview request" is selected
     2. Live character counter for the message box
     3. Validates every field and shows clear error messages
     4. On success, opens the visitor's email app with the
        message filled in (the site has no server/back end)
   GenAI: written with help from Claude (Anthropic);
   prompts are listed in the Test & Evaluation report.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    var form = document.getElementById("contact-form");
    if (!form) {
        return;
    }

    var RECIPIENT = "omkar.kumbharde11@gmail.com";

    var fields = {
        name: document.getElementById("name"),
        email: document.getElementById("email"),
        organisation: document.getElementById("organisation"),
        phone: document.getElementById("phone"),
        reason: document.getElementById("reason"),
        interview: document.getElementById("interview"),
        message: document.getElementById("message")
    };

    var interviewRow = document.getElementById("interview-row");
    var counter = document.getElementById("message-count");
    var successBox = document.getElementById("form-success");
    var maxLength = fields.message.maxLength;


    /* ---------- 1. Show the interview field when needed ---------- */
    function updateInterviewField() {
        var needsDate = fields.reason.value === "interview";
        interviewRow.hidden = !needsDate;
        fields.interview.required = needsDate;

        // Do not allow a date in the past
        if (needsDate) {
            var now = new Date();
            now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
            fields.interview.min = now.toISOString().slice(0, 16);
        } else {
            clearError(fields.interview);
        }
    }

    fields.reason.addEventListener("change", updateInterviewField);


    /* ---------- 2. Character counter ---------- */
    function updateCounter() {
        counter.textContent = fields.message.value.length + " / " + maxLength + " characters";
    }

    fields.message.addEventListener("input", updateCounter);


    /* ---------- 3. Validation ---------- */
    function showError(input, message) {
        var errorEl = document.getElementById(input.id + "-error");
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
        if (errorEl) {
            errorEl.textContent = message;
        }
    }

    function clearError(input) {
        var errorEl = document.getElementById(input.id + "-error");
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        if (errorEl) {
            errorEl.textContent = "";
        }
    }

    // Returns an error message, or "" when the field is valid
    function getError(input) {
        var value = input.value.trim();

        switch (input.id) {
            case "name":
                if (value === "") return "Please enter your name.";
                if (value.length < 2) return "Your name must be at least 2 characters.";
                return "";

            case "email":
                if (value === "") return "Please enter your email address.";
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
                    return "Please enter a valid email address, e.g. name@example.com.";
                }
                return "";

            case "phone":
                if (value !== "" && !/^\+?[0-9 ()\-]{7,20}$/.test(value)) {
                    return "Please enter a valid phone number, e.g. +353 89 123 4567.";
                }
                return "";

            case "reason":
                if (value === "") return "Please choose a reason for contacting me.";
                return "";

            case "interview":
                if (!input.required) return "";
                if (value === "") return "Please choose a preferred date and time.";
                if (new Date(value) < new Date()) return "Please choose a date and time in the future.";
                return "";

            case "message":
                if (value === "") return "Please enter a message.";
                if (value.length < 20) return "Your message must be at least 20 characters (currently " + value.length + ").";
                return "";

            default:
                return "";
        }
    }

    function validateField(input) {
        var error = getError(input);
        if (error) {
            showError(input, error);
        } else {
            clearError(input);
        }
        return error === "";
    }

    // Check each field when the visitor leaves it, and re-check while typing once it was marked invalid
    Object.keys(fields).forEach(function (key) {
        var input = fields[key];
        input.addEventListener("blur", function () {
            validateField(input);
        });
        input.addEventListener("input", function () {
            if (input.classList.contains("is-invalid")) {
                validateField(input);
            }
        });
    });


    /* ---------- 4. Submit ---------- */
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        successBox.hidden = true;

        var firstInvalid = null;
        Object.keys(fields).forEach(function (key) {
            var valid = validateField(fields[key]);
            if (!valid && !firstInvalid) {
                firstInvalid = fields[key];
            }
        });

        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }

        // Build an email from the form data
        var reasonText = fields.reason.options[fields.reason.selectedIndex].text;
        var lines = [
            "Name: " + fields.name.value.trim(),
            "Email: " + fields.email.value.trim(),
            "Organisation: " + (fields.organisation.value.trim() || "-"),
            "Phone: " + (fields.phone.value.trim() || "-"),
            "Reason: " + reasonText
        ];

        if (fields.interview.required) {
            var when = new Date(fields.interview.value);
            lines.push("Preferred interview: " + when.toLocaleString("en-IE", {
                dateStyle: "full",
                timeStyle: "short"
            }));
        }

        lines.push("", fields.message.value.trim());

        var subject = "Portfolio enquiry: " + reasonText + " - " + fields.name.value.trim();
        var mailto = "mailto:" + RECIPIENT +
            "?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(lines.join("\n"));

        window.location.href = mailto;

        successBox.textContent = "Thank you, " + fields.name.value.trim() +
            "! Your email app should now open with your message ready to send. " +
            "If it does not, please email me directly at " + RECIPIENT + ".";
        successBox.hidden = false;
    });


    /* ---------- Reset: clear errors and messages too ---------- */
    form.addEventListener("reset", function () {
        // Wait until the browser has cleared the values
        setTimeout(function () {
            Object.keys(fields).forEach(function (key) {
                clearError(fields[key]);
            });
            successBox.hidden = true;
            updateInterviewField();
            updateCounter();
        }, 0);
    });

    updateInterviewField();
    updateCounter();
});

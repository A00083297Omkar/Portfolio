/* =========================================================
   main.js - shared site behaviour (OWN CODE)
   Omkar Ravsaheb Kumbharde - Portfolio
   ---------------------------------------------------------
   Features:
     1. Mobile navigation (hamburger) toggle
     2. Highlight the nav link of the section in view (scroll spy)
     3. Back-to-top button that appears after scrolling
     4. Project category filter
     5. Image lightbox for the project maps (HTML5 <dialog>),
        with previous/next navigation inside a map gallery
     6. Automatic copyright year in the footer
   GenAI: written with help from Claude (Anthropic);
   prompts are listed in the Test & Evaluation report.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* ---------- 1. Mobile navigation toggle ---------- */
    var navToggle = document.querySelector(".nav-toggle");
    var siteNav = document.getElementById("site-nav");

    function closeMenu() {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && siteNav) {
        navToggle.addEventListener("click", function () {
            var isOpen = siteNav.classList.toggle("is-open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        // Close the menu after a link is chosen
        siteNav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", closeMenu);
        });

        // Close the menu with the Escape key
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
                closeMenu();
                navToggle.focus();
            }
        });
    }


    /* ---------- 2. Scroll spy: highlight the current section ---------- */
    var sections = document.querySelectorAll("main section[id]");
    var navLinks = document.querySelectorAll('.site-nav a[href^="#"]');

    if (sections.length && navLinks.length && "IntersectionObserver" in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var id = entry.target.id;
                    navLinks.forEach(function (link) {
                        link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
                    });
                }
            });
        }, { rootMargin: "-45% 0px -50% 0px" }); // a section is "current" when it crosses the middle of the screen

        sections.forEach(function (section) {
            observer.observe(section);
        });
    }


    /* ---------- 3. Back-to-top button ---------- */
    var backToTop = document.querySelector(".back-to-top");

    if (backToTop) {
        window.addEventListener("scroll", function () {
            backToTop.classList.toggle("is-visible", window.scrollY > 500);
        }, { passive: true });
    }


    /* ---------- 4. Project filter ---------- */
    var filterButtons = document.querySelectorAll(".filter-btn");
    var projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            var filter = button.dataset.filter;

            // Update the active button
            filterButtons.forEach(function (btn) {
                var active = btn === button;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", String(active));
            });

            // Show matching projects, hide the rest
            projectCards.forEach(function (card) {
                card.hidden = !(filter === "all" || card.dataset.category === filter);
            });
        });
    });


    /* ---------- 5. Image lightbox with gallery navigation ---------- */
    var lightbox = document.querySelector(".lightbox");

    if (lightbox && typeof lightbox.showModal === "function") {
        var lightboxImg = lightbox.querySelector(".lightbox-img");
        var lightboxCaption = lightbox.querySelector(".lightbox-caption");
        var closeButton = lightbox.querySelector(".lightbox-close");
        var prevButton = lightbox.querySelector(".lightbox-prev");
        var nextButton = lightbox.querySelector(".lightbox-next");

        var galleryItems = []; // the maps in the gallery that is open
        var currentIndex = 0;

        // Show one map from the current gallery
        function showItem(index) {
            var count = galleryItems.length;
            currentIndex = (index + count) % count; // wrap around at both ends
            var trigger = galleryItems[currentIndex];
            var thumb = trigger.querySelector("img");

            lightboxImg.src = trigger.dataset.full;
            lightboxImg.alt = thumb ? thumb.alt : "";
            lightboxCaption.textContent = (count > 1 ? (currentIndex + 1) + " / " + count + " \u2013 " : "") +
                (trigger.dataset.caption || "");
        }

        document.querySelectorAll(".lightbox-trigger").forEach(function (trigger) {
            trigger.addEventListener("click", function () {
                var gallery = trigger.dataset.gallery;

                // Maps with the same data-gallery value form one gallery
                galleryItems = gallery
                    ? Array.prototype.slice.call(document.querySelectorAll('.lightbox-trigger[data-gallery="' + gallery + '"]'))
                    : [trigger];

                var single = galleryItems.length < 2;
                prevButton.hidden = single;
                nextButton.hidden = single;

                showItem(galleryItems.indexOf(trigger));
                lightbox.showModal();
            });
        });

        prevButton.addEventListener("click", function () {
            showItem(currentIndex - 1);
        });

        nextButton.addEventListener("click", function () {
            showItem(currentIndex + 1);
        });

        // Left and right arrow keys move through the gallery
        lightbox.addEventListener("keydown", function (event) {
            if (galleryItems.length < 2) {
                return;
            }
            if (event.key === "ArrowLeft") {
                showItem(currentIndex - 1);
            } else if (event.key === "ArrowRight") {
                showItem(currentIndex + 1);
            }
        });

        closeButton.addEventListener("click", function () {
            lightbox.close();
        });

        // Close when clicking the dark backdrop outside the image
        lightbox.addEventListener("click", function (event) {
            if (event.target === lightbox) {
                lightbox.close();
            }
        });
    } else {
        // Older browsers without <dialog>: open the full image in a new tab
        document.querySelectorAll(".lightbox-trigger").forEach(function (trigger) {
            trigger.addEventListener("click", function () {
                window.open(trigger.dataset.full, "_blank", "noopener");
            });
        });
    }


    /* ---------- 6. Footer year ---------- */
    document.querySelectorAll(".js-year").forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

});

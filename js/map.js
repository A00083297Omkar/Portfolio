/* =========================================================
   map.js - interactive map on the contact page
   Omkar Ravsaheb Kumbharde - Portfolio
   ---------------------------------------------------------
   Uses the THIRD-PARTY library Leaflet 1.9.4
   (https://leafletjs.com, BSD-2-Clause licence), loaded from
   the unpkg CDN in contact.html.
   Map tiles (c) OpenStreetMap contributors.
   The code in this file that sets up the map is OWN CODE,
   written with help from Claude (Anthropic); prompts are
   listed in the Test & Evaluation report.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    var mapElement = document.getElementById("map");
    if (!mapElement) {
        return;
    }

    // If Leaflet could not load (e.g. offline), show a simple message instead
    if (typeof L === "undefined") {
        mapElement.innerHTML = '<p style="padding:16px">The map could not be loaded. I am based in Dublin, Ireland.</p>';
        return;
    }

    // Dublin city centre
    var dublin = [53.3498, -6.2603];

    var map = L.map(mapElement, {
        scrollWheelZoom: false // stops the page "sticking" when scrolling past the map
    }).setView(dublin, 11);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Approximate Dublin City area (links to the SDG 11 project study area)
    L.circle(dublin, {
        radius: 6000,
        color: "#315B85",
        fillColor: "#315B85",
        fillOpacity: 0.12,
        weight: 2
    }).addTo(map)
        .bindPopup("Dublin City: study area of my SDG 11 public transport accessibility project.");

    L.marker(dublin).addTo(map)
        .bindPopup("<strong>Omkar Kumbharde</strong><br>Based in Dublin, Ireland")
        .openPopup();

    // Allow scroll-zoom only after the visitor clicks on the map
    map.on("click", function () {
        map.scrollWheelZoom.enable();
    });
    map.on("mouseout", function () {
        map.scrollWheelZoom.disable();
    });
});

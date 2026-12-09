// ====== Configuration ======
// Paste your Unsplash Access Key here (from https://unsplash.com/developers).
const ACCESS_KEY = "KmZ9UNQ4zeEzZzBy9ssDVPR-aS2nx--Hum6uu1RHrJo";
const API_URL = "https://api.unsplash.com/search/photos";
const PER_PAGE = 12;

// ====== Page elements ======
const queryInput    = document.getElementById("query");
const searchBtn     = document.getElementById("searchBtn");
const moreBtn       = document.getElementById("moreBtn");
const statusText    = document.getElementById("status");
const results       = document.getElementById("results");
const viewer        = document.getElementById("viewer");
const viewerImg     = document.getElementById("viewerImg");
const viewerCaption = document.getElementById("viewerCaption");

// ====== State ======
let photos = [];       // all photos shown so far
let currentQuery = "";
let currentPage = 1;
let totalPages = 0;
let viewerIndex = -1;  // which photo is open in the viewer

// Build the full request URL for a search.
function buildUrl(query, page) {
    const params = new URLSearchParams({ query, page, per_page: PER_PAGE });
    return `${API_URL}?${params}`;
}

// =====================================================================
// 1) XMLHttpRequest (XHR)
// =====================================================================
function searchWithXHR(query, page) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", buildUrl(query, page));
    xhr.setRequestHeader("Authorization", `Client-ID ${ACCESS_KEY}`);
    xhr.responseType = "json";

    xhr.onload = function () {
        if (xhr.status === 200) {
            handleData(xhr.response, "XMLHttpRequest");
        } else {
            showError(`Request failed (HTTP ${xhr.status}).`);
        }
    };

    xhr.onerror = function () {
        showError("Network error. Check your connection.");
    };

    xhr.send();
}

// =====================================================================
// 2) Fetch with Promises (.then / .catch)
// =====================================================================
function searchWithPromises(query, page) {
    fetch(buildUrl(query, page), {
        headers: { Authorization: `Client-ID ${ACCESS_KEY}` }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Request failed (HTTP ${response.status}).`);
            }
            return response.json();
        })
        .then(data => handleData(data, "Fetch with Promises"))
        .catch(error => showError(error.message));
}

// =====================================================================
// 3) Fetch with Async/Await
// =====================================================================
async function searchWithAsync(query, page) {
    try {
        const response = await fetch(buildUrl(query, page), {
            headers: { Authorization: `Client-ID ${ACCESS_KEY}` }
        });
        if (!response.ok) {
            throw new Error(`Request failed (HTTP ${response.status}).`);
        }
        const data = await response.json();
        handleData(data, "Fetch with Async/Await");
    } catch (error) {
        showError(error.message);
    }
}

// Call whichever method is selected with the radio buttons.
function runSearch(page) {
    const method = document.querySelector('input[name="method"]:checked').value;
    statusText.className = "status";
    statusText.textContent = "Loading...";
    moreBtn.hidden = true;

    if (method === "xhr") {
        searchWithXHR(currentQuery, page);
    } else if (method === "promise") {
        searchWithPromises(currentQuery, page);
    } else {
        searchWithAsync(currentQuery, page);
    }
}

// ====== Handling the response ======
function handleData(data, methodName) {
    totalPages = data.total_pages;

    if (data.results.length === 0 && currentPage === 1) {
        statusText.textContent = `No photos found for "${currentQuery}".`;
        return;
    }

    data.results.forEach(photo => {
        photos.push(photo);
        results.appendChild(createCard(photo, photos.length - 1));
    });

    statusText.textContent =
        `${data.total.toLocaleString()} photos found for "${currentQuery}" ` +
        `(showing ${photos.length}, loaded with ${methodName}).`;
    moreBtn.hidden = currentPage >= totalPages;
}

function showError(message) {
    statusText.className = "status error";
    statusText.textContent = message;
}

// ====== DOM: create elements dynamically ======
function createCard(photo, index) {
    const card = document.createElement("div");
    card.className = "card";
    card.tabIndex = 0; // lets keyboard users focus the card

    const img = document.createElement("img");
    img.src = photo.urls.small;
    img.alt = photo.alt_description || "Unsplash photo";
    img.loading = "lazy";

    const info = document.createElement("div");
    info.className = "info";
    info.append("Photo by ");
    info.appendChild(photographerLink(photo));

    card.append(img, info);

    // Mouse events
    card.addEventListener("mouseenter", () => card.classList.add("hovered"));
    card.addEventListener("mouseleave", () => card.classList.remove("hovered"));
    card.addEventListener("click", event => {
        if (event.target.tagName !== "A") openViewer(index);
    });

    // Keyboard event: Enter opens the focused card
    card.addEventListener("keydown", event => {
        if (event.key === "Enter") openViewer(index);
    });

    return card;
}

// Link to the photographer's Unsplash profile (required attribution).
function photographerLink(photo) {
    const link = document.createElement("a");
    link.href = `${photo.user.links.html}?utm_source=cpit405_lab7&utm_medium=referral`;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = photo.user.name;
    return link;
}

// ====== Photo viewer ======
function openViewer(index) {
    viewerIndex = index;
    const photo = photos[index];
    viewerImg.src = photo.urls.regular;
    viewerImg.alt = photo.alt_description || "Unsplash photo";

    viewerCaption.textContent = "";
    if (photo.alt_description) {
        viewerCaption.append(photo.alt_description + " | ");
    }
    viewerCaption.append("Photo by ");
    viewerCaption.appendChild(photographerLink(photo));
    viewerCaption.append(` (${index + 1} of ${photos.length})`);

    viewer.hidden = false;
}

function closeViewer() {
    viewer.hidden = true;
    viewerIndex = -1;
}

function showNext(step) {
    if (photos.length === 0) return;
    const next = (viewerIndex + step + photos.length) % photos.length;
    openViewer(next);
}

// ====== Event listeners ======
function startSearch() {
    const query = queryInput.value.trim();
    if (query === "") {
        showError("Please enter a search term.");
        queryInput.focus();
        return;
    }
    if (ACCESS_KEY === "YOUR_ACCESS_KEY") {
        showError("Add your Unsplash Access Key at the top of script.js.");
        return;
    }
    currentQuery = query;
    currentPage = 1;
    photos = [];
    results.innerHTML = "";
    runSearch(currentPage);
}

searchBtn.addEventListener("click", startSearch);

// Keyboard: Enter in the search box starts a search
queryInput.addEventListener("keydown", event => {
    if (event.key === "Enter") startSearch();
});

moreBtn.addEventListener("click", () => {
    currentPage++;
    runSearch(currentPage);
});

document.getElementById("closeBtn").addEventListener("click", closeViewer);
document.getElementById("prevBtn").addEventListener("click", () => showNext(-1));
document.getElementById("nextBtn").addEventListener("click", () => showNext(1));

// Clicking the dark background (not the photo) closes the viewer
viewer.addEventListener("click", event => {
    if (event.target === viewer) closeViewer();
});

// Keyboard: Escape closes, arrow keys move between photos
document.addEventListener("keydown", event => {
    if (viewer.hidden) return;
    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowRight") showNext(1);
    if (event.key === "ArrowLeft") showNext(-1);
});

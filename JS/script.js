
// LOAD MOVIE DATA FROM JSON
let movieData = null;
let allMovies = [];

async function loadMovies() {

    try {

        const response = await fetch("DATA/movies.json");

        if (!response.ok) {
            throw new Error("Cannot load movies.json");
        }

        movieData = await response.json();

        // Collect all movies
        allMovies = movieData.sections.flatMap(
            section => section.movies || []
        );

        // Display original movie sections
        movieData.sections.forEach(section => {

            const container = document.getElementById(section.id);

            if (container) {
                renderMovies(container, section.movies);
            }

        });

        // Display saved favorites separately
        renderMyList();

    } catch (error) {

        console.error("Movie loading error:", error);

    }

}


// =====================================
// CREATE MOVIE CARDS
// =====================================

function renderMovies(container, movies) {

    container.innerHTML = "";

    movies.forEach(movie => {

        const card = document.createElement("div");

        card.className = "movie-card";

        // Store movie information in data attributes
        card.dataset.title = movie.title;
        card.dataset.category = movie.category;
        card.dataset.rating = movie.rating;
        card.dataset.description = movie.description;
        card.dataset.image = movie.image;

        // Create poster
        const poster = document.createElement("div");
        poster.className = "poster";

        const img = document.createElement("img");
        img.src = movie.image;
        img.alt = movie.title;
        img.loading = "lazy";

        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = "⭐ " + movie.rating;

        poster.appendChild(img);
        poster.appendChild(badge);

        // Create favorite button
        const favoriteBtn = document.createElement("button");

        favoriteBtn.className = "favorite-btn";
        favoriteBtn.dataset.movieId = movie.id;

        // Check whether this movie is already favorited
        favoriteBtn.innerHTML = isFavorite(movie.id) ? "♥" : "♡";
        favoriteBtn.classList.toggle("active", isFavorite(movie.id));

        // Favorite button click
        favoriteBtn.addEventListener("click", function(event) {

        // Prevent opening the movie detail page
         event.stopPropagation();

         toggleFavorite(movie.id);

        // Refresh My Watchlist, then every heart on the page
        renderMyList();
        updateFavoriteButtons();
    });
    poster.appendChild(favoriteBtn);
    // Make every heart on the page match what is saved
    function updateFavoriteButtons() {
        document.querySelectorAll(".favorite-btn").forEach(btn => {

            const favorited = isFavorite(btn.dataset.movieId);
    
            btn.innerHTML = favorited ? "♥    " : "♡";
            btn.classList.toggle("active", favorited);

    });

}
        // Create movie information
        const cardInfo = document.createElement("div");
        cardInfo.className = "card-info";

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const category = document.createElement("p");
        category.textContent = movie.category;

        cardInfo.appendChild(title);
        cardInfo.appendChild(category);

        // Put everything inside the card
        card.appendChild(poster);
        card.appendChild(cardInfo);

        // Open modal when clicking a card
        // Open movie details page when clicking a card
        card.addEventListener("click", function() {
            window.location.href = `movie.html?id=${movie.id}`;
        });

        container.appendChild(card);

    });

}

// =====================================
// CLOSE POPUP
// =====================================

function closeModal() {

    document.getElementById("movieModal").style.display = "none";

}


// Close popup when clicking outside

document.getElementById("movieModal")?.addEventListener(
    "click",
    function(event) {

        if (event.target === this) {
            closeModal();
        }

    }
);
// ==============================
// FAVORITE MOVIE SYSTEM
// ==============================

function getFavoriteMovies() {

    return JSON.parse(
        localStorage.getItem("trioflexFavorites")
    ) || [];

}


// Check if movie is favorited
function isFavorite(movieId) {

    return getFavoriteMovies().some(
        id => String(id) === String(movieId)
    );

}


// Add or remove favorite
function toggleFavorite(movieId) {

    let favorites = getFavoriteMovies();

    if (isFavorite(movieId)) {

        favorites = favorites.filter(
            id => String(id) !== String(movieId)
        );

    } else {

        favorites.push(movieId);

    }

    localStorage.setItem(
        "trioflexFavorites",
        JSON.stringify(favorites)
    );

}

// =====================================
// FEATURED MOVIE (HERO)
// =====================================

function showFeaturedInfo() {

    if (movieData && movieData.featured) {

        openModal(movieData.featured);

    }

}

// =====================================
// OPEN MOVIE INFO POPUP
// =====================================

function openModal(movie) {

    document.getElementById("modalImage").src =
        movie.image;

    document.getElementById("modalTitle").textContent =
        movie.title;

    document.getElementById("modalCategory").textContent =
        movie.category;

    document.getElementById("modalDescription").textContent =
        movie.description;

    document.getElementById("movieModal").style.display =
        "flex";

}

// =====================================
// WATCH BUTTON
// =====================================

function showFeaturedInfo() {

    if (!movieData || !movieData.featured) {
        return;
    }

    // Find Hidden Love in all movie sections
    const featuredMovie = allMovies.find(movie =>
        movie.id === movieData.featured.id
    );

    if (featuredMovie) {

        openModal(featuredMovie);

    } else {

        // Use featured information if not found in movie lists
        openModal(movieData.featured);

    }

}


// =====================================
// WATCH FEATURED MOVIE TRAILER
// =====================================

// =====================================
// FEATURED MOVIE (HERO)
// =====================================

function showFeaturedInfo() {

    if (!movieData || !movieData.featured) {
        return;
    }

    // Find Hidden Love in all movie sections
    const featuredMovie = allMovies.find(movie =>
        movie.id === movieData.featured.id
    );

    if (featuredMovie) {

        openModal(featuredMovie);

    } else {

        // Use featured information if not found in movie lists
        openModal(movieData.featured);

    }

}


// =====================================
// WATCH FEATURED TRAILER
// =====================================

function watchFeatured() {

    if (!movieData || !movieData.featured) {
        return;
    }

    const trailer = movieData.featured.trailer;

    if (trailer) {

        window.open(
            trailer,
            "_blank",
            "noopener,noreferrer"
        );

    } else {

        alert("Trailer is not available.");

    }

}

// =====================================
// FILTER MOVIES BY GENRE
// =====================================

const genreButtons = document.querySelectorAll(".genre-card");

genreButtons.forEach(button => {

    button.addEventListener("click", function() {

        const selectedGenre = this.dataset.genre.toLowerCase();

        // Update active button
        genreButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        // Clear search
        searchInput.value = "";

        const sections = document.querySelectorAll(".movie-section");

        const trendingSection = document.getElementById("popular");
        const trendingContainer = document.getElementById("trendingMovies");

        // Show all movies
        if (selectedGenre === "all") {

         // Show every movie section, including My Watchlist
        sections.forEach(section => {
             section.style.display = "";

             const heading = section.querySelector("h2");
             
             if (heading && sectionHeadings[section.id]) {
            
                heading.textContent = sectionHeadings[section.id];
             }

            });

            // Restore original movie sections
            movieData.sections.forEach(section => {

                const container = document.getElementById(section.id);

                    if(container){
                        renderMovies(container, section.movies);
                    }
            });
            // Restore My Watchlist
            renderMyList();
            return;
        }

        // Hide other sections
        sections.forEach(section => {
            section.style.display = "none";
        });

        // Show filtered results
        trendingSection.style.display = "block";

        trendingSection.querySelector("h2").textContent =
            this.textContent.trim() + " Movies";

        // Find matching movies
        const filteredMovies = allMovies.filter(movie => {

            return movie.genre.some(genre =>
                genre.toLowerCase() === selectedGenre
            );

        });

        // Render results
        if (filteredMovies.length > 0) {

            renderMovies(trendingContainer, filteredMovies);

        } else {

            trendingContainer.innerHTML =
                "<p style='color:#888; padding:20px;'>" +
                "No movies found in this genre." +
                "</p>";

        }

    });

});

// ==============================
// DISPLAY MY WATCHLIST
// ==============================

function renderMyList() {

    const myListContainer = document.getElementById("myListContainer");

    if (!myListContainer) return;

    // Get favorite movie IDs from localStorage
    const favorites = JSON.parse(
        localStorage.getItem("trioflexFavorites")
    ) || [];

    // Find movies that match the saved IDs
    const myMovies = allMovies.filter(movie =>
        favorites.some(id => String(id) === String(movie.id))
    );

    // Show message if watchlist is empty
    if (myMovies.length === 0) {

        myListContainer.innerHTML = "<p></p>";

        return;
    }

    // Display favorite movies
    renderMovies(myListContainer, myMovies);
}
// =====================================
// SEARCH MOVIES
// =====================================

const searchInput = document.getElementById("searchInput");

const sectionHeadings = {
    popular: "Trending Now",
    movies: "Popular Movies",
    dramas: "Popular Dramas",
    anime: "Popular Anime",
    mylist: "My Watchlist"
};

searchInput?.addEventListener("input", function() {

    const keyword = this.value.toLowerCase().trim();

    const sections = document.querySelectorAll(".movie-section");

    const trendingSection = document.getElementById("popular");

    const trendingContainer = document.getElementById("trendingMovies");

    // If search is empty, restore original sections
    if (keyword === "") {

        sections.forEach(section => {

            section.style.display = "";

            const heading = section.querySelector("h2");

            heading.textContent = sectionHeadings[section.id];

        });

        movieData.sections.forEach(section => {

            const container = document.getElementById(section.id);

            renderMovies(container, section.movies);

        });

        return;

    }

    // Hide all movie sections
    sections.forEach(section => {
        section.style.display = "none";
    });

    // Show search results in Trending section
    trendingSection.style.display = "block";

    trendingSection.querySelector("h2").textContent =
        "🔍 Search Results";

    // Find matching movies
    const results = allMovies.filter(movie => {

        return (
            movie.title.toLowerCase().includes(keyword) ||
            movie.category.toLowerCase().includes(keyword) ||
            movie.genre.some(genre =>
                genre.toLowerCase().includes(keyword)
            )
        );

    });

    // Display matching results
    if (results.length > 0) {

        renderMovies(trendingContainer, results);

    } else {

        trendingContainer.innerHTML =
            "<p style='color:#888; padding:20px;'>" +
            "No movies found. Try again." +
            "</p>";

    }

});


// =====================================
// NAVBAR SCROLL EFFECT
// =====================================

const navbar = document.querySelector(".navbar");

function handleNavbarScroll() {

    if (!navbar) return;

    if (window.scrollY > 50) {

        navbar.classList.add("scrolled");

    } else {

        navbar.classList.remove("scrolled");

    }

}

window.addEventListener("scroll", handleNavbarScroll);

handleNavbarScroll();


// =====================================
// START WEBSITE
// =====================================

if (document.querySelector(".movie-section")) {
    loadMovies();
}


// =====================================
// LOGIN / SIGN UP
// =====================================
// Accounts are saved in THIS browser only (localStorage).
// That is fine for a class project, but it is not real security:
// a real website needs a server to store and check passwords.

const AUTH_USERS_KEY = "trioflexUsers";
const AUTH_CURRENT_KEY = "trioflexCurrentUser";


// ------------------------------
// Saved accounts
// ------------------------------

function getAuthUsers() {

    try {

        const users = JSON.parse(localStorage.getItem(AUTH_USERS_KEY));

        return Array.isArray(users) ? users : [];

    } catch (error) {

        return [];

    }

}

function saveAuthUsers(users) {

    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));

}


// ------------------------------
// Who is logged in
// "Remember me" keeps the login after the browser closes
// (localStorage). Without it, the login ends when the tab
// closes (sessionStorage).
// ------------------------------

function getCurrentUser() {

    try {

        return JSON.parse(
            sessionStorage.getItem(AUTH_CURRENT_KEY) ||
            localStorage.getItem(AUTH_CURRENT_KEY)
        );

    } catch (error) {

        return null;

    }

}

function setCurrentUser(user, remember) {

    // Never store the password data here, only name + email
    const data = JSON.stringify({
        fullName: user.fullName,
        email: user.email
    });

    logoutUser();

    (remember ? localStorage : sessionStorage).setItem(AUTH_CURRENT_KEY, data);

}

function logoutUser() {

    try {

        localStorage.removeItem(AUTH_CURRENT_KEY);
        sessionStorage.removeItem(AUTH_CURRENT_KEY);

    } catch (error) {

        // Storage is blocked, nothing to remove

    }

}


// ------------------------------
// Password hashing
// Passwords are saved as a salted SHA-256 hash, never as plain text.
// ------------------------------

function makeSalt() {

    const bytes = new Uint8Array(16);

    crypto.getRandomValues(bytes);

    return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");

}

async function hashPassword(password, salt) {

    const bytes = new TextEncoder().encode(salt + ":" + password);

    // crypto.subtle only exists on https or localhost
    if (window.crypto && crypto.subtle) {

        const digest = await crypto.subtle.digest("SHA-256", bytes);

        return Array.from(new Uint8Array(digest), b =>
            b.toString(16).padStart(2, "0")
        ).join("");

    }

    // Plain http on a network address (for example testing on a phone)
    return sha256Fallback(bytes);

}

// Small SHA-256 used only when crypto.subtle is not available
function sha256Fallback(bytes) {

    // Constants = fractional parts of the cube / square roots of the first primes
    const primes = [];

    for (let n = 2; primes.length < 64; n++) {
        if (primes.every(p => n % p)) primes.push(n);
    }

    const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
    const K = primes.map(p => frac(Math.cbrt(p)));
    let H = primes.slice(0, 8).map(p => frac(Math.sqrt(p)));

    // Pad the message to a multiple of 64 bytes
    const length = bytes.length;
    const padded = new Uint8Array(((length + 9 + 63) >> 6) << 6);
    padded.set(bytes);
    padded[length] = 0x80;

    const view = new DataView(padded.buffer);
    view.setUint32(padded.length - 8, Math.floor(length / 0x20000000));
    view.setUint32(padded.length - 4, (length << 3) >>> 0);

    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    const w = new Int32Array(64);

    for (let i = 0; i < padded.length; i += 64) {

        for (let t = 0; t < 16; t++) {
            w[t] = view.getUint32(i + t * 4);
        }

        for (let t = 16; t < 64; t++) {
            const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
            const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
            w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
        }

        let [a, b, c, d, e, f, g, h] = H;

        for (let t = 0; t < 64; t++) {
            const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
            const ch = (e & f) ^ (~e & g);
            const t1 = (h + S1 + ch + K[t] + w[t]) | 0;
            const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const t2 = (S0 + maj) | 0;

            h = g; g = f; f = e; e = (d + t1) | 0;
            d = c; c = b; b = a; a = (t1 + t2) | 0;
        }

        H = [a, b, c, d, e, f, g, h].map((value, index) => (H[index] + value) | 0);

    }

    return H.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");

}

// Returns what is missing from a new password (empty list = OK)
function getPasswordProblems(password) {

    const problems = [];

    if (password.length < 8) problems.push("at least 8 characters");
    if (!/[A-Za-z]/.test(password)) problems.push("a letter");
    if (!/[0-9]/.test(password)) problems.push("a number");
    if (!/[^A-Za-z0-9]/.test(password)) problems.push("a symbol (like @ # $ !)");

    return problems;

}


// ------------------------------
// Navbar button on the Home page:
// "Login" opens login.html, "Logout" signs out.
// ------------------------------

function initNavAuthButton() {

    const button = document.getElementById("navLoginBtn");

    if (!button) return;

    const user = getCurrentUser();

    if (user) {

        button.textContent = "Logout";
        button.title = "Signed in as " + (user.fullName || user.email);

        button.addEventListener("click", function() {
            logoutUser();
            window.location.reload();
        });

    } else {

        button.addEventListener("click", function() {
            window.location.href = "login.html";
        });

    }

}


// ------------------------------
// login.html
// ------------------------------

function initAuthPage() {

    const form = document.getElementById("authForm");

    // Not the login page, nothing to do
    if (!form) return;

    const byId = id => document.getElementById(id);

    const title = byId("authTitle");
    const subtitle = byId("authSubtitle");
    const nameField = byId("authNameField");
    const nameInput = byId("authName");
    const emailInput = byId("authEmail");
    const passwordInput = byId("authPassword");
    const eyeButton = byId("authEye");
    const hint = byId("authHint");
    const options = byId("authOptions");
    const remember = byId("authRemember");
    const message = byId("authMessage");
    const submitButton = byId("authSubmit");
    const submitText = byId("authSubmitText");
    const switchText = byId("authSwitchText");
    const switchButton = byId("authSwitch");

    // All the words that change between the two modes
    const MODES = {
        login: {
            title: "Login",
            subtitle: "Welcome back! Please login to continue.",
            submit: "Login",
            switchText: "Don't have an account?",
            switchLabel: "Sign Up",
            switchTo: "signup",
            passwordType: "current-password"
        },
        signup: {
            title: "Sign Up",
            subtitle: "Create an account to start watching.",
            submit: "Sign Up",
            switchText: "Already have an account?",
            switchLabel: "Login",
            switchTo: "login",
            passwordType: "new-password"
        }
    };

    let mode = "login";


    // ---------- messages ----------

    function showMessage(text, type) {
        message.textContent = text;
        message.className = "auth-message is-" + type;
        message.hidden = false;
    }

    function clearMessage() {
        message.hidden = true;
        message.textContent = "";
    }

    function clearInvalid() {
        form.querySelectorAll("[aria-invalid]").forEach(field => {
            field.removeAttribute("aria-invalid");
        });
    }

    function setBusy(busy) {
        submitButton.disabled = busy;
    }

    // Show an error, mark the field and put the cursor there
    function fail(text, field) {
        showMessage(text, "error");
        setBusy(false);

        if (field) {
            field.setAttribute("aria-invalid", "true");
            field.focus();
        }
    }


    // ---------- Login <-> Sign Up ----------

    function setMode(newMode) {

        mode = newMode;

        const text = MODES[mode];
        const isSignUp = mode === "signup";

        title.textContent = text.title;
        subtitle.textContent = text.subtitle;
        submitText.textContent = text.submit;
        switchText.textContent = text.switchText;
        switchButton.textContent = text.switchLabel;
        switchButton.dataset.authMode = text.switchTo;

        nameField.hidden = !isSignUp;
        nameInput.disabled = !isSignUp;
        hint.hidden = !isSignUp;
        options.hidden = isSignUp;
        passwordInput.autocomplete = text.passwordType;

        // Highlight the matching button in the navbar
        document.querySelectorAll(".auth-nav-btn").forEach(button => {
            button.classList.toggle("is-active", button.dataset.authMode === mode);
        });

        clearMessage();
        clearInvalid();

    }

    document.querySelectorAll("[data-auth-mode]").forEach(button => {
        button.addEventListener("click", function() {
            setMode(this.dataset.authMode);
        });
    });


    // ---------- show / hide password ----------

    eyeButton.addEventListener("click", function() {

        const show = passwordInput.type === "password";
        const icon = eyeButton.querySelector("i");

        passwordInput.type = show ? "text" : "password";
        icon.className = show ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";

        eyeButton.setAttribute("aria-label", show ? "Hide password" : "Show password");
        eyeButton.setAttribute("aria-pressed", String(show));

    });


    // ---------- buttons that are not connected yet ----------

    byId("authForgot").addEventListener("click", function() {
        showMessage("Password reset isn't available yet.", "info");
    });

    document.querySelectorAll(".auth-social-btn").forEach(button => {
        button.addEventListener("click", function() {
            showMessage(this.dataset.provider + " sign-in isn't available yet.", "info");
        });
    });

    // Remove the red border as soon as the person starts fixing a field
    form.addEventListener("input", function(event) {
        event.target.removeAttribute("aria-invalid");
    });


    // ---------- Sign Up ----------

    async function handleSignUp(name, email, password) {

        const problems = getPasswordProblems(password);

        if (problems.length > 0) {
            return fail("Password needs " + problems.join(", ") + ".", passwordInput);
        }

        const users = getAuthUsers();

        if (users.some(user => user.email === email)) {
            return fail("An account with this email already exists. Try logging in.", emailInput);
        }

        const salt = makeSalt();

        users.push({
            fullName: name,
            email: email,
            salt: salt,
            hash: await hashPassword(password, salt)
        });

        saveAuthUsers(users);

        // Go back to the Login form with the email filled in
        nameInput.value = "";
        passwordInput.value = "";
        setMode("login");
        emailInput.value = email;
        setBusy(false);
        showMessage("Account created! Please log in.", "success");
        passwordInput.focus();

    }


    // ---------- Login ----------

    async function handleLogin(email, password) {

        const user = getAuthUsers().find(item => item.email === email);

        const passwordOk = user &&
            (await hashPassword(password, user.salt)) === user.hash;

        // Same message for "no such email" and "wrong password"
        if (!passwordOk) {
            return fail("Incorrect email or password.", passwordInput);
        }

        setCurrentUser(user, remember.checked);

        const firstName = (user.fullName || "").split(" ")[0];

        showMessage(
            "Welcome back" + (firstName ? ", " + firstName : "") +
            "! Taking you to the movies...",
            "success"
        );

        setTimeout(function() {
            window.location.href = "home.html";
        }, 900);

    }


    // ---------- Submit (button click OR pressing Enter) ----------

    form.addEventListener("submit", async function(event) {

        event.preventDefault();

        clearMessage();
        clearInvalid();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        if (mode === "signup" && !name) {
            return fail("Please enter your full name.", nameInput);
        }

        if (!email || !emailInput.checkValidity()) {
            return fail("Please enter a valid email address.", emailInput);
        }

        if (!password) {
            return fail("Please enter your password.", passwordInput);
        }

        setBusy(true);

        try {

            if (mode === "signup") {
                await handleSignUp(name, email, password);
            } else {
                await handleLogin(email, password);
            }

        } catch (error) {

            console.error("Login error:", error);

            fail("Something went wrong. Please try again.");

        }

    });


    // login.html#signup opens the Sign Up form directly
    setMode(window.location.hash === "#signup" ? "signup" : "login");

}

initNavAuthButton();
initAuthPage();


function initNavScrollCenter() {

    const navLinks = document.querySelectorAll(".navbar nav a");

    if (navLinks.length === 0) return;

    navLinks.forEach(link => {

        link.addEventListener("click", function(event) {

            event.preventDefault();

            const hash = this.getAttribute("href");

            // "Home" link -> scroll back to the top
            if (!hash || hash === "#") {
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }

            const target = document.querySelector(hash);

            if (!target) return;

            // If a genre filter or search is hiding the sections,
            // go back to "All" first so the section is visible again
            if (target.offsetParent === null) {
                document
                    .querySelector('.genre-card[data-genre="All"]')
                    ?.click();
            }

            const headerHeight = navbar ? navbar.offsetHeight : 75;
            const visibleHeight = window.innerHeight - headerHeight;
            const rect = target.getBoundingClientRect();

            // Centered in the space under the navbar.
            // If the section is taller than the screen, align it
            // just under the navbar instead.
            const gap = rect.height < visibleHeight
                ? (visibleHeight - rect.height) / 2
                : 10;

            const top = window.scrollY + rect.top - headerHeight - gap;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: "smooth"
            });

        });

    });

}

initNavScrollCenter();

let movieData = null;
let allMovies = [];

const searchInput = document.getElementById("searchInput");

const sectionHeadings = {
    popular: "Trending Now",
    movies: "Popular Movies",
    dramas: "Popular Dramas",
    anime: "Popular Anime",
    mylist: "My Watchlist"
};


// =====================================
// LOAD MOVIE DATA FROM JSON
// =====================================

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

        // Display original movie sections and the saved watchlist
        renderOriginalSections();
        renderMyList();

    } catch (error) {

        console.error("Movie loading error:", error);

    }

}


// Render the movie rows that come from movies.json
function renderOriginalSections() {

    if (!movieData) return;

    movieData.sections.forEach(section => {

        const container = document.getElementById(section.id);

        if (container) {
            renderMovies(container, section.movies);
        }

    });

}


// Show every section again and reset headings (used by "All" genre and empty search)
function restoreAllSections() {

    document.querySelectorAll(".movie-section").forEach(section => {

        section.style.display = "";

        const heading = section.querySelector("h2");

        if (heading && sectionHeadings[section.id]) {
            heading.textContent = sectionHeadings[section.id];
        }

    });

    renderOriginalSections();
    renderMyList();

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
        const favorited = isFavorite(movie.id);

        const favoriteBtn = document.createElement("button");
        favoriteBtn.className = "favorite-btn";
        favoriteBtn.dataset.movieId = movie.id;
        favoriteBtn.innerHTML = favorited ? "♥" : "♡";
        favoriteBtn.classList.toggle("active", favorited);

        favoriteBtn.addEventListener("click", function (event) {

            // Prevent opening the movie detail page
            event.stopPropagation();

            toggleFavorite(movie.id);

            // Refresh My Watchlist, then every heart on the page
            renderMyList();
            updateFavoriteButtons();

        });

        poster.appendChild(favoriteBtn);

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

        // Open movie details page when clicking a card
        card.addEventListener("click", function () {
            window.location.href = `movie.html?id=${movie.id}`;
        });

        container.appendChild(card);

    });

}


// =====================================
// FAVORITE MOVIE SYSTEM
// =====================================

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


// Make every heart on the page match what is saved
function updateFavoriteButtons() {

    document.querySelectorAll(".favorite-btn").forEach(btn => {

        const favorited = isFavorite(btn.dataset.movieId);

        btn.innerHTML = favorited ? "♥" : "♡";
        btn.classList.toggle("active", favorited);

    });

}


// =====================================
// DISPLAY MY WATCHLIST
// =====================================

function renderMyList() {

    const myListContainer = document.getElementById("myListContainer");

    if (!myListContainer) return;

    const favorites = getFavoriteMovies();

    // Find movies that match the saved IDs
    const myMovies = allMovies.filter(movie =>
        favorites.some(id => String(id) === String(movie.id))
    );

    // Leave the list empty if there are no favorites
    if (myMovies.length === 0) {
        myListContainer.innerHTML = "<p></p>";
        return;
    }

    renderMovies(myListContainer, myMovies);

}


// =====================================
// MOVIE INFO POPUP (used by "More Info")
// =====================================

function openModal(movie) {

    document.getElementById("modalImage").src = movie.image;
    document.getElementById("modalTitle").textContent = movie.title;
    document.getElementById("modalCategory").textContent = movie.category;
    document.getElementById("modalDescription").textContent = movie.description;
    document.getElementById("movieModal").style.display = "flex";

}

function closeModal() {

    document.getElementById("movieModal").style.display = "none";

}

// Close popup when clicking outside of it
document.getElementById("movieModal")?.addEventListener(
    "click",
    function (event) {

        if (event.target === this) {
            closeModal();
        }

    }
);


// =====================================
// FEATURED MOVIE (HERO)
// =====================================

function showFeaturedInfo() {

    if (!movieData || !movieData.featured) return;

    // Use the full movie entry if it exists, otherwise the featured data
    const featuredMovie = allMovies.find(movie =>
        movie.id === movieData.featured.id
    );

    openModal(featuredMovie || movieData.featured);

}

function watchFeatured() {

    if (!movieData || !movieData.featured) return;

    const trailer = movieData.featured.trailer;

    if (trailer) {

        window.open(trailer, "_blank", "noopener,noreferrer");

    } else {

        alert("Trailer is not available.");

    }

}


// =====================================
// FILTER MOVIES BY GENRE
// =====================================

const genreButtons = document.querySelectorAll(".genre-card");

genreButtons.forEach(button => {

    button.addEventListener("click", function () {

        const selectedGenre = this.dataset.genre.toLowerCase();

        // Update active button
        genreButtons.forEach(btn => btn.classList.remove("active"));
        this.classList.add("active");

        // Clear search
        if (searchInput) searchInput.value = "";

        // "All" restores the normal page
        if (selectedGenre === "all") {
            restoreAllSections();
            return;
        }

        showFilteredResults(
            this.textContent.trim() + " Movies",
            allMovies.filter(movie =>
                (movie.genre || []).some(genre =>
                    genre.toLowerCase() === selectedGenre
                )
            ),
            "No movies found in this genre."
        );

    });

});


// Hide all sections and show a list of movies inside the Trending section
function showFilteredResults(headingText, movies, emptyMessage) {

    const trendingSection = document.getElementById("popular");
    const trendingContainer = document.getElementById("trendingMovies");

    if (!trendingSection || !trendingContainer) return;

    document.querySelectorAll(".movie-section").forEach(section => {
        section.style.display = "none";
    });

    trendingSection.style.display = "block";
    trendingSection.querySelector("h2").textContent = headingText;

    if (movies.length > 0) {

        renderMovies(trendingContainer, movies);

    } else {

        trendingContainer.innerHTML =
            "<p style='color:#888; padding:20px;'>" +
            emptyMessage +
            "</p>";

    }

}


// =====================================
// SEARCH MOVIES
// =====================================

searchInput?.addEventListener("input", function () {

    const keyword = this.value.toLowerCase().trim();

    // Empty search: restore the normal page
    if (keyword === "") {
        restoreAllSections();
        return;
    }

    const results = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(keyword) ||
        movie.category.toLowerCase().includes(keyword) ||
        (movie.genre || []).some(genre =>
            genre.toLowerCase().includes(keyword)
        )
    );

    showFilteredResults(
        "🔍 Search Results",
        results,
        "No movies found. Try again."
    );

});


// =====================================
// NAVBAR SCROLL EFFECT
// =====================================

const navbar = document.querySelector(".navbar");

function handleNavbarScroll() {

    if (!navbar) return;

    navbar.classList.toggle("scrolled", window.scrollY > 50);

}

window.addEventListener("scroll", handleNavbarScroll);
handleNavbarScroll();


// =====================================
// START HOME PAGE
// =====================================

if (document.querySelector(".movie-section")) {
    loadMovies();
}


// =====================================
// LOGIN PAGE
// =====================================

let isLoginMode = true;
let featureAlertTimer;

// "Explore Now"
function exploreClick() {
    window.location.href = "index.html";
}

// Forgot password / Google / Facebook / Apple links
function showUnavailable(event, type) {
    if (event) event.preventDefault();
    showFormAlert("This feature is not available yet.");
}

function showFormAlert(message, isSuccess = false) {
    const alertBox = document.getElementById("feature-alert");
    const alertText = document.getElementById("feature-alert-text");
    if (!alertBox || !alertText) return;

    alertText.innerText = message;
    alertBox.style.display = "block";

    if (isSuccess) {
        alertBox.style.borderColor = "#38e48e";
        alertBox.style.backgroundColor = "rgba(56, 228, 142, 0.14)";
        alertText.style.color = "#38e48e";
    } else {
        alertBox.style.borderColor = "rgba(255, 255, 255, 0.14)";
        alertBox.style.backgroundColor = "rgba(255, 255, 255, 0.06)";
        alertText.style.color = "#e2e5ee";
    }

    clearTimeout(featureAlertTimer);
    featureAlertTimer = setTimeout(function () {
        alertBox.style.display = "none";
    }, 3500);
}

// Get the three form inputs and their error labels in one place
function getFormFields() {
    return {
        usernameInput: document.getElementById("username"),
        emailInput: document.getElementById("email"),
        passwordInput: document.getElementById("password"),
        nameError: document.getElementById("name-error"),
        emailError: document.getElementById("email-error"),
        passwordError: document.getElementById("password-error")
    };
}

document.addEventListener("DOMContentLoaded", function () {

    const toggleEye = document.querySelector(".toggle-eye");
    const eyeIcon = document.querySelector(".fa-eye");
    const eyeSlashIcon = document.querySelector(".fa-eye-slash");
    const f = getFormFields();

    // Show / hide password
    if (toggleEye && f.passwordInput) {
        toggleEye.addEventListener("click", function () {
            const isHidden = f.passwordInput.type === "password";

            f.passwordInput.type = isHidden ? "text" : "password";
            if (eyeIcon) eyeIcon.style.display = isHidden ? "inline-block" : "none";
            if (eyeSlashIcon) eyeSlashIcon.style.display = isHidden ? "none" : "inline-block";
        });
    }

    // Clear an error as soon as the user starts typing again
    [
        [f.usernameInput, f.nameError],
        [f.emailInput, f.emailError],
        [f.passwordInput, f.passwordError]
    ].forEach(function ([inputEl, errorEl]) {
        if (inputEl) {
            inputEl.addEventListener("input", function () {
                inputEl.classList.remove("error");
                if (errorEl) errorEl.innerText = "";
            });
        }
    });

});

function showFieldError(inputEl, errorEl, message) {
    if (inputEl) inputEl.classList.add("error");
    if (errorEl) errorEl.innerText = message;
}

function clearAllErrors() {
    const f = getFormFields();

    [
        [f.usernameInput, f.nameError],
        [f.emailInput, f.emailError],
        [f.passwordInput, f.passwordError]
    ].forEach(function ([inputEl, errorEl]) {
        if (inputEl) inputEl.classList.remove("error");
        if (errorEl) errorEl.innerText = "";
    });
}

// Switch between Login and Sign Up
function setFormMode(loginMode) {
    isLoginMode = loginMode;
    clearAllErrors();

    const loginBtn = document.querySelector(".btn-login-nav");
    const signupBtn = document.querySelector(".btn-signup-nav");
    if (loginBtn) loginBtn.classList.toggle("active", loginMode);
    if (signupBtn) signupBtn.classList.toggle("active", !loginMode);

    const title = document.getElementById("form-title");
    const subtitle = document.getElementById("form-subtitle");
    const nameGroup = document.getElementById("name-group");
    const loginOptions = document.getElementById("login-options");
    const submitBtn = document.getElementById("submit-btn");
    const switchText = document.getElementById("switch-text");
    const switchLink = document.getElementById("switch-link");

    if (title) title.innerText = loginMode ? "Login" : "Sign Up";
    if (subtitle) subtitle.innerText = loginMode
        ? "Welcome back! Please login to continue."
        : "Create an account to start watching.";
    if (nameGroup) nameGroup.style.display = loginMode ? "none" : "block";
    if (loginOptions) loginOptions.style.display = loginMode ? "block" : "none";
    if (submitBtn) submitBtn.innerText = loginMode ? "Login ➔" : "Sign Up ➔";
    if (switchText) switchText.innerText = loginMode
        ? "Don't have an account?"
        : "Already have an account?";
    if (switchLink) switchLink.innerText = loginMode ? "Sign Up" : "Login";
}

function showLogin() {
    setFormMode(true);
}

function showSignUp() {
    setFormMode(false);
}

function toggleFormMode(event) {
    if (event) event.preventDefault();
    setFormMode(!isLoginMode);
}

function getUsers() {
    const data = localStorage.getItem("users");
    return data ? JSON.parse(data) : [];
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function handleFormSubmit(event) {
    if (event) event.preventDefault();
    clearAllErrors();

    const f = getFormFields();

    let hasError = false;
    const fullName = f.usernameInput ? f.usernameInput.value.trim() : "";
    const email = f.emailInput ? f.emailInput.value.trim().toLowerCase() : "";
    const password = f.passwordInput ? f.passwordInput.value : "";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!isLoginMode && fullName === "") {
        showFieldError(f.usernameInput, f.nameError, "Please enter your Full Name");
        hasError = true;
    }

    if (email === "") {
        showFieldError(f.emailInput, f.emailError, "Please enter your Email");
        hasError = true;
    } else if (!emailPattern.test(email)) {
        showFieldError(f.emailInput, f.emailError, "Email format is invalid");
        hasError = true;
    }

    const pwErrors = [];
    if (password.length < 8) pwErrors.push("At least 8 characters");
    if (!/[A-Za-z]/.test(password)) pwErrors.push("Must contain a letter (A-Z / a-z)");
    if (!/[0-9]/.test(password)) pwErrors.push("Must contain a number (0-9)");
    if (!/[^A-Za-z0-9]/.test(password)) pwErrors.push("Must contain a special character (@, #, $, !)");

    if (password === "") {
        showFieldError(f.passwordInput, f.passwordError, "Please enter your Password");
        hasError = true;
    } else if (pwErrors.length > 0) {
        showFieldError(f.passwordInput, f.passwordError, "Password requirements: " + pwErrors.join(", "));
        hasError = true;
    }

    if (hasError) return;

    const users = getUsers();

    // SIGN UP
    if (!isLoginMode) {
        const exists = users.some(u => u.email === email);

        if (exists) {
            showFieldError(f.emailInput, f.emailError, "Email is already registered!");
            return;
        }

        users.push({ fullName: fullName, email: email, password: password });
        saveUsers(users);

        if (f.passwordInput) f.passwordInput.value = "";
        showLogin();
        showFormAlert("Sign Up successful! Please login.", true);
        return;
    }

    // LOGIN
    const matchedUser = users.find(u => u.email === email && u.password === password);

    if (!matchedUser) {
        showFieldError(f.passwordInput, f.passwordError, "Email or Password is incorrect!");
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify(matchedUser));
    window.location.href = "index.html";
}

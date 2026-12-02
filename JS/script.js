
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

console.log("script.js loaded!");

let isLoginMode = true;
let featureAlertTimer;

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

document.addEventListener("DOMContentLoaded", function () {
  // បង្ហាញ ឬលាក់ពាក្យសម្ងាត់
  const toggleEye = document.querySelector(".toggle-eye");
  const passwordInput = document.getElementById("password");
  const eyeIcon = document.querySelector(".fa-eye");
  const eyeSlashIcon = document.querySelector(".fa-eye-slash");

  if (toggleEye && passwordInput) {
    toggleEye.addEventListener("click", function () {
      const isHidden = passwordInput.type === "password";
      if (isHidden) {
        passwordInput.type = "text";
        if (eyeIcon) eyeIcon.style.display = "inline-block";
        if (eyeSlashIcon) eyeSlashIcon.style.display = "none";
      } else {
        passwordInput.type = "password";
        if (eyeSlashIcon) eyeSlashIcon.style.display = "inline-block";
        if (eyeIcon) eyeIcon.style.display = "none";
      }
    });
  }

  const usernameInput = document.getElementById("username");
  const emailInput = document.getElementById("email");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");

  // លុបពណ៌ក្រហម និងសារ error ពេលកំពុងវាយអក្សរ
  [
    [usernameInput, nameError],
    [emailInput, emailError],
    [passwordInput, passwordError],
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
  const usernameInput = document.getElementById("username");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");

  [
    [usernameInput, nameError],
    [emailInput, emailError],
    [passwordInput, passwordError],
  ].forEach(function ([inputEl, errorEl]) {
    if (inputEl) inputEl.classList.remove("error");
    if (errorEl) errorEl.innerText = "";
  });
}

// ប្តូរទៅផ្ទាំង Login
function showLogin() {
  isLoginMode = true;
  clearAllErrors();

  const loginBtn = document.querySelector(".btn-login-nav");
  const signupBtn = document.querySelector(".btn-signup-nav");
  if (loginBtn) loginBtn.classList.add("active");
  if (signupBtn) signupBtn.classList.remove("active");

  const title = document.getElementById("form-title");
  const subtitle = document.getElementById("form-subtitle");
  const nameGroup = document.getElementById("name-group");
  const loginOptions = document.getElementById("login-options");
  const submitBtn = document.getElementById("submit-btn");
  const switchText = document.getElementById("switch-text");
  const switchLink = document.getElementById("switch-link");

  if (title) title.innerText = "Login";
  if (subtitle) subtitle.innerText = "Welcome back! Please login to continue.";
  if (nameGroup) nameGroup.style.display = "none";
  if (loginOptions) loginOptions.style.display = "block";
  if (submitBtn) submitBtn.innerText = "Login ➔";
  if (switchText) switchText.innerText = "Don't have an account?";
  if (switchLink) switchLink.innerText = "Sign Up";
}

// ប្តូរទៅផ្ទាំង Sign Up
function showSignUp() {
  isLoginMode = false;
  clearAllErrors();

  const loginBtn = document.querySelector(".btn-login-nav");
  const signupBtn = document.querySelector(".btn-signup-nav");
  if (signupBtn) signupBtn.classList.add("active");
  if (loginBtn) loginBtn.classList.remove("active");

  const title = document.getElementById("form-title");
  const subtitle = document.getElementById("form-subtitle");
  const nameGroup = document.getElementById("name-group");
  const loginOptions = document.getElementById("login-options");
  const submitBtn = document.getElementById("submit-btn");
  const switchText = document.getElementById("switch-text");
  const switchLink = document.getElementById("switch-link");

  if (title) title.innerText = "Sign Up";
  if (subtitle) subtitle.innerText = "Create an account to start watching.";
  if (nameGroup) nameGroup.style.display = "block";
  if (loginOptions) loginOptions.style.display = "none";
  if (submitBtn) submitBtn.innerText = "Sign Up ➔";
  if (switchText) switchText.innerText = "Already have an account?";
  if (switchLink) switchLink.innerText = "Login";
}

// ចុចប្តូររវាង Login និង Sign Up នៅខាងក្រោមប្រអប់
function toggleFormMode(event) {
  if (event) event.preventDefault();
  if (isLoginMode) {
    showSignUp();
  } else {
    showLogin();
  }
}

function getUsers() {
  const data = localStorage.getItem("users");
  return data ? JSON.parse(data) : [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// ពេលចុចប៊ូតុង Submit
function handleFormSubmit(event) {
  if (event) event.preventDefault();
  clearAllErrors();

  const usernameInput = document.getElementById("username");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");

  let hasError = false;
  const fullName = usernameInput ? usernameInput.value.trim() : "";
  const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
  const password = passwordInput ? passwordInput.value : "";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!isLoginMode && fullName === "") {
    showFieldError(usernameInput, nameError, "សូមបញ្ចូលឈ្មោះរបស់អ្នក");
    hasError = true;
  }

  if (email === "") {
    showFieldError(emailInput, emailError, "សូមបញ្ចូលអ៊ីមែល (Email)");
    hasError = true;
  } else if (!emailPattern.test(email)) {
    showFieldError(emailInput, emailError, "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ");
    hasError = true;
  }

  const pwErrors = [];
  if (password.length < 8) pwErrors.push("យ៉ាងហោចណាស់ ៨ តួអក្សរ");
  if (!/[A-Za-z]/.test(password)) pwErrors.push("មានអក្សរ (A-Z / a-z)");
  if (!/[0-9]/.test(password)) pwErrors.push("មានលេខ (0-9)");
  if (!/[^A-Za-z0-9]/.test(password)) pwErrors.push("មានសញ្ញាពិសេស (@, #, $, !)");

  if (password === "") {
    showFieldError(passwordInput, passwordError, "សូមបញ្ចូលពាក្យសម្ងាត់ (Password)");
    hasError = true;
  } else if (pwErrors.length > 0) {
    showFieldError(passwordInput, passwordError, "ពាក្យសម្ងាត់ត្រូវ៖ " + pwErrors.join(", "));
    hasError = true;
  }

  if (hasError) return;

  if (!isLoginMode) {
    const users = getUsers();
    const exists = users.some(function (u) {
      return u.email === email;
    });

    if (exists) {
      showFieldError(emailInput, emailError, "Email នេះមានគណនីរួចហើយ!");
      return;
    }

    users.push({
      fullName: fullName,
      email: email,
      password: password,
    });
    saveUsers(users);

    if (passwordInput) passwordInput.value = "";
    showLogin();
    showFormAlert("Sign Up បានជោគជ័យ! សូមបញ្ចូលគណនីដើម្បី Login។", true);
    return;
  }

  const users = getUsers();
  const matchedUser = users.find(function (u) {
    return u.email === email && u.password === password;
  });

  if (!matchedUser) {
    showFieldError(passwordInput, passwordError, "Email ឬ Password មិនត្រឹមត្រូវទេ!");
    return;
  }

  localStorage.setItem("currentUser", JSON.stringify(matchedUser));
  window.location.href = "index.html"; // ប្តូរទៅឈ្មោះ file ទំព័រ website របស់អ្នក ឧទាហរណ៍ "home.html"
}

function exploreClick() {
  showFormAlert("សូម Login ជាមុនសិនដើម្បីទស្សនាភាពយន្ត!", false);
}

function showUnavailable(event, type) {
  if (event) event.preventDefault();

  const messages = {
    facebook: "Facebook sign-in isn't available yet.",
    google: "Google sign-in isn't available yet.",
    apple: "Apple sign-in isn't available yet.",
    forgot: "Forgot password isn't available yet.",
  };

  showFormAlert(messages[type] || "This feature isn't available yet.", false);
}
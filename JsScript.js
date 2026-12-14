
/* =========================================
   REYNE PORTFOLIO - JAVASCRIPT
   Theme, navigation, ID card, animations
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       DARK / LIGHT MODE
    ===================================== */

    const themeToggle = document.getElementById("theme-toggle");
    const themeIcon = themeToggle?.querySelector("i");

    const savedTheme = localStorage.getItem("reyne-theme");

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
    }

    function updateThemeIcon() {
        if (!themeIcon) return;

        if (document.body.classList.contains("light-mode")) {
            themeIcon.className = "fa-solid fa-sun";
        } else {
            themeIcon.className = "fa-solid fa-moon";
        }
    }

    updateThemeIcon();

    themeToggle?.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");

        const currentTheme = document.body.classList.contains("light-mode")
            ? "light"
            : "dark";

        localStorage.setItem("reyne-theme", currentTheme);
        updateThemeIcon();
    });

    /* =====================================
       MOBILE NAVIGATION
    ===================================== */

    const menuToggle = document.getElementById("menu-toggle");
    const menuIcon = menuToggle?.querySelector("i");
    const navbar = document.getElementById("navbar");
    const navLinks = document.querySelectorAll(".navbar a");

    function closeMenu() {
        navbar?.classList.remove("active");

        if (menuIcon) {
            menuIcon.className = "fa-solid fa-bars";
        }
    }

    menuToggle?.addEventListener("click", () => {
        navbar?.classList.toggle("active");

        if (menuIcon) {
            menuIcon.className = navbar.classList.contains("active")
                ? "fa-solid fa-xmark"
                : "fa-solid fa-bars";
        }
    });

    navLinks.forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
        if (
            navbar &&
            menuToggle &&
            !navbar.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }
    });

    

/* =========================================
   STRETCHING LANYARD + MOVABLE ID CARD
========================================= */

const idCard = document.querySelector(".image-frame");
const homeSection = document.querySelector(".home");
const lanyard = document.querySelector(".lanyard");
const strap = document.querySelector(".lanyard-strap");
const cardHole = idCard?.querySelector(".id-card-hole");

if (idCard && homeSection && lanyard && strap && cardHole) {

    let dragging = false;
    let animationFrame = null;

    let x = 0;
    let y = 0;

    let velocityX = 0;
    let velocityY = 0;

    let previousX = 0;
    let previousY = 0;
    let previousTime = 0;

    let pointerStartX = 0;
    let pointerStartY = 0;

    const spring = 0.045;
    const damping = 0.88;
    const rotationFactor = 0.08;
    const clipReach = 20;

    // Keep the lanyard rotation attached to its top.
    lanyard.style.transformOrigin = "top center";

    // Measure the original attachment points.
    const cardRect = idCard.getBoundingClientRect();
    const holeRect = cardHole.getBoundingClientRect();
    const lanyardRect = lanyard.getBoundingClientRect();

    const anchorX = lanyardRect.left + lanyardRect.width / 2;
    const anchorY = lanyardRect.top;

    // Hole position relative to the card's top-center pivot.
    const holeOffsetX =
        holeRect.left + holeRect.width / 2 -
        (cardRect.left + cardRect.width / 2);

    const holeOffsetY =
        holeRect.top + holeRect.height / 2 -
        cardRect.top;

    const baseHoleX =
        cardRect.left + cardRect.width / 2 + holeOffsetX;

    const baseHoleY =
        cardRect.top + holeOffsetY;

    const baseDistance = Math.hypot(
        baseHoleX - anchorX,
        baseHoleY - anchorY
    );

    const baseStrapHeight = Math.max(
        25,
        baseDistance - clipReach
    );

    function updateCard() {

        // Rotate and move the ID card.
        const rotation = x * rotationFactor;
        const radians = rotation * Math.PI / 180;

        idCard.style.transform =
            `translate(${x}px, ${y}px) rotate(${rotation}deg)`;

        // Calculate the actual position of the card hole,
        // including the card's rotation.
        const holeX =
            x +
            holeOffsetX * Math.cos(radians) -
            holeOffsetY * Math.sin(radians);

        const holeY =
            y +
            holeOffsetX * Math.sin(radians) +
            holeOffsetY * Math.cos(radians);

        const targetX = baseHoleX + holeX;
        const targetY = baseHoleY + holeY;

        // Find the distance between the lanyard anchor
        // and the moving ID-card hole.
        const dx = targetX - anchorX;
        const dy = targetY - anchorY;

        const distance = Math.hypot(dx, dy);

        // Point the lanyard directly toward the ID-card hole.
        const angle = -Math.atan2(dx, dy) * (180 / Math.PI);

        // Adjust strap length to keep the clip connected.
        strap.style.height =
            `${Math.max(25, distance - clipReach)}px`;

        // Rotate around the fixed top attachment point.
        lanyard.style.transform =
            `translateX(-50%) rotate(${angle}deg)`;
    }

    function stopBounce() {
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
    }

    function resetCard() {
        x = 0;
        y = 0;

        velocityX = 0;
        velocityY = 0;

        idCard.style.transform = "";
        lanyard.style.transform = "";
        strap.style.height = `${baseStrapHeight}px`;
    }

   function bounceBack() {
    const springStrength = 0.075;
    const damping = 0.82;

    function animate() {
        const forceX = -x * springStrength;
        const forceY = -y * springStrength;

        velocityX += forceX;
        velocityY += forceY;

        velocityX *= damping;
        velocityY *= damping;

        x += velocityX;
        y += velocityY;

        updateCard();

        if (
            Math.abs(x) > 0.1 ||
            Math.abs(y) > 0.1 ||
            Math.abs(velocityX) > 0.1 ||
            Math.abs(velocityY) > 0.1
        ) {
            animationFrame = requestAnimationFrame(animate);
        } else {
            x = 0;
            y = 0;
            velocityX = 0;
            velocityY = 0;
            updateCard();
            animationFrame = null;
        }
    }

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    animationFrame = requestAnimationFrame(animate);
}

    function startDrag(event) {

        if (event.button !== undefined && event.button !== 0) return;

        event.preventDefault();

        dragging = true;
        stopBounce();

        idCard.classList.add("dragging");

        pointerStartX = event.clientX - x;
        pointerStartY = event.clientY - y;

        previousX = event.clientX;
        previousY = event.clientY;
        previousTime = performance.now();

        velocityX = 0;
        velocityY = 0;

        idCard.setPointerCapture(event.pointerId);
    }

    function moveDrag(event) {

        if (!dragging) return;

        event.preventDefault();

        const homeBounds = homeSection.getBoundingClientRect();
        const cardBounds = idCard.getBoundingClientRect();

        const currentTime = performance.now();
        const elapsed = Math.max(currentTime - previousTime, 1);

        let newX = event.clientX - pointerStartX;
        let newY = event.clientY - pointerStartY;

        // Keep the card inside the HOME section.
        const minX = homeBounds.left - cardBounds.left + x;
        const maxX = homeBounds.right - cardBounds.right + x;

        const minY = homeBounds.top - cardBounds.top + y;
        const maxY = homeBounds.bottom - cardBounds.bottom + y;

        newX = Math.max(minX, Math.min(maxX, newX));
        newY = Math.max(minY, Math.min(maxY, newY));

        velocityX =
            ((event.clientX - previousX) / elapsed) * 16;

        velocityY =
            ((event.clientY - previousY) / elapsed) * 16;

        x = newX;
        y = newY;

        previousX = event.clientX;
        previousY = event.clientY;
        previousTime = currentTime;

        updateCard();
    }

    function endDrag() {

        if (!dragging) return;

        dragging = false;

        idCard.classList.remove("dragging");

        velocityX *= 1.3;
        velocityY *= 1.3;

        stopBounce();
        animationFrame = requestAnimationFrame(bounceBack);
    }

    idCard.addEventListener("pointerdown", startDrag);
    idCard.addEventListener("pointermove", moveDrag);
    idCard.addEventListener("pointerup", endDrag);
    idCard.addEventListener("pointercancel", endDrag);
    idCard.addEventListener("lostpointercapture", endDrag);
}


    /* =====================================
       SCROLL REVEAL ANIMATION
    ===================================== */

    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("show");
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach(element => {
            element.classList.add("show");
        });
    }

    /* =====================================
       ACTIVE NAVIGATION ON SCROLL
    ===================================== */

    const sections = document.querySelectorAll("main section[id]");

    function updateActiveLink() {
        let currentSection = "";

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionBottom = sectionTop + section.offsetHeight;

            if (
                window.scrollY >= sectionTop &&
                window.scrollY < sectionBottom
            ) {
                currentSection = section.getAttribute("id");
            }
        });

        navLinks.forEach(link => {
            link.classList.remove("active");

            if (link.getAttribute("href") === `#${currentSection}`) {
                link.classList.add("active");
            }
        });
    }

    window.addEventListener("scroll", updateActiveLink);
    updateActiveLink();

    /* =====================================
       PROJECT CARD FLIP
       Click or tap to flip; no hover flip.
    ===================================== */

    const projectCards = document.querySelectorAll(".project-card");

    projectCards.forEach(card => {
        function flipCard() {
            card.classList.toggle("flipped");
        }

        card.addEventListener("click", flipCard);

        card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                flipCard();
            }
        });
    });

    /* =====================================
       FLOATING GREEN PARTICLES
    ===================================== */

    const particlesContainer = document.getElementById("particles");

    if (particlesContainer) {
        for (let i = 0; i < 70; i++) {
            const particle = document.createElement("span");

            particle.classList.add("particle");

            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.animationDuration =
                `${8 + Math.random() * 15}s`;
            particle.style.animationDelay =
                `${Math.random() * 10}s`;
            particle.style.opacity =
                `${0.15 + Math.random() * 0.4}`;

            const size = 2 + Math.random() * 3;

            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;

            particlesContainer.appendChild(particle);
        }
    }

    /* =====================================
       FLOATING TURTLES AND DINOSAURS
    ===================================== */

    const creaturesContainer = document.getElementById("creatures");

    if (creaturesContainer) {
        const creatures = ["🐢", "🦖", "🐢", "🦕"];

        for (let i = 0; i < 14; i++) {
            const creature = document.createElement("span");

            creature.classList.add("creature");
            creature.textContent =
                creatures[Math.floor(Math.random() * creatures.length)];

            creature.style.left = `${Math.random() * 100}%`;
            creature.style.top = `${Math.random() * 100}%`;
            creature.style.animationDuration =
                `${10 + Math.random() * 15}s`;
            creature.style.animationDelay =
                `${Math.random() * 10}s`;
            creature.style.fontSize =
                `${15 + Math.random() * 15}px`;

            creaturesContainer.appendChild(creature);
        }
    }

    /* =====================================
       BACK TO TOP BUTTON
    ===================================== */

    const backToTop = document.getElementById("back-to-top");

    window.addEventListener("scroll", () => {
        if (window.scrollY > 450) {
            backToTop?.classList.add("show");
        } else {
            backToTop?.classList.remove("show");
        }
    });

    backToTop?.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

});



/* =========================================
   REYNE PORTFOLIO
   BADMINTON & SCOUTING GALLERIES
========================================= */


/* =========================================
   GALLERY DATA
========================================= */

const journeyGalleries = {

    badminton: {
        badminton1: {
            title: "S.Y. 2023 - 2024",
            description: "started in Grade 10, where I discovered my interest and passion for the sport. What began as a simple experience eventually became something I truly enjoyed",
            photos: [
               "ACHIEVEMENTS/BADMINTON/gr10/bbxi.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/bx.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/bx3.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/bx4.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/bxi.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/BX6.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/bx5.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/bxii.jpg",
               "ACHIEVEMENTS/BADMINTON/gr10/11z.jpe",
               "ACHIEVEMENTS/BADMINTON/gr10/xc.jpe",
               "ACHIEVEMENTS/BADMINTON/gr10/xxx.jpe",
               "ACHIEVEMENTS/BADMINTON/gr10/xz.jpe",


            ]
        },

        badminton2: {
            title: "S.Y. 2024 - 2025 ",
            description: "Story of passion, dedication, friendship, and the love for the game.",
            photos: [
               "ACHIEVEMENTS/BADMINTON/gr11/bbx.jpg",
               "ACHIEVEMENTS/BADMINTON/gr11/11a.jpg",
               "ACHIEVEMENTS/BADMINTON/gr11/11b.jpg",
               "ACHIEVEMENTS/BADMINTON/gr11/11c.jpg",
               "ACHIEVEMENTS/BADMINTON/gr11/11d.jpg",
               "ACHIEVEMENTS/BADMINTON/gr11/11e.jpg",
               "ACHIEVEMENTS/BADMINTON/gr11/11f.jpg",

            ]
        },

        badminton3: {
            title: "S.Y. 2025 - 2026 : FINAL SENIOR YEAR",
            description: "Ending my senior high school chapter with a racket in hand and memories to cherish.",
            photos: [
                "ACHIEVEMENTS/BADMINTON/gr12/12a.jpg",
                "ACHIEVEMENTS/BADMINTON/gr12/12c.jpg",
                "ACHIEVEMENTS/BADMINTON/gr12/12d.jpg",
                "ACHIEVEMENTS/BADMINTON/gr12/12e.jpg",
                "ACHIEVEMENTS/BADMINTON/gr12/12f.jpe",
                "ACHIEVEMENTS/BADMINTON/gr12/12g.jpe",

            ]
        },

        badminton4: {
            title: "ICONS WOMEN'S BADMINTON : COLLEGE JOURNEY",
            description: "A New Chapter : Continuing my badminton journey in college with new experiences, new teammates, and unforgettable memories on the court.",
            photos: [
                "ACHIEVEMENTS/BADMINTON/se1/123.jpe", 
                "ACHIEVEMENTS/BADMINTON/se1/1234.jpe",
                "ACHIEVEMENTS/BADMINTON/se1/12345.jpe",
                "ACHIEVEMENTS/BADMINTON/se1/c2.jpe",
                "ACHIEVEMENTS/BADMINTON/se1/c3.jpe",
                "ACHIEVEMENTS/BADMINTON/se1/c4.jpe",
                "ACHIEVEMENTS/BADMINTON/se1/c5.jpe",
                "ACHIEVEMENTS/BADMINTON/se1/c6.jpe",
            ]
        }
    },

       scouting: {
    scouting1: {
        title: "VIRTUAL SCOUTING EXPERIENCE",
        description: "An experiences that strengthened teamwork, learning, and the spirit of scouting.",
        photos: [
            "ACHIEVEMENTS/SCOUTING/oNLINE/oljj.jpe",
            "ACHIEVEMENTS/SCOUTING/oNLINE/oljj24.jpe",
            "ACHIEVEMENTS/SCOUTING/oNLINE/olmop.jpe",
            "ACHIEVEMENTS/SCOUTING/oNLINE/olss.jpe",
            "ACHIEVEMENTS/SCOUTING/oNLINE/olwvr.jpe"
        ]
    },

        scouting2: {
            title: "ENVIRONMENTAL STEWARDSHIP",
            description: "These experiences reflect the spirit of scouting through community service, environmental responsibility, and taking action to protect and preserve nature for future generations.",
            photos: [
            "ACHIEVEMENTS/SCOUTING/eco/cc.jpe",
            "ACHIEVEMENTS/SCOUTING/eco/ob.jpe",
            "ACHIEVEMENTS/SCOUTING/eco/tngl.jpe",
            "ACHIEVEMENTS/SCOUTING/eco/tpjam.jpe",
            ]
        },

        scouting3: {
            title: "FIRST AID & EMERGENCY RESPONSE",
            description: "scouting activities focused on learning basic first aid, safety awareness, and emergency response skills.",
            photos: [
            "ACHIEVEMENTS/SCOUTING/frst aid/fad.jpe",
           "ACHIEVEMENTS/SCOUTING/frst aid/fan.jpe",
           "ACHIEVEMENTS/SCOUTING/frst aid/frstaid.jpe",
           "ACHIEVEMENTS/SCOUTING/frst aid/medal.jpe",
           "ACHIEVEMENTS/SCOUTING/frst aid/nsjfa.jpe",
            ]
        },

        scouting4: {
            title: "YOUTH LEADERSHIP & DEVELOPMENT",
            description: "Youth activities that promote leadership, teamwork, personal growth, and active community involvement.",
            photos: [
                 "ACHIEVEMENTS/SCOUTING/youth/csyf.jpe",
                 "ACHIEVEMENTS/SCOUTING/youth/isyf.jpe",
                 "ACHIEVEMENTS/SCOUTING/youth/isyf2.jpe",
                 "ACHIEVEMENTS/SCOUTING/youth/swa.jpe",
                 "ACHIEVEMENTS/SCOUTING/youth/gad.jpe",
                 "ACHIEVEMENTS/SCOUTING/youth/ABC.jpg",
            ]
        },

        scouting5: {
            title: "PROVINCIAL SCOUT JAMBOREE",
            description: "A memorable scouting experience filled with outdoor adventures, teamwork, leadership, and camaraderie with fellow scouts across the province.",
            photos: [
                "ACHIEVEMENTS/SCOUTING/psj/2.jpe",
                "ACHIEVEMENTS/SCOUTING/psj/1.jpe",
                "ACHIEVEMENTS/SCOUTING/psj/3.jpe",
                "ACHIEVEMENTS/SCOUTING/psj/4.jpe",
                "ACHIEVEMENTS/SCOUTING/psj/5.jpe",
                "ACHIEVEMENTS/SCOUTING/psj/6.jpe",
                "ACHIEVEMENTS/SCOUTING/psj/8.jpg",
                "ACHIEVEMENTS/SCOUTING/psj/9.jpg",

            ]
        },

        scouting6: {
            title: "NATIONAL SCOUT JAMBOREE",
            description: "A remarkable gathering of scouts from across the country, celebrating friendship, leadership, skills, and the true spirit of scouting.",
            photos: [
               "ACHIEVEMENTS/SCOUTING/nsj/a.jpe",
               "ACHIEVEMENTS/SCOUTING/nsj/b.jpe",
               "ACHIEVEMENTS/SCOUTING/nsj/g.jpg",
               "ACHIEVEMENTS/SCOUTING/nsj/c.jpe",
               "ACHIEVEMENTS/SCOUTING/nsj/d.jpg",
               "ACHIEVEMENTS/SCOUTING/nsj/e.jpg",
               "ACHIEVEMENTS/SCOUTING/nsj/f.jpg",

            ]
        },

        scouting7: {
            title: "ADVANCEMENT",
            description: "celebration of dedication, growth, and achievements in scouting through the completion of requirements and advancement to higher ranks.",
            photos: [
              "ACHIEVEMENTS/SCOUTING/rank up/ruo.jpe", 
              "ACHIEVEMENTS/SCOUTING/rank up/yui.jpe", 
            ]
        }
    }
};


/* =========================================
   UNIVERSAL GALLERY FUNCTION
========================================= */

function openJourneyGallery(journey, folderName) {

    const gallery = journeyGalleries[journey]?.[folderName];

    if (!gallery) return;

    const section = document.getElementById(`${journey}-journey`);
    const galleryView = document.getElementById(`${journey}-gallery-view`);

    if (!section || !galleryView) return;

    const folderGrid = section.querySelector(".folder-grid");
    const title = document.getElementById(`${journey}-gallery-title`);
    const description = document.getElementById(`${journey}-gallery-description`);
    const photoGrid = document.getElementById(`${journey}-gallery-grid`);

    if (!folderGrid || !title || !description || !photoGrid) return;

    // Update gallery information
    title.textContent = gallery.title;
    description.textContent = gallery.description;

    // Clear previous photos
    photoGrid.innerHTML = "";

    // Display gallery photos
    gallery.photos.forEach((photo, index) => {

        const card = document.createElement("div");
        card.className = "gallery-photo";

        const img = document.createElement("img");
        img.src = photo;
        img.alt = `${gallery.title} Photo ${index + 1}`;
        img.loading = "lazy";

        card.appendChild(img);
        photoGrid.appendChild(card);

    });

    // Switch from folders to gallery
    folderGrid.classList.add("hidden");
    galleryView.classList.add("active");

    galleryView.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =========================================
   UNIVERSAL BACK FUNCTION
========================================= */

function backToJourneyFolders(journey) {

    const section = document.getElementById(`${journey}-journey`);
    const galleryView = document.getElementById(`${journey}-gallery-view`);

    if (!section || !galleryView) return;

    const folderGrid = section.querySelector(".folder-grid");

    if (!folderGrid) return;

    // Return to folder selection
    galleryView.classList.remove("active");
    folderGrid.classList.remove("hidden");

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =========================================
   BADMINTON SHORTCUTS
========================================= */

function openBadmintonGallery(folder) {
    openJourneyGallery("badminton", folder);
}

function backToBadmintonFolders() {
    backToJourneyFolders("badminton");
}


/* =========================================
   SCOUTING SHORTCUTS
========================================= */

function openScoutingGallery(folder) {
    openJourneyGallery("scouting", folder);
}

function backToScoutingFolders() {
    backToJourneyFolders("scouting");
}

/* =========================================
   REYNE - NEON DOT CURSOR
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return;
    }

    const cursor = document.querySelector(".custom-cursor");

    if (!cursor) return;

    const dot = cursor.querySelector(".cursor-dot");

    document.addEventListener("mousemove", (e) => {
        dot.style.left = e.clientX + "px";
        dot.style.top = e.clientY + "px";

        cursor.classList.add("visible");
    });

    document.addEventListener("mouseover", (e) => {
        if (e.target.closest("a, button, .photo-folder, .project-card, input, textarea, select")) {
            cursor.classList.add("hovering");
        }
    });

    document.addEventListener("mouseout", (e) => {
        if (e.target.closest("a, button, .photo-folder, .project-card, input, textarea, select")) {
            if (!e.relatedTarget || !e.relatedTarget.closest("a, button, .photo-folder, .project-card, input, textarea, select")) {
                cursor.classList.remove("hovering");
            }
        }
    });

    document.addEventListener("mousedown", () => {
        cursor.classList.add("clicking");
    });

    document.addEventListener("mouseup", () => {
        cursor.classList.remove("clicking");
    });

    document.addEventListener("click", (e) => {

        for (let i = 0; i < 8; i++) {

            const particle = document.createElement("span");
            particle.className = "cursor-particle";

            const angle = (Math.PI * 2 * i) / 8;
            const distance = 25 + Math.random() * 20;

            particle.style.left = e.clientX + "px";
            particle.style.top = e.clientY + "px";

            particle.style.setProperty("--move-x", Math.cos(angle) * distance + "px");
            particle.style.setProperty("--move-y", Math.sin(angle) * distance + "px");

            document.body.appendChild(particle);

            setTimeout(() => particle.remove(), 600);
        }
    });

    document.addEventListener("mouseleave", () => {
        cursor.classList.remove("visible");
    });

    document.addEventListener("mouseenter", () => {
        cursor.classList.add("visible");
    });

});

/* Constellations of Strangers */

document.addEventListener("DOMContentLoaded", () => {
  // Pages
  const home = document.getElementById("home");
  const formSection = document.getElementById("starFormSection");
  const skySection = document.getElementById("skySection");

  // Navigation buttons
  const leaveStarBtn = document.getElementById("leaveStarBtn");
  const exploreSkyBtn = document.getElementById("exploreSkyBtn");
  const backBtn = document.getElementById("backBtn");
  const skyBackBtn = document.getElementById("skyBackBtn");
  const skyLeaveBtn = document.getElementById("skyLeaveBtn");
  const aboutBtn = document.getElementById("aboutBtn");
  const aboutDialog = document.getElementById("aboutDialog");
  const closeAboutBtn = document.getElementById("closeAboutBtn");

  // Form
  const starForm = document.getElementById("starForm");
  const thoughtInput = document.getElementById("thought");
  const emotionInput = document.getElementById("emotion");
  const formMessage = document.getElementById("formMessage");
  const starsList = document.getElementById("starsList");

  // Collective sky
  const starfield = document.getElementById("starfield");
  const starDetails = document.getElementById("starDetails");
  const selectedThought = document.getElementById("selectedThought");
  const selectedEmotion = document.getElementById("selectedEmotion");
  const closeDetailsBtn = document.getElementById("closeDetailsBtn");
  const skyMessage = document.getElementById("skyMessage");
  const skyTint = document.getElementById("skyTint");
  const skyMood = document.getElementById("skyMood");
  let emotionSettings = {};

  // Check for missing elements
  const requiredElements = {
    home,
    formSection,
    skySection,
    leaveStarBtn,
    exploreSkyBtn,
    backBtn,
    skyBackBtn,
    skyLeaveBtn,
    starForm,
    thoughtInput,
    emotionInput,
    formMessage,
    starfield,
    starDetails,
    selectedThought,
    selectedEmotion,
    closeDetailsBtn,
    skyMessage,
  };

  const missingElements = Object.entries(requiredElements)
    .filter(([name, element]) => !element)
    .map(([name]) => name);

  if (missingElements.length > 0) {
    console.error("Missing HTML elements:", missingElements);
    return;
  }

  // Colors for each emotion
  const emotionColors = {
    hope: "#95f5a3",
    joy: "#ffd4a8",
    nostalgia: "#c6a8f0",
    sadness: "#729bda",
    loneliness: "#a1adbb",
    calm: "#a4f3e9",
  };

  // ID of the most recently submitted star
  let newStarId = null;

  // this is used to filter the stars by emotion or date
  let filterEmotion = "";
  let filterDate = "";

  // these are used to keep track of which stars are currently shown in the sky
  let shownStarIds = [];
  let liveStarIds = [];

  const legendButtons = document.querySelectorAll(".legend-btn");
  const dateFilter = document.getElementById("dateFilter");
  const allNightsBtn = document.getElementById("allNightsBtn");

  // Show which emotion button is selected
  function setActiveLegendButton(emotion) {
    legendButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.emotion === emotion);
    });
  }

  // Clicking an emotion filters the sky
  legendButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterEmotion = button.dataset.emotion;
      setActiveLegendButton(filterEmotion);
      loadStars();
    });
  });

  // Choosing a date shows that night's sky
  dateFilter.addEventListener("change", () => {
    filterDate = dateFilter.value;
    loadStars();
  });

  // Go back to every night
  allNightsBtn.addEventListener("click", () => {
    dateFilter.value = "";
    filterDate = "";
    loadStars();
  });

  // this resets the filters so that the new star is visible in the sky
  function resetFilters() {
    filterEmotion = "";
    filterDate = "";
    dateFilter.value = "";
    setActiveLegendButton("");
  }

  // Show one page at a time
  function showSection(section) {
    home.hidden = true;
    formSection.hidden = true;
    skySection.hidden = true;

    section.hidden = false;
    starDetails.hidden = true;

    window.scrollTo(0, 0);
  }

  // Navigation
  leaveStarBtn.addEventListener("click", () => {
    showSection(formSection);
  });

  exploreSkyBtn.addEventListener("click", async () => {
    showSection(skySection);
    await loadStars();
  });

  backBtn.addEventListener("click", () => {
    showSection(home);
  });

  skyBackBtn.addEventListener("click", () => {
    showSection(home);
  });

  skyLeaveBtn.addEventListener("click", () => {
    showSection(formSection);
  });

  closeDetailsBtn.addEventListener("click", () => {
    starDetails.hidden = true;
  });

  // Open and close the About window
  aboutBtn.addEventListener("click", () => {
    aboutDialog.showModal();
  });

  closeAboutBtn.addEventListener("click", () => {
    aboutDialog.close();
  });

  // Generate a consistent position for each star
  function hashString(text) {
    let hash = 0;

    for (let i = 0; i < text.length; i++) {
      hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    }

    return hash;
  }
  // attempt lets us try a different spot for the same star
  function getStarPosition(star, index, attempt) {
    const seed = hashString((star.id || String(index)) + attempt);

    return {
      x: 5 + (seed % 90),
      y: 6 + (Math.floor(seed / 97) % 88),
    };
  }

  // Smallest distance allowed between two stars (in % of the sky)
  const MIN_STAR_DISTANCE = 5;

  // Try spots until one isn't too close to the stars already placed
  function findFreePosition(star, index, placedPositions) {
    let position = getStarPosition(star, index, 0);

    for (let attempt = 1; attempt < 30; attempt++) {
      const tooClose = placedPositions.some((other) => {
        return getDistance(position, other) < MIN_STAR_DISTANCE;
      });

      if (!tooClose) {
        return position;
      }

      position = getStarPosition(star, index, attempt);
    }
    return position;
  }
  // Create a clickable star
  function createStar(star, index, position) {
    const element = document.createElement("button");

    element.type = "button";
    element.className = "data-star";
    element.dataset.id = star.id; // this is used to identify the newly added star for animation

    element.style.left = position.x + "%";
    element.style.top = position.y + "%";

    element.style.setProperty(
      "--star-color",
      emotionColors[star.emotion] || "#ffffff",
    );

    // Regular stars have slightly different twinkle timing
    if (star.id !== newStarId) {
      element.style.animationDelay = (index % 7) * 0.35 + "s";
    }

    element.setAttribute(
      "aria-label",
      "Read a stranger's " + star.emotion + " thought",
    );

    // Open the selected thought
    element.addEventListener("click", () => {
      selectedThought.textContent = star.thought;

      selectedEmotion.textContent =
        star.emotion.charAt(0).toUpperCase() + star.emotion.slice(1);

      selectedEmotion.style.color = emotionColors[star.emotion] || "#ffffff";

      starDetails.hidden = false;
    });

    return element;
  }

  // Animate a new star rising into the sky
  function animateNewStar(element) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    element.animate(
      [
        {
          transform: "translate(-50%, 70vh) scale(0.3)",
          opacity: 0,
        },
        {
          transform: "translate(-50%, -65%) scale(1.5)",
          opacity: 1,
          offset: 0.85,
        },
        {
          transform: "translate(-50%, -50%) scale(1)",
          opacity: 1,
        },
      ],
      {
        duration: 2200,
        easing: "ease-out",
        fill: "none",
      },
    );
  }

  // Distance between two stars
  function getDistance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;

    return Math.sqrt(dx * dx + dy * dy);
  }

  // Create a layer for the constellation lines
  function createConnectionLayer() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.classList.add("constellation-lines");

    return svg;
  }

  // Draw a connection between two stars
  function drawConnection(svg, first, second, emotion) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");

    line.setAttribute("x1", first.x);
    line.setAttribute("y1", first.y);
    line.setAttribute("x2", second.x);
    line.setAttribute("y2", second.y);

    line.setAttribute("stroke", emotionColors[emotion] || "#ffffff");

    line.setAttribute("stroke-width", "0.16");
    line.setAttribute("stroke-opacity", "0.4");

    line.classList.add("constellation-line");

    svg.appendChild(line);
  }

  // Connect stars that share an emotion
  function createConstellations(starsWithPositions) {
    const svg = createConnectionLayer();
    const groups = {};

    // Group stars by emotion
    starsWithPositions.forEach((item) => {
      const emotion = item.star.emotion;

      if (!groups[emotion]) {
        groups[emotion] = [];
      }

      groups[emotion].push(item);
    });

    // Connect each star to the nearest connected star
    Object.entries(groups).forEach(([emotion, group]) => {
      if (group.length < 2) {
        return;
      }

      const connected = [group[0]];

      for (let i = 1; i < group.length; i++) {
        const current = group[i];

        let nearest = connected[0];
        let shortestDistance = Infinity;

        connected.forEach((candidate) => {
          const distance = getDistance(current.position, candidate.position);

          if (distance < shortestDistance) {
            shortestDistance = distance;
            nearest = candidate;
          }
        });

        drawConnection(svg, current.position, nearest.position, emotion);

        connected.push(current);
      }
    });

    return svg;
  }

  // Draw a glowing thread between the new star and its echo
  function showEcho(newId, echo) {
    const newStar = starfield.querySelector(`[data-id="${newId}"]`);
    const echoStar = starfield.querySelector(`[data-id="${echo.id}"]`);

    if (!newStar || !echoStar) {
      return;
    }

    // Read each star's position from its style, for example "34%" becomes 34
    const start = {
      x: parseFloat(newStar.style.left),
      y: parseFloat(newStar.style.top),
    };
    const end = {
      x: parseFloat(echoStar.style.left),
      y: parseFloat(echoStar.style.top),
    };

    const svg = createConnectionLayer();
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");

    line.setAttribute("x1", start.x);
    line.setAttribute("y1", start.y);
    line.setAttribute("x2", end.x);
    line.setAttribute("y2", end.y);

    // pathLength="1" makes the drawing animation work for any line length
    line.setAttribute("pathLength", "1");
    line.classList.add("echo-line");

    svg.appendChild(line);

    // Wait for the new star to finish rising before the echo appears
    setTimeout(() => {
      starfield.appendChild(svg);
      echoStar.classList.add("echo-star");
    }, 2200);
  }

  // this builds the query string for the API request based on the selected filters
  function getFilterQuery() {
    const params = new URLSearchParams();

    if (filterEmotion) {
      params.append("emotion", filterEmotion);
    }

    if (filterDate) {
      params.append("date", filterDate);
      params.append("offset", new Date().getTimezoneOffset());
    }

    return params.toString();
  }

  // Load the emotion settings from the server-side JSON file
  async function loadEmotionSettings() {
    try {
      const response = await fetch("/api/emotions");
      emotionSettings = await response.json();

      Object.entries(emotionSettings).forEach(([emotion, settings]) => {
        emotionColors[emotion] = settings.color;
      });
    } catch (error) {
      console.error("Error loading emotion settings:", error);
    }
  }

  // Tint the sky with the most common emotions of the stars being shown
  function updateAtmosphere(stars) {
    const counts = {};

    stars.forEach((star) => {
      counts[star.emotion] = (counts[star.emotion] || 0) + 1;
    });

    // Sort emotions from most to least common
    const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);

    const first = emotionSettings[ranked[0]];
    const second = emotionSettings[ranked[1]] || first;

    // This is used to show the mood line for the most common emotion
    if (!first) {
      skyTint.style.opacity = 0;
      skyMood.textContent = "";
      return;
    }

    // Two soft glows: the most common emotion and the second most common
    skyTint.style.background =
      `radial-gradient(circle at 25% 35%, ${first.tint}, transparent 60%), ` +
      `radial-gradient(circle at 75% 70%, ${second.tint}, transparent 55%)`;

    skyTint.style.opacity = 1;
    skyMood.textContent = first.mood;
  }

  // Retrieve submissions from Flask
  async function loadStars() {
    skyMessage.textContent = "";

    try {
      // this builds the query string for the API request based on the selected filters
      const response = await fetch("/api/stars?" + getFilterQuery());

      if (!response.ok) {
        throw new Error("Could not retrieve stars.");
      }

      const stars = await response.json();

      shownStarIds = stars.map((star) => star.id); // this is used to keep track of which stars are currently shown in the sky
      updateAtmosphere(stars);

      starfield.replaceChildren();

      if (starsList) {
        starsList.replaceChildren();
      }

      if (stars.length === 0) {
        if (filterEmotion || filterDate) {
          skyMessage.textContent =
            "The sky was quiet here. No stars match this choice.";
        } else {
          skyMessage.textContent =
            "The sky is empty. Be the first to leave a star.";
        }
        return;
      }

      // Calculate star positions, keeping stars apart from each other
      const placedPositions = [];

      const starsWithPositions = stars.map((star, index) => {
        const position = findFreePosition(star, index, placedPositions);
        placedPositions.push(position);

        return {
          star: star,
          index: index,
          position: position,
        };
      });

      // Draw connections behind the stars
      const connectionLayer = createConstellations(starsWithPositions);

      starfield.appendChild(connectionLayer);

      // Add the stars to the sky
      starsWithPositions.forEach((item) => {
        const element = createStar(item.star, item.index, item.position);

        starfield.appendChild(element);

        // Animate the newly submitted star
        if (item.star.id === newStarId || liveStarIds.includes(item.star.id)) {
          requestAnimationFrame(() => {
            animateNewStar(element);
          });
        }

        // Update the original list
        if (starsList) {
          const listItem = document.createElement("li");

          listItem.textContent = `${item.star.emotion}: ${item.star.thought}`;

          starsList.appendChild(listItem);
        }
      });
    } catch (error) {
      console.error("Error loading stars:", error);

      skyMessage.textContent = "Could not load the collective sky.";
    }
  }

  // Save a new thought
  starForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const thought = thoughtInput.value.trim();
    const emotion = emotionInput.value;

    if (!thought || !emotion) {
      formMessage.textContent = "Please complete both fields.";
      return;
    }

    formMessage.textContent = "Saving your star...";

    const submitBtn = starForm.querySelector('button[type="submit"]');

    if (submitBtn) {
      submitBtn.disabled = true;
    }

    try {
      // Send the submission to Flask
      const response = await fetch("/api/stars", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          thought: thought,
          emotion: emotion,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not save your star.");
      }

      // Save the new star's ID for the animation
      newStarId = result.star.id;

      starForm.reset();
      formMessage.textContent = "";

      // Show every star so the new one is visible
      resetFilters();

      // Open the collective sky
      showSection(skySection);

      // Load the stars and animate the new one
      await loadStars();

      if (result.echo) {
        // Turn the echo's date into words, for example "November 15"
        const echoDate = new Date(result.echo.created_at).toLocaleDateString(
          "en-CA",
          {
            month: "long",
            day: "numeric",
          },
        );

        skyMessage.textContent = `Your star found an echo. On ${echoDate}, a stranger also wrote about "${result.echo.word}". Select the glowing star to read it.`;

        showEcho(result.star.id, result.echo);
      } else {
        skyMessage.textContent =
          "Your star has found its place in the sky. Somewhere, someone might feel the same way.";
      }

      newStarId = null;
    } catch (error) {
      console.error("Submission error:", error);

      formMessage.textContent = "Something went wrong. Please try again.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    }
  });

  // Check for stars left by other visitors
  async function checkForNewStars() {
    // Only check while the sky is open, and don't interrupt someone reading a star
    if (skySection.hidden || !starDetails.hidden) {
      return;
    }

    try {
      const response = await fetch("/api/stars?" + getFilterQuery());

      if (!response.ok) {
        return;
      }

      const stars = await response.json();

      // Find stars that aren't on screen yet
      const newStars = stars.filter((star) => !shownStarIds.includes(star.id));

      if (newStars.length === 0) {
        return;
      }

      // Redraw the sky so the new stars rise in
      liveStarIds = newStars.map((star) => star.id);
      await loadStars();
      liveStarIds = [];

      skyMessage.textContent = "A stranger just left a star.";
    } catch (error) {
      console.error("Error checking for new stars:", error);
    }
  }

  // Ask Flask for new stars every 10 seconds
  setInterval(checkForNewStars, 10000);

  // Start on the homepage
  showSection(home);

  loadEmotionSettings().then(() => {
    loadStars();
  });
});

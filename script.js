const list = document.querySelector("#starred");
const status = document.querySelector("#status");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const themeLabel = document.querySelector("#theme-label");

const getPreferredTheme = () => {
  try {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }
  } catch (error) {
    console.warn("Could not read the saved theme.", error);
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const applyTheme = (theme) => {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
  themeIcon.textContent = isDark ? "\u263D" : "\u2600";
  themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
};

applyTheme(getPreferredTheme());

themeToggle.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);

  try {
    localStorage.setItem("theme", nextTheme);
  } catch (error) {
    console.warn("Could not save the selected theme.", error);
  }
});

fetch("events.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Could not load repositories (${response.status}).`);
    }

    return response.json();
  })
  .then((events) => {
    if (!Array.isArray(events)) {
      throw new Error("The repositories response must be an array.");
    }

    const validEvents = events.filter((event) => {
      if (
        !event ||
        typeof event.name !== "string" ||
        !event.name.trim() ||
        typeof event.starred !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(event.starred)
      ) {
        return false;
      }

      const parsedDate = new Date(`${event.starred}T00:00:00Z`);
      return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === event.starred
      );
    });

    if (validEvents.length !== events.length) {
      console.warn("Some repository entries were skipped because they were malformed.");
    }

    const fragment = document.createDocumentFragment();

    validEvents.forEach((event) => {
      const item = document.createElement("li");
      const name = document.createElement("span");
      const date = document.createElement("time");

      name.className = "repository-name";
      name.textContent = event.name.trim();
      date.className = "starred-date";
      date.dateTime = event.starred;
      date.textContent = `Starred ${event.starred}`;
      item.append(name, date);
      fragment.appendChild(item);
    });

    list.replaceChildren(fragment);

    status.textContent = validEvents.length
      ? `${validEvents.length} repositories in your collection`
      : "No starred repositories yet.";
  })
  .catch((error) => {
    status.textContent = "Could not load repositories. Try opening this page with a local web server.";
    console.error(error);
  });

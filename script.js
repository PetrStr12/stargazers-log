const list = document.querySelector("#starred");
const status = document.querySelector("#status");

fetch("events.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Could not load repositories (${response.status}).`);
    }

    return response.json();
  })
  .then((events) => {
    events.forEach((event) => {
      const item = document.createElement("li");
      const name = document.createElement("span");
      const date = document.createElement("time");

      name.className = "repository-name";
      name.textContent = event.name;
      date.className = "starred-date";
      date.dateTime = event.starred;
      date.textContent = `Starred ${event.starred}`;
      item.append(name, date);
      list.appendChild(item);
    });

    status.textContent = events.length
      ? `${events.length} repositories in your collection`
      : "No starred repositories yet.";
  })
  .catch((error) => {
    status.textContent = "Could not load repositories. Try opening this page with a local web server.";
    console.error(error);
  });

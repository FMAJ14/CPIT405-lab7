# Lab 7: Asynchronous JavaScript (Ajax)

A web page that searches photos with the [Unsplash API](https://unsplash.com/documentation).
The same search can be sent three different ways, chosen with the radio buttons:

1. **XMLHttpRequest** – `searchWithXHR()`
2. **Fetch with Promises** – `searchWithPromises()` (`.then()` / `.catch()`)
3. **Fetch with Async/Await** – `searchWithAsync()` (`try` / `await`)

## Features

- Results are built with the DOM API (`createElement`, `appendChild`)
- **Mouse events:** hover zooms a photo and shows the photographer, click opens it in a viewer,
  clicking the dark background closes it
- **Keyboard events:** Enter searches, Enter on a focused photo opens it,
  Escape closes the viewer, ← / → move between photos
- "Load more" fetches the next page of results
- Photographer and Unsplash attribution, as the Unsplash API guidelines require

## Setup

1. Create an app at <https://unsplash.com/developers> and copy the **Access Key**.
2. The key is already set at the top of `script.js` (replace it to use your own).
3. Open `index.html` in a browser (or use VS Code Live Server).

## Endpoint

```
GET https://api.unsplash.com/search/photos?query=cats&page=1&per_page=12
Authorization: Client-ID YOUR_ACCESS_KEY
```

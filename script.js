
// SELECTORS

const form = document.getElementById('form');
const search = document.getElementById('search');
const result = document.getElementById('result');
const more = document.getElementById('more');
const themeButton = document.getElementById('themeButton');

const apiURL = 'https://api.lyrics.ovh';


// LIGHT AND DARK MODE

themeButton.addEventListener('click', () => {

    document.body.classList.toggle('light-mode');

    if (document.body.classList.contains('light-mode')) {
        themeButton.textContent = 'Switch to Dark Mode ☾';
    } else {
        themeButton.textContent = 'Switch to Light Mode ☀';
    }

});


// SEARCH FOR SONGS

async function searchSongs(term) {

    result.innerHTML = '<p>Searching for songs...</p>';
    more.innerHTML = '';

    try {

        const res = await fetch(
            `${apiURL}/suggest/${encodeURIComponent(term)}`
        );

        if (!res.ok) {
            throw new Error('Search failed');
        }

        const data = await res.json();

        showDataSafe(data);

    } catch (error) {

        result.textContent = 'Unable to search right now. Please try again.';

    }

}


// SEARCH FORM

form.addEventListener('submit', (e) => {

    e.preventDefault();

    const searchTerm = search.value.trim();

    if (!searchTerm) {
        alert('Please enter a search term.');
    } else {
        searchSongs(searchTerm);
    }

});


// DISPLAY SEARCH RESULTS

function showDataSafe(lyrics) {

    result.innerHTML = '';
    more.innerHTML = '';

    if (!lyrics.data || lyrics.data.length === 0) {
        result.textContent = 'No songs found. Try another search.';
        return;
    }

    const ul = document.createElement('ul');
    ul.className = 'songs';

    lyrics.data.forEach((song) => {

        const li = document.createElement('li');

        const songInfo = document.createElement('div');

        const strong = document.createElement('strong');
        strong.textContent = song.artist.name;

        const span = document.createElement('span');
        span.textContent = ' - ' + song.title;

        songInfo.appendChild(strong);
        songInfo.appendChild(span);

        const button = document.createElement('button');
        button.className = 'btn';
        button.textContent = 'Get Lyrics';

        button.addEventListener('click', () => {
            getLyricsSafe(song.artist.name, song.title);
        });

        li.appendChild(songInfo);
        li.appendChild(button);

        ul.appendChild(li);

    });

    result.appendChild(ul);


    // PREVIOUS BUTTON

    if (lyrics.prev) {

        const prevButton = document.createElement('button');

        prevButton.className = 'btn';
        prevButton.textContent = 'Previous';

        prevButton.addEventListener('click', () => {
            getMoreSongs(lyrics.prev);
        });

        more.appendChild(prevButton);

    }


    // NEXT BUTTON

    if (lyrics.next) {

        const nextButton = document.createElement('button');

        nextButton.className = 'btn';
        nextButton.textContent = 'Next';

        nextButton.addEventListener('click', () => {
            getMoreSongs(lyrics.next);
        });

        more.appendChild(nextButton);

    }

}


// GET MORE SONGS

async function getMoreSongs(url) {

    result.innerHTML = '<p>Loading more songs...</p>';
    more.innerHTML = '';

    try {

        const res = await fetch(url);

        if (!res.ok) {
            throw new Error('Unable to load songs');
        }

        const data = await res.json();

        showDataSafe(data);

    } catch (error) {

        result.textContent = 'Unable to load more songs. Please try again.';

    }

}


// GET LYRICS

async function getLyricsSafe(artist, songTitle) {

    result.innerHTML = '<p>Loading lyrics...</p>';
    more.innerHTML = '';

    try {

        const res = await fetch(
            `${apiURL}/v1/${encodeURIComponent(artist)}/${encodeURIComponent(songTitle)}`
        );

        const data = await res.json();

        if (!res.ok || data.error || !data.lyrics) {
            throw new Error('Lyrics not found');
        }

        // CREATE LYRICS HEADING

        const heading = document.createElement('h2');

        heading.textContent = artist + ' - ' + songTitle;

        // CREATE LYRICS SECTION

        const lyricsText = document.createElement('div');

        lyricsText.className = 'lyrics';
        lyricsText.textContent = data.lyrics;

        // DISPLAY LYRICS

        result.innerHTML = '';

        result.appendChild(heading);
        result.appendChild(lyricsText);

    } catch (error) {

        result.textContent = 'Lyrics not found. Please try another song.';

    }

}

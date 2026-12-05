
// Selectors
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

    const res = await fetch(`${apiURL}/suggest/${encodeURIComponent(term)}`);
    const data = await res.json();

    showDataSafe(data);
}


// SEARCH BUTTON

form.addEventListener('submit', (e) => {

    e.preventDefault();

    const searchTerm = search.value.trim();

    if (!searchTerm) {
        alert('Please enter a search term.');
    } else {
        searchSongs(searchTerm).catch(() => {
            result.innerHTML = '<p>Something went wrong. Try again.</p>';
        });
    }

});


// DISPLAY SEARCH RESULTS

function showDataSafe(lyrics) {

    result.innerHTML = '';
    more.innerHTML = '';

    if (!lyrics.data || lyrics.data.length === 0) {
        result.innerHTML = '<p>No songs found. Try another search.</p>';
        return;
    }

    result.innerHTML = `
        <ul class="songs">
            ${lyrics.data.map(song => `
                <li>
                    <div>
                        <strong>${song.artist.name}</strong>
                        <span> - ${song.title}</span>
                    </div>

                    <button class="btn" onclick="getLyricsSafe('${song.artist.name.replace(/'/g, "\\'")}', '${song.title.replace(/'/g, "\\'")}')">
                        Get Lyrics
                    </button>
                </li>
            `).join('')}
        </ul>
    `;


    // PREVIOUS AND NEXT BUTTONS

    if (lyrics.prev) {
        more.innerHTML += `
            <button class="btn" onclick="getMoreSongs('${lyrics.prev}')">
                Previous
            </button>
        `;
    }

    if (lyrics.next) {
        more.innerHTML += `
            <button class="btn" onclick="getMoreSongs('${lyrics.next}')">
                Next
            </button>
        `;
    }

}


// GET MORE SONGS

async function getMoreSongs(url) {

    result.innerHTML = '<p>Loading more songs...</p>';

    more.innerHTML = '';

    try {

        const res = await fetch(url);
        const data = await res.json();

        showDataSafe(data);

    } catch (error) {

        result.innerHTML = '<p>Unable to load songs. Try again.</p>';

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

        if (data.lyrics) {

            result.innerHTML = `
                <h2>${artist} - ${songTitle}</h2>

                <div class="lyrics">
                    ${data.lyrics}
                </div>
            `;

        } else {

            result.innerHTML = '<p>Lyrics not found. Try another song.</p>';

        }

    } catch (error) {

        result.innerHTML = '<p>Unable to find lyrics. Please try again.</p>';

    }

}

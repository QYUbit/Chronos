const { DateTime } = luxon;

let data;

const dt = (y, m, d) => {
    return DateTime.fromObject({ year: y, month: m, day: d });
};

const dISO = (s) => {
    return DateTime.fromISO(s);
};


const map = L.map('map').setView([0, 0], 3);

let currentMarkers = [];

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

let selectedDate = dt(2026, 1, 1);
let dayPrecision = 10000;

const unitDate = DateTime.fromISO("0001-01-01");

const slider = document.querySelector("#date-slider");
slider.min = dt(-199, 1, 1).diff(unitDate, 'days').days;
slider.max = dt(2026, 1, 1).diff(unitDate, 'days').days;

slider.addEventListener("change", () => {
    currentMarkers.forEach(m => m.remove());
    currentMarkers = [];

    selectedDate = unitDate.plus({ days: slider.value });
    
    document.querySelector("#date-display").textContent = `Date: ${selectedDate.toFormat("yyyy LLL dd")} +- ${dayPrecision} days`;

    const filtered = data.filter(ev => Math.abs(ev.date.diff(selectedDate, 'days').days) <= dayPrecision);
    
    filtered.forEach((ev) => {
        const marker = L.marker(ev.position, {
            title: ev.eventLabel
        });

        marker.on("click", () => alert(`${ev.eventLabel}: ${ev.description}`));

        marker.addTo(map);
        currentMarkers.push(marker);
    });
});

const parsePosition = (s) => {
    s = s.replaceAll("Point(", "");
    s = s.replaceAll(")", "");
    const parts = s.split(" ");
    return [Number(parts[1]), Number(parts[0])];
}

const loadData = async() => {
    const res = await axios.get("sample.json");
    data = res.data.map(ev => {
        return {
            ...ev,
            date: dISO(ev.timestamp),
            position: parsePosition(ev.coordinates)
        };
    });
};

loadData();
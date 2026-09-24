let stations = {}
let stationInformation = {}

async function getStationStatus() {
	let stations = {}
	const { data: { stations: fetchedStations } } = await fetch("https://gbfs.bcycle.com/bcycle_greenbikeslc/station_status.json").then(r => r.json())

	for (const station of fetchedStations) {
		stations[station.station_id] = station
	}
	return stations
}

await (async () => {
	const { data } = await fetch("https://gbfs.bcycle.com/bcycle_greenbikeslc/station_information.json").then(r => r.json())
	for (const station of data.stations) {
		stationInformation[station.station_id] = station
	}

	stations = await getStationStatus()
	console.log(`watching ${Object.keys(stations).length} stations...`)
})()

setInterval(async () => {
	const newStations = await getStationStatus()

	for (const stationId in stations) {
		if (stations[stationId].num_docks_available != newStations[stationId].num_docks_available) {
			const bikeRented = newStations[stationId].num_docks_available > stations[stationId].num_docks_available
			const diff = Math.abs(newStations[stationId].num_docks_available - stations[stationId].num_docks_available)
			const time = new Date().toLocaleString()
			console.log(
				`${time} - Someone ${bikeRented ? "rented from" : "returned to"} ${stationInformation[stationId].name.trim()} (${stationInformation[stationId].region_id == "bcycle_greenbikeslc_region_37" ? "Ogden" : "SLC"}) (${diff} bike(s)). ${newStations[stationId].num_bikes_available}/${newStations[stationId].num_bikes_available + newStations[stationId].num_docks_available} docks filled.`
			)
		}
	}

	stations = newStations
}, 1000)


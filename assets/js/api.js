'use strict';

export const fetchData = function(URL, callback){
    fetch(URL)
    .then(res => res.json())
    .then(data => callback(data));
}

export const url = {
    currentWeather(lat, lon){
        return `/api/weather?${lat}&${lon}&units=metric`
    },
    forecast(lat, lon){
        return `/api/forecast?${lat}&${lon}&units=metric`
    },
    airPollution(lat, lon){
        return `/api/air_pollution?${lat}&${lon}`
    },
    reverseGeo(lat, lon){
        return `/api/reverse?${lat}&${lon}&limit=5`
    },
    geo(query){
        return `/api/geo?q=${encodeURIComponent(query)}&limit=5`
    }
}

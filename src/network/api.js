import { historyClient, weatherClient } from './client'
import { describeWeather, pickHistoryEvent, withMinimumDelay } from './utils'

export function getOnThisDay(date = new Date()) {
  return withMinimumDelay(loadOnThisDay(date))
}

export function getCurrentWeather(coords) {
  return withMinimumDelay(loadCurrentWeather(coords))
}

async function loadOnThisDay(date) {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const payload = await historyClient.get(`date/${month}/${day}`).json()
  const event = pickHistoryEvent(payload?.data?.Events ?? [], date)

  if (!event) {
    throw new Error('No history event for this date')
  }

  return {
    date: payload.date,
    url: event.links?.[0]?.link ?? payload.url,
    year: event.year,
    text: event.text,
  }
}

async function loadCurrentWeather({ latitude, longitude }) {
  const payload = await weatherClient
    .get('v1/forecast', {
      searchParams: {
        latitude,
        longitude,
        current:
          'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day',
        timezone: 'auto',
        forecast_days: 1,
      },
    })
    .json()

  const current = payload.current
  if (!current) {
    throw new Error('Weather unavailable')
  }

  return {
    temperatureC: Math.round(current.temperature_2m),
    apparentC: Math.round(current.apparent_temperature),
    humidity: current.relative_humidity_2m,
    windKmh: Math.round(current.wind_speed_10m),
    weatherCode: current.weather_code,
    isDay: current.is_day === 1,
    label: describeWeather(current.weather_code),
  }
}

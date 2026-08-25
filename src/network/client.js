import ky from 'ky'

export const client = ky.create({
  timeout: 10_000,
  hooks: {
    beforeRequest: [],
    afterResponse: [],
    beforeError: [],
  },
})

export const historyClient = client.extend({
  prefix: 'https://history.muffinlabs.com',
  timeout: 15_000,
  retry: { limit: 1 },
})

export const weatherClient = client.extend({
  prefix: 'https://api.open-meteo.com',
  retry: { limit: 1 },
})

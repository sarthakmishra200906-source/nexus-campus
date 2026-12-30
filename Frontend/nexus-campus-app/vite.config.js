import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { validateSiteConfig } from './src/config/siteConfigValidation.js'

const configPath = fileURLToPath(new URL('./src/config/siteConfig.json', import.meta.url))
const maxRequestBytes = 100 * 1024
const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

function sendJson(response, statusCode, body) {
  response.statusCode = statusCode
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  response.end(JSON.stringify(body))
}

async function readRequestBody(request) {
  const chunks = []
  let size = 0

  for await (const chunk of request) {
    size += chunk.length
    if (size > maxRequestBytes) {
      const error = new Error('Request body exceeds the 100 KB limit.')
      error.statusCode = 413
      throw error
    }
    chunks.push(chunk)
  }

  return Buffer.concat(chunks).toString('utf8')
}

function devSiteConfigPlugin() {
  return {
    name: 'nexus-campus-dev-site-config',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev-config', (request, response) => {
        const host = request.headers.host || ''
        const hostname = host.startsWith('[')
          ? host.slice(1, host.indexOf(']'))
          : host.replace(/:\d+$/, '')

        if (
          !loopbackAddresses.has(request.socket.remoteAddress)
          || !['localhost', '127.0.0.1', '::1'].includes(hostname)
        ) {
          sendJson(response, 403, { error: 'This development endpoint is only available locally.' })
          return
        }

        if (request.method === 'GET') {
          readFile(configPath, 'utf8')
            .then((contents) => {
              response.statusCode = 200
              response.setHeader('Content-Type', 'application/json; charset=utf-8')
              response.setHeader('Cache-Control', 'no-store')
              response.end(contents)
            })
            .catch((error) => {
              server.config.logger.error(`Could not read the development site config: ${error.message}`)
              sendJson(response, 500, { error: 'Could not read the site content config.' })
            })
          return
        }

        if (request.method === 'POST') {
          if (!request.headers['content-type']?.toLowerCase().startsWith('application/json')) {
            request.resume()
            sendJson(response, 415, { error: 'Content-Type must be application/json.' })
            return
          }

          const contentLength = Number(request.headers['content-length'] || 0)
          if (contentLength > maxRequestBytes) {
            request.resume()
            sendJson(response, 413, { error: 'Request body exceeds the 100 KB limit.' })
            return
          }

          readRequestBody(request)
            .then((body) => {
              let config
              try {
                config = JSON.parse(body)
              } catch {
                sendJson(response, 400, { error: 'Request body must contain valid JSON.' })
                return
              }

              const errors = validateSiteConfig(config)
              if (errors.length > 0) {
                sendJson(response, 400, { error: 'Site content failed validation.', details: errors })
                return
              }

              return writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8')
                .then(() => sendJson(response, 200, config))
            })
            .catch((error) => {
              if (error.statusCode === 413) {
                sendJson(response, 413, { error: error.message })
                return
              }
              server.config.logger.error(`Could not save the development site config: ${error.message}`)
              sendJson(response, 500, { error: 'Could not save the site content config.' })
            })
          return
        }

        response.setHeader('Allow', 'GET, POST')
        sendJson(response, 405, { error: 'Method not allowed.' })
      })
    },
  }
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/nexus-campus/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    devSiteConfigPlugin(),
  ],
}))

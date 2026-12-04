import { setupServer } from 'msw/node'

// A fake API for component tests. Each test registers the responses it
// needs with server.use(...); any request without a handler fails the test.
export const server = setupServer()

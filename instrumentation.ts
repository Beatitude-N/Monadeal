// This file is automatically loaded by Next.js on both server and client
// We use it to polyfill localStorage on the server side

export async function register() {
  if (typeof window === 'undefined') {
    // Server-side polyfill for localStorage
    // This prevents socket.io-client from crashing when imported on the server
    const localStoragePolyfill = {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0,
    }
    
    // @ts-ignore
    global.localStorage = localStoragePolyfill
    console.log('✅ localStorage polyfill registered for server-side')
  }
}

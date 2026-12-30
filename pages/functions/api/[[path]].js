// The short web address. It shows the app and passes every /api call to the server in worker/index.ts.
export const onRequest = ({ request, env }) => env.SERVER.fetch(request);

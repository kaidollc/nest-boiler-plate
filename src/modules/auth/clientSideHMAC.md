const axios = require('axios');
const crypto = require('crypto');

async function sendAttendanceDump(data) {
  const apiKey = 'your-client-key';
  const secret = 'your-client-secret';
  const timestamp = new Date().toISOString();

  // Generate HMAC signature
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(JSON.stringify({ data }));
  hmac.update(timestamp);
  const signature = hmac.digest('hex');

  const response = await axios.post('your-graphql-endpoint', {
    query: `
      mutation AttendanceDump($request: AttendanceDumpRequestDto!) {
        attendanceDump(attendanceDumpRequest: $request) {
          attendanceDumpId
          processedAt
        }
      }
    `,
    variables: {
      request: data
    }
  }, {
    headers: {
      'x-api-key': apiKey,
      'x-signature': signature,
      'x-timestamp': timestamp
    }
  });

  return response.data;
}
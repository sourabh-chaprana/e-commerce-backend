import axios from 'axios';

const BASE_URL = 'https://apiv2.shiprocket.in/v1/external';

// In-memory token cache
// If SHIPROCKET_TOKEN is set in .env it is used directly (no login call needed).
// Once you have the password, set SHIPROCKET_PASSWORD and remove SHIPROCKET_TOKEN.
let _token = process.env.SHIPROCKET_TOKEN || null;
let _tokenExpiry = _token ? Date.now() + 9 * 24 * 60 * 60 * 1000 : null;

const generateToken = async () => {
  const { data } = await axios.post(`${BASE_URL}/auth/login`, {
    email: process.env.SHIPROCKET_EMAIL,
    password: process.env.SHIPROCKET_PASSWORD,
  });
  _token = data.token;
  _tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000;
  console.log('✅ Shiprocket token generated/refreshed');
  return _token;
};

/** Return cached token — if SHIPROCKET_TOKEN is set it is used directly */
export const getToken = async () => {
  if (!_token || Date.now() >= _tokenExpiry) {
    await generateToken();
  }
  return _token;
};

/** Build Authorization headers for every Shiprocket request */
const getHeaders = async () => ({
  Authorization: `Bearer ${await getToken()}`,
  'Content-Type': 'application/json',
});

/**
 * Check which couriers can deliver between two pincodes.
 * @param {string} pickup_postcode
 * @param {string} delivery_postcode
 * @param {number} weight  in kg
 * @param {0|1}    cod     cash-on-delivery flag
 */
export const checkServiceability = async (
  pickup_postcode,
  delivery_postcode,
  weight,
  cod = 0
) => {
  const { data } = await axios.get(`${BASE_URL}/courier/serviceability/`, {
    headers: await getHeaders(),
    params: { pickup_postcode, delivery_postcode, weight, cod },
  });
  return data;
};

/**
 * Create a new order on Shiprocket.
 * @param {object} payload  Shiprocket adhoc order payload
 */
export const createShiprocketOrder = async (payload) => {
  const { data } = await axios.post(
    `${BASE_URL}/orders/create/adhoc`,
    payload,
    { headers: await getHeaders() }
  );
  return data;
};

/**
 * Assign a specific courier to a shipment and get the AWB number.
 * @param {string|number} shipment_id  Returned by createShiprocketOrder
 * @param {string|number} courier_id   From serviceability API
 */
export const assignCourier = async (shipment_id, courier_id) => {
  const { data } = await axios.post(
    `${BASE_URL}/courier/assign/awb`,
    { shipment_id, courier_id },
    { headers: await getHeaders() }
  );
  return data;
};

/**
 * Track a shipment by its AWB (Air Waybill) number.
 * @param {string} awb
 */
export const trackByAWB = async (awb) => {
  const { data } = await axios.get(
    `${BASE_URL}/courier/track/awb/${awb}`,
    { headers: await getHeaders() }
  );
  return data;
};

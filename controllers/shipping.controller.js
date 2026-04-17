import Shipment from '../models/shipment.model.js';
import {
  calculateShippingRates,
  generateAWB,
  getStateFromPincode,
  getZone,
} from '../utils/shippingEngine.js';

// ─── POST /api/shipping/calculate ────────────────────────────────────────────
export const calculateShipping = async (req, res) => {
  try {
    const { pickup_postcode, delivery_postcode, weight, cod } = req.body;

    if (!pickup_postcode || !delivery_postcode || !weight) {
      return res.status(400).json({
        message: 'pickup_postcode, delivery_postcode, and weight are required',
      });
    }

    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) {
      return res.status(400).json({ message: 'weight must be a positive number' });
    }

    const result = calculateShippingRates(
      String(pickup_postcode),
      String(delivery_postcode),
      w,
      cod
    );

    res.json({ ...result, total: result.couriers.length });
  } catch (err) {
    console.error('Calculate shipping error:', err.message);
    res.status(500).json({ message: 'Failed to calculate shipping rates' });
  }
};

// ─── POST /api/shipping/create-order ─────────────────────────────────────────
export const createOrder = async (req, res) => {
  try {
    const {
      orderId,
      customerName,
      phone,
      email,
      address,
      city,
      pincode,
      courierId,
      courierName,
      shippingCost,
      paymentMethod,
      weight,
      items,
    } = req.body;

    // Derive state from pincode — no external call needed
    const state = getStateFromPincode(String(pincode));
    const zone  = getZone('110001', String(pincode)); // pickup is always from our warehouse

    // Generate internal tracking number
    const awbCode = generateAWB();

    const shipment = await Shipment.create({
      orderId,
      customerName,
      phone,
      email:         email || '',
      address,
      city,
      state,
      pincode:       String(pincode),
      zone,
      courierName:   courierName || 'Delhivery',
      courierId:     Number(courierId) || 1,
      awbCode,
      status:        'processing',
      shippingCost:  Number(shippingCost) || 0,
      paymentMethod: paymentMethod || 'prepaid',
      weight:        Number(weight) || 0.5,
      items:         items || [],
    });

    res.status(201).json({ message: 'Shipment created successfully', shipment });
  } catch (err) {
    console.error('Create order error:', err.message);
    res.status(500).json({
      message: 'Failed to create shipment',
      error: err.message,
    });
  }
};

// ─── GET /api/shipping/track/:awb ────────────────────────────────────────────
// Returns the DB shipment record — no external API call
export const trackShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findOne({ awbCode: req.params.awb });
    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found for this AWB number' });
    }

    // Build a timeline from the shipment status so the frontend tracking page works
    const timeline = buildTimeline(shipment);

    res.json({
      tracking: {
        shipment_status:           shipment.status,
        shipment_track_activities: timeline,
        awb_code:                  shipment.awbCode,
        courier_name:              shipment.courierName,
      },
      shipment,
    });
  } catch (err) {
    console.error('Track error:', err.message);
    res.status(500).json({ message: 'Failed to track shipment' });
  }
};

// ─── GET /api/shipping/all  (admin) ──────────────────────────────────────────
export const getAllShipments = async (req, res) => {
  try {
    const shipments = await Shipment.find().sort({ createdAt: -1 });
    res.json(shipments);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch shipments' });
  }
};

// ─── GET /api/shipping/order/:orderId ────────────────────────────────────────
export const getShipmentByOrder = async (req, res) => {
  try {
    const shipment = await Shipment.findOne({ orderId: req.params.orderId });
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });
    res.json(shipment);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch shipment' });
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_MESSAGES = {
  pending:          'Order received and shipment being prepared',
  processing:       'Shipment picked up by courier',
  shipped:          'In transit to destination',
  out_for_delivery: 'Out for delivery — arriving today',
  delivered:        'Delivered successfully',
  cancelled:        'Shipment cancelled',
  rto:              'Returned to origin',
};

/**
 * Build a fake activity timeline from the current DB status.
 * Gives the tracking page something meaningful to show
 * without needing an external API.
 */
function buildTimeline(shipment) {
  const STATUS_ORDER = [
    'pending', 'processing', 'shipped', 'out_for_delivery', 'delivered',
  ];
  const currentIdx = STATUS_ORDER.indexOf(shipment.status);
  const reached    = currentIdx === -1 ? [] : STATUS_ORDER.slice(0, currentIdx + 1);

  return reached.map((status, i) => ({
    activity: STATUS_MESSAGES[status] || status,
    date:     new Date(
      new Date(shipment.createdAt).getTime() + i * 24 * 60 * 60 * 1000
    ).toISOString(),
    location: i === 0
      ? 'Warehouse, Delhi'
      : status === 'delivered'
      ? `${shipment.city}, ${shipment.state}`
      : `${shipment.courierName} Hub`,
  })).reverse(); // most recent first
}

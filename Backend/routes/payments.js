import express from 'express';
import QRCode from 'qrcode';

const router = express.Router();

// POST /api/payments/upi-qr
// body: { vpa, name, amount, txn }
// returns: image/png (default) OR JSON { qrUrl } when USE_EXTERNAL_QR env var is set
router.post('/upi-qr', async (req, res) => {
  try {
    const { vpa, name, amount, txn } = req.body || {};
    // default merchant values (can be overridden via env)
    const merchantVpa = vpa || process.env.UPI_VPA || 'devangvijithp@okicici';
    const merchantName = name || process.env.UPI_NAME || 'Tripzy';
    const transactionNote = txn || process.env.UPI_TXN || 'Order payment';
    if (!merchantVpa || !amount) return res.status(400).json({ error: 'merchant vpa and amount required' });

    // Build UPI deep link according to UPI spec
    const params = new URLSearchParams();
    params.set('pa', merchantVpa);
    if (merchantName) params.set('pn', merchantName);
    params.set('am', parseFloat(amount).toFixed(2));
    params.set('cu', 'INR');
    if (transactionNote) params.set('tn', transactionNote);

    const upiString = `upi://pay?${params.toString()}`;

    // Option: return external QR service URL instead of generating PNG server-side
    const useExternal = (process.env.USE_EXTERNAL_QR || '').toLowerCase() === 'true';
    if (useExternal) {
      // Use api.qrserver.com to produce a QR image that encodes the UPI URI
      const size = process.env.EXTERNAL_QR_SIZE || '300x300';
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${encodeURIComponent(size)}&data=${encodeURIComponent(upiString)}`;
      return res.json({ qrUrl });
    }

    // Default: generate PNG buffer server-side
    const pngBuffer = await QRCode.toBuffer(upiString, { type: 'png', errorCorrectionLevel: 'M', margin: 2, scale: 6 });

    res.set('Content-Type', 'image/png');
    res.send(pngBuffer);
  } catch (err) {
    console.error('Error generating UPI QR', err);
    res.status(500).json({ error: 'Failed to generate QR' });
  }
});

export default router;

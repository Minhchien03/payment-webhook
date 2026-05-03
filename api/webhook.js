const mqtt = require('mqtt');

export default async function handler(req, res) {
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const amount = req.body.amount || (req.body.data && req.body.data.amount);

  if (!amount) {
    return res.status(400).json({ error: 'Amount not found in payload' });
  }

  const options = {
    host: process.env.MQTT_HOST, 
    port: 8883, 
    protocol: 'mqtts',
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    reconnectPeriod: 1000,
    connectTimeout: 5000,
  };

  const client = mqtt.connect(options);

  client.on('connect', () => {
    
    const payload = JSON.stringify({ amt: Number(amount) });
    
    client.publish('soundbox/payment', payload, { qos: 1 }, (err) => {
      if (err) {
        console.error('MQTT Publish Error:', err);
        client.end();
        return res.status(500).json({ success: false, error: 'MQTT Publish Failed' });
      }
      
      client.end();
      return res.status(200).json({ success: true, message: 'Message sent to ESP32' });
    });
  });

  client.on('error', (err) => {
    console.error('MQTT Connection Error:', err);
    client.end();
    return res.status(500).json({ success: false, error: 'Broker connection failed' });
  });
}
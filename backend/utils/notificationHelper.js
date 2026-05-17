const Notification = require('../models/Notification');

const createNotification = async (
  recipientId,
  title,
  message,
  type = 'general',
  accidentId = null
) => {
  try {
    await Notification.create({
      recipient: recipientId,
      title,
      message,
      type,
      accident: accidentId,
    });
  } catch (e) {
    console.error('Мэдэгдэл үүсгэхэд алдаа:', e.message);
  }
};

const createBulkNotifications = async (
  recipientIds,
  title,
  message,
  type,
  accidentId = null
) => {
  try {
    const docs = recipientIds.map((id) => ({
      recipient: id,
      title,
      message,
      type,
      accident: accidentId,
    }));
    await Notification.insertMany(docs);
  } catch (e) {
    console.error('Bulk мэдэгдэл алдаа:', e.message);
  }
};

module.exports = { createNotification, createBulkNotifications };
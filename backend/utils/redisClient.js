const store = new Map(); // key -> { value, expires }

// Clean up expired keys every minute
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of store.entries()) {
    if (data.expires && data.expires < now) {
      store.delete(key);
    }
  }
}, 60000); // Run every minute

const redisClient = {
  // Get value by key
  get: async (key) => {
    const data = store.get(key);
    if (!data) return null;
    
    // Check if expired
    if (data.expires && data.expires < Date.now()) {
      store.delete(key);
      return null;
    }
    
    return data.value;
  },

  // Set value with expiration (seconds)
  setEx: async (key, seconds, value) => {
    const expires = seconds > 0 ? Date.now() + (seconds * 1000) : null;
    store.set(key, { value, expires });
    return 'OK';
  },

  // Delete key
  del: async (key) => {
    const deleted = store.delete(key);
    return deleted ? 1 : 0;
  },

  // Check if ready (always true for in-memory)
  isReady: true
};

console.log('Using in-memory storage (local mode - no Redis required)');

module.exports = redisClient;

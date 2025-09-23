import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import Redis from "ioredis";

export const limiter = () => {
  const redis = new Redis(process.env.REDIS_URL, { tls: true, maxRetriesPerRequest: 5 });

  return rateLimit({
    store: new RedisStore({ sendCommand: (...args) => redis.call(...args) }),
    windowMs: 60 * 1000,
    max: 60,
    handler: (req, res) => {
      redis.sadd("abusive_ips", req.ip);
      return res.status(429).json({ message: "Too many requests, you've been flagged" });
    },
  });
};

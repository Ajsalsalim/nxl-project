const axios = require('axios');
const logger = require('../config/logger');

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const API_URL = 'https://open.er-api.com/v6/latest/INR';

let cache = {
  rate: null,
  fetchedAt: null,
};

const getUsdRate = async () => {
  const now = Date.now();

  if (cache.rate && cache.fetchedAt && now - cache.fetchedAt < CACHE_TTL_MS) {
    logger.debug('Using cached INR->USD rate', { rate: cache.rate });
    return cache.rate;
  }

  const response = await axios.get(API_URL, { timeout: 5000 });
  const usdRate = response.data?.rates?.USD;

  if (!usdRate) {
    throw new Error('USD rate not found in API response');
  }

  // INR->USD: how many USD per 1 INR = USD rate
  // amount_usd = amount_inr * (USD per INR) = amount_inr / (INR per USD)
  // open.er-api returns rates relative to INR base, so rates.USD = USD per 1 INR
  // We want INR per USD for currency_rate display = 1 / usdRate
  const inrPerUsd = parseFloat((1 / usdRate).toFixed(4));

  cache = { rate: inrPerUsd, fetchedAt: now };
  logger.info('Fetched fresh INR->USD rate', { inrPerUsd });

  return inrPerUsd;
};

module.exports = { getUsdRate };

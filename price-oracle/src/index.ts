import { MixMarketApi } from "bitget-api-node-sdk";
import { Hono } from "hono";
import * as dotenv from "dotenv";

dotenv.config();

// Information data interface
interface CoinInfo {
  name: string;
  mixMarketSymbol: string;
}

// All supported coins
const supportedCoins: CoinInfo[] = [
  {
    name: "TSLA",
    mixMarketSymbol: "TSLAUSDT",
  },
  {
    name: "CRCL",
    mixMarketSymbol: "CRCLUSDT",
  },
];

// Load api key
const bitgetApiKey = process.env.BITGET_API_KEY!;
const bitgetSecretKey = process.env.BITGET_SECRET_KEY!;
const bitgetPassphrase = process.env.BITGET_PASSPHRASE!;

// Create api client
const mixMarketApi = new MixMarketApi(
  bitgetApiKey,
  bitgetSecretKey,
  bitgetPassphrase,
);

console.info(`Created bitget client with api key ${bitgetApiKey}`);

const app = new Hono();

const welcomeStrings = [
  "Hello Hono!",
  "To learn more about Hono on Vercel, visit https://vercel.com/docs/frameworks/hono",
];

app.get("/", (c) => {
  return c.text(welcomeStrings.join("\n\n"));
});

app.get("/prices", async (c) => {
  try {
    const res = await Promise.all(
      supportedCoins.map((v) =>
        fetch(
          `https://api.bitget.com/api/v2/mix/market/symbol-price?productType=USDT-FUTURES&symbol=${v.mixMarketSymbol}`,
        )
          .then((res) => res.json())
          .then((body) => {
            if (body.data && body.data.length && body.data.length > 0) {
              return body.data[0];
            } else {
              throw new Error(`Error decoding body ${JSON.stringify(body)}`);
            }
          })
          .catch((e) => {
            console.log(e);
            throw new Error(`Failed to fetch: ${e}`);
          }),
      ),
    );
    return c.json({ success: true, data: res });
  } catch (e) {
    return c.json({ success: false, error: e }, { status: 500 });
  }
});

export default app;

import Commune from "commune-ai";

if (!process.env.COMMUNE_API_KEY) {
  throw new Error(
    "COMMUNE_API_KEY is not set. Get your key at https://commune.email"
  );
}

const commune = new Commune({
  apiKey: process.env.COMMUNE_API_KEY,
});

export default commune;

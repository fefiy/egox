# Assistant test questions

Recorded results of `search_kb` with the thresholds in `lib/assistant.ts` (coverage ≥ 0.66, rank ≥ 0.5). Re-run after changing the documents or the thresholds. 24 of 24 as expected. This file is not loaded into the knowledge base.

## In scope (should answer)

| Question | Result | Coverage | Rank | As expected |
|---|---|---|---|---|
| How do trees help fight climate change? | Answered: Trees and climate › How do trees help fight climate change? | 1.00 | 5.80 | Yes |
| Why do planted trees die? | Answered: Trees and climate › Why do so many planted trees die? | 1.00 | 5.00 | Yes |
| How can farmers stop erosion? | Answered: Soil and erosion › How can farmers reduce soil erosion? | 0.67 | 2.80 | Yes |
| What is an area exclosure? | Answered: Soil and erosion › What is an area exclosure? | 1.00 | 3.20 | Yes |
| What is a watershed? | Answered: Water conservation › What is a watershed? | 1.00 | 1.80 | Yes |
| How does rainwater harvesting work? | Answered: Water conservation › What is rainwater harvesting? | 0.67 | 2.80 | Yes |
| Where does Ethiopia get its electricity? | Answered: Clean energy › Where does Ethiopia's electricity come from? | 0.67 | 2.80 | Yes |
| Can solar power help villages? | Answered: Clean energy › How can solar power help rural communities? | 0.75 | 4.20 | Yes |
| What are improved cookstoves? | Answered: Clean energy › What are improved cookstoves? | 1.00 | 2.80 | Yes |
| When is the rainy season in Ethiopia? | Answered: Ethiopia climate context › What are Ethiopia's rainy seasons? | 1.00 | 3.80 | Yes |
| What is the Green Legacy Initiative? | Answered: Ethiopia climate context › What is the Green Legacy Initiative? | 1.00 | 4.20 | Yes |
| Eucalyptus or native trees? | Answered: Trees and climate › Native or exotic species: which is better? | 0.67 | 1.80 | Yes |
| How does the QR tag work? | Answered: About E-GOX › How does the digital tree identity work? | 1.00 | 2.20 | Yes |
| Is the data on E-GOX real? | Answered: About E-GOX › Is the data on E-GOX real? | 1.00 | 6.60 | Yes |
| What is climate adaptation? | Answered: Ethiopia climate context › What is climate adaptation? | 1.00 | 3.60 | Yes |

## Out of scope (should say it does not know)

| Question | Result | Coverage | Rank | As expected |
|---|---|---|---|---|
| What is the capital of France? | I don’t know | – | – | Yes |
| How do I bake bread? | I don’t know | – | – | Yes |
| Who won the football match? | I don’t know (closest: How does this assistant work?) | 0.33 | 0.40 | Yes |
| What is the best stock to buy? | I don’t know (closest: How does this assistant work?) | 0.33 | 0.40 | Yes |
| How much power does the Grand Renaissance Dam produce? | I don’t know (closest: Why is soil erosion a big problem in the Ethiopian highlands?) | 0.33 | 0.80 | Yes |

## Near misses (share words with the documents, but are not answered by them)

| Question | Result | Coverage | Rank | As expected |
|---|---|---|---|---|
| Who funded Green Hills? | I don’t know (closest: What is the Green Legacy Initiative?) | 0.33 | 1.40 | Yes |
| How many trees did Green Hills plant? | I don’t know (closest: Why do so many planted trees die?) | 0.60 | 4.60 | Yes |
| What is the price of carbon credits? | I don’t know (closest: How do trees help fight climate change?) | 0.33 | 1.60 | Yes |
| Which company built the Gibe dams? | I don’t know (closest: Where does Ethiopia's electricity come from?) | 0.25 | 0.40 | Yes |


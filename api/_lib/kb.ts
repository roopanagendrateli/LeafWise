import type { KBArticle, KBChunk } from './types.js';

const SOURCE_LABEL = 'Leafwise sample advisory (demo content)';
const UPDATED_DATE = '2026-11-15';

export const KB_ARTICLES: KBArticle[] = [
  {
    id: 'late-blight',
    title: 'Late Blight in Potato and Tomato',
    category: 'Fungal-like Oomycete Disease',
    crops: ['potato', 'tomato'],
    symptoms: [
      'water-soaked dark spots',
      'brown black lesions',
      'white fuzzy growth under leaf',
      'rapid leaf collapse',
      'stem browning',
      'firm dark fruit rot',
    ],
    text: `Symptoms & Field Signs: Late blight begins as irregular, pale-green to dark water-soaked patches on leaf tips or margins that quickly turn brown-black. In cool, humid, or misty weather, a delicate white mould ring often appears on the underside of lesions. Stems develop dark streaks and fruits or tubers show firm, sunken brownish blotches. It spreads rapidly during overcast, wet spells.

IPM Management & Sanitation: Scout fields every morning during humid or rainy periods. Immediately remove and destroy badly blighted leaves or haulms away from the field—do not leave culls in piles near irrigation channels. Space rows for good airflow, avoid overhead irrigation late in the afternoon, and hill up potato ridges well so spores do not wash onto tubers. Select locally recommended tolerant varieties and rotate away from solanaceous crops. For approved protective or curative product choices and exact doses, consult your nearest Krishi Vigyan Kendra or district agriculture office.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'early-blight',
    title: 'Early Blight in Tomato and Potato',
    category: 'Fungal Leaf Spot',
    crops: ['tomato', 'potato'],
    symptoms: [
      'brown spots',
      'concentric rings',
      'target board lesions',
      'yellow halo around spots',
      'lower leaf yellowing',
      'leaf drop',
    ],
    text: `Symptoms & Field Signs: Early blight typically appears first on older, lower leaves as small dark-brown spots that enlarge into circular lesions with characteristic concentric rings ("target-board" pattern), often bordered by a narrow yellow halo. Heavy infection causes lower leaves to dry and drop, exposing fruit to sunscald and causing dark leathery spots near the stem end.

IPM Management & Sanitation: Prune and safely dispose of severely affected lower leaves before spores splash upward. Mulch soil beneath tomato plants to reduce soil splash during rain or furrow irrigation, and stake plants to keep foliage dry and ventilated. Water at the root zone in the morning rather than wetting foliage at dusk. Maintain balanced crop nutrition—stressed, nutrient-deficient plants suffer worse early blight—and rotate crops for at least two seasons. Ask your local agriculture extension office for approved crop protection options and safe application guidance.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'powdery-mildew',
    title: 'Powdery Mildew Across Vegetables, Pulses and Fruit',
    category: 'Fungal Foliar Disease',
    crops: ['tomato', 'chilli', 'okra', 'pea', 'mungbean', 'grape', 'mango', 'cucurbits'],
    symptoms: [
      'white powdery coating',
      'talcum powder spots',
      'curled leaves',
      'yellowing foliage',
      'stunted shoots',
    ],
    text: `Symptoms & Field Signs: Powdery mildew shows up as dusty, white to pale-grey flour-like patches on the upper and lower leaf surfaces, young shoots, and flower panicles. Unlike downy mildew, it thrives in warm, dry days paired with humid nights or shaded canopies. Affected leaves curl, turn yellow, and drop prematurely, reducing pod fill or fruit set.

IPM Management & Sanitation: Avoid overcrowding and prune dense inner canopies in orchards or trellised crops to improve sunlight penetration and airflow. Remove early infected shoots and clear crop residues after harvest. Avoid excess nitrogen fertilization that forces soft, susceptible new growth, and grow locally adapted tolerant cultivars. For region-specific control recommendations and approved doses, consult your local agriculture extension office.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'downy-mildew-grape',
    title: 'Downy Mildew in Grape',
    category: 'Oomycete Disease',
    crops: ['grape', 'vineyard'],
    symptoms: [
      'oily yellow spots',
      'translucent leaf patches',
      'white downy growth underside',
      'brown necrotic blotches',
      'shriveled berries',
    ],
    text: `Symptoms & Field Signs: On grapevine leaves, downy mildew starts as pale-yellow, translucent "oil spots" on the upper surface. After warm, humid nights or rain, dense white cottony spore growth develops directly underneath these spots. Infected flower clusters and young berries turn brownish, curl into a shepherd's crook, or dry and drop.

IPM Management & Sanitation: Keep the vineyard canopy open through timely shoot thinning, leaf removal around fruiting zones, and proper trellis training so morning dew dries quickly. Improve field drainage and clear fallen infected leaves from the vineyard floor after pruning. Monitor night humidity and morning wetness closely during active shoot growth. Contact your nearest Krishi Vigyan Kendra or horticulture officer for approved management schedules and doses.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'rice-blast',
    title: 'Rice Blast (Leaf, Node and Neck Blast)',
    category: 'Fungal Cereal Disease',
    crops: ['rice', 'paddy'],
    symptoms: [
      'diamond spindle spots',
      'grey center brown border',
      'neck rot',
      'white empty panicles',
      'chaffy grains',
    ],
    text: `Symptoms & Field Signs: Leaf blast produces spindle- or diamond-shaped lesions with greyish-white centres and dark reddish-brown margins. Under prolonged dew, cloudiness, and high humidity, lesions merge and scorch leaves. Neck blast causes a dark brownish ring at the panicle base, leading to broken panicles and unfilled, chaffy white heads.

IPM Management & Sanitation: Use clean, certified seed and locally recommended blast-resistant paddy varieties. Avoid excessive basal or top-dressed nitrogen, splitting nitrogen applications according to leaf colour or soil test guidance. Maintain a thin, steady water level rather than letting fields dry and crack during susceptible stages, and clear grassy bund weeds that harbour spores. Consult your district agriculture office for approved intervention thresholds and product advice.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'bacterial-leaf-blight-rice',
    title: 'Bacterial Leaf Blight in Rice',
    category: 'Bacterial Disease',
    crops: ['rice', 'paddy'],
    symptoms: [
      'yellow wavy leaf margins',
      'drying leaf tips',
      'water-soaked streaks',
      'milky bacterial ooze',
      'kresek seedling wilt',
    ],
    text: `Symptoms & Field Signs: Bacterial leaf blight causes water-soaked stripes along leaf tips and edges that turn pale yellow to straw-coloured with wavy inner margins. In humid mornings, tiny creamy-yellow droplets of bacterial ooze may appear on young lesions and dry into small beads. In transplanted young seedlings, severe systemic infection ("kresek") causes whole hills to wilt and turn grey-green.

IPM Management & Sanitation: Grow resistant or tolerant paddy varieties and use disease-free nurseries. Avoid clipping seedling leaf tips before transplanting, as wounds let bacteria enter. Drain excess standing water after storms and avoid flood water flowing from an infected plot into healthy plots. Keep nitrogen moderate and balanced with potassium. Seek guidance from your local agriculture extension office for verified management steps.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'wheat-rust',
    title: 'Wheat Rust (Yellow, Brown and Black Rust)',
    category: 'Fungal Cereal Disease',
    crops: ['wheat'],
    symptoms: [
      'yellow orange pustules',
      'rust stripes on leaves',
      'reddish brown powder',
      'black stem pustules',
      'shriveled grain',
    ],
    text: `Symptoms & Field Signs: Stripe (yellow) rust forms narrow yellow-orange powdery pustules arranged in neat linear stripes along leaf blades. Leaf (brown) rust scatters round orange-brown pustules irregularly across upper leaf surfaces, while stem (black) rust produces larger dark reddish-brown to black torn pustules on stems, sheaths, and spikes. Rubbing a finger over active pustules leaves coloured dusty spores.

IPM Management & Sanitation: The strongest defence against wheat rust is planting locally recommended rust-resistant varieties and diversifying varieties across neighbouring plots. Sow on time, eliminate volunteer wheat plants on bunds before the season, and scout cool, misty pockets of the field early in winter. Report any early rust foci promptly to your nearest Krishi Vigyan Kendra or district agriculture office for approved management advice.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'leaf-curl-virus',
    title: 'Leaf Curl Virus in Cotton and Tomato',
    category: 'Viral Disease (Whitefly-Transmitted)',
    crops: ['cotton', 'tomato', 'chilli'],
    symptoms: [
      'upward or downward leaf curl',
      'thickened dark veins',
      'cupped leaves',
      'stunted bushy plant',
      'whiteflies under leaves',
    ],
    text: `Symptoms & Field Signs: Leaf curl virus causes leaves to curl upward or downward, wrinkle, and turn leathery. On cotton, veins thicken and darken on the underside, sometimes forming small leaf-like growths (enations). On tomato, plants look stunted with small, curled, yellow-edged upper leaves and poor flowering. Tiny whiteflies often fly up when foliage is gently shaken.

IPM Management & Sanitation: Viruses cannot be cured once a plant is infected, so management focuses on stopping vector spread early. Plant tolerant hybrids, raise seedlings under fine insect-proof netting, and rogue (uproot and bury) early infected plants carefully so whiteflies do not scatter. Remove alternate weed hosts around field borders and use yellow sticky traps to monitor whitefly pressure. Ask your local extension office before selecting any vector-control treatment.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'citrus-canker',
    title: 'Citrus Canker',
    category: 'Bacterial Orchard Disease',
    crops: ['citrus', 'lemon', 'lime', 'orange', 'kinnow'],
    symptoms: [
      'raised corky lesions',
      'scabby spots with yellow halo',
      'crater-like fruit blemishes',
      'twig dieback',
      'premature fruit drop',
    ],
    text: `Symptoms & Field Signs: Citrus canker creates raised, tan-to-brown corky scab spots on leaves, twigs, and fruits, typically ringed by a bright yellow halo and a water-soaked margin. Unlike scab, lesions feel rough on both sides of the leaf and often show a sunken crater-like centre on older fruit. Wind-driven rain and leaf-miner feeding tunnels accelerate spread.

IPM Management & Sanitation: Start orchards with certified disease-free nursery plants and establish windbreaks to reduce wind-blown rain injury. Prune out infected twigs and severely scarred branches during the dry season and safely destroy prunings away from the orchard. Disinfect pruning shears between trees and manage citrus leaf-miner damage early so bacteria have fewer entry wounds. Consult your horticulture officer or Krishi Vigyan Kendra for approved orchard spray calendars.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'damping-off-nursery',
    title: 'Damping-Off in Seedlings and Nurseries',
    category: 'Soil-Borne Nursery Disease',
    crops: ['tomato', 'chilli', 'brinjal', 'cabbage', 'onion', 'papaya', 'nursery'],
    symptoms: [
      'seedlings toppling over',
      'water-soaked thin stem base',
      'rotting at soil line',
      'patchy poor emergence',
      'root rot in seedbed',
    ],
    text: `Symptoms & Field Signs: Pre-emergence damping-off rots seeds before they sprout, leaving bare patches in nursery beds. Post-emergence damping-off attacks tender seedlings right at the soil surface: the stem base becomes water-soaked, soft, and pinched thin, causing healthy-looking seedlings to fall over suddenly and collapse in expanding patches.

IPM Management & Sanitation: Use raised, well-drained nursery beds or clean cocopeat/pro-tray media, and solarize nursery soil under clear polythene during peak summer heat prior to sowing. Sow seeds thinly—dense, shaded seedlings trap moisture—and water lightly in the morning without waterlogging. Avoid using raw, uncomposted farmyard manure in seedbeds. For approved seed or nursery-drench guidance, check with your local Krishi Vigyan Kendra.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'fusarium-wilt',
    title: 'Fusarium Wilt in Pulses, Tomato and Banana',
    category: 'Soil-Borne Vascular Disease',
    crops: ['chickpea', 'pigeonpea', 'tomato', 'banana', 'cotton'],
    symptoms: [
      'gradual wilting',
      'yellowing on one side',
      'drooping daytime leaves',
      'brown stem vascular discoloration',
      'dry plant death',
    ],
    text: `Symptoms & Field Signs: Fusarium wilt begins as drooping and yellowing of lower leaves—often more pronounced on one side of a stem or branch—during warm afternoon hours before progressing upward. When the lower stem or main root is sliced lengthwise cleanly, the internal water-conducting vascular tissue shows a distinct dark-brown to reddish-brown streak.

IPM Management & Sanitation: Because Fusarium survives in soil for years, avoid moving soil or infected tools from wilted patches into clean fields. Uproot and destroy severely wilted plants along with clinging root debris, improve field drainage, and rotate with non-host cereals or grasses. Planting wilt-resistant varieties is the most reliable long-term step. Contact your local agriculture extension office for soil health advice and approved biological or chemical options.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'maize-leaf-blight',
    title: 'Maize Leaf Blight (Turcicum and Maydis)',
    category: 'Fungal Cereal Disease',
    crops: ['maize', 'corn'],
    symptoms: [
      'long cigar-shaped grey lesions',
      'tan elliptical spots',
      'lower leaves blighting upward',
      'dry scorched foliage',
    ],
    text: `Symptoms & Field Signs: Turcicum (northern) leaf blight produces long, boat- or cigar-shaped greyish-green to tan lesions (often 5–15 cm long) parallel to leaf veins, starting on lower leaves and moving upward toward the cob leaf. Maydis (southern) leaf blight produces smaller, tan, rectangular-to-oval lesions bounded by veins. Heavy blighting before grain fill cuts cob weight noticeably.

IPM Management & Sanitation: Choose locally recommended tolerant maize hybrids and avoid continuous maize-on-maize cropping without residue management. Incorporate or compost infected crop stubble thoroughly after harvest, maintain recommended plant spacing so canopies dry after rain, and balance soil fertility. For threshold-based intervention guidance, consult your local agriculture extension office.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'red-rot-sugarcane',
    title: 'Red Rot in Sugarcane',
    category: 'Fungal Stalk Disease',
    crops: ['sugarcane'],
    symptoms: [
      'yellowing third fourth spindle leaves',
      'shrivelled hollow cane',
      'reddened pith with white cross-bands',
      'sour alcoholic smell in split stalk',
    ],
    text: `Symptoms & Field Signs: Early external signs include yellowing and drying of the third and fourth leaves from the spindle downward, followed by shrinking and dark patches on the rind. Splitting an affected cane lengthwise reveals a clear diagnostic clue: reddened internal pith interrupted by distinct transverse white bands and a noticeable sour, alcoholic odour.

IPM Management & Sanitation: Never take seed setts from a field with even mild red rot—always source healthy seed cane from certified nurseries. Rogue and destroy entire affected clumps promptly, avoid ratooning diseased fields, prevent waterlogging, and avoid flood irrigation water flowing from infected plots to clean plots. Rotate with non-host crops and contact your sugar mill cane department or Krishi Vigyan Kendra for resistant varieties and approved sett treatment.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'safe-pesticide-handling',
    title: 'Safe Pesticide Handling and When to Escalate',
    category: 'Field Safety & Extension Protocol',
    crops: ['all crops', 'general'],
    symptoms: [
      'sprayer safety',
      'protective gear',
      'pesticide label',
      'when to escalate',
      'extension advice',
    ],
    text: `Before Using Any Crop Protection Input: Never spray an unverified product or guess a tank mix based on hearsay. First confirm whether symptoms are caused by a fungus, bacterium, virus, insect, or nutrient/water stress—applying the wrong input wastes money and can burn crops or kill beneficial insects. Always ask your local Krishi Vigyan Kendra or licensed agriculture officer for the approved product, exact dilution, and pre-harvest waiting interval.

Safe Handling Rules: Read the official label carefully before opening any bottle. Wear long sleeves, trousers, chemical-resistant gloves, eye protection, and a mask when mixing or spraying; mix in an open, ventilated area away from drinking water, food, and children. Spray during calm morning or late-afternoon hours—never against strong wind or in midday heat. Store locked in original labelled containers only, triple-rinse empty containers safely according to local rules, and wash hands and clothes separately afterwards. If anyone swallows pesticide, inhales heavy fumes, spills concentrate on skin/eyes, or feels dizzy or nauseous, call 112 immediately and take the container label to the doctor.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
  {
    id: 'collect-submit-plant-sample',
    title: 'How to Collect and Submit a Plant Sample for Diagnosis',
    category: 'Diagnostics & Extension Support',
    crops: ['all crops', 'general'],
    symptoms: [
      'plant sample',
      'lab test',
      'kvk diagnosis',
      'specimen collection',
      'submit sample',
    ],
    text: `Collecting a Useful Specimen: Plant clinics and Krishi Vigyan Kendra labs need fresh material showing the transition between healthy and diseased tissue—completely dead, dried, or rotten plants often hide the original cause and only grow secondary moulds. Collect 3 to 5 whole shoots, leaves, or roots showing early-to-moderate symptoms, along with one healthy plant from the same field for comparison. Gently shake off loose soil from roots; do not wash leaves.

Packing and Field Notes: Wrap roots in slightly damp newspaper (never dripping wet, and never seal fresh green leaves tightly in airtight wet plastic bags where they rot in transit—use perforated paper bags or clean paper wrapped inside a ventilated box). Label the sample with crop name, variety, village/district, planting date, recent weather, irrigation method, and any sprays applied in the past two weeks. Take the sample the same day to your nearest Krishi Vigyan Kendra, State Agricultural University clinic, or district agriculture office, or call the Kisan Call Centre (1800-180-1551) for local clinic directions.`,
    sourceLabel: SOURCE_LABEL,
    updated: UPDATED_DATE,
  },
];

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'but', 'by', 'can', 'could',
  'did', 'do', 'does', 'for', 'from', 'get', 'got', 'had', 'has', 'have', 'he',
  'her', 'here', 'hers', 'him', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it',
  'its', 'just', 'like', 'may', 'me', 'more', 'most', 'my', 'no', 'not', 'now',
  'of', 'on', 'or', 'our', 'out', 'over', 'she', 'should', 'so', 'some', 'such',
  'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this',
  'those', 'through', 'to', 'too', 'under', 'up', 'very', 'was', 'we', 'were',
  'what', 'when', 'where', 'which', 'who', 'why', 'will', 'with', 'would', 'you',
  'your', 'please', 'tell', 'about', 'help', 'plant', 'plants', 'crop', 'crops',
  'field', 'farm', 'looking', 'looks', 'bad', 'issue', 'problem', 'affected',
]);

function stemToken(token: string): string {
  if (token === 'leaves') return 'leaf';
  if (token === 'tomatoes') return 'tomato';
  if (token === 'potatoes') return 'potato';
  if (token === 'berries') return 'berry';
  if (token.length > 4 && token.endsWith('ies')) return token.slice(0, -3) + 'y';
  if (token.length > 4 && token.endsWith('ing')) return token.slice(0, -3);
  if (token.length > 3 && token.endsWith('ed')) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) {
    return token.slice(0, -1);
  }
  return token;
}

export function tokenizeText(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/[\s-]+/)
    .map((t) => stemToken(t.trim()))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

interface IndexedChunk extends Omit<KBChunk, 'score'> {
  tokens: string[];
  titleTokens: Set<string>;
  cropTokens: Set<string>;
  symptomTokens: Set<string>;
  tf: Map<string, number>;
}

function buildChunks(): IndexedChunk[] {
  const chunks: IndexedChunk[] = [];
  for (const article of KB_ARTICLES) {
    const paragraphs = article.text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const titleTokens = new Set(tokenizeText(article.title));
    const cropTokens = new Set(tokenizeText(article.crops.join(' ')));
    const symptomTokens = new Set(tokenizeText(article.symptoms.join(' ')));

    paragraphs.forEach((para, idx) => {
      const combined = `${article.title}. Crops: ${article.crops.join(', ')}. ${para}`;
      const tokens = tokenizeText(combined);
      const tf = new Map<string, number>();
      for (const tok of tokens) {
        tf.set(tok, (tf.get(tok) ?? 0) + 1);
      }
      chunks.push({
        chunkId: `${article.id}#${idx + 1}`,
        articleId: article.id,
        title: article.title,
        category: article.category,
        crops: article.crops,
        symptoms: article.symptoms,
        text: para,
        sourceLabel: article.sourceLabel,
        updated: article.updated,
        tokens,
        titleTokens,
        cropTokens,
        symptomTokens,
        tf,
      });
    });
  }
  return chunks;
}

const INDEXED_CHUNKS = buildChunks();
const AVG_DOC_LEN =
  INDEXED_CHUNKS.reduce((acc, c) => acc + c.tokens.length, 0) / Math.max(1, INDEXED_CHUNKS.length);

const DOC_FREQ = new Map<string, number>();
for (const chunk of INDEXED_CHUNKS) {
  const seen = new Set(chunk.tokens);
  for (const tok of seen) {
    DOC_FREQ.set(tok, (DOC_FREQ.get(tok) ?? 0) + 1);
  }
}

export const MIN_RETRIEVAL_SCORE = 2.4;

export function retrieveKBChunks(query: string, topK = 4): KBChunk[] {
  const qTokens = Array.from(new Set(tokenizeText(query)));
  if (qTokens.length === 0) return [];

  const N = INDEXED_CHUNKS.length;
  const k1 = 1.5;
  const b = 0.75;

  const scored: KBChunk[] = [];

  for (const chunk of INDEXED_CHUNKS) {
    let bm25 = 0;
    let matchedTerms = 0;
    let fieldBoost = 0;

    for (const qt of qTokens) {
      const df = DOC_FREQ.get(qt) ?? 0;
      const tf = chunk.tf.get(qt) ?? 0;
      if (tf > 0) {
        matchedTerms += 1;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const denom = tf + k1 * (1 - b + b * (chunk.tokens.length / AVG_DOC_LEN));
        bm25 += idf * ((tf * (k1 + 1)) / denom);
      }
      if (chunk.titleTokens.has(qt)) fieldBoost += 1.6;
      if (chunk.cropTokens.has(qt)) fieldBoost += 2.1;
      if (chunk.symptomTokens.has(qt)) fieldBoost += 1.5;
    }

    if (matchedTerms === 0) continue;

    const totalScore = Number((bm25 + fieldBoost).toFixed(3));
    if (totalScore >= MIN_RETRIEVAL_SCORE) {
      scored.push({
        chunkId: chunk.chunkId,
        articleId: chunk.articleId,
        title: chunk.title,
        category: chunk.category,
        crops: chunk.crops,
        symptoms: chunk.symptoms,
        text: chunk.text,
        sourceLabel: chunk.sourceLabel,
        updated: chunk.updated,
        score: totalScore,
      });
    }
  }

  scored.sort((a, bScore) => bScore.score - a.score);
  return scored.slice(0, topK);
}
